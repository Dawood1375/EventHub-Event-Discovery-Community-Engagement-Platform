'use strict';

/** Imports Google Events (via SerpApi) as "pending" events for admin approval. */

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const CITY = { name: 'Lahore', region: 'Punjab', lat: 31.5204, lng: 74.3587 };
const PKT_OFFSET_HOURS = 5;
const ORGANIZER = 'Imported from Google Events';

const CATEGORY_KEYWORDS = [
  ['technology', /\b(tech|software|developer|ai|it|digital|iftech)\b/i],
  ['food-and-drink', /\b(food|bev|culinary|cuisine)\b/i],
  ['sports', /\b(cricket|odi|football|run|marathon|match|sports)\b/i],
  ['music', /\b(music|concert|tour|qawwali|sufi|dj)\b/i],
  ['art-and-culture', /\b(art|craft|culture|book|fashion|exhibition|heritage|beauty|lawn)\b/i],
];

/** SerpApi dates have no year ("Jan 20, 10:00 AM"): use the next such date. */
function parseDate(date, now = new Date()) {
  const day = /([A-Za-z]{3})[a-z]*\s+(\d{1,2})/.exec(date?.start_date || '');
  if (!day) return null;
  const month = MONTHS.indexOf(day[1].toLowerCase());
  if (month < 0) return null;

  const time = /(\d{1,2})(?::(\d{2}))?\s*(?:[–-]\s*\d{1,2}(?::\d{2})?\s*)?(AM|PM)/i.exec(date.when || '');
  let hour = 12;
  let minute = 0;
  if (time) {
    hour = (Number(time[1]) % 12) + (time[3].toUpperCase() === 'PM' ? 12 : 0);
    minute = Number(time[2] || 0);
  }

  const build = (year) => new Date(Date.UTC(year, month, Number(day[2]), hour - PKT_OFFSET_HOURS, minute));
  const result = build(now.getUTCFullYear());
  // Keep today's events; anything older belongs to next year.
  return result.getTime() < now.getTime() - 24 * 3600 * 1000 ? build(now.getUTCFullYear() + 1) : result;
}

const externalId = (item, when) =>
  [item.title, when.toISOString().slice(0, 10), item.address?.[0] || '']
    .join('|')
    .toLowerCase()
    .slice(0, 255);

async function geocode(query) {
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'EventHub-importer/1.0' },
      signal: AbortSignal.timeout(10000),
    });
    const [hit] = await res.json();
    // Nominatim allows at most one request per second.
    await new Promise((resolve) => setTimeout(resolve, 1100));
    return hit ? { latitude: Number(hit.lat), longitude: Number(hit.lon) } : null;
  } catch {
    return null;
  }
}

async function findOrCreate(strapi, uid, filters, data) {
  const existing = await strapi.documents(uid).findFirst({ filters });
  return existing || strapi.documents(uid).create({ data });
}

async function importEvents(strapi) {
  const key = process.env.SERPAPI_KEY;
  if (!key) throw new Error('SERPAPI_KEY is missing in backend/.env');

  const params = new URLSearchParams({
    engine: 'google_events',
    q: process.env.SERPAPI_QUERY || 'Events in Lahore',
    hl: 'en',
    gl: 'pk',
    api_key: key,
  });
  const res = await fetch(`https://serpapi.com/search.json?${params}`, { signal: AbortSignal.timeout(30000) });
  const body = await res.json();
  if (!res.ok || body.error) throw new Error(`SerpApi: ${body.error || res.status}`);

  const categories = await strapi.documents('api::category.category').findMany();
  const organizer = await findOrCreate(strapi, 'api::organizer.organizer', { name: ORGANIZER }, { name: ORGANIZER });
  const summary = { added: 0, skipped: 0, failed: 0 };

  for (const item of body.events_results || []) {
    try {
      const when = parseDate(item.date);
      if (!item.title || !when) {
        summary.skipped += 1;
        continue;
      }
      const external_id = externalId(item, when);
      if (await strapi.documents('api::event.event').findFirst({ filters: { external_id } })) {
        summary.skipped += 1;
        continue;
      }

      const street = (item.address?.[0] || CITY.name).slice(0, 200);
      let venue = await strapi.documents('api::venue.venue').findFirst({
        filters: { street_address: street, city: CITY.name },
      });
      if (!venue) {
        const point = await geocode((item.address || [CITY.name]).join(', '));
        venue = await strapi.documents('api::venue.venue').create({
          data: {
            street_address: street,
            city: CITY.name,
            region: CITY.region,
            // City centre when the address cannot be located.
            ...(point || { latitude: CITY.lat, longitude: CITY.lng }),
          },
        });
      }

      const slug = CATEGORY_KEYWORDS.find(([, pattern]) => pattern.test(item.title))?.[0] || 'community-service';
      const category = categories.find((c) => c.slug === slug) || categories[0];
      const description = item.description || `${item.title} at ${street}. See the original listing for details.`;

      await strapi.documents('api::event.event').create({
        data: {
          title: item.title.slice(0, 150),
          short_description: description.slice(0, 255),
          full_description: description,
          date_time: when.toISOString(),
          status: 'pending',
          category: category?.documentId,
          venue: venue.documentId,
          organizer: organizer.documentId,
          external_id,
          source_url: item.link || null,
        },
      });
      summary.added += 1;
    } catch (err) {
      summary.failed += 1;
      strapi.log.warn(`Import failed for "${item.title}": ${err.message}`);
    }
  }

  strapi.log.info(`SerpApi import: ${JSON.stringify(summary)}`);
  return summary;
}

module.exports = { importEvents, parseDate };
