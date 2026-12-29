'use strict';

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
  { method: 'POST', path: '/bookmarks/toggle', handler: 'bookmark.toggle', config: { policies: [] } },
  { method: 'GET', path: '/bookmarks/mine', handler: 'bookmark.mine', config: { policies: [] } },
];

module.exports = customRouter(createCoreRouter('api::bookmark.bookmark'), customRoutes);
