#!/usr/bin/env node
/**
 * Makes sure the PostgreSQL database EventHub needs exists and is reachable.
 *
 *  1. Tries to connect with the credentials in backend/.env  -> done if OK.
 *  2. Otherwise asks for the PostgreSQL ADMIN password (the one you chose when
 *     installing PostgreSQL, user "postgres") and creates the role + database.
 *     The admin password is used once and is never saved.
 *
 * Non-interactive use: set PG_ADMIN_USER / PG_ADMIN_PASSWORD in the environment.
 * Does nothing when DATABASE_CLIENT is not "postgres".
 */
const path = require('path');
const readline = require('readline');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const { Client } = require('pg');

const cfg = {
  host: process.env.DATABASE_HOST || '127.0.0.1',
  port: Number(process.env.DATABASE_PORT || 5432),
  database: process.env.DATABASE_NAME || 'eventhub',
  user: process.env.DATABASE_USERNAME || 'eventhub_user',
  password: process.env.DATABASE_PASSWORD || 'eventhub_password',
};

const ident = (s) => '"' + String(s).replace(/"/g, '""') + '"';
const literal = (s) => "'" + String(s).replace(/'/g, "''") + "'";

async function tryConnect(conn) {
  const client = new Client({ ...conn, connectionTimeoutMillis: 5000 });
  try {
    await client.connect();
    await client.query('SELECT 1');
    return { ok: true };
  } catch (error) {
    return { ok: false, error };
  } finally {
    await client.end().catch(() => {});
  }
}

function ask(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

function notRunningHelp() {
  console.error(`
  ✖ Could not reach PostgreSQL at ${cfg.host}:${cfg.port}.

    1. Install PostgreSQL (free): https://www.postgresql.org/download/
       Keep the default port 5432 and remember the password you choose for the "postgres" user.
    2. Make sure the PostgreSQL service is running (Windows: Services -> "postgresql-x64-..." -> Start).
    3. Run this command again.

    Prefer Docker?  docker compose up -d   (from the main eventhub folder), then run this again.
`);
}

async function main() {
  if ((process.env.DATABASE_CLIENT || 'sqlite') !== 'postgres') return;

  const first = await tryConnect(cfg);
  if (first.ok) {
    console.log(`✔ PostgreSQL database "${cfg.database}" is ready.`);
    return;
  }

  const code = first.error && first.error.code;
  if (code === 'ECONNREFUSED' || code === 'ETIMEDOUT' || code === 'ENOTFOUND') {
    notRunningHelp();
    process.exit(1);
  }

  console.log(`▸ Database "${cfg.database}" / user "${cfg.user}" doesn't exist yet - creating it (one-time setup).`);

  const adminUser = process.env.PG_ADMIN_USER || 'postgres';
  let adminPassword = process.env.PG_ADMIN_PASSWORD;
  const interactive = adminPassword === undefined && process.stdin.isTTY;
  if (adminPassword === undefined && !interactive) {
    console.error('  ✖ Set PG_ADMIN_PASSWORD (and optionally PG_ADMIN_USER) to let EventHub create the database.');
    process.exit(1);
  }

  let admin;
  for (let attempt = 1; attempt <= 3; attempt++) {
    if (interactive) adminPassword = await ask(`  Enter the PostgreSQL password for user "${adminUser}": `);
    admin = new Client({ host: cfg.host, port: cfg.port, user: adminUser, password: adminPassword, database: 'postgres' });
    try {
      await admin.connect();
      break;
    } catch (error) {
      admin = null;
      console.error(`  ✖ Could not log in as "${adminUser}": ${error.message}`);
      if (!interactive || attempt === 3) break;
      console.error(`    Try again (${attempt}/3)...`);
    }
  }
  if (!admin) {
    console.error(`
    The password is the one you chose when installing PostgreSQL. Forgot it? Options:
      A) Reset it (Windows): edit  C:\\Program Files\\PostgreSQL\\<version>\\data\\pg_hba.conf  and change
         "scram-sha-256" to "trust" on the two 127.0.0.1 / ::1 lines, restart the "postgresql-x64-<version>"
         service, open  psql -U postgres  and run:  ALTER USER postgres PASSWORD 'newpassword';
         then change "trust" back to "scram-sha-256" and restart the service.
      B) Use Docker instead:  docker compose up -d   (no password needed), then run npm start again.
      C) Skip PostgreSQL for now: in backend/.env set  DATABASE_CLIENT=sqlite
`);
    process.exit(1);
  }

  try {
    const role = await admin.query('SELECT 1 FROM pg_roles WHERE rolname = $1', [cfg.user]);
    if (role.rowCount === 0) await admin.query(`CREATE ROLE ${ident(cfg.user)} LOGIN PASSWORD ${literal(cfg.password)}`);
    else await admin.query(`ALTER ROLE ${ident(cfg.user)} WITH LOGIN PASSWORD ${literal(cfg.password)}`);

    const db = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [cfg.database]);
    if (db.rowCount === 0) await admin.query(`CREATE DATABASE ${ident(cfg.database)} OWNER ${ident(cfg.user)} ENCODING 'UTF8'`);
  } catch (error) {
    console.error(`  ✖ Could not create the database: ${error.message}`);
    process.exit(1);
  } finally {
    await admin.end().catch(() => {});
  }

  const second = await tryConnect(cfg);
  if (!second.ok) {
    console.error(`  ✖ Database was created but the app login still fails: ${second.error.message}`);
    process.exit(1);
  }
  console.log(`✔ PostgreSQL database "${cfg.database}" created and ready.`);
}

main().catch((e) => {
  console.error(e && e.message ? e.message : e);
  process.exit(1);
});
