import type { Plan } from '../../types';
import { readMeeting } from './meeting';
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
  if (plan.type === 'meeting') {
    const meeting = readMeeting(plan.data);
    const place = meeting.place.trim();
    return {
      time: meeting.time === '' ? null : meeting.time,
      place: place === '' ? null : place,
    };
  }
  return { time: null, place: null };
}
