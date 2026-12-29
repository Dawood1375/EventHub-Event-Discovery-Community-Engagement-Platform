'use client';

import { ErrorState } from '@/components/ui/ErrorState';

export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-lg px-4 py-24">
      <ErrorState message="An unexpected error occurred. This has been logged." onRetry={reset} />
    </div>
  );
}
