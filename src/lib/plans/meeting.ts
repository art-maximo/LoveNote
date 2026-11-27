// Planejamento do tipo "Encontro".
// Dados guardados em plans.data, uma chave por campo.

export interface MeetingData {
  date: string; // AAAA-MM-DD ou vazio
  time: string; // HH:MM ou vazio
  place: string;
  notes: string;
}

function asText(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function asDate(value: unknown): string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : '';
}

function asTime(value: unknown): string {
  return typeof value === 'string' && /^\d{2}:\d{2}$/.test(value) ? value : '';
}

// Lê os dados do banco de forma tolerante (campos ausentes viram vazio).
export function readMeeting(data: Record<string, unknown>): MeetingData {
  return {
    date: asDate(data.date),
    time: asTime(data.time),
    place: asText(data.place),
    notes: asText(data.notes),
  };
}

export function initialMeetingData(): Record<string, unknown> {
  return { date: '', time: '', place: '', notes: '' };
}

// Nome de cada campo, usado nas mensagens de conflito.
export const MEETING_FIELD_LABELS: Record<string, string> = {
  date: 'a data',
  time: 'o horário',
  place: 'o local',
  notes: 'as observações',
};
