'use strict';

/**
 * bookmark controller
 *
 * TC-09 "Save / Bookmark Event": clicking the bookmark icon adds the
 * event to the user's saved list and the icon toggles state. Exposed
 * as a single toggle endpoint so the frontend doesn't need to track
 * whether a bookmark row already exists.
 */

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::bookmark.bookmark', ({ strapi }) => ({
  /** POST /api/bookmarks/toggle  body: { event: <id> } */
  async toggle(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('Please log in to save events.');

    const eventId = Number(ctx.request.body?.data?.event || ctx.request.body?.event);
    if (!Number.isInteger(eventId) || eventId <= 0) return ctx.badRequest('event is required');

    const event = await strapi.db.query('api::event.event').findOne({ where: { id: eventId } });
    if (!event || event.status !== 'approved') return ctx.notFound('Event not found');

    const existing = await strapi.db.query('api::bookmark.bookmark').findOne({
      where: { user: user.id, event: eventId },
    });

    if (existing) {
      await strapi.entityService.delete('api::bookmark.bookmark', existing.id);
      return this.transformResponse({ bookmarked: false });
    }

    const entity = await strapi.entityService.create('api::bookmark.bookmark', {
      data: { user: user.id, event: eventId },
    });
    const sanitized = await this.sanitizeOutput(entity, ctx);
    return this.transformResponse({ bookmarked: true, bookmark: sanitized });
  },

  /** GET /api/bookmarks/mine */
  async mine(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized();

    const entities = await strapi.entityService.findMany('api::bookmark.bookmark', {
      filters: { user: user.id },
      populate: { event: { populate: ['category', 'venue'] } },
      sort: { createdAt: 'desc' },
    });

    const sanitized = await this.sanitizeOutput(entities, ctx);
    return this.transformResponse(sanitized);
  },
}));
