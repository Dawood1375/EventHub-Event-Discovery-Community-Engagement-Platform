'use strict';

/**
 * Extends the users-permissions plugin:
 *
 * 1. Guards the plugin's own user-management routes (list/get/update/delete a
 *    user) with global::is-admin, so "Manage Users" is restricted to
 *    app_role "admin". /auth/local, /auth/local/register and /users/me stay
 *    open to everyone.
 *
 * 2. Adds PUT /api/users/me so a logged-in user can edit their OWN display
 *    name - and nothing else (no role, email, blocked flag...).
 */
const { MAX_IMAGE_BYTES, isAllowedImage } = require('../../utils/image');

module.exports = (plugin) => {
  const guardedRoutes = ['/users', '/users/:id'];

  plugin.routes['content-api'].routes.forEach((route) => {
    if (guardedRoutes.includes(route.path) && ['GET', 'PUT', 'DELETE'].includes(route.method)) {
      route.config = route.config || {};
      route.config.policies = [...(route.config.policies || []), 'global::is-admin'];
    }
  });

  // Server-side sign-up rules (the frontend form checks the same things, but a
  // direct API call must not be able to bypass them).
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const originalAuth = plugin.controllers.auth;
  const wrapAuth = (auth) => {
    const register = auth.register;
    auth.register = async (ctx) => {
      const body = ctx.request.body || {};
      const email = String(body.email ?? '').trim();
      const password = String(body.password ?? '');
      const fullName = String(body.full_name ?? '').trim();

      if (!fullName) return ctx.badRequest('Full name is required');
      if (fullName.length < 2 || fullName.length > 100) return ctx.badRequest('Full name must be between 2 and 100 characters');
      if (!email || email.length > 254 || !EMAIL_RE.test(email)) return ctx.badRequest('Please enter a valid email address');
      if (password.length < 8 || password.length > 64) return ctx.badRequest('Password must be between 8 and 64 characters');
      if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return ctx.badRequest('Password must include at least one letter and one number');

      ctx.request.body = { ...body, email, full_name: fullName };
      return register(ctx);
    };
    return auth;
  };
  // Strapi exposes controllers either as factories ({ strapi }) => ({...}) or as plain objects.
  plugin.controllers.auth = typeof originalAuth === 'function' ? (deps) => wrapAuth(originalAuth(deps)) : wrapAuth(originalAuth);

  plugin.controllers.user.updateMe = async (ctx) => {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized();

    const fullName = String(ctx.request.body?.full_name ?? '').trim().slice(0, 100);
    if (fullName.length < 2) return ctx.badRequest('Please enter your name (at least 2 characters).');

    const data = { full_name: fullName };
    const { bio } = ctx.request.body;
    if (bio !== undefined) data.bio = String(bio ?? '').trim().slice(0, 500);

    await strapi.db.query(USER).update({ where: { id: user.id }, data });

    ctx.body = { id: user.id, ...data };
  };

  const USER = 'plugin::users-permissions.user';
  const findMe = (id) => strapi.db.query(USER).findOne({ where: { id }, populate: ['avatar'] });

  plugin.controllers.user.myProfile = async (ctx) => {
    if (!ctx.state.user) return ctx.unauthorized();
    const me = await findMe(ctx.state.user.id);
    ctx.body = { bio: me.bio || '', avatarUrl: me.avatar?.url || null };
  };

  plugin.controllers.user.uploadAvatar = async (ctx) => {
    if (!ctx.state.user) return ctx.unauthorized();
    const image = ctx.request.files?.image;
    if (!image || Array.isArray(image)) return ctx.badRequest('Choose one image');
    if (image.size > MAX_IMAGE_BYTES) return ctx.badRequest('Image must be 5 MB or smaller');
    if (!(await isAllowedImage(image))) return ctx.badRequest('Image must be a JPG, PNG or WebP file');

    const me = await findMe(ctx.state.user.id);
    const upload = strapi.plugin('upload').service('upload');
    const [file] = await upload.upload({ data: { ref: USER, refId: me.id, field: 'avatar' }, files: image });
    if (me.avatar) await upload.remove(me.avatar);
    ctx.body = { avatarUrl: file.url };
  };

  plugin.routes['content-api'].routes.unshift(
    { method: 'GET', path: '/users/me/profile', handler: 'user.myProfile', config: { prefix: '' } },
    { method: 'POST', path: '/users/me/avatar', handler: 'user.uploadAvatar', config: { prefix: '' } }
  );

  // Must come before '/users/:id' so "me" isn't treated as an id.
  plugin.routes['content-api'].routes.unshift({
    method: 'PUT',
    path: '/users/me',
    handler: 'user.updateMe',
    config: { prefix: '' },
  });

  return plugin;
};
