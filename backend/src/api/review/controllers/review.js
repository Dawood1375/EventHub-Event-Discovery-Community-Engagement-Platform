'use strict';

/**
 * review controller
 *
 * Design Document ERD note: "a user may leave at most one review per
 * attended event." "Attended" is operationalized here as having a
 * confirmed RSVP for that event - matches TC-10's precondition
 * ("User has RSVP'd to the event").
 *
 * Reviews are returned in a deliberately minimal public shape. Strapi's
 * generic output sanitizer removes the `user` relation for public callers,
 * which would leave reviews without an author, so the author's display
 * name (and nothing else - never the email) is attached explicitly here.
 */

const { createCoreController } = require('@strapi/strapi').factories;

const toPublicReview = (review, user) => {
  const author = user || review.user || null;
  return {
    id: review.id,
    documentId: review.documentId,
    rating: review.rating,
    comment: review.comment,
    createdAt: review.createdAt,
    user: author
      ? { id: author.id, full_name: author.full_name || null, username: author.username }
      : { id: 0, full_name: 'Attendee', username: 'attendee' },
  };
};

module.exports = createCoreController('api::review.review', ({ strapi }) => ({
  /** GET /api/reviews  (public) */
  async find(ctx) {
    await this.validateQuery(ctx);
    const query = await this.sanitizeQuery(ctx);

    const { results, pagination } = await strapi.service('api::review.review').find({
      ...query,
      populate: { user: { fields: ['full_name', 'username'] } },
    });

    return { data: results.map((r) => toPublicReview(r)), meta: { pagination } };
  },

  /** POST /api/reviews  body: { event, rating, comment } */
  async create(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('Please log in to leave a review.');

    const body = ctx.request.body?.data || ctx.request.body;
    const event = Number(body?.event);
    const rating = Number(body?.rating);
    const comment = String(body?.comment ?? '').trim();

    if (!Number.isInteger(event) || event <= 0) return ctx.badRequest('event is required');
    if (!body?.rating) return ctx.badRequest('Please select a star rating');
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return ctx.badRequest('Rating must be a whole number between 1 and 5');
    if (comment.length > 1000) return ctx.badRequest('Comment must be at most 1000 characters');

    const eventRow = await strapi.db.query('api::event.event').findOne({ where: { id: event } });
    if (!eventRow || eventRow.status !== 'approved') return ctx.notFound('Event not found');

    const rsvp = await strapi.db.query('api::rsvp.rsvp').findOne({
      where: { user: user.id, event, status: 'confirmed' },
    });
    if (!rsvp) {
      return ctx.forbidden("You can only review events you have RSVP'd to.");
    }

    const existingReview = await strapi.db.query('api::review.review').findOne({
      where: { user: user.id, event },
    });
    if (existingReview) {
      return ctx.badRequest('You have already reviewed this event.');
    }

    const entity = await strapi.entityService.create('api::review.review', {
      data: { user: user.id, event, rating, comment },
    });

    return { data: toPublicReview(entity, user), meta: {} };
  },
}));
