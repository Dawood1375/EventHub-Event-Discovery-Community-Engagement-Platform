#!/usr/bin/env node
/**
 * Wipes ALL EventHub data so the next `npm start` re-creates the tables with
 * fresh demo data. Stop the servers first.   Add --yes to skip the question.
 */
const fs = require('fs');
const path = require('path');
const readline = require('readline');
const backend = path.resolve(__dirname, '..', 'backend');
require(path.join(backend, 'node_modules', 'dotenv')).config({ path: path.join(backend, '.env') });

const confirm = () =>
  process.argv.includes('--yes')
    ? Promise.resolve(true)
    : new Promise((resolve) => {
        const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
        rl.question('This permanently deletes all EventHub data. Continue? (y/N) ', (a) => {
          rl.close();
          resolve(/^y(es)?$/i.test(a.trim()));
        });
      });

(async () => {
  if (!(await confirm())) return console.log('Cancelled.');

  if ((process.env.DATABASE_CLIENT || 'sqlite') === 'postgres') {
    const { Client } = require(path.join(backend, 'node_modules', 'pg'));
    const client = new Client({
      host: process.env.DATABASE_HOST || '127.0.0.1',
      port: Number(process.env.DATABASE_PORT || 5432),
      database: process.env.DATABASE_NAME || 'eventhub',
      user: process.env.DATABASE_USERNAME || 'eventhub_user',
      password: process.env.DATABASE_PASSWORD || 'eventhub_password',
    });
    await client.connect();
    await client.query('DROP OWNED BY CURRENT_USER CASCADE');
    await client.end();
    console.log('PostgreSQL data removed. Run "npm start" to re-create it with fresh demo data.');
  } else {
    fs.rmSync(path.join(backend, '.tmp'), { recursive: true, force: true });
    console.log('SQLite database removed. Run "npm start" to re-create it.');
  }
})().catch((e) => {
  console.error('Reset failed:', e.message);
  process.exit(1);
});
