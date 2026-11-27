import { useSyncExternalStore } from 'react';

// Preferências de aparência guardadas só neste aparelho (não são dados do casal).
export type FontSize = 'small' | 'normal' | 'large' | 'xlarge';

export const FONT_SIZES: { value: FontSize; label: string; px: number }[] = [
  { value: 'small', label: 'Pequena', px: 14 },
  { value: 'normal', label: 'Normal', px: 16 },
  { value: 'large', label: 'Grande', px: 18 },
  { value: 'xlarge', label: 'Muito grande', px: 20 },
];

const FONT_KEY = 'lovenote-font-size';
const SIDEBAR_KEY = 'lovenote-sidebar-collapsed';

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Sem localStorage (modo privado): a escolha vale só até recarregar.
  }
}

const listeners = new Set<() => void>();
function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function emit(): void {
  listeners.forEach((listener) => listener());
}

// ---- Tamanho da fonte ----
let fontSize: FontSize = 'normal';
const savedFont = read(FONT_KEY);
if (FONT_SIZES.some((option) => option.value === savedFont)) fontSize = savedFont as FontSize;

function applyFont(): void {
  const px = FONT_SIZES.find((option) => option.value === fontSize)?.px ?? 16;
  document.documentElement.style.fontSize = `${px}px`;
}

export function initPrefs(): void {
  applyFont();
}

export function setFontSize(next: FontSize): void {
  fontSize = next;
  write(FONT_KEY, next);
  applyFont();
  emit();
}

export function useFontSize(): FontSize {
  return useSyncExternalStore(subscribe, () => fontSize);
}

// ---- Menu lateral recolhido ----
let collapsed = read(SIDEBAR_KEY) === '1';

export function setSidebarCollapsed(next: boolean): void {
  collapsed = next;
  write(SIDEBAR_KEY, next ? '1' : '0');
  emit();
}

export function useSidebarCollapsed(): boolean {
  return useSyncExternalStore(subscribe, () => collapsed);
}
