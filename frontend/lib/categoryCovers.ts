const CATEGORY_COVER_MAP: Record<string, string> = {
  technology: '/images/cover_technology.jpg',
  music: '/images/cover_music.jpg',
  'community-service': '/images/cover_community.jpg',
  sports: '/images/cover_sports.jpg',
  'food-drink': '/images/cover_food.jpg',
  'food-and-drink': '/images/cover_food.jpg',
  'art-culture': '/images/cover_art.jpg',
  'art-and-culture': '/images/cover_art.jpg',
};

export function getCategoryCoverUrl(slug?: string | null): string | null {
  if (!slug) return null;
  return CATEGORY_COVER_MAP[slug.toLowerCase()] || null;
}
