'use strict';

/**
 * event router
 *
 * Core CRUD routes (find/findOne/create/update/delete) plus the custom
 * moderation-workflow endpoints. Custom routes are registered before the
 * core router export so Strapi doesn't swallow them behind /:id.
 */

const { createCoreRouter } = require('@strapi/strapi').factories;

const customRouter = (innerRouter, extraRoutes = []) => {
  let routes;
  return {
    get prefix() {
      return innerRouter.prefix;
    },
    get routes() {
      // Custom routes MUST come first, otherwise the core GET /:id route swallows
      // paths such as /mine and /my-submissions.
      if (!routes) routes = extraRoutes.concat(innerRouter.routes);
      return routes;
    },
  };
};

const customRoutes = [
  {
    method: 'POST',
    path: '/events/submit',
    handler: 'event.submit',
    config: { policies: [] },
  },
  {
    method: 'GET',
    path: '/events/my-submissions',
    handler: 'event.mySubmissions',
    config: { policies: [] },
  },
  {
    method: 'PUT',
    path: '/events/:id/approve',
    handler: 'event.approve',
    config: { policies: ['api::event.is-admin'] },
  },
  {
    method: 'PUT',
    path: '/events/:id/reject',
    handler: 'event.reject',
    config: { policies: ['api::event.is-admin'] },
  },
  {
    method: 'PUT',
    path: '/events/:id/toggle-featured',
    handler: 'event.toggleFeatured',
    config: { policies: ['api::event.is-admin'] },
  },
];

module.exports = customRouter(createCoreRouter('api::event.event', {
  config: {
    create: { policies: ['api::event.is-admin'] },
    update: { policies: ['api::event.is-admin'] },
    delete: { policies: ['api::event.is-admin'] },
  },
}), customRoutes);
