'use strict';

const { ensurePermissions } = require('./bootstrap/permissions');
const { ensureSuperAdmin } = require('./bootstrap/admin-user');
const { seedDemoData } = require('./bootstrap/seed');
const { registerSlugMiddleware } = require('./bootstrap/slugs');

/**
 * Strapi global entry point.
 *
 * `bootstrap` runs on every server start and is idempotent:
 *   1. grants the API permissions the app needs,
 *   2. creates the CMS super admin if none exists,
 *   3. seeds demo data if (and only if) the database is empty.
 */
module.exports = {
  register({ strapi }) {
    registerSlugMiddleware(strapi);
  },

  async bootstrap({ strapi }) {
    await ensurePermissions(strapi);
    await ensureSuperAdmin(strapi);
    await seedDemoData(strapi);
  },
};
