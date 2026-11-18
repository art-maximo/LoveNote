import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Ellipsis, Heart } from 'lucide-react';
import { ConnectionIndicator } from '../components/ConnectionIndicator';
import { OfflineBanner } from '../components/OfflineBanner';
import { CoupleCard } from '../components/layout/CoupleCard';
import { NotificationsMenu } from '../components/layout/NotificationsMenu';
import { UserMenu } from '../components/layout/UserMenu';
import { RealtimeProvider } from '../contexts/RealtimeContext';
import { useTasks } from '../hooks/useTasks';
import { NAV_ITEMS } from './navItems';
import { isWidePath } from './pageWidth';

function BrandMark({ className = 'h-11 w-11' }: { className?: string }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-rose-400 to-rose-600 text-white shadow-glow ${className}`}
    >
      <Heart className="h-[45%] w-[45%]" strokeWidth={2.2} />
    </span>
  );
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <BrandMark className={compact ? 'h-9 w-9' : 'h-11 w-11'} />
      <span className={`font-serif font-bold tracking-tight ${compact ? 'text-xl' : 'text-2xl'}`}>
        LoveNote
      </span>
    </div>
  );
}

function Shell() {
  const location = useLocation();
  const tasksQuery = useTasks();
  const pendingCount = tasksQuery.data?.filter((task) => !task.is_done).length ?? 0;

  // A gaveta "Mais" (celular) fecha sozinha quando a página muda.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const moreOpen = openAt === location.pathname;

  useEffect(() => {
    if (!moreOpen) return;
    function handleKey(event: KeyboardEvent): void {
      if (event.key === 'Escape') setOpenAt(null);
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [moreOpen]);

  const tabItems = NAV_ITEMS.filter((item) => item.mobileTab);
  const moreItems = NAV_ITEMS.filter((item) => !item.mobileTab);
  const moreActive = moreItems.some((item) => location.pathname.startsWith(item.to));
  const wide = isWidePath(location.pathname);

  return (
    <div className="min-h-dvh md:pl-[264px]">
      {/* Menu lateral (computador / tablet) */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[264px] flex-col border-r border-stone-200 bg-white/60 backdrop-blur md:flex dark:border-stone-800/80 dark:bg-black/30">
        <div className="px-6 pb-6 pt-7">
          <Brand />
        </div>

        <CoupleCard />

        <nav className="mt-6 flex flex-col gap-1 px-4" aria-label="Navegação principal">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3.5 rounded-xl px-4 py-3 text-[15px] font-medium transition ${
                  isActive
                    ? 'bg-rose-100 text-rose-800 dark:bg-linear-to-r dark:from-rose-500/25 dark:to-rose-500/10 dark:text-white dark:ring-1 dark:ring-rose-500/20'
                    : 'text-stone-600 hover:bg-stone-200/50 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-white/5 dark:hover:text-stone-100'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-5 w-5 ${isActive ? 'text-rose-500 dark:text-rose-400' : ''}`}
                  />
                  <span className="flex-1">{label}</span>
                  {to === '/tarefas' && pendingCount > 0 && (
                    <span className="min-w-6 rounded-md bg-rose-500/15 px-1.5 py-0.5 text-center text-xs font-semibold text-rose-700 dark:text-rose-200">
                      {pendingCount}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto">
          <div className="border-t border-stone-200 px-4 py-2 dark:border-stone-800/80">
            <NotificationsMenu variant="sidebar" />
          </div>
          <div className="border-t border-stone-200 px-4 py-3 dark:border-stone-800/80">
            <UserMenu variant="sidebar" />
          </div>
        </div>
      </aside>

      {/* Barra superior (celular) */}
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-stone-200 bg-stone-50/85 px-4 pb-2 pt-[calc(env(safe-area-inset-top)+0.5rem)] backdrop-blur md:hidden dark:border-stone-800/80 dark:bg-stone-950/85">
        <div className="space-y-1">
          <Brand compact />
          <ConnectionIndicator compact />
        </div>
        <div className="flex items-center gap-1">
          <NotificationsMenu variant="header" />
          <UserMenu variant="header" />
        </div>
      </header>

      <main
        className={`mx-auto w-full px-4 py-6 pb-28 md:px-12 md:py-12 md:pb-12 ${
          wide ? 'max-w-6xl' : 'max-w-3xl'
        }`}
      >
        <OfflineBanner />
        {/* A chave refaz a entrada suave a cada mudança de página */}
        <div key={location.pathname} className="animate-page-in">
          <Outlet />
        </div>
      </main>

      {/* Gaveta "Mais" (celular) */}
      {moreOpen && (
        <div
          className="fixed inset-0 z-30 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mais opções"
        >
          <button
            type="button"
            aria-label="Fechar"
            onClick={() => setOpenAt(null)}
            className="animate-fade-in absolute inset-0 bg-stone-950/50"
          />
          <div className="animate-sheet-in absolute inset-x-0 bottom-0 rounded-t-3xl border-t border-stone-200 bg-white px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-3 shadow-xl dark:border-stone-800 dark:bg-stone-900">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-stone-200 dark:bg-stone-700" />
            <ul className="grid gap-1">
              {moreItems.map(({ to, label, icon: Icon }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                        isActive
                          ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-200'
                          : 'text-stone-700 hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-stone-800'
                      }`
                    }
                  >
                    <Icon className="h-5 w-5" />
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Barra inferior (celular) */}
      <nav
        aria-label="Navegação principal"
        className="fixed inset-x-0 bottom-0 z-20 flex border-t border-stone-200 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden dark:border-stone-800/80 dark:bg-stone-900/90"
      >
        {tabItems.map(({ to, shortLabel, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-1 pb-2 pt-2 text-[11px] font-medium transition ${
                isActive
                  ? 'text-rose-700 dark:text-rose-300'
                  : 'text-stone-500 dark:text-stone-400'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`flex h-7 w-14 items-center justify-center rounded-full transition ${
                    isActive ? 'bg-rose-100 dark:bg-rose-500/20' : ''
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                {shortLabel}
              </>
            )}
          </NavLink>
        ))}

        <button
          type="button"
          aria-expanded={moreOpen}
          onClick={() => setOpenAt(moreOpen ? null : location.pathname)}
          className={`flex flex-1 flex-col items-center gap-1 pb-2 pt-2 text-[11px] font-medium transition ${
            moreActive || moreOpen
              ? 'text-rose-700 dark:text-rose-300'
              : 'text-stone-500 dark:text-stone-400'
          }`}
        >
          <span
            className={`flex h-7 w-14 items-center justify-center rounded-full transition ${
              moreActive || moreOpen ? 'bg-rose-100 dark:bg-rose-500/20' : ''
            }`}
          >
            <Ellipsis className="h-5 w-5" />
          </span>
          Mais
        </button>
      </nav>
    </div>
  );
}

// O canal de Realtime fica aberto enquanto a pessoa está dentro do app.
export function AppLayout() {
  return (
    <RealtimeProvider>
      <Shell />
    </RealtimeProvider>
  );
}