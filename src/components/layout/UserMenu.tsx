import { useCallback, useRef, useState } from 'react';
import { Ellipsis, LogOut, Moon, Sun } from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { Spinner } from '../ui/Spinner';
import { useAuth } from '../../hooks/useAuth';
import { useDismiss } from '../../hooks/useDismiss';
import { useSignOut } from '../../hooks/useSignOut';
import { useTheme } from '../../hooks/useTheme';

interface UserMenuProps {
  // "sidebar" = bloco do menu lateral (computador); "header" = só o avatar (celular)
  variant: 'sidebar' | 'header';
}

const itemClass =
  'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-stone-100 disabled:opacity-60 dark:text-stone-200 dark:hover:bg-white/5';

// Menu da sua conta: trocar o tema e sair.
export function UserMenu({ variant }: UserMenuProps) {
  const { profile } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { leaving, handleSignOut } = useSignOut();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  if (!profile) return null;

  const panelPosition =
    variant === 'sidebar'
      ? 'absolute bottom-full left-0 right-0 mb-2'
      : 'absolute right-0 top-full mt-2 w-52';

  return (
    <div ref={ref} className="relative">
      {variant === 'sidebar' ? (
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-haspopup="menu"
          aria-expanded={open}
          className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-stone-200/50 dark:hover:bg-white/5"
        >
          <Avatar name={profile.display_name} tone="me" size="md" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">{profile.display_name}</span>
            <span className="block truncate text-xs text-stone-500 dark:text-stone-400">
              @{profile.username}
            </span>
          </span>
          <Ellipsis className="h-5 w-5 shrink-0 text-stone-400" />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label="Menu da conta"
          className="flex h-10 w-10 items-center justify-center rounded-xl transition hover:bg-stone-200/70 dark:hover:bg-white/5"
        >
          <Avatar name={profile.display_name} tone="me" size="sm" />
        </button>
      )}

      {open && (
        <div
          role="menu"
          className={`animate-fade-in z-40 rounded-2xl border border-stone-200 bg-white p-1.5 shadow-xl dark:border-stone-700 dark:bg-stone-900 ${panelPosition}`}
        >
          <button
            type="button"
            role="menuitem"
            onClick={toggleTheme}
            className={itemClass}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={leaving}
            onClick={() => {
              close();
              void handleSignOut();
            }}
            className={itemClass}
          >
            {leaving ? <Spinner className="h-4 w-4" /> : <LogOut className="h-4 w-4" />}
            Sair
          </button>
        </div>
      )}
    </div>
  );
}