'use strict';

/**
 * Demo data, created automatically on the first start (empty database).
 *
 * Disable with SEED_DEMO_DATA=false in backend/.env.
 * Event dates are generated RELATIVE TO TODAY so the demo always shows
 * upcoming events, no matter when the project is opened.
 *
 * Demo accounts: passwords come from DEMO_USER_PASSWORD and DEMO_ADMIN_PASSWORD
 * in backend/.env. If unset, a random one is used (nobody can sign in with it).
 */

const CATEGORIES = [
  { name: 'Music', icon: 'Music', color_code: '#7C3AED', description: 'Concerts, festivals, and live performances.' },
  { name: 'Sports', icon: 'Trophy', color_code: '#EA580C', description: 'Tournaments, matches, and fitness meetups.' },
  { name: 'Technology', icon: 'Cpu', color_code: '#2563EB', description: 'Conferences, hackathons, and tech talks.' },
  { name: 'Art & Culture', icon: 'Palette', color_code: '#DB2777', description: 'Exhibitions, galleries, and cultural festivals.' },
  { name: 'Food & Drink', icon: 'UtensilsCrossed', color_code: '#D97706', description: 'Food festivals, tastings, and culinary events.' },
  { name: 'Community Service', icon: 'HeartHandshake', color_code: '#16A34A', description: 'Volunteering, charity drives, and civic events.' },
];

const ORGANIZERS = [
  { name: 'TechHub Pakistan', contact_email: 'info@techhub.pk', contact_phone: '+92-42-111-000-111' },
  { name: 'Alhamra Arts Council', contact_email: 'events@alhamra.org.pk', contact_phone: '+92-42-111-222-333' },
  { name: 'Lahore Sports Board', contact_email: 'contact@lhrsports.pk', contact_phone: '+92-42-111-444-555' },
  { name: 'Model Town Community Trust', contact_email: 'hello@mtcommunity.org', contact_phone: '+92-42-111-666-777' },
];

const VENUES = [
  { street_address: 'Expo Centre, Johar Town', city: 'Lahore', region: 'Punjab', latitude: 31.4697, longitude: 74.2728 },
  { street_address: 'Alhamra Arts Council, The Mall', city: 'Lahore', region: 'Punjab', latitude: 31.5656, longitude: 74.3142 },
  { street_address: 'Gaddafi Stadium, Ferozepur Road', city: 'Lahore', region: 'Punjab', latitude: 31.5152, longitude: 74.3433 },
  { street_address: 'Model Town Park', city: 'Lahore', region: 'Punjab', latitude: 31.4805, longitude: 74.3237 },
  { street_address: 'Liberty Market, Gulberg', city: 'Lahore', region: 'Punjab', latitude: 31.5075, longitude: 74.3453 },
  { street_address: 'Lahore Fort, Walled City', city: 'Lahore', region: 'Punjab', latitude: 31.5889, longitude: 74.315 },
  { street_address: 'Jilani Park (Race Course)', city: 'Lahore', region: 'Punjab', latitude: 31.5404, longitude: 74.3377 },
];

// dayOffset = days from today, hour = local-ish hour (24h, stored as UTC)
const EVENTS = [
  {
    title: 'DevFest Lahore',
    short_description: 'A full-day developer conference on AI, cloud, and web development.',
    full_description:
      'A full-day developer conference featuring talks on AI, cloud computing, and web development from industry experts across Pakistan.\n\nJoin 500+ developers for hands-on workshops, networking sessions, and a startup showcase. Light refreshments and certificates are provided to all attendees.',
    dayOffset: 9, hour: 4, ticket_price: 1500, is_featured: true, status: 'approved',
    category: 'Technology', venue: 0, organizer: 0,
  },
  {
    title: 'Sufi Night Live',
    short_description: 'An evening of traditional Sufi music under the stars.',
    full_description:
      'Experience an unforgettable evening of traditional Sufi qawwali and folk music performed by renowned artists at the historic Alhamra Arts Council.\n\nDoors open at 6 PM. Seating is first come, first served.',
    dayOffset: 14, hour: 14, ticket_price: 800, is_featured: true, status: 'approved',
    category: 'Music', venue: 1, organizer: 1,
  },
  {
    title: 'Tree Plantation Drive',
    short_description: 'Join hands to make Model Town greener, one tree at a time.',
    full_description:
      'A community-led tree plantation drive aiming to plant 1,000 saplings across Model Town Park.\n\nGloves, tools, and saplings are provided - just bring your enthusiasm and water bottle.',
    dayOffset: 6, hour: 3, ticket_price: 0, is_featured: true, status: 'approved',
    category: 'Community Service', venue: 3, organizer: 3,
  },
  {
    title: 'Inter-University Football Cup',
    short_description: 'Championship finals between eight university teams.',
    full_description:
      'The grand finale of the Inter-University Football Cup, featuring the top eight university teams from across Punjab competing for the championship trophy.',
    dayOffset: 11, hour: 11, ticket_price: 0, is_featured: false, status: 'approved',
    category: 'Sports', venue: 2, organizer: 2,
  },
  {
    title: 'Street Food Festival',
    short_description: "Lahore's best street food vendors, all in one place.",
    full_description:
      "A celebration of Lahore's legendary street food scene, bringing together over 40 vendors serving everything from golgappay to seekh kebabs.\n\nLive cooking demos and family seating areas.",
    dayOffset: 7, hour: 12, ticket_price: 200, is_featured: false, status: 'approved',
    category: 'Food & Drink', venue: 4, organizer: 3,
  },
  {
    title: 'AI & Web3 Meetup',
    short_description: 'Monthly meetup for AI and blockchain enthusiasts.',
    full_description:
      'A casual monthly meetup for developers and founders working on AI and Web3 projects. Lightning talks, demos, and networking over pizza.',
    dayOffset: 4, hour: 13, ticket_price: 0, is_featured: false, status: 'approved',
    category: 'Technology', venue: 0, organizer: 0,
  },
  {
    title: 'Contemporary Art Exhibition',
    short_description: 'Emerging Pakistani artists showcase new work.',
    full_description:
      'A curated exhibition of contemporary paintings, sculpture, and mixed media by emerging Pakistani artists, hosted at the Alhamra Arts Council.',
    dayOffset: 18, hour: 6, ticket_price: 100, is_featured: false, status: 'approved',
    category: 'Art & Culture', venue: 1, organizer: 1,
  },
  {
    title: 'National Football Championship',
    short_description: 'The season-opening national league match.',
    full_description:
      "Watch the opening match of this season's National Football Championship live at Gaddafi Stadium, featuring two of the league's top-ranked teams.",
    dayOffset: 24, hour: 10, ticket_price: 500, is_featured: false, status: 'approved',
    category: 'Sports', venue: 2, organizer: 2,
  },
  {
    title: 'Heritage Walk: Walled City',
    short_description: 'A guided evening walk through the lanes of old Lahore.',
    full_description:
      'Explore centuries of history on a guided walk from Lahore Fort through the Walled City, with stories from local historians and a chai stop along the way.',
    dayOffset: 13, hour: 12, ticket_price: 300, is_featured: false, status: 'approved',
    category: 'Art & Culture', venue: 5, organizer: 1,
  },
  {
    title: 'Sunrise Fun Run 5K',
    short_description: 'A relaxed community 5K at Jilani Park, all paces welcome.',
    full_description:
      'Lace up for a friendly 5K around Jilani Park. Water stations, a finisher medal, and a healthy breakfast for every runner.',
    dayOffset: 16, hour: 1, ticket_price: 250, is_featured: false, status: 'approved',
    category: 'Sports', venue: 6, organizer: 2,
  },
  // Pending events - populate the admin approval queue out of the box.
  {
    title: 'Community Book Fair',
    short_description: 'A weekend book fair for readers of all ages.',
    full_description:
      "A community-organized book fair featuring second-hand and new books, a kids' reading corner, and local author signings.",
    dayOffset: 20, hour: 5, ticket_price: 0, is_featured: false, status: 'pending',
    category: 'Community Service', venue: 3, organizer: 3,
  },
  {
    title: 'Indie Music Showcase',
    short_description: "An evening spotlighting Lahore's independent music scene.",
    full_description:
      "A grassroots showcase featuring five up-and-coming independent bands and solo artists from Lahore's underground music scene.",
    dayOffset: 22, hour: 15, ticket_price: 300, is_featured: false, status: 'pending',
    category: 'Music', venue: 4, organizer: 1,
  },
];

const REVIEWS = [
  { user: 'ali', event: 'Street Food Festival', rating: 5, comment: 'Amazing variety and great atmosphere. The seekh kebabs were unreal!' },
  { user: 'sara', event: 'Street Food Festival', rating: 4, comment: 'Loved it, but it gets crowded after 7 PM. Go early.' },
  { user: 'ali', event: 'AI & Web3 Meetup', rating: 5, comment: 'Practical lightning talks and genuinely friendly people.' },
  { user: 'sara', event: 'Tree Plantation Drive', rating: 5, comment: 'Well organised and very rewarding. Bring a hat!' },
];

function dateFromNow(dayOffset, hour) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + dayOffset);
  d.setUTCHours(hour, 0, 0, 0);
  return d.toISOString();
}

async function createUser(strapi, authRoleId, data) {
  const existing = await strapi.db.query('plugin::users-permissions.user').findOne({
    where: { email: data.email },
  });
  if (existing) return existing;

  return strapi.plugin('users-permissions').service('user').add({
    ...data,
    provider: 'local',
    confirmed: true,
    blocked: false,
    role: authRoleId,
  });
}

async function seedDemoData(strapi) {
  if (process.env.SEED_DEMO_DATA === 'false') return;
  // Never create publicly-known demo accounts in production by accident.
  if (process.env.NODE_ENV === 'production' && process.env.SEED_DEMO_DATA !== 'true') return;

  const categoryCount = await strapi.db.query('api::category.category').count();
  if (categoryCount > 0) return;

  strapi.log.info('EventHub: empty database detected - seeding demo data...');

  const authRole = await strapi.db.query('plugin::users-permissions.role').findOne({
    where: { type: 'authenticated' },
  });

  const random = () => `Aa1-${require('crypto').randomBytes(12).toString('hex')}`;
  const userPassword = process.env.DEMO_USER_PASSWORD || random();
  const adminPassword = process.env.DEMO_ADMIN_PASSWORD || random();

  // 1. Users ---------------------------------------------------------------
  const ali = await createUser(strapi, authRole.id, {
    username: 'ali.hassan', email: 'ali.hassan@vu.edu.pk', password: userPassword,
    full_name: 'Ali Hassan', app_role: 'registered',
  });
  const sara = await createUser(strapi, authRole.id, {
    username: 'sara.khan', email: 'sara.khan@vu.edu.pk', password: userPassword,
    full_name: 'Sara Khan', app_role: 'registered',
  });
  await createUser(strapi, authRole.id, {
    username: 'admin.demo', email: 'admin@eventhub.pk', password: adminPassword,
    full_name: 'EventHub Admin', app_role: 'admin',
  });
  const users = { ali, sara };

  // 2. Reference data --------------------------------------------------------
  const categories = {};
  for (const c of CATEGORIES) {
    categories[c.name] = await strapi.documents('api::category.category').create({ data: c });
  }
  const venues = [];
  for (const v of VENUES) venues.push(await strapi.documents('api::venue.venue').create({ data: v }));
  const organizers = [];
  for (const o of ORGANIZERS) organizers.push(await strapi.documents('api::organizer.organizer').create({ data: o }));

  // 3. Events ----------------------------------------------------------------
  const events = {};
  for (const e of EVENTS) {
    const { category, venue, organizer, dayOffset, hour, ...rest } = e;
    const doc = await strapi.documents('api::event.event').create({
      data: {
        ...rest,
        date_time: dateFromNow(dayOffset, hour),
        category: categories[category].documentId,
        venue: venues[venue].documentId,
        organizer: organizers[organizer].documentId,
        submitted_by: e.status === 'pending' ? ali.documentId : undefined,
      },
    });
    events[e.title] = doc;
  }

  // 4. RSVPs, reviews and a bookmark so the demo dashboards aren't empty -------
  for (const r of REVIEWS) {
    const user = users[r.user];
    const event = events[r.event];
    await strapi.documents('api::rsvp.rsvp').create({
      data: { user: user.documentId, event: event.documentId, status: 'confirmed' },
    });
    await strapi.documents('api::review.review').create({
      data: { user: user.documentId, event: event.documentId, rating: r.rating, comment: r.comment },
    });
  }
  await strapi.documents('api::rsvp.rsvp').create({
    data: { user: ali.documentId, event: events['DevFest Lahore'].documentId, status: 'confirmed' },
  });
  await strapi.documents('api::bookmark.bookmark').create({
    data: { user: ali.documentId, event: events['Sufi Night Live'].documentId },
  });

  strapi.log.info('EventHub: demo data ready (6 categories, 12 events, 3 demo accounts).');
}

module.exports = { seedDemoData };
