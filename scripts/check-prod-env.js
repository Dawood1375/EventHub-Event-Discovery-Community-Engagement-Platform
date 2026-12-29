#!/usr/bin/env node
/**
 * Pre-deploy sanity check:  npm run check:prod
 * Reads backend/.env and frontend/.env.production (or .env.local) and fails on
 * placeholder / demo / insecure values. Prints problems only - never secrets.
 */
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');

function load(file) {
  if (!fs.existsSync(file)) return null;
  const out = {};
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
  return out;
}

const problems = [];
const bad = (msg) => problems.push(msg);
const weak = (v) => !v || /generated-automatically|^<.*>$|changeme/i.test(v) || v.length < 16;

const be = load(path.join(root, 'backend', '.env'));
const fe = load(path.join(root, 'frontend', '.env.production')) || load(path.join(root, 'frontend', '.env.local'));

if (!be) bad('backend/.env is missing');
else {
  if (be.NODE_ENV !== 'production') bad('backend: NODE_ENV must be "production"');
  for (const k of ['API_TOKEN_SALT', 'ADMIN_JWT_SECRET', 'TRANSFER_TOKEN_SALT', 'JWT_SECRET', 'ENCRYPTION_KEY', 'DATABASE_PASSWORD'])
    if (weak(be[k])) bad(`backend: ${k} is missing, a placeholder or shorter than 16 chars`);
  if (!be.APP_KEYS || be.APP_KEYS.split(',').length < 2 || weak(be.APP_KEYS)) bad('backend: APP_KEYS needs several random keys');
  if (be.DATABASE_CLIENT !== 'postgres') bad('backend: DATABASE_CLIENT must be "postgres"');
  if (/localhost|127\.0\.0\.1/.test(be.DATABASE_HOST || '') === false && be.DATABASE_SSL !== 'true') bad('backend: DATABASE_SSL should be true for a remote database');
  if (be.SEED_DEMO_DATA === 'true') bad('backend: SEED_DEMO_DATA must not be "true" (creates known demo passwords)');
  if (!be.PUBLIC_URL || !/^https:\/\//.test(be.PUBLIC_URL)) bad('backend: PUBLIC_URL must be an https:// URL');
  if (!be.CORS_ORIGINS || !/^https:\/\//.test(be.CORS_ORIGINS)) bad('backend: CORS_ORIGINS must list your https:// frontend origin');
  if (!be.CMS_ADMIN_PASSWORD || be.CMS_ADMIN_PASSWORD === 'Admin@1234' || be.CMS_ADMIN_PASSWORD.length < 12) bad('backend: CMS_ADMIN_PASSWORD must be 12+ chars and not the demo one');
}
if (!fe) bad('frontend/.env.production (or .env.local) is missing');
else {
  if (weak(fe.NEXTAUTH_SECRET)) bad('frontend: NEXTAUTH_SECRET is missing or a placeholder');
  if (!/^https:\/\//.test(fe.NEXTAUTH_URL || '')) bad('frontend: NEXTAUTH_URL must be an https:// URL');
  if (!/^https:\/\//.test(fe.NEXT_PUBLIC_STRAPI_URL || '')) bad('frontend: NEXT_PUBLIC_STRAPI_URL must be an https:// URL');
  if (fe.NEXT_PUBLIC_SHOW_DEMO_LOGIN !== 'false') bad('frontend: set NEXT_PUBLIC_SHOW_DEMO_LOGIN=false');
}

if (problems.length) {
  console.error('Not ready for production:\n' + problems.map((p) => '  - ' + p).join('\n'));
  process.exit(1);
}
console.log('Production environment looks OK.');
