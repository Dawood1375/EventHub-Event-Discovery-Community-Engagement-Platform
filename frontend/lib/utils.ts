import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/**
 * All dates are rendered in one fixed time zone (Pakistan, UTC+5, no DST)
 * so server-rendered and browser-rendered output always match (no
 * hydration warnings) and every visitor sees the same event time.
 * Override with NEXT_PUBLIC_TIMEZONE if you deploy elsewhere.
 */
export const APP_TIMEZONE = process.env.NEXT_PUBLIC_TIMEZONE || 'Asia/Karachi';

export function formatEventDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: APP_TIMEZONE,
  });
}

export function formatEventTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: APP_TIMEZONE,
  });
}

export function formatEventDateTime(iso: string): string {
  return `${formatEventDate(iso)} · ${formatEventTime(iso)}`;
}

export function formatLongDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: APP_TIMEZONE,
  });
}

/** { month: 'OCT', day: '7' } for calendar-style date badges. */
export function getDateParts(iso: string) {
  const d = new Date(iso);
  return {
    month: d.toLocaleDateString('en-US', { month: 'short', timeZone: APP_TIMEZONE }).toUpperCase(),
    day: d.toLocaleDateString('en-US', { day: 'numeric', timeZone: APP_TIMEZONE }),
  };
}

/** "Today", "Tomorrow", "In 5 days" or "Past event" */
export function relativeDayLabel(iso: string): string {
  const key = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: APP_TIMEZONE }); // YYYY-MM-DD
  const todayKey = key(new Date());
  const eventKey = key(new Date(iso));
  const diff = Math.round((Date.parse(eventKey) - Date.parse(todayKey)) / 86_400_000);
  if (diff < 0) return 'Past event';
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff < 7) return `In ${diff} days`;
  return '';
}

export function formatPrice(price: number): string {
  if (!price || price === 0) return 'Free';
  return `Rs. ${price.toLocaleString('en-US')}`;
}

export function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((p) => p[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'U'
  );
}

/** Converts a <input type=date> + <input type=time> pair (Pakistan local time) to an ISO string. */
export function toIsoFromLocalPk(date: string, time: string): string {
  return new Date(`${date}T${time}:00+05:00`).toISOString();
}
