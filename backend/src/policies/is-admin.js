'use strict';

/**
 * Same check as src/api/event/policies/is-admin.js, exposed globally
 * (global::is-admin) so it can also guard the users-permissions
 * plugin's own routes (see src/extensions/users-permissions/strapi-server.js),
 * which is how /api/users (list/update/delete users) is restricted to
 * Administrators for the SRS's "Manage Users" admin capability.
 */
module.exports = async (policyContext, config, { strapi }) => {
  const user = policyContext.state.user;
  return !!user && user.app_role === 'admin';
};
