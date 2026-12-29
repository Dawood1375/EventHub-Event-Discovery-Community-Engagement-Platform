import { AlertTriangle, RotateCcw } from 'lucide-react';

export function ErrorState({
  message = 'Something went wrong while loading this data.',
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-card border border-danger/20 bg-danger-bg/40 px-6 py-12 text-center">
      <div className="mb-3.5 flex h-10 w-10 items-center justify-center rounded-lg bg-danger-bg text-danger">
        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="font-heading text-[15px] font-semibold text-navy-900">Unable to load</h3>
      <p className="mt-1 max-w-sm text-[13px] text-ink-muted">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary btn-sm mt-5">
          <RotateCcw className="h-3.5 w-3.5" />
          Try again
        </button>
      )}
    </div>
  );
}
