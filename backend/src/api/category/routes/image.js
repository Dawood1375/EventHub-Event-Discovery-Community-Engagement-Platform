'use strict';

/** Admin-only upload of a category picture. */
module.exports = {
  routes: [
    {
      method: 'POST',
      path: '/categories/:documentId/image',
      handler: 'category.uploadImage',
      config: { policies: ['global::is-admin'] },
    },
  ],
};
