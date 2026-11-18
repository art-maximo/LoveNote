import { useEffect } from 'react';
import type { RefObject } from 'react';

// Fecha um menu ao clicar fora dele ou ao apertar Esc.
export function useDismiss(
  ref: RefObject<HTMLElement | null>,
  open: boolean,
  onClose: () => void,
): void {
  useEffect(() => {
    if (!open) return;

    function handlePointer(event: MouseEvent | TouchEvent): void {
      const element = ref.current;
      if (element && event.target instanceof Node && !element.contains(event.target)) {
        onClose();
      }
    }
    function handleKey(event: KeyboardEvent): void {
      if (event.key === 'Escape') onClose();
    }

    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('touchstart', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('touchstart', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [ref, open, onClose]);
}