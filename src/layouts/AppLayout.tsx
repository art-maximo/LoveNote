import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { ChevronsLeft, ChevronsRight, Ellipsis, Heart } from 'lucide-react';
import { ConnectionIndicator } from '../components/ConnectionIndicator';
import { OfflineBanner } from '../components/OfflineBanner';
import { CoupleCard } from '../components/layout/CoupleCard';
import { NotificationsMenu } from '../components/layout/NotificationsMenu';
import { UserMenu } from '../components/layout/UserMenu';
import { RealtimeProvider } from '../contexts/RealtimeContext';
import { useTasks } from '../hooks/useTasks';
import { setSidebarCollapsed, useSidebarCollapsed } from '../lib/prefs';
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
  const collapsed = useSidebarCollapsed();

  return (
    <div className={`min-h-dvh transition-[padding] duration-300 ${collapsed ? 'md:pl-[4.75rem]' : 'md:pl-[16.5rem]'}`}>
      {/* Menu lateral (computador / tablet) */}
      <aside className={`fixed inset-y-0 left-0 z-20 hidden flex-col border-r transition-[width] duration-300 ${collapsed ? 'w-[4.75rem]' : 'w-[16.5rem]'} border-r border-stone-200 bg-white/60 backdrop-blur md:flex dark:border-stone-800/80 dark:bg-black/30`}>
        <div className={`shrink-0 pb-6 pt-7 ${collapsed ? 'flex justify-center' : 'px-6'}`}>
          {collapsed ? <BrandMark /> : <Brand />}
        </div>

        {!collapsed && <CoupleCard />}

        {/* A lista de páginas rola sozinha se a janela for baixa */}
        <nav
          className={`mt-6 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overflow-x-hidden overscroll-contain pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
            collapsed ? 'px-3' : 'px-4'
          }`}
          aria-label="Navegação principal"
        >
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              title={collapsed ? label : undefined}
              aria-label={collapsed ? label : undefined}
              className={({ isActive }) =>
                `relative flex items-center rounded-xl py-3 text-[0.9375rem] font-medium transition ${
                  collapsed ? 'justify-center px-0' : 'gap-3.5 px-4'
                } ${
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
                  {!collapsed && <span className="flex-1">{label}</span>}
                  {to === '/tarefas' && pendingCount > 0 && collapsed && (
                    <span
                      className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-400"
                      aria-label={`${pendingCount} pendentes`}
                    />
                  )}
                  {to === '/tarefas' && pendingCount > 0 && !collapsed && (
                    <span className="min-w-6 rounded-md bg-rose-500/15 px-1.5 py-0.5 text-center text-xs font-semibold text-rose-700 dark:text-rose-200">
                      {pendingCount}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="shrink-0">
          <div className="border-t border-stone-200 px-3 py-2 dark:border-stone-800/80">
            <button
              type="button"
              onClick={() => setSidebarCollapsed(!collapsed)}
              aria-label={collapsed ? 'Expandir menu lateral' : 'Recolher menu lateral'}
              title={collapsed ? 'Expandir menu' : 'Recolher menu'}
              className={`flex w-full items-center rounded-xl py-3 text-[0.9375rem] font-medium text-stone-600 transition hover:bg-stone-200/50 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-white/5 dark:hover:text-stone-100 ${
                collapsed ? 'justify-center' : 'gap-3.5 px-4'
              }`}
            >
              {collapsed ? (
                <ChevronsRight className="h-5 w-5" />
              ) : (
                <>
                  <ChevronsLeft className="h-5 w-5" />
                  Recolher menu
                </>
              )}
            </button>
            <NotificationsMenu variant="sidebar" collapsed={collapsed} />
          </div>
          <div className="border-t border-stone-200 px-3 py-3 dark:border-stone-800/80">
            <UserMenu variant="sidebar" collapsed={collapsed} />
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
              `flex flex-1 flex-col items-center gap-1 pb-2 pt-2 text-[0.6875rem] font-medium transition ${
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
          className={`flex flex-1 flex-col items-center gap-1 pb-2 pt-2 text-[0.6875rem] font-medium transition ${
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