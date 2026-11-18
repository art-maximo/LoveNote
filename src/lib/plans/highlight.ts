import type { Plan } from '../../types';
import { readTrip } from './trip';

export interface PlanMeta {
  // Horário (ex.: "19:30"), quando o tipo de planejamento tem
  time: string | null;
  // Local (ex.: destino da viagem), quando existe
  place: string | null;
}

// Hora e local de um planejamento, para o destaque "Próximo momento".
export function planMeta(plan: Plan): PlanMeta {
  if (plan.type === 'trip') {
    const destination = readTrip(plan.data).destination.trim();
    return { time: null, place: destination === '' ? null : destination };
  }
  return { time: null, place: null };
}