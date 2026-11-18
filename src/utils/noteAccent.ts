export interface NoteAccent {
  // Classe da faixa colorida na lateral do cartão
  border: string;
}

const ACCENTS: NoteAccent[] = [
  { border: 'border-l-rose-400' },
  { border: 'border-l-amber-400' },
  { border: 'border-l-violet-400' },
];

// Cada anotação ganha sempre a mesma cor, calculada a partir do seu id.
export function noteAccent(id: string): NoteAccent {
  let hash = 0;
  for (const char of id) hash += char.charCodeAt(0);
  return ACCENTS[hash % ACCENTS.length];
}