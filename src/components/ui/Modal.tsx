import { useEffect, useRef } from 'react';
import type { MouseEvent, ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  // Etiqueta pequena acima do título (ex.: "CRIAR")
  eyebrow?: string;
  title: string;
  children: ReactNode;
}

// Janela do protótipo: etiqueta rosa, título serifado e botão de fechar.
// O conteúdo só existe enquanto a janela está aberta, então o formulário
// sempre começa limpo. Um campo com data-autofocus recebe o cursor ao abrir.
export function Modal({ open, onClose, eyebrow, title, children }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Usa o <dialog> nativo: foco, tecla Esc e fundo escurecido já vêm prontos.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onClose={() => {
        if (open) onClose();
      }}
      onClick={handleBackdropClick}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100vw-1.5rem)] max-w-xl overflow-y-auto rounded-3xl border border-stone-200 bg-white p-0 text-stone-900 shadow-xl backdrop:bg-black/60 backdrop:backdrop-blur-sm dark:border-stone-800 dark:bg-stone-900 dark:text-stone-100"
    >
      {open && (
        <div className="p-7 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              {eyebrow && (
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-rose-600 dark:text-rose-400">
                  {eyebrow}
                </p>
              )}
              <h2 className="mt-1.5 font-serif text-3xl font-bold tracking-tight">{title}</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-white/5 dark:hover:text-stone-200"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="mt-6">{children}</div>
        </div>
      )}
    </dialog>
  );
}
