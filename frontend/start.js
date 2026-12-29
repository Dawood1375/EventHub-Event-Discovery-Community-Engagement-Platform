// Builds the web app if there is no production build yet, then starts it.
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const run = (c) => { const r = spawnSync(c, { cwd: __dirname, stdio: 'inherit', shell: true }); if (r.status) process.exit(r.status); };
if (!fs.existsSync(path.join(__dirname, '.next', 'BUILD_ID'))) { console.log('Building the web app (first run only)...'); run('npx next build'); }
run('npx next start');
