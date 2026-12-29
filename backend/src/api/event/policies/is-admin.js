'use strict';

/**
 * Guards the approve / reject / toggle-featured routes so only a user
 * whose app-level role is "admin" can moderate events, per the SRS
 * (Administrator: "Manage events... Approve submitted events").
 *
 * The user's app_role is set on the users-permissions user (see the
 * lifecycle in src/extensions/users-permissions) and mirrored onto the
 * JWT/session by the frontend at login.
 */
module.exports = async (policyContext, config, { strapi }) => {
  const user = policyContext.state.user;

  if (!user) {
    return false;
  }

  if (user.app_role === 'admin') {
    return true;
  }

  return false;
};
