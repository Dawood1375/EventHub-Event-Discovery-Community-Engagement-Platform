// Builds the CMS admin panel on first run, then starts Strapi.
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const run = (c) => { const r = spawnSync(c, { cwd: __dirname, stdio: 'inherit', shell: true }); if (r.status) process.exit(r.status); };
run('node ensure-db.js');
if (!fs.existsSync(path.join(__dirname, 'build', 'index.html'))) { console.log('Building the CMS admin panel (first run only)...'); run('npx strapi build'); }
run('npx strapi start');
