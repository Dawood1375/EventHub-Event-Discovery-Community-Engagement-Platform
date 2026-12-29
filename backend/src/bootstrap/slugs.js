'use strict';

/**
 * Strapi 5 does NOT auto-generate required `uid` (slug) fields when content is
 * created through the REST API / Document Service (only the admin panel does).
 * This middleware fills in a unique, URL-safe slug from the title / name
 * whenever one isn't supplied.
 */

const SLUG_SOURCES = {
  'api::event.event': 'title',
  'api::category.category': 'name',
};

function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/&/g, ' and ')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-+|-+$)/g, '')
    .slice(0, 80) || 'item';
}

async function uniqueSlug(strapi, uid, base) {
  let candidate = base;
  let n = 2;
  // eslint-disable-next-line no-await-in-loop
  while (await strapi.db.query(uid).findOne({ where: { slug: candidate } })) {
    candidate = `${base}-${n++}`;
  }
  return candidate;
}

function registerSlugMiddleware(strapi) {
  strapi.documents.use(async (context, next) => {
    const sourceField = SLUG_SOURCES[context.uid];

    if (sourceField && context.action === 'create') {
      const data = context.params && context.params.data;
      if (data && !data.slug && data[sourceField]) {
        data.slug = await uniqueSlug(strapi, context.uid, slugify(data[sourceField]));
      }
    }

    return next();
  });
}

module.exports = { registerSlugMiddleware, slugify };
