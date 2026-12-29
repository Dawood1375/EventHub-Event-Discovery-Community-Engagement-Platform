# EventHub — Event Discovery & Community Engagement Platform

Next.js 16 (frontend) + Strapi 5 (backend). Final Year Project, Virtual University of Pakistan.

## Requirements
- **Node.js 20 or 22 LTS**
- **PostgreSQL 14+** installed and running (https://www.postgresql.org/download/, keep port 5432 and
  remember the password you set for the `postgres` user). No PostgreSQL? Run `docker compose up -d` instead.

## Run it

```bash
npm start
```

The first run installs dependencies, builds, and — once — asks for your PostgreSQL `postgres`
password so it can create the `eventhub` database and user (the password is not saved). It then
fills the tables with demo data and starts both servers. Later starts take seconds.

| What | Where |
|---|---|
| Web app | http://localhost:3000 |
| CMS panel | http://localhost:1337/admin |

Demo accounts: `ali.hassan@vu.edu.pk` (user) and `admin@eventhub.pk` (admin). Passwords are in your private `backend/.env`.

Other commands: `npm run dev` (hot reload), `npm run reset-data` (wipes the database for fresh demo data; stop servers first).

## Configuration
`backend/.env` and `frontend/.env.local` are already filled with generated secrets.
No third-party API keys are needed (maps use OpenStreetMap). If either file is deleted,
`npm start` regenerates it. Never publish these files.

Database settings are the `DATABASE_*` values in `backend/.env` (PostgreSQL, database `eventhub`).
Set `DATABASE_CLIENT=sqlite` there to use a zero-setup local file database instead.

## Deploying to production
1. Provision PostgreSQL 14+ (managed service or your own server, TLS on, not exposed publicly).
2. Copy `backend/.env.production.example` to `backend/.env` and `frontend/.env.production.example`
   to `frontend/.env.production`; fill in real, randomly generated secrets and your https URLs.
   Never reuse the development secrets or demo passwords.
3. Run `npm run check:prod` - it fails on placeholder/demo/insecure values.
4. Build and start: `cd backend && npx strapi build && NODE_ENV=production npx strapi start`, then
   `cd frontend && npx next build && npx next start` (behind an HTTPS reverse proxy; set `IS_PROXIED=true`).
5. Production never seeds demo accounts or data. Create categories as the CMS/web admin, and promote
   your first web-app admin by setting `app_role` to `admin` on a user in the CMS panel.
6. Back up the database regularly. Strapi creates/updates tables itself on start; take a backup before upgrades.

## Known limits (prototype)
Ticketing is display-only; event images are attached through the CMS panel; no email delivery.
