import { useRef } from 'react';
import { LiveField } from '../ui/LiveField';
import { readMeeting } from '../../lib/plans/meeting';
import type { PlanPatch } from '../../lib/plans/patch';
import type { Plan } from '../../types';
import { daysUntil } from '../../utils/dates';

interface MeetingEditorProps {
  plan: Plan;
  onPatch: (base: Plan, patch: PlanPatch, force?: boolean) => void;
}

const labelClass = 'mb-1 block text-xs font-medium text-stone-500 dark:text-stone-400';
const inputClass =
  'w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-500/15 dark:border-stone-700 dark:bg-stone-950/40';
const clearClass =
  'shrink-0 rounded-xl border border-stone-300 px-3 py-2 text-sm font-medium text-stone-600 transition hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-white/5';

export function MeetingEditor({ plan, onPatch }: MeetingEditorProps) {
  const meeting = readMeeting(plan.data);
  // O planejamento como estava quando a pessoa começou a editar o campo.
  const baseRef = useRef<Plan>(plan);
  const markBase = () => {
    baseRef.current = plan;
  };

  const until = meeting.date !== '' ? daysUntil(meeting.date) : null;
  let hint: string | null = null;
  if (until === 0) hint = 'O encontro é hoje';
  else if (until !== null && until > 0) {
    hint = `Faltam ${until} ${until === 1 ? 'dia' : 'dias'}`;
  }

  return (
    <div className="space-y-5">
      {hint && <p className="text-sm font-medium text-rose-600 dark:text-rose-400">{hint}</p>}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="meeting-date" className={labelClass}>
            Data
          </label>
          <div className="flex items-center gap-2">
            {/* Campo não controlado: não atrapalha a digitação. A chave faz o campo
                refletir mudanças vindas do outro aparelho. */}
            <input
              key={`date-${meeting.date === '' ? 'none' : meeting.date}`}
              id="meeting-date"
              type="date"
              min="2000-01-01"
              max="2100-12-31"
              defaultValue={meeting.date}
              onChange={(event) => {
                const next = event.target.value;
                if (next === '' || next === meeting.date) return;
                const year = Number(next.slice(0, 4));
                if (year < 2000 || year > 2100) return;
                onPatch(plan, { data: { date: next }, starts_on: next });
              }}
              className={inputClass}
            />
            {meeting.date !== '' && (
              <button
                type="button"
                className={clearClass}
                onClick={() => onPatch(plan, { data: { date: '' }, starts_on: null })}
              >
                Limpar
              </button>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="meeting-time" className={labelClass}>
            Horário
          </label>
          <div className="flex items-center gap-2">
            <input
              key={`time-${meeting.time === '' ? 'none' : meeting.time}`}
              id="meeting-time"
              type="time"
              defaultValue={meeting.time}
              onBlur={(event) => {
                const next = event.target.value;
                if (next === meeting.time) return;
                onPatch(plan, { data: { time: next } });
              }}
              className={inputClass}
            />
            {meeting.time !== '' && (
              <button
                type="button"
                className={clearClass}
                onClick={() => onPatch(plan, { data: { time: '' } })}
              >
                Limpar
              </button>
            )}
          </div>
        </div>
      </div>

      <div>
        <span className={labelClass}>Local</span>
        <LiveField
          ariaLabel="Local"
          placeholder="Restaurante, cinema, endereço..."
          value={meeting.place}
          maxLength={200}
          allowEmpty
          boxed
          className="text-sm"
          onFocusStart={markBase}
          onCommit={(next) => onPatch(baseRef.current, { data: { place: next } })}
        />
      </div>

      <div>
        <span className={labelClass}>Observações</span>
        <LiveField
          multiline
          allowEmpty
          boxed
          ariaLabel="Observações"
          placeholder="Reserva, o que levar, ideias para o encontro..."
          value={meeting.notes}
          maxLength={5000}
          className="text-sm"
          onFocusStart={markBase}
          onCommit={(next) => onPatch(baseRef.current, { data: { notes: next } })}
        />
      </div>
    </div>
  );
}
