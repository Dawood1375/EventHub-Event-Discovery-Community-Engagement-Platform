'use strict';

/**
 * event controller
 *
 * Extends the core CRUD controller with the actions the SRS/Design
 * Document call for beyond plain create/read/update/delete:
 *   - submit         (Registered User submits a new event -> status "pending")
 *   - approve/reject (Administrator moderates a pending event)
 *   - toggleFeatured (Administrator curates the homepage Featured Events section)
 *   - mySubmissions  (Registered User's own submitted events + status, for the dashboard)
 *
 * find/findOne are overridden so unauthenticated/non-admin users only ever
 * see status = "approved" events (pending/rejected must never leak onto
 * the public site).
 */

const { createCoreController } = require('@strapi/strapi').factories;
const { MAX_IMAGE_BYTES, isAllowedImage } = require('../../../utils/image');

module.exports = createCoreController('api::event.event', ({ strapi }) => ({
  async find(ctx) {
    const isAdmin = ctx.state.user?.app_role === 'admin';

    if (!isAdmin) {
      ctx.query = {
        ...ctx.query,
        filters: {
          ...(ctx.query.filters || {}),
          status: 'approved',
        },
      };
    }

    return super.find(ctx);
  },

  async findOne(ctx) {
    const { id } = ctx.params;
    const isAdmin = ctx.state.user?.app_role === 'admin';

    const entity = await strapi.db.query('api::event.event').findOne({
      where: { $or: [{ id: Number(id) || 0 }, { slug: id }, { documentId: id }] },
      populate: {
        category: true,
        venue: true,
        organizer: true,
        images: true,
        // Never expose more than a display name of the submitter publicly.
        submitted_by: { select: ['id', 'full_name', 'username', 'email'] },
      },
    });

    if (!entity) return ctx.notFound();

    const isOwner = ctx.state.user && entity.submitted_by?.id === ctx.state.user.id;

    if (entity.status !== 'approved' && !isAdmin && !isOwner) {
      return ctx.notFound();
    }

    // Only admins and the owner may see the submitter's email.
    if (entity.submitted_by && !isAdmin && !isOwner) {
      delete entity.submitted_by.email;
    }

    const sanitized = await this.sanitizeOutput(entity, ctx);
    return this.transformResponse(sanitized);
  },

  /**
   * POST /api/events/submit
   * Always forced to status "pending" and submitted_by = the
   * authenticated user, regardless of what the client sends
   * (Fig 7.3 "Submit New Event", TC-11).
   */
  /** Admin delete (route is policy-guarded). Removes rows that would be left pointing at nothing. */
  async delete(ctx) {
    for (const uid of ['api::rsvp.rsvp', 'api::bookmark.bookmark', 'api::review.review']) {
      const rows = await strapi.db.query(uid).findMany({ where: { event: { documentId: ctx.params.id } } });
      for (const row of rows) await strapi.db.query(uid).delete({ where: { id: row.id } });
    }
    return super.delete(ctx);
  },

  async submit(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('You must be logged in to submit an event.');

    let body = ctx.request.body?.data || ctx.request.body || {};
    // With an image the request is multipart and `data` arrives as a JSON string.
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body) || {};
      } catch {
        return ctx.badRequest('Invalid event data');
      }
    }

    const image = ctx.request.files?.image;
    if (image) {
      if (Array.isArray(image)) return ctx.badRequest('Only one image is allowed');
      if (image.size > MAX_IMAGE_BYTES) return ctx.badRequest('Image must be 5 MB or smaller');
      if (!(await isAllowedImage(image))) return ctx.badRequest('Image must be a JPG, PNG or WebP file');
    }

    // Only these fields are accepted from the client (no mass-assignment of slug,
    // rejection_reason, images, ... ); status / featured / owner are forced below.
    const title = String(body.title ?? '').trim();
    const fullDescription = String(body.full_description ?? '').trim();
    const shortDescription = String(body.short_description ?? fullDescription).trim().slice(0, 255);
    const dateTime = new Date(body.date_time);
    const price = body.ticket_price === undefined || body.ticket_price === null || body.ticket_price === '' ? 0 : Number(body.ticket_price);
    const categoryId = Number(body.category);
    const venueId = Number(body.venue);
    const organizerId = Number(body.organizer);

    if (!title) return ctx.badRequest('Event title is required');
    if (title.length < 3 || title.length > 150) return ctx.badRequest('Event title must be between 3 and 150 characters');
    if (fullDescription.length < 20) return ctx.badRequest('Event description must be at least 20 characters');
    if (fullDescription.length > 5000) return ctx.badRequest('Event description must be at most 5000 characters');
    if (!body.date_time || Number.isNaN(dateTime.getTime())) return ctx.badRequest('A valid event date and time is required');
    if (dateTime.getTime() <= Date.now()) return ctx.badRequest('Event date and time must be in the future');
    if (!Number.isFinite(price) || price < 0 || price > 1000000) return ctx.badRequest('Ticket price must be a number between 0 and 1,000,000');
    if (!Number.isInteger(categoryId) || categoryId <= 0) return ctx.badRequest('Please select a category');
    if (!Number.isInteger(venueId) || venueId <= 0) return ctx.badRequest('A venue is required');
    if (!Number.isInteger(organizerId) || organizerId <= 0) return ctx.badRequest('An organizer is required');

    const [category, venue, organizer] = await Promise.all([
      strapi.db.query('api::category.category').findOne({ where: { id: categoryId } }),
      strapi.db.query('api::venue.venue').findOne({ where: { id: venueId } }),
      strapi.db.query('api::organizer.organizer').findOne({ where: { id: organizerId } }),
    ]);
    if (!category) return ctx.badRequest('The selected category does not exist');
    if (!venue) return ctx.badRequest('The selected venue does not exist');
    if (!organizer) return ctx.badRequest('The selected organizer does not exist');

    const entity = await strapi.entityService.create('api::event.event', {
      data: {
        title,
        short_description: shortDescription,
        full_description: fullDescription,
        date_time: dateTime.toISOString(),
        ticket_price: price,
        category: categoryId,
        venue: venueId,
        organizer: organizerId,
        status: 'pending',
        is_featured: false,
        submitted_by: user.id,
      },
    });

    if (image) {
      try {
        await strapi.plugin('upload').service('upload').upload({
          data: { ref: 'api::event.event', refId: entity.id, field: 'images' },
          files: image,
        });
      } catch (err) {
        // Do not keep a half-submitted event: the user will retry.
        await strapi.entityService.delete('api::event.event', entity.id);
        throw err;
      }
    }

    const sanitized = await this.sanitizeOutput(entity, ctx);
    return this.transformResponse(sanitized);
  },

  /** PUT /api/events/:id/approve  (TC-12) */
  async approve(ctx) {
    const { id } = ctx.params;
    const existing = await strapi.entityService.findOne('api::event.event', id);
    if (!existing) return ctx.notFound('Event not found');
    const entity = await strapi.entityService.update('api::event.event', id, {
      data: { status: 'approved', rejection_reason: null },
    });
    const sanitized = await this.sanitizeOutput(entity, ctx);
    return this.transformResponse(sanitized);
  },

  /** PUT /api/events/:id/reject  body: { reason? }  (TC-13) */
  async reject(ctx) {
    const { id } = ctx.params;
    const reason = String(ctx.request.body?.reason ?? '').trim();
    if (reason.length > 500) return ctx.badRequest('Rejection reason must be at most 500 characters');
    const existing = await strapi.entityService.findOne('api::event.event', id);
    if (!existing) return ctx.notFound('Event not found');
    const entity = await strapi.entityService.update('api::event.event', id, {
      data: { status: 'rejected', rejection_reason: reason || null, is_featured: false },
    });
    const sanitized = await this.sanitizeOutput(entity, ctx);
    return this.transformResponse(sanitized);
  },

  /** PUT /api/events/:id/toggle-featured  (TC-14) */
  async toggleFeatured(ctx) {
    const { id } = ctx.params;
    const current = await strapi.entityService.findOne('api::event.event', id);
    if (!current) return ctx.notFound('Event not found');
    if (current.status !== 'approved' && !current.is_featured) {
      return ctx.badRequest('Only approved events can be featured.');
    }

    const entity = await strapi.entityService.update('api::event.event', id, {
      data: { is_featured: !current.is_featured },
    });
    const sanitized = await this.sanitizeOutput(entity, ctx);
    return this.transformResponse(sanitized);
  },

  /** GET /api/events/my-submissions */
  async mySubmissions(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized();

    const entities = await strapi.entityService.findMany('api::event.event', {
      filters: { submitted_by: user.id },
      populate: ['category', 'venue'],
      sort: { createdAt: 'desc' },
    });

    const sanitized = await this.sanitizeOutput(entities, ctx);
    return this.transformResponse(sanitized);
  },
}));
