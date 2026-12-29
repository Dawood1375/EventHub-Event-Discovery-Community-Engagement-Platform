import type { Metadata } from 'next';
import { SubmitEventForm } from '@/components/events/SubmitEventForm';

export const metadata: Metadata = { title: 'Submit an Event' };

export default function SubmitEventPage() {
  return (
    <div className="page-container max-w-2xl py-8 sm:py-12">
      <h1 className="font-heading text-2xl font-semibold tracking-tight text-navy-900 sm:text-3xl">Submit an event</h1>
      <p className="mt-2 text-ink-muted">Your event will be reviewed by an administrator before it goes live.</p>
      <div className="mt-6">
        <SubmitEventForm />
      </div>
    </div>
  );
}
