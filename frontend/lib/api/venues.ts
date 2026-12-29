import { apiFetch } from './client';
import type { Venue, Organizer } from '@/types';

// A tiny fixed lookup so the "Submit New Event" prototype can place a
// map marker without wiring up a real geocoding API (Nominatim, Google
// Geocoding, etc.) - documented in the README as the production
// follow-up. Falls back to central Lahore if the city isn't recognized.
const CITY_COORDS: Record<string, [number, number]> = {
  lahore: [31.5204, 74.3587],
  karachi: [24.8607, 67.0011],
  islamabad: [33.6844, 73.0479],
  rawalpindi: [33.5651, 73.0169],
  faisalabad: [31.4504, 73.135],
  multan: [30.1575, 71.5249],
  peshawar: [34.0151, 71.5249],
  quetta: [30.1798, 66.975],
};

export function coordinatesForCity(city: string): [number, number] {
  const key = city.trim().toLowerCase();
  return CITY_COORDS[key] || CITY_COORDS.lahore;
}

export async function createVenue(
  data: { street_address: string; city: string; region?: string },
  token: string
) {
  const [latitude, longitude] = coordinatesForCity(data.city);
  return apiFetch<{ data: Venue }>('/venues', {
    method: 'POST',
    token,
    body: JSON.stringify({ data: { ...data, latitude, longitude } }),
  });
}

export async function createOrganizer(
  data: { name: string; contact_email?: string; contact_phone?: string },
  token: string
) {
  return apiFetch<{ data: Organizer }>('/organizers', {
    method: 'POST',
    token,
    body: JSON.stringify({ data }),
  });
}
