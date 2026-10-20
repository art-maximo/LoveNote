import { toISODate, todayISO } from './dates';

// Dia local (AAAA-MM-DD) de um timestamp do banco.
export function dayKey(timestamp: string): string {
  return toISODate(new Date(timestamp));
}

// "Hoje", "Ontem" ou "Segunda-feira, 12 de outubro" (com o ano se não for o atual).
export function formatDayHeading(key: string): string {
  if (key === todayISO()) return 'Hoje';

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (key === toISODate(yesterday)) return 'Ontem';

  const [year, month, day] = key.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const sameYear = year === new Date().getFullYear();

  const text = date.toLocaleDateString(
    'pt-BR',
    sameYear
      ? { weekday: 'long', day: 'numeric', month: 'long' }
      : { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' },
  );
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Hora e minuto, ex.: "14:30".
export function formatTime(timestamp: string): string {
  return new Date(timestamp).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}