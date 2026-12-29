'use strict';

/** Run one import now:  npm run import:events */

const { createStrapi, compileStrapi } = require('@strapi/strapi');
const { importEvents } = require('../src/import/serpapi');

(async () => {
  const strapi = await createStrapi(await compileStrapi()).load();
  try {
    await importEvents(strapi);
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  } finally {
    await strapi.destroy();
  }
  process.exit();
})();
