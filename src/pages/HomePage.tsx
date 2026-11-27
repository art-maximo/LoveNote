import { InstallBanner } from '../components/InstallBanner';
import { ActivitySection } from '../components/dashboard/ActivitySection';
import { FeaturedPlanCard } from '../components/dashboard/FeaturedPlanCard';
import { ListsSection } from '../components/dashboard/ListsSection';
import { NotesSection } from '../components/dashboard/NotesSection';
import { StatTiles } from '../components/dashboard/StatTiles';
import { TasksSection } from '../components/dashboard/TasksSection';
import { useAuth } from '../hooks/useAuth';
import { useConnection } from '../hooks/useConnection';
import { getGreeting } from '../utils/greeting';

export function HomePage() {
  const { profile, partner } = useAuth();
  const { partnerOnline } = useConnection();

  // Ex.: "quinta-feira, 13 de junho" (aparece em maiúsculas pelo estilo)
  const today = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <div className="stagger space-y-10">
      <header className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-rose-600 dark:text-rose-400">
            {today}
          </p>
          <h1 className="mt-2 text-4xl md:text-5xl">
            {getGreeting()}, {profile?.display_name}
          </h1>
          <p className="mt-3 text-stone-500 dark:text-stone-400">
            Aqui está o que vocês planejaram para os próximos dias.
          </p>
        </div>

        {partner && (
          <span className="hidden shrink-0 items-center gap-2 rounded-full border border-stone-200 px-4 py-2 text-sm text-stone-600 sm:inline-flex dark:border-stone-700 dark:text-stone-300">
            <span
              className={`h-2 w-2 rounded-full ${partnerOnline ? 'bg-emerald-500' : 'bg-stone-400'}`}
              aria-hidden="true"
            />
            {partner.display_name} {partnerOnline ? 'está online' : 'está offline'}
          </span>
        )}
      </header>

      <InstallBanner />

      <FeaturedPlanCard />

      <StatTiles />

      <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[3fr_2fr]">
        <TasksSection />
        <ListsSection />
      </div>

      <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[3fr_2fr]">
        <NotesSection />
        <ActivitySection />
      </div>
    </div>
  );
}