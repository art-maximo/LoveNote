import { Check } from 'lucide-react';

interface TaskCheckboxProps {
  checked: boolean;
  disabled?: boolean;
  onToggle: () => void;
  label?: string;
}

// O quadradinho de marcar do protótipo (cheio de rosa quando concluído).
export function TaskCheckbox({ checked, disabled = false, onToggle, label }: TaskCheckboxProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label ?? (checked ? 'Marcar como pendente' : 'Marcar como concluída')}
      disabled={disabled}
      onClick={onToggle}
      className="flex h-9 w-9 shrink-0 items-center justify-center disabled:cursor-not-allowed disabled:opacity-50"
    >
      <span
        className={`flex h-[22px] w-[22px] items-center justify-center rounded-md border-2 transition ${
          checked
            ? 'border-rose-500 bg-rose-500 text-white'
            : 'border-stone-300 dark:border-stone-600'
        }`}
      >
        {checked && <Check className="animate-check-pop h-3.5 w-3.5" strokeWidth={3} />}
      </span>
    </button>
  );
}