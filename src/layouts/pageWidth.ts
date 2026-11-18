// Páginas já refeitas no novo visual usam a largura ampla do protótipo.
// As demais (e as telas de detalhe) continuam estreitas, mais confortáveis
// para ler e editar. As próximas partes acrescentam rotas aqui.
const WIDE_PATHS = new Set<string>(['/']);

export function isWidePath(pathname: string): boolean {
  return WIDE_PATHS.has(pathname);
}