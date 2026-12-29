'use strict';

/**
 * Grants the Public / Authenticated users-permissions roles access to the
 * API actions EventHub needs, so a fresh start is immediately usable
 * without clicking through Settings > Users & Permissions > Roles.
 *
 * Strapi 5 action ids have the form  <content-type uid>.<action>,
 * e.g. "api::event.event.find" (note the repeated "event"). A row in the
 * permission table means "granted" (there is no `enabled` flag in v5).
 *
 * Admin-only actions (approve / reject / feature / category + user
 * management) are granted to the Authenticated role here but are
 * ALWAYS narrowed to app_role === "admin" by the `global::is-admin`
 * policy attached on their routes.
 */

const PUBLIC_PERMISSIONS = {
  'api::event.event': ['find', 'findOne'],
  'api::category.category': ['find', 'findOne'],
  'api::venue.venue': ['find', 'findOne'],
  'api::organizer.organizer': ['find', 'findOne'],
  'api::review.review': ['find', 'findOne'],
};

const AUTHENTICATED_PERMISSIONS = {
  'api::event.event': [
    'find',
    'findOne',
    'submit',
    'mySubmissions',
    // admin-only (policy guarded)
    'approve',
    'reject',
    'toggleFeatured',
    'update',
    'delete',
  ],
  'api::category.category': [
    'find',
    'findOne',
    // admin-only (policy guarded)
    'create',
    'update',
    'delete',
    'uploadImage',
  ],
  // create is needed because the "Submit New Event" form lets a Registered
  // User enter a free-text venue / organizer, created just before the event.
  'api::venue.venue': ['find', 'findOne', 'create'],
  'api::organizer.organizer': ['find', 'findOne', 'create'],
  'api::rsvp.rsvp': ['create', 'mine', 'cancel'],
  'api::review.review': ['find', 'findOne', 'create'],
  'api::bookmark.bookmark': ['toggle', 'mine'],
  // admin-only (policy guarded in src/extensions/users-permissions)
  'plugin::users-permissions.user': ['find', 'findOne', 'update', 'updateMe', 'myProfile', 'uploadAvatar'],
  'plugin::users-permissions.auth': ['changePassword'],
};

async function grant(strapi, roleType, map) {
  const role = await strapi.db.query('plugin::users-permissions.role').findOne({
    where: { type: roleType },
  });
  if (!role) {
    strapi.log.warn(`EventHub: role "${roleType}" not found - permissions not granted.`);
    return;
  }

  const permissionQuery = strapi.db.query('plugin::users-permissions.permission');

  for (const [uid, actions] of Object.entries(map)) {
    for (const action of actions) {
      const actionId = `${uid}.${action}`;
      const existing = await permissionQuery.findOne({ where: { action: actionId, role: role.id } });
      if (!existing) {
        await permissionQuery.create({ data: { action: actionId, role: role.id } });
      }
    }
  }
}

async function ensurePermissions(strapi) {
  await grant(strapi, 'public', PUBLIC_PERMISSIONS);
  await grant(strapi, 'authenticated', AUTHENTICATED_PERMISSIONS);
  strapi.log.info('EventHub: Public/Authenticated API permissions ensured.');
}

module.exports = { ensurePermissions };
