import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { MutableRefObject, RefObject } from 'react';

// Quanto tempo a linha que saiu da lista leva para sumir (combina com o CSS "task-leave").
export const LEAVE_MS = 650;
// Quanto tempo a tarefa fica no lugar, já concluída, antes de deslizar para a nova posição.
export const HOLD_MS = 450;

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface Ghost<T> {
  item: T;
  index: number;
}

export interface LingeringResult<T> {
  // Linhas a desenhar: as da lista + as que acabaram de sair (ainda se despedindo)
  rows: T[];
  // Ids das que estão saindo
  leavingIds: Set<string>;
  // true durante o instante em que a lista ainda vai ser ajustada (useFlip deve esperar)
  settlingRef: MutableRefObject<boolean>;
  // true enquanto a tarefa clicada se desvanece, antes de mudar de lugar
  holding: boolean;
}

// Quando um item sai da lista por causa de uma alteração (ex.: tarefa concluída
// na aba "Pendentes"), ele não some de uma vez: fica um instante no lugar,
// já mostrando o novo estado, e então se recolhe suavemente.
// "resetKey" muda quando a pessoa troca filtro ou busca: nesse caso nada se despede.
export function useLingering<T extends { id: string }>(
  items: T[],
  resetKey: string,
  latest: (id: string) => T | undefined,
): LingeringResult<T> {
  const prevItems = useRef<T[]>(items);
  const prevKey = useRef(resetKey);
  const latestRef = useRef(latest);
  const timers = useRef(new Map<string, number>());
  const holdTimer = useRef<number | null>(null);
  const settlingRef = useRef(false);
  const [ghosts, setGhosts] = useState<Ghost<T>[]>([]);
  // Ordem "congelada" enquanto a tarefa mostra o novo estado antes de mudar de lugar
  const [held, setHeld] = useState<string[] | null>(null);

  useEffect(() => {
    latestRef.current = latest;
  });

  // Ao sair da tela, cancela os temporizadores pendentes.
  useEffect(() => {
    const pending = timers.current;
    return () => {
      for (const timer of pending.values()) window.clearTimeout(timer);
      pending.clear();
      if (holdTimer.current !== null) window.clearTimeout(holdTimer.current);
    };
  }, []);

  useLayoutEffect(() => {
    settlingRef.current = false;
    const before = prevItems.current;
    const keyChanged = prevKey.current !== resetKey;
    prevItems.current = items;
    prevKey.current = resetKey;

    if (keyChanged || prefersReducedMotion()) {
      for (const timer of timers.current.values()) window.clearTimeout(timer);
      timers.current.clear();
      setGhosts((old) => (old.length === 0 ? old : []));
      if (holdTimer.current !== null) window.clearTimeout(holdTimer.current);
      holdTimer.current = null;
      setHeld(null);
      return;
    }

    // Só mudou a ordem (ex.: tarefa concluída desce): a linha fica um instante
    // no lugar com o novo estado e só depois desliza para a nova posição.
    const sameSet =
      before.length === items.length && items.every((item) => before.some((b) => b.id === item.id));
    const reordered = sameSet && items.some((item, index) => before[index]?.id !== item.id);
    if (reordered) {
      settlingRef.current = true;
      setHeld((old) => old ?? before.map((item) => item.id));
      if (holdTimer.current !== null) window.clearTimeout(holdTimer.current);
      holdTimer.current = window.setTimeout(() => {
        holdTimer.current = null;
        settlingRef.current = false;
        setHeld(null);
      }, HOLD_MS);
    }

    const present = new Set(items.map((item) => item.id));
    const gone: Ghost<T>[] = [];
    before.forEach((item, index) => {
      if (!present.has(item.id) && !timers.current.has(item.id)) {
        gone.push({ item: latestRef.current(item.id) ?? item, index });
      }
    });
    if (gone.length === 0) return;
    settlingRef.current = true;

    setGhosts((old) => [...old, ...gone]);
    for (const ghost of gone) {
      const id = ghost.item.id;
      const timer = window.setTimeout(() => {
        timers.current.delete(id);
        setGhosts((old) => old.filter((entry) => entry.item.id !== id));
      }, LEAVE_MS);
      timers.current.set(id, timer);
    }
  }, [items, resetKey]);

  const present = new Set(items.map((item) => item.id));
  const active = ghosts
    .filter((ghost) => !present.has(ghost.item.id))
    .sort((a, b) => a.index - b.index);

  let base = items;
  if (held !== null) {
    const byId = new Map(items.map((item) => [item.id, item]));
    const ordered: T[] = [];
    for (const id of held) {
      const item = byId.get(id);
      if (item) ordered.push(item);
    }
    const heldSet = new Set(held);
    base = [...ordered, ...items.filter((item) => !heldSet.has(item.id))];
  }

  const rows = [...base];
  for (const ghost of active) {
    rows.splice(Math.min(ghost.index, rows.length), 0, ghost.item);
  }

  return { rows, leavingIds: new Set(active.map((ghost) => ghost.item.id)), settlingRef,
    holding: held !== null,
  };
}

// Quando as linhas trocam de ordem (ex.: tarefa concluída desce para o fim),
// elas deslizam até o novo lugar em vez de pular.
// Cada linha precisa do atributo data-flip-id.
export function useFlip(
  containerRef: RefObject<HTMLElement | null>,
  resetKey: string,
  orderKey: string,
  leavingCount: number,
  // A linha que a pessoa acabou de mexer: ela reaparece no novo lugar em vez de deslizar
  // (assim não atravessa as outras)
  focusId: string | null = null,
  // Enquanto true, a lista ainda vai mudar de novo neste mesmo instante: não anima
  settlingRef: MutableRefObject<boolean> | null = null,
): void {
  const positions = useRef(new Map<string, number>());
  const lastKey = useRef(resetKey);
  const lastLeaving = useRef(leavingCount);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    // Consome o aviso: só a renderização do instante da mudança é ignorada
    if (settlingRef?.current) {
      settlingRef.current = false;
      return;
    }

    // Troca de filtro/busca ou linha que acabou de sair: só atualiza as posições.
    const skip =
      lastKey.current !== resetKey ||
      lastLeaving.current !== leavingCount ||
      prefersReducedMotion();
    lastKey.current = resetKey;
    lastLeaving.current = leavingCount;

    const next = new Map<string, number>();
    container.querySelectorAll<HTMLElement>('[data-flip-id]').forEach((element) => {
      const id = element.dataset.flipId;
      if (!id) return;
      // offsetTop não muda quando a página rola (getBoundingClientRect mudaria)
      const top = element.offsetTop;
      next.set(id, top);
      const old = positions.current.get(id);
      if (!skip && old !== undefined && Math.abs(old - top) > 1) {
        if (id === focusId) {
          element.animate(
            [
              { opacity: 0, transform: 'scale(0.98)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 420, delay: 60, easing: 'ease-out', fill: 'backwards' },
          );
          return;
        }
        element.animate(
          [{ transform: `translateY(${old - top}px)` }, { transform: 'none' }],
          { duration: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
        );
      }
    });
    positions.current = next;
  }, [containerRef, resetKey, orderKey, leavingCount, focusId, settlingRef]);
}

// "true" só durante a abertura da tela. Serve para a entrada em sequência dos
// cartões rodar uma vez só: se a classe ficasse, o navegador repetiria a animação
// toda vez que o React reposiciona uma linha (e a linha piscaria).
export function useIntro(ms = 1000): boolean {
  const [intro, setIntro] = useState(true);
  useEffect(() => {
    const timer = window.setTimeout(() => setIntro(false), ms);
    return () => window.clearTimeout(timer);
  }, [ms]);
  return intro;
}
