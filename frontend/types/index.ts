/**
 * Types mirror the Strapi v5 content-type schemas 1:1 (see
 * backend/src/api/*\/content-types/*\/schema.json) so the frontend
 * data layer stays a single source of truth away from drift.
 */

export type AppRole = 'registered' | 'admin';

export interface StrapiMedia {
  id: number;
  url: string;
  alternativeText?: string | null;
  width?: number;
  height?: number;
}

export interface Category {
  id: number;
  documentId: string;
  name: string;
  slug: string;
  icon: string;
  color_code: string;
  image?: { url: string } | null;
  description?: string;
  eventCount?: number;
}

export interface Venue {
  id: number;
  street_address: string;
  city: string;
  region?: string;
  latitude: number;
  longitude: number;
}

export interface Organizer {
  id: number;
  name: string;
  contact_email?: string;
  contact_phone?: string;
}

export type EventStatus = 'pending' | 'approved' | 'rejected';

export interface EventItem {
  id: number;
  documentId?: string;
  title: string;
  slug: string;
  short_description: string;
  full_description: string;
  date_time: string; // ISO
  ticket_price: number;
  is_featured: boolean;
  source_url?: string | null;
  status: EventStatus;
  rejection_reason?: string | null;
  category?: Category;
  venue?: Venue;
  organizer?: Organizer;
  images?: StrapiMedia[];
  submitted_by?: PublicUser;
  createdAt: string;
  averageRating?: number;
  reviewCount?: number;
}

export interface PublicUser {
  id: number;
  username: string;
  email: string;
  full_name?: string;
  app_role: AppRole;
  profile_picture?: StrapiMedia | null;
}

export type RsvpStatus = 'confirmed' | 'cancelled';

export interface Rsvp {
  id: number;
  status: RsvpStatus;
  event: EventItem;
  createdAt: string;
}

export interface Review {
  id: number;
  rating: number;
  comment: string;
  user: Pick<PublicUser, 'id' | 'full_name' | 'username'>;
  event?: number;
  createdAt: string;
}

export interface Bookmark {
  id: number;
  event: EventItem;
  createdAt: string;
}

export interface StrapiListResponse<T> {
  data: T[];
  meta: {
    pagination?: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
}

export interface EventFilters {
  q?: string;
  category?: string; // category slug
  city?: string;
  dateFrom?: string;
  dateTo?: string;
}
