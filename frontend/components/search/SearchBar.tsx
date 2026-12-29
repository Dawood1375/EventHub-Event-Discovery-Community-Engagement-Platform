'use client';

import { Search, X } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

export function SearchBar({
  defaultValue = '',
  onSearch,
  placeholder = 'Search events, organizers, or cities',
  className,
  large = false,
}: {
  defaultValue?: string;
  onSearch: (query: string) => void;
  placeholder?: string;
  className?: string;
  large?: boolean;
}) {
  const [value, setValue] = useState(defaultValue);
  const last = useRef(defaultValue);

  useEffect(() => {
    setValue(defaultValue);
    last.current = defaultValue;
  }, [defaultValue]);

  useEffect(() => {
    if (value === last.current) return;
    const t = setTimeout(() => {
      last.current = value;
      onSearch(value);
    }, 260);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <div className={cn('relative w-full', className)}>
      <Search
        className={cn(
          'pointer-events-none absolute top-1/2 -translate-y-1/2 text-ink-faint',
          large ? 'left-4 h-4 w-4' : 'left-3.5 h-4 w-4'
        )}
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        aria-label="Search events"
        className={cn(
          'input [&::-webkit-search-cancel-button]:hidden',
          large ? 'min-h-[48px] rounded-xl border-border bg-surface pl-11 pr-10 text-[15px] shadow-bar focus:shadow-card-hover' : 'pl-10 pr-9'
        )}
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            setValue('');
            last.current = '';
            onSearch('');
          }}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-ink-faint transition-colors hover:bg-subtle hover:text-ink"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
