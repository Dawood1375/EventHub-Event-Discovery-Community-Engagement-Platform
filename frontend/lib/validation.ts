/**
 * Form validation rules, shared by every form in the app.
 *
 * The project had no validation library, so these are small pure functions
 * (no new dependency). Each validator returns an object of
 * { fieldName: "message" } - empty when the form is valid - so a form can show
 * each message next to its own field. The critical rules (password strength,
 * event fields, ratings...) are enforced again on the Strapi backend.
 */

export type FieldErrors<K extends string = string> = Partial<Record<K, string>>;

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 64;

const blank = (v: string | null | undefined) => !v || !v.trim();

export function validateEmail(value: string, label = 'Email address'): string | undefined {
  if (blank(value)) return `${label} is required`;
  if (value.length > 254 || !EMAIL_RE.test(value.trim())) return `Please enter a valid ${label.toLowerCase()} (e.g. you@example.com)`;
}

/** At least 8 characters with a letter and a number. */
export function validatePassword(value: string): string | undefined {
  if (!value) return 'Password is required';
  if (value.length < PASSWORD_MIN) return `Password must be at least ${PASSWORD_MIN} characters`;
  if (value.length > PASSWORD_MAX) return `Password must be at most ${PASSWORD_MAX} characters`;
  if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) return 'Password must include at least one letter and one number';
}

export function validateLogin(v: { email: string; password: string }) {
  const errors: FieldErrors<'email' | 'password'> = {};
  errors.email = validateEmail(v.email);
  if (!v.password) errors.password = 'Password is required';
  return prune(errors);
}

export function validateRegister(v: { fullName: string; email: string; password: string; confirmPassword: string }) {
  const errors: FieldErrors<'fullName' | 'email' | 'password' | 'confirmPassword'> = {};
  if (blank(v.fullName)) errors.fullName = 'Full name is required';
  else if (v.fullName.trim().length < 2) errors.fullName = 'Full name must be at least 2 characters';
  else if (v.fullName.trim().length > 100) errors.fullName = 'Full name must be at most 100 characters';
  errors.email = validateEmail(v.email);
  errors.password = validatePassword(v.password);
  if (!v.confirmPassword) errors.confirmPassword = 'Please confirm your password';
  else if (v.password !== v.confirmPassword) errors.confirmPassword = 'Passwords do not match';
  return prune(errors);
}

export function validateProfile(v: { fullName: string }) {
  const errors: FieldErrors<'fullName'> = {};
  if (blank(v.fullName)) errors.fullName = 'Full name is required';
  else if (v.fullName.trim().length < 2) errors.fullName = 'Full name must be at least 2 characters';
  else if (v.fullName.trim().length > 100) errors.fullName = 'Full name must be at most 100 characters';
  return prune(errors);
}

export interface EventFormValues {
  title: string;
  date: string;
  time: string;
  categoryId: number | null;
  venueAddress: string;
  venueCity: string;
  ticketPrice: string;
  organizerEmail: string;
  description: string;
}

export const EVENT_LIMITS = { titleMin: 3, titleMax: 150, descMin: 20, descMax: 5000, priceMax: 1_000_000 };

export function validateEvent(v: EventFormValues, now = new Date()) {
  const errors: FieldErrors<keyof EventFormValues> = {};

  if (blank(v.title)) errors.title = 'Event title is required';
  else if (v.title.trim().length < EVENT_LIMITS.titleMin) errors.title = `Event title must be at least ${EVENT_LIMITS.titleMin} characters`;
  else if (v.title.trim().length > EVENT_LIMITS.titleMax) errors.title = `Event title must be at most ${EVENT_LIMITS.titleMax} characters`;

  if (!v.date) errors.date = 'Event date is required';
  else if (Number.isNaN(Date.parse(`${v.date}T00:00:00Z`))) errors.date = 'Please enter a valid date';

  if (!v.time) errors.time = 'Event time is required';

  if (!errors.date && !errors.time && v.date && v.time) {
    const when = new Date(`${v.date}T${v.time}:00+05:00`); // Pakistan time, as in the rest of the app
    if (Number.isNaN(when.getTime())) errors.time = 'Please enter a valid time';
    else if (when.getTime() <= now.getTime()) errors.date = 'Event date and time must be in the future';
  }

  if (!v.categoryId) errors.categoryId = 'Please select a category';

  if (blank(v.venueAddress)) errors.venueAddress = 'Venue address is required';
  else if (v.venueAddress.trim().length < 3) errors.venueAddress = 'Venue address must be at least 3 characters';
  else if (v.venueAddress.trim().length > 200) errors.venueAddress = 'Venue address must be at most 200 characters';

  if (blank(v.venueCity)) errors.venueCity = 'City is required';
  else if (v.venueCity.trim().length > 100) errors.venueCity = 'City must be at most 100 characters';

  if (v.ticketPrice.trim() !== '') {
    const price = Number(v.ticketPrice);
    if (!Number.isFinite(price)) errors.ticketPrice = 'Ticket price must be a number';
    else if (price < 0) errors.ticketPrice = 'Ticket price cannot be negative';
    else if (price > EVENT_LIMITS.priceMax) errors.ticketPrice = `Ticket price cannot exceed Rs. ${EVENT_LIMITS.priceMax.toLocaleString('en-US')}`;
  }

  if (v.organizerEmail.trim() !== '') {
    const msg = validateEmail(v.organizerEmail, 'Organizer contact email');
    if (msg) errors.organizerEmail = msg;
  }

  if (blank(v.description)) errors.description = 'Event description is required';
  else if (v.description.trim().length < EVENT_LIMITS.descMin) errors.description = `Description must be at least ${EVENT_LIMITS.descMin} characters`;
  else if (v.description.length > EVENT_LIMITS.descMax) errors.description = `Description must be at most ${EVENT_LIMITS.descMax.toLocaleString('en-US')} characters`;

  return prune(errors);
}

export function validateReview(v: { rating: number; comment: string }) {
  const errors: FieldErrors<'rating' | 'comment'> = {};
  if (!v.rating) errors.rating = 'Please select a star rating';
  if (v.comment.length > 1000) errors.comment = 'Comment must be at most 1,000 characters';
  return prune(errors);
}

export function validateCategoryName(name: string): string | undefined {
  if (blank(name)) return 'Category name is required';
  if (name.trim().length < 2) return 'Category name must be at least 2 characters';
  if (name.trim().length > 50) return 'Category name must be at most 50 characters';
}

/** Drops undefined entries so `Object.keys(errors).length === 0` means "valid". */
function prune<T extends Record<string, string | undefined>>(errors: T): FieldErrors<Extract<keyof T, string>> {
  return Object.fromEntries(Object.entries(errors).filter(([, v]) => !!v)) as FieldErrors<Extract<keyof T, string>>;
}

export const hasErrors = (errors: Record<string, unknown>) => Object.keys(errors).length > 0;
