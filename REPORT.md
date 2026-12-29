# EventHub integration report

## Root cause
The redesign did not use your Strapi backend. With the default URL (`http://localhost:1337`) it switched to an in-memory mock API (`mockStore.ts` plus Next.js `/api` routes). Data and accounts were lost on restart.

## Fixed
- Login, registration and all API calls go to Strapi again (`lib/api/client.ts`, `lib/auth.ts`).
- The homepage no longer reads mock data.
- `npm start` / `npm run dev` start both backend and frontend again.
- `/categories` crashed: a server component called a client function.
- Art & Culture and Food & Drink cover images did not show: slug mismatch.
- `gsap` added to the restored lockfile.
- Hydration warning from browser extensions (Grammarly) on `<body>` (`app/layout.tsx`).

Backend `src/` is identical to your original. The database schema is unchanged.

## Run
Requires Node 18-22 (tested on 22) and PostgreSQL (tested on 16).

    npm start        # installs, creates .env files, sets up DB, builds, runs both
    npm run dev      # hot reload (tested on Linux)

Web: http://localhost:3000. CMS: http://localhost:1337/admin.

Manual install and run:

    node scripts/ensure-env.js
    cd backend && npm install && node ensure-db.js && npx strapi build && npm run develop
    cd frontend && npm install && npm run build && npx next start      # second terminal

No PostgreSQL: set `DATABASE_CLIENT=sqlite` in `backend/.env`.
Tables are created on first start. No migration is needed. Demo data is seeded into an empty database.

## Environment variables
`scripts/ensure-env.js` generates them with random secrets. See `backend/.env.example` and `frontend/.env.local.example`.
- Frontend: `NEXT_PUBLIC_STRAPI_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`; optional `STRAPI_INTERNAL_URL`.
- Backend: `APP_KEYS`, `API_TOKEN_SALT`, `ADMIN_JWT_SECRET`, `TRANSFER_TOKEN_SALT`, `JWT_SECRET`, `ENCRYPTION_KEY`, `DATABASE_*`, `CMS_ADMIN_*`, `SEED_DEMO_DATA`.

## Test results (Linux, headless Chromium, PostgreSQL, production build)
Passed: homepage data, protected routes, registration, login, wrong password, logout, session after reload, non-admin blocked from admin, RSVP, RSVP cancel, bookmark, dashboard, event submission, profile name update, review, search, category filter, map container, admin approve, reject, feature toggle, category create/delete, user list and block/unblock, analytics and featured pages, categories page, theme persistence, mobile menu, no horizontal overflow at 375px (home, login, register).
Event update and delete passed through the Strapi CMS API, not through the CMS screens.

Not verified: Windows/macOS, admin role change, map tiles (no external network), visual quality of GSAP animations, deployment/Docker.

Open observation: during login the browser logs a 404 for `/dashboard?_rsc=...`. Navigation still works. Cause not investigated.

## Known limits
- The original web app has no screen to edit or delete events. Use the Strapi CMS. I did not invent one.
- Demo passwords now come from `backend/.env`. Databases created earlier keep the old ones: change them, and set `SEED_DEMO_DATA=false` before any public deployment.

## Files (compared with the redesigned project)
Also removed: the `.aistudio/` folder.

### Created
- `backend/.env.example`
- `backend/.env.production.example`
- `backend/.strapi-updater.json`
- `backend/package-lock.json`
- `frontend/.env.local.example`
- `frontend/.env.production.example`
- `frontend/lib/categoryCovers.ts`
- `frontend/package-lock.json`

### Modified
- `frontend/app/layout.tsx`
- `frontend/app/page.tsx`
- `frontend/components/categories/CategoryCard.tsx`
- `frontend/components/events/EventCover.tsx`
- `frontend/lib/api/client.ts`
- `frontend/lib/auth.ts`
- `frontend/next-env.d.ts`
- `frontend/next.config.js`
- `frontend/package.json`
- `package.json`

### Removed
- `.env.example`
- `bun.lock`
- `frontend/app/api/auth/local/register/route.ts`
- `frontend/app/api/auth/local/route.ts`
- `frontend/app/api/bookmarks/mine/route.ts`
- `frontend/app/api/bookmarks/toggle/route.ts`
- `frontend/app/api/categories/[documentId]/route.ts`
- `frontend/app/api/categories/route.ts`
- `frontend/app/api/events/[slug]/approve/route.ts`
- `frontend/app/api/events/[slug]/reject/route.ts`
- `frontend/app/api/events/[slug]/route.ts`
- `frontend/app/api/events/[slug]/toggle-featured/route.ts`
- `frontend/app/api/events/my-submissions/route.ts`
- `frontend/app/api/events/route.ts`
- `frontend/app/api/events/submit/route.ts`
- `frontend/app/api/organizers/route.ts`
- `frontend/app/api/reviews/route.ts`
- `frontend/app/api/rsvps/[id]/cancel/route.ts`
- `frontend/app/api/rsvps/mine/route.ts`
- `frontend/app/api/rsvps/route.ts`
- `frontend/app/api/users/[id]/route.ts`
- `frontend/app/api/users/me/route.ts`
- `frontend/app/api/users/route.ts`
- `frontend/app/api/venues/route.ts`
- `frontend/lib/mockStore.ts`
- `frontend/tsconfig.tsbuildinfo`
- `public/assets/aistudio/image_8432cab2.png`
- `src/assets/images/cover_art_1798276061829.jpg`
- `src/assets/images/cover_community_1798276060924.jpg`
- `src/assets/images/cover_food_1798276060820.jpg`
- `src/assets/images/cover_music_1798276059460.jpg`
- `src/assets/images/cover_sports_1798276057353.jpg`
- `src/assets/images/cover_technology_1798276060646.jpg`
