import { EventCard } from './EventCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { CalendarX } from 'lucide-react';
import type { EventItem } from '@/types';

export function EventGrid({ events }: { events: EventItem[] }) {
  if (events.length === 0) {
    return (
      <EmptyState
        icon={CalendarX}
        title="No events found"
        description="Try a different search term, or clear your filters to see everything that's happening."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {events.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  );
}
