'use strict';

/**
 * review router - standard CRUD; the ownership/RSVP-gating business
 * rule lives in the controller's create() override.
 */

const { createCoreRouter } = require('@strapi/strapi').factories;

module.exports = createCoreRouter('api::review.review');
