import type { ReactNode } from 'react';
import { ThemeToggle } from '../components/ui/ThemeToggle';

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden px-4 py-10">
      {/* Manchas de luz suaves ao fundo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-rose-300/30 blur-3xl dark:bg-rose-500/15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -right-24 h-80 w-80 rounded-full bg-amber-200/40 blur-3xl dark:bg-amber-500/10"
      />

      <div className="absolute right-4 top-4 z-10">
        <ThemeToggle />
      </div>
      <div className="animate-page-in relative w-full max-w-sm">{children}</div>
    </div>
  );
}