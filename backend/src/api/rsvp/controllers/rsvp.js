'use strict';

/**
 * rsvp controller
 *
 * UC-03 "RSVP for Event" / TC-07 / TC-08: only a logged-in Registered
 * User may RSVP; a guest attempting to RSVP must be redirected to
 * login (enforced on the frontend - this endpoint simply 401s a guest).
 * RSVPing twice re-confirms an existing (possibly cancelled) RSVP
 * instead of creating a duplicate row.
 */

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::rsvp.rsvp', ({ strapi }) => ({
  /** POST /api/rsvps  body: { event: <id> } */
  async create(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('Please log in to RSVP for this event.');

    const eventId = Number(ctx.request.body?.data?.event || ctx.request.body?.event);
    if (!Number.isInteger(eventId) || eventId <= 0) return ctx.badRequest('event is required');

    const event = await strapi.db.query('api::event.event').findOne({ where: { id: eventId } });
    if (!event || event.status !== 'approved') return ctx.notFound('Event not found');
    if (new Date(event.date_time).getTime() < Date.now()) return ctx.badRequest('This event has already taken place.');

    const existing = await strapi.db.query('api::rsvp.rsvp').findOne({
      where: { user: user.id, event: eventId },
    });

    let entity;
    if (existing) {
      entity = await strapi.entityService.update('api::rsvp.rsvp', existing.id, {
        data: { status: 'confirmed' },
      });
    } else {
      entity = await strapi.entityService.create('api::rsvp.rsvp', {
        data: { user: user.id, event: eventId, status: 'confirmed' },
      });
    }

    const sanitized = await this.sanitizeOutput(entity, ctx);
    return this.transformResponse(sanitized);
  },

  /** PUT /api/rsvps/:id/cancel */
  async cancel(ctx) {
    const user = ctx.state.user;
    const { id } = ctx.params;
    if (!user) return ctx.unauthorized();

    const existing = await strapi.entityService.findOne('api::rsvp.rsvp', id, {
      populate: ['user'],
    });
    if (!existing || existing.user?.id !== user.id) return ctx.notFound();

    const entity = await strapi.entityService.update('api::rsvp.rsvp', id, {
      data: { status: 'cancelled' },
    });
    const sanitized = await this.sanitizeOutput(entity, ctx);
    return this.transformResponse(sanitized);
  },

  /** GET /api/rsvps/mine - all confirmed RSVPs for the dashboard */
  async mine(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized();

    const entities = await strapi.entityService.findMany('api::rsvp.rsvp', {
      filters: { user: user.id, status: 'confirmed' },
      populate: { event: { populate: ['category', 'venue'] } },
      sort: { createdAt: 'desc' },
    });

    const sanitized = await this.sanitizeOutput(entities, ctx);
    return this.transformResponse(sanitized);
  },
}));
