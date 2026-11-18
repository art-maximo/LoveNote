import { daysUntil, todayISO } from './dates';

function parseISO(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

// "Hoje", "Amanhã", "Ontem" ou "Sex, 14 jun" (com o ano se não for o atual).
export function formatTaskDue(iso: string): string {
  if (iso === todayISO()) return 'Hoje';
  const diff = daysUntil(iso);
  if (diff === 1) return 'Amanhã';
  if (diff === -1) return 'Ontem';

  const date = parseISO(iso);
  const weekday = date.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
  const dayMonth = date
    .toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })
    .replace(/ de /g, ' ')
    .replace('.', '');
  const label = `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)}, ${dayMonth}`;

  return date.getFullYear() === new Date().getFullYear()
    ? label
    : `${label} ${date.getFullYear()}`;
}

// Dia e mês curtos para o "calendarinho": { day: "14", month: "JUN" }.
export function getDayAndMonth(iso: string): { day: string; month: string } {
  const date = parseISO(iso);
  return {
    day: String(date.getDate()),
    month: date.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '').toUpperCase(),
  };
}