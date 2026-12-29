'use strict';

/**
 * category router
 *
 * Reading categories is public. Creating / updating / deleting them is
 * restricted to app_role "admin" via the global::is-admin policy
 * (the Authenticated role holds the permission, the policy narrows it).
 */

const { createCoreRouter } = require('@strapi/strapi').factories;

module.exports = createCoreRouter('api::category.category', {
  config: {
    create: { policies: ['global::is-admin'] },
    update: { policies: ['global::is-admin'] },
    delete: { policies: ['global::is-admin'] },
  },
});
