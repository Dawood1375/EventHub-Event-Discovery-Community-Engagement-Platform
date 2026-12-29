#!/usr/bin/env node
/**
 * Creates backend/.env and frontend/.env.local with freshly generated
 * secrets IF they don't exist yet. Never overwrites an existing file.
 * Uses only Node built-ins (no install needed).
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = path.resolve(__dirname, '..');
const password = () => `Aa1-${crypto.randomBytes(9).toString('hex')}`;
const b64 = (n = 16) => crypto.randomBytes(n).toString('base64');

function writeIfMissing(file, content) {
  if (fs.existsSync(file)) return false;
  fs.writeFileSync(file, content);
  console.log(`  created ${path.relative(root, file)}`);
  return true;
}

function ensureEnv() {
  const backendEnv = `# ---------------------------------------------------------------
# EventHub backend (Strapi) - auto-generated secrets.
# Keep this file private. Never commit it.
# ---------------------------------------------------------------

# Server
HOST=0.0.0.0
PORT=1337
PUBLIC_URL=http://localhost:1337

# Strapi secrets
APP_KEYS=${b64()},${b64()},${b64()},${b64()}
API_TOKEN_SALT=${b64()}
ADMIN_JWT_SECRET=${b64()}
TRANSFER_TOKEN_SALT=${b64()}
JWT_SECRET=${b64()}
ENCRYPTION_KEY=${b64()}

# Database: PostgreSQL. The database + user below are created automatically on
# first start (you'll be asked once for your PostgreSQL "postgres" admin password).
DATABASE_CLIENT=postgres
DATABASE_HOST=127.0.0.1
DATABASE_PORT=5432
DATABASE_NAME=eventhub
DATABASE_USERNAME=eventhub_user
DATABASE_PASSWORD=${crypto.randomBytes(12).toString('hex')}
DATABASE_SSL=false
# (Set DATABASE_CLIENT=sqlite to use a zero-setup local file database instead.)

# First-run setup (used only when the database is empty)
SEED_DEMO_DATA=true
# Strapi CMS panel login (http://localhost:1337/admin)
CMS_ADMIN_EMAIL=admin@eventhub.pk
CMS_ADMIN_PASSWORD=${password()}
# Passwords for the demo accounts created on an empty database
DEMO_USER_PASSWORD=${password()}
DEMO_ADMIN_PASSWORD=${password()}

# Disable Strapi telemetry/nag prompts
STRAPI_TELEMETRY_DISABLED=true
FLAG_NPS=false
FLAG_PROMOTE_EE=false
`;

  const frontendEnv = `# ---------------------------------------------------------------
# EventHub frontend (Next.js) - auto-generated secrets.
# Keep this file private. Never commit it.
# ---------------------------------------------------------------

# Where the browser reaches the Strapi API
NEXT_PUBLIC_STRAPI_URL=http://localhost:1337

# NextAuth
NEXTAUTH_SECRET=${b64(32)}
NEXTAUTH_URL=http://localhost:3000

NEXT_TELEMETRY_DISABLED=1
`;

  const a = writeIfMissing(path.join(root, 'backend', '.env'), backendEnv);
  const b = writeIfMissing(path.join(root, 'frontend', '.env.local'), frontendEnv);
  return a || b;
}

module.exports = { ensureEnv };

if (require.main === module) {
  const created = ensureEnv();
  if (!created) console.log('  env files already exist - nothing to do');
}
