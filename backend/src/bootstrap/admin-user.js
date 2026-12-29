'use strict';

/**
 * Creates the Strapi CMS Super Admin (http://localhost:1337/admin) on the
 * very first start so nobody has to fill in the registration screen.
 * Credentials come from CMS_ADMIN_EMAIL / CMS_ADMIN_PASSWORD in .env.
 */
async function ensureSuperAdmin(strapi) {
  const email = process.env.CMS_ADMIN_EMAIL;
  const password = process.env.CMS_ADMIN_PASSWORD;
  if (!email || !password) return;
  if (process.env.NODE_ENV === 'production' && (password === 'Admin@1234' || password.length < 12)) {
    strapi.log.warn('EventHub: CMS admin NOT created - set a CMS_ADMIN_PASSWORD of 12+ characters (not the demo one).');
    return;
  }

  const hasAdmin = await strapi.service('admin::user').exists();
  if (hasAdmin) return;

  const superAdminRole = await strapi.service('admin::role').getSuperAdmin();
  if (!superAdminRole) return;

  await strapi.service('admin::user').create({
    email,
    firstname: 'EventHub',
    lastname: 'Admin',
    password,
    isActive: true,
    registrationToken: null,
    roles: [superAdminRole.id],
  });

  strapi.log.info(`EventHub: CMS super admin created (${email}).`);
}

module.exports = { ensureSuperAdmin };
