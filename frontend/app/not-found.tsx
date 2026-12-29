import Link from 'next/link';
import { CalendarSearch } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-brand-light text-brand">
        <CalendarSearch className="h-7 w-7" />
      </span>
      <h1 className="font-heading text-2xl font-bold text-navy-900">Page not found</h1>
      <p className="mt-2 text-ink-muted">
        The event or page you&apos;re looking for doesn&apos;t exist, may have been removed, or is still pending
        approval.
      </p>
      <Link href="/" className="btn-primary mt-6">
        Back to Explore
      </Link>
    </div>
  );
}
