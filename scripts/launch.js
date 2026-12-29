#!/usr/bin/env node
/**
 * One-command launcher for EventHub.
 *
 *   npm start          install (first run) -> build if needed -> run both servers
 *   npm run dev        same, but with hot-reload dev servers
 *   npm run setup      only install + build, don't start
 *
 * Needs nothing but Node.js (no database server, no manual .env editing).
 * Uses only Node built-ins so it works before any `npm install`.
 */
const { spawn, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const http = require('http');
const net = require('net');
const { ensureEnv } = require('./ensure-env');

const root = path.resolve(__dirname, '..');
const backend = path.join(root, 'backend');
const frontend = path.join(root, 'frontend');
const args = process.argv.slice(2);
const DEV = args.includes('--dev');
const SETUP_ONLY = args.includes('--setup-only');
const isWin = process.platform === 'win32';

const c = (code, s) => (process.stdout.isTTY ? `\x1b[${code}m${s}\x1b[0m` : s);
const info = (m) => console.log(`${c('36', '▸')} ${m}`);
const ok = (m) => console.log(`${c('32', '✔')} ${m}`);
const fail = (m) => console.error(`${c('31', '✖')} ${m}`);

function checkNode() {
  const [major] = process.versions.node.split('.').map(Number);
  if (major < 18) {
    fail(`Node.js ${process.versions.node} is too old. Please install Node 20 or 22 LTS from https://nodejs.org`);
    process.exit(1);
  }
  if (major > 22) {
    console.log(
      c('33', `⚠ Node ${process.versions.node} detected. The backend (Strapi 5) officially supports Node 18-22; if anything fails, install Node 22 LTS.`)
    );
  }
}

function run(cmd, cwd, label) {
  info(label);
  const res = spawnSync(cmd, { cwd, stdio: 'inherit', shell: true, env: process.env });
  if (res.status !== 0) {
    fail(`"${cmd}" failed in ${path.relative(root, cwd) || '.'}`);
    process.exit(res.status || 1);
  }
}

function newestMtime(dir, skip = new Set(['node_modules', '.next', '.git', '.tmp', 'build', 'dist'])) {
  let newest = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) newest = Math.max(newest, newestMtime(full, skip));
    else newest = Math.max(newest, fs.statSync(full).mtimeMs);
  }
  return newest;
}

function portFree(port) {
  return new Promise((resolve) => {
    const s = net.createServer();
    s.once('error', () => resolve(false));
    s.once('listening', () => s.close(() => resolve(true)));
    s.listen(port, '0.0.0.0');
  });
}

function waitFor(url, timeoutMs = 180000) {
  const start = Date.now();
  return new Promise((resolve) => {
    const tick = () => {
      const req = http.get(url, (res) => {
        res.resume();
        resolve(true);
      });
      req.on('error', () => (Date.now() - start > timeoutMs ? resolve(false) : setTimeout(tick, 1000)));
      req.setTimeout(2000, () => req.destroy());
    };
    tick();
  });
}

function prepare() {
  if (ensureEnv()) ok('Generated .env files with fresh secrets');

  if (!fs.existsSync(path.join(backend, 'node_modules', '@strapi'))) {
    run('npm install --no-audit --no-fund', backend, 'Installing backend dependencies (first run only, a few minutes)...');
  }
  if (!fs.existsSync(path.join(frontend, 'node_modules', 'next'))) {
    run('npm install --no-audit --no-fund', frontend, 'Installing frontend dependencies (first run only)...');
  }

  run('node ensure-db.js', backend, 'Checking the PostgreSQL database...');

  if (!DEV) {
    if (!fs.existsSync(path.join(backend, 'build', 'index.html'))) {
      run('npx strapi build', backend, 'Building the CMS admin panel (first run only)...');
    }
    const buildId = path.join(frontend, '.next', 'BUILD_ID');
    const stale = !fs.existsSync(buildId) || newestMtime(frontend) > fs.statSync(buildId).mtimeMs;
    if (stale) run('npx next build', frontend, 'Building the web app (runs again automatically when you change the code)...');
  }
}

async function main() {
  checkNode();
  console.log(c('1', '\n  EventHub — Event Discovery & Community Engagement Platform\n'));
  prepare();
  if (SETUP_ONLY) {
    ok('Setup complete. Start the app with: npm start');
    return;
  }

  for (const [name, port] of [['backend', 1337], ['frontend', 3000]]) {
    if (!(await portFree(port))) {
      fail(`Port ${port} (${name}) is already in use. Close the other program using it (or an older EventHub window) and try again.`);
      process.exit(1);
    }
  }

  const children = [];
  const start = (name, cmd, cwd, color) => {
    const child = spawn(cmd, { cwd, shell: true, env: process.env, stdio: ['ignore', 'pipe', 'pipe'] });
    const prefix = c(color, `[${name}]`);
    const pipe = (stream, out) =>
      stream.on('data', (d) =>
        d.toString().split(/\r?\n/).filter(Boolean).forEach((line) => out.write(`${prefix} ${line}\n`))
      );
    pipe(child.stdout, process.stdout);
    pipe(child.stderr, process.stderr);
    child.on('exit', (code) => {
      if (!shuttingDown) {
        fail(`${name} stopped unexpectedly (exit code ${code}). See the messages above.`);
        shutdown(1);
      }
    });
    children.push(child);
  };

  let shuttingDown = false;
  const shutdown = (code = 0) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log('\nShutting down...');
    for (const ch of children) {
      try {
        if (isWin) spawnSync(`taskkill /pid ${ch.pid} /T /F`, { shell: true, stdio: 'ignore' });
        else ch.kill('SIGTERM');
      } catch {}
    }
    setTimeout(() => process.exit(code), 800);
  };
  process.on('SIGINT', () => shutdown(0));
  process.on('SIGTERM', () => shutdown(0));

  info('Starting backend (Strapi)...');
  start('backend', DEV ? 'npx strapi develop' : 'npx strapi start', backend, '35');

  const backendUp = await waitFor('http://localhost:1337/_health');
  if (!backendUp) {
    fail('The backend did not start within 3 minutes.');
    return shutdown(1);
  }
  ok('Backend is up');

  info('Starting web app (Next.js)...');
  start('web', DEV ? 'npx next dev' : 'npx next start', frontend, '34');

  const webUp = await waitFor('http://localhost:3000');
  if (!webUp) {
    fail('The web app did not start within 3 minutes.');
    return shutdown(1);
  }

  console.log(`
${c('32;1', '  ✔ EventHub is running!')}

    Web app      ${c('1', 'http://localhost:3000')}
    CMS panel    http://localhost:1337/admin

    Logins: see CMS_ADMIN_* and DEMO_*_PASSWORD in backend/.env

    Press Ctrl+C to stop.
`);
}

main().catch((e) => {
  fail(e && e.stack ? e.stack : String(e));
  process.exit(1);
});
