'use strict';

/**
 * category controller
 */

const { createCoreController } = require('@strapi/strapi').factories;
const { MAX_IMAGE_BYTES, isAllowedImage } = require('../../../utils/image');

const UID = 'api::category.category';

module.exports = createCoreController(UID, ({ strapi }) => ({
  async uploadImage(ctx) {
    const image = ctx.request.files?.image;
    if (!image || Array.isArray(image)) return ctx.badRequest('Choose one image');
    if (image.size > MAX_IMAGE_BYTES) return ctx.badRequest('Image must be 5 MB or smaller');
    if (!(await isAllowedImage(image))) return ctx.badRequest('Image must be a JPG, PNG or WebP file');

    const category = await strapi.db.query(UID).findOne({
      where: { documentId: ctx.params.documentId },
      populate: ['image'],
    });
    if (!category) return ctx.notFound('Category not found');

    const upload = strapi.plugin('upload').service('upload');
    const [file] = await upload.upload({
      data: { ref: UID, refId: category.id, field: 'image' },
      files: image,
    });
    // Delete the replaced picture only after the new one is saved.
    if (category.image) await upload.remove(category.image);

    ctx.body = { data: { url: file.url } };
  },
}));
