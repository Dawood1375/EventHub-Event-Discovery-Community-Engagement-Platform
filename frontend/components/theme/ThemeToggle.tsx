'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from './ThemeProvider';
import { cn } from '@/lib/utils';

export function ThemeToggle({ className, showLabel = false }: { className?: string; showLabel?: boolean }) {
  const { theme, toggleTheme, mounted } = useTheme();
  const [animating, setAnimating] = useState(false);
  const isDark = mounted && theme === 'dark';

  useEffect(() => {
    if (!animating) return;
    const t = setTimeout(() => setAnimating(false), 300);
    return () => clearTimeout(t);
  }, [animating]);

  const handleClick = () => {
    setAnimating(true);
    toggleTheme();
  };

  if (showLabel) {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        aria-pressed={isDark}
        className={cn(
          'flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-[15px] font-medium text-ink transition-colors hover:bg-subtle',
          className
        )}
      >
        <span className="flex items-center gap-3">
          {isDark ? (
            <Sun className="h-4 w-4 text-ink-muted" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4 text-ink-muted" aria-hidden="true" />
          )}
          <span>{isDark ? 'Light mode' : 'Dark mode'}</span>
        </span>
        <span className="text-[12px] text-ink-faint">{isDark ? 'Dark' : 'Light'}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={isDark}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={cn(
        'relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-subtle/80 text-ink-muted transition-all duration-200 hover:border-border-strong hover:bg-subtle hover:text-navy-900 active:scale-95',
        animating && 'scale-95',
        className
      )}
    >
      <Sun
        className={cn(
          'h-[16px] w-[16px] transition-all duration-300',
          isDark ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-0 opacity-0'
        )}
        aria-hidden="true"
      />
      <Moon
        className={cn(
          'absolute h-[16px] w-[16px] transition-all duration-300',
          isDark ? 'rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100'
        )}
        aria-hidden="true"
      />
    </button>
  );
}
