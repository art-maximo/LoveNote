import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, Plus, X } from 'lucide-react';
import { PlanCard } from '../components/plans/PlanCard';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { PageHeader } from '../components/ui/PageHeader';
import { Skeleton } from '../components/ui/Skeleton';
import { useAuth } from '../hooks/useAuth';
import { useCreatePlan, usePlans } from '../hooks/usePlans';
import { friendlyError } from '../lib/errors';
import { PLAN_TYPES } from '../lib/plans/registry';
import type { PlanTypeInfo } from '../lib/plans/registry';
import type { Plan } from '../types';
import { todayISO } from '../utils/dates';

interface Group {
  key: string;
  title: string;
  past: boolean;
  plans: Plan[];
}

// "dezembro de 2026" -> "Dezembro 2026"
function monthTitle(isoMonth: string): string {
  const [year, month] = isoMonth.split('-').map(Number);
  const text = new Date(year, month - 1, 1).toLocaleDateString('pt-BR', {
    month: 'long',
    year: 'numeric',
  });
  return (text.charAt(0).toUpperCase() + text.slice(1)).replace(' de ', ' ');
}

// Próximos (por mês, do mais perto ao mais longe), depois sem data, depois os já passados.
function buildGroups(plans: Plan[], today: string): Group[] {
  const upcoming = plans
    .filter((plan) => plan.starts_on !== null && plan.starts_on >= today)
    .sort((a, b) => (a.starts_on ?? '').localeCompare(b.starts_on ?? ''));
  const undated = plans
    .filter((plan) => plan.starts_on === null)
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  const past = plans
    .filter((plan) => plan.starts_on !== null && plan.starts_on < today)
    .sort((a, b) => (b.starts_on ?? '').localeCompare(a.starts_on ?? ''));

  const groups: Group[] = [];

  function addByMonth(list: Plan[], isPast: boolean) {
    for (const plan of list) {
      const month = (plan.starts_on ?? '').slice(0, 7);
      const key = `${isPast ? 'past' : 'next'}-${month}`;
      const last = groups[groups.length - 1];
      if (last && last.key === key) {
        last.plans.push(plan);
      } else {
        groups.push({ key, title: monthTitle(month), past: isPast, plans: [plan] });
      }
    }
  }

  addByMonth(upcoming, false);
  if (undated.length > 0) {
    groups.push({ key: 'undated', title: 'Sem data', past: false, plans: undated });
  }
  if (past.length > 0) {
    groups.push({ key: 'past-label', title: 'Já passaram', past: true, plans: [] });
  }
  addByMonth(past, true);
  return groups;
}

export function PlansPage() {
  const navigate = useNavigate();
  const { profile, partner } = useAuth();
  const plansQuery = usePlans();
  const createPlan = useCreatePlan();
  const [picking, setPicking] = useState(false);

  const plans = plansQuery.data;

  const groups = useMemo(() => buildGroups(plans ?? [], todayISO()), [plans]);

  function editorName(id: string | null): string {
    if (id && id === profile?.id) return 'você';
    if (id && id === partner?.id) return partner.display_name;
    return 'alguém';
  }

  function handlePick(info: PlanTypeInfo) {
    createPlan.mutate(info, {
      onSuccess: (plan) => navigate(`/planos/${plan.id}`),
    });
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Planejamentos"
        subtitle="Viagens, encontros e tudo que vocês querem combinar com antecedência."
        action={
          <Button
            icon={
              picking ? <X className="h-[18px] w-[18px]" /> : <Plus className="h-[18px] w-[18px]" />
            }
            onClick={() => setPicking((open) => !open)}
          >
            {picking ? 'Fechar' : 'Criar novo'}
          </Button>
        }
      />

      {picking && (
        <div className="grid gap-4 sm:grid-cols-3">
          {PLAN_TYPES.map((info) => {
            const Icon = info.icon;
            return (
              <button
                key={info.id}
                type="button"
                disabled={createPlan.isPending}
                onClick={() => handlePick(info)}
                className="flex items-start gap-4 rounded-2xl border border-stone-200 bg-white p-5 text-left transition hover:border-rose-300 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60 dark:border-stone-800 dark:bg-stone-900/60 dark:hover:border-rose-500/40"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
                  <Icon className="h-5 w-5" />
                </span>
                <span>
                  <span className="block font-serif text-lg font-bold">{info.label}</span>
                  <span className="mt-0.5 block text-sm text-stone-500 dark:text-stone-400">
                    {info.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      {plansQuery.isPending ? (
        <div className="space-y-4">
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
        </div>
      ) : plansQuery.isError ? (
        <ErrorState
          message={friendlyError(plansQuery.error, 'Não foi possível carregar os planejamentos.')}
          onRetry={() => void plansQuery.refetch()}
        />
      ) : (plans ?? []).length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="Nenhum planejamento ainda"
          description="Clique em Criar novo para planejar uma viagem, um encontro ou a semana de vocês."
        />
      ) : (
        <div className="space-y-10">
          {groups.map((group) =>
            group.plans.length === 0 ? (
              <h2
                key={group.key}
                className="pt-2 text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-stone-400 dark:text-stone-500"
              >
                {group.title}
              </h2>
            ) : (
              <section key={group.key}>
                <h2
                  className={`mb-5 font-serif text-2xl font-bold tracking-tight ${
                    group.past ? 'text-stone-500 dark:text-stone-400' : ''
                  }`}
                >
                  {group.title}
                </h2>
                <ul className="stagger relative space-y-4 border-l-2 border-stone-200 dark:border-stone-800">
                  {group.plans.map((plan) => (
                    <PlanCard
                      key={plan.id}
                      plan={plan}
                      past={group.past}
                      editorName={editorName(plan.updated_by)}
                    />
                  ))}
                </ul>
              </section>
            ),
          )}
        </div>
      )}
    </div>
  );
}
