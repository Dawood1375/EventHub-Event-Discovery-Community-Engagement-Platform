module.exports = ({ env }) => ({
  host: env('HOST', '0.0.0.0'),
  // Set IS_PROXIED=true when running behind an HTTPS reverse proxy / load balancer.
  proxy: env.bool('IS_PROXIED', false),
  port: env.int('PORT', 1337),
  app: {
    keys: env.array('APP_KEYS'),
  },
  webhooks: {
    populateRelations: env.bool('WEBHOOKS_POPULATE_RELATIONS', false),
  },
  url: env('PUBLIC_URL', 'http://localhost:1337'),
  cron: {
    // Daily event import, only when a SerpApi key is configured (one search per run).
    enabled: Boolean(env('SERPAPI_KEY')),
    tasks: {
      importEvents: {
        task: ({ strapi }) =>
          require('../src/import/serpapi')
            .importEvents(strapi)
            .catch((err) => strapi.log.error(err.message)),
        options: { rule: '0 0 9 * * *' },
      },
    },
  },
});
