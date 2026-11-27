import { useCallback, useRef, useState } from 'react';
import { Download, Ellipsis, LogOut, Moon, Sun } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar } from '../ui/Avatar';
import { Spinner } from '../ui/Spinner';
import { useAuth } from '../../hooks/useAuth';
import { useDismiss } from '../../hooks/useDismiss';
import { useSignOut } from '../../hooks/useSignOut';
import { useTheme } from '../../hooks/useTheme';
import { FONT_SIZES, setFontSize, useFontSize } from '../../lib/prefs';
import { friendlyError } from '../../lib/errors';
import { buildBackup, downloadTextFile } from '../../services/backupService';

interface UserMenuProps {
  // "sidebar" = bloco do menu lateral (computador); "header" = só o avatar (celular)
  variant: 'sidebar' | 'header';
  // Menu lateral recolhido: só o avatar
  collapsed?: boolean;
}

const itemClass =
  'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-stone-100 disabled:opacity-60 dark:text-stone-200 dark:hover:bg-white/5';

// Menu da sua conta: trocar o tema e sair.
export function UserMenu({ variant, collapsed = false }: UserMenuProps) {
  const { profile, workspaceId } = useAuth();
  const [exporting, setExporting] = useState(false);
  const fontSize = useFontSize();
  const { theme, toggleTheme } = useTheme();
  const { leaving, handleSignOut } = useSignOut();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  async function handleExport() {
    if (!workspaceId || exporting) return;
    setExporting(true);
    try {
      const json = await buildBackup(workspaceId);
      const day = new Date().toISOString().slice(0, 10);
      downloadTextFile(`lovenote-backup-${day}.json`, json);
      toast.success('Backup baixado.');
      close();
    } catch (error) {
      toast.error(friendlyError(error, 'Não foi possível gerar o backup.'));
    } finally {
      setExporting(false);
    }
  }

  if (!profile) return null;

  const panelPosition =
    variant === 'sidebar'
      ? collapsed
        ? 'absolute bottom-0 left-full ml-3 w-56'
        : 'absolute bottom-full left-0 right-0 mb-2'
      : 'absolute right-0 top-full mt-2 w-52';

  return (
    <div ref={ref} className="relative">
      {variant === 'sidebar' ? (
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={collapsed ? 'Menu da conta' : undefined}
          title={collapsed ? profile.display_name : undefined}
          className={`flex w-full items-center rounded-xl py-2 text-left transition hover:bg-stone-200/50 dark:hover:bg-white/5 ${
            collapsed ? 'justify-center' : 'gap-3 px-2'
          }`}
        >
          <Avatar name={profile.display_name} tone="me" size="md" />
          {!collapsed && (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">
                  {profile.display_name}
                </span>
                <span className="block truncate text-xs text-stone-500 dark:text-stone-400">
                  @{profile.username}
                </span>
              </span>
              <Ellipsis className="h-5 w-5 shrink-0 text-stone-400" />
            </>
          )}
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
          <div className="px-3 pb-2 pt-2" role="group" aria-label="Tamanho da fonte">
            <p className="mb-1.5 text-xs font-medium text-stone-500 dark:text-stone-400">
              Tamanho da fonte
            </p>
            <div className="flex gap-1">
              {FONT_SIZES.map((option, index) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setFontSize(option.value)}
                  aria-pressed={fontSize === option.value}
                  aria-label={option.label}
                  title={option.label}
                  className={`flex h-9 flex-1 items-center justify-center rounded-lg font-semibold transition ${
                    fontSize === option.value
                      ? 'bg-rose-500 text-white'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200 dark:bg-white/5 dark:text-stone-300 dark:hover:bg-white/10'
                  }`}
                  style={{ fontSize: `${12 + index * 2}px` }}
                >
                  A
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            role="menuitem"
            disabled={exporting}
            onClick={() => void handleExport()}
            className={itemClass}
          >
            {exporting ? <Spinner className="h-4 w-4" /> : <Download className="h-4 w-4" />}
            Baixar backup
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