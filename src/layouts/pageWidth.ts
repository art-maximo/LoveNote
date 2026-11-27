// Todas as telas de lista usam a largura ampla do protótipo.
// As telas de detalhe (editores) continuam estreitas, mais confortáveis
// para ler e escrever.
const WIDE_PATHS = new Set<string>([
  '/',
  '/tarefas',
  '/listas',
  '/notas',
  '/planos',
  '/atividades',
]);

export function isWidePath(pathname: string): boolean {
  return WIDE_PATHS.has(pathname);
}
