import { Activity, Calendar, CircleCheckBig, FileText, House, List } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  // Nome curto para a barra inferior do celular
  shortLabel: string;
  icon: LucideIcon;
  end: boolean;
  // true = aparece como aba na barra inferior do celular; false = vai para o "Mais"
  mobileTab: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Início', shortLabel: 'Início', icon: House, end: true, mobileTab: true },
  { to: '/tarefas', label: 'Tarefas', shortLabel: 'Tarefas', icon: CircleCheckBig, end: false, mobileTab: true },
  { to: '/listas', label: 'Listas', shortLabel: 'Listas', icon: List, end: false, mobileTab: true },
  { to: '/notas', label: 'Anotações', shortLabel: 'Notas', icon: FileText, end: false, mobileTab: true },
  { to: '/planos', label: 'Planejamentos', shortLabel: 'Planos', icon: Calendar, end: false, mobileTab: false },
  { to: '/atividades', label: 'Atividades', shortLabel: 'Atividades', icon: Activity, end: false, mobileTab: false },
];