/** Teclas cosméticas (Personalizar). `glyph` se usa en las teclas de juego planas; `art` en la retícula. */
export type KeycapId = 'code' | 'prompt' | 'coffee' | 'braces' | 'bug' | 'duck' | 'cloud' | 'bolt';
export type Rarity = 'common' | 'rare' | 'legendary';

export interface KeycapDefinition {
  id: KeycapId;
  name: string;
  glyph: string | null;
  art: string;
  rarity: Rarity;
  face: 'blue' | 'yellow' | 'white' | 'green' | 'coral' | 'pink' | 'violet';
}

export const KEYCAPS: readonly KeycapDefinition[] = [
  { id: 'code', name: 'Código', glyph: '</>', art: 'keycaps/code-idle', rarity: 'common', face: 'blue' },
  { id: 'prompt', name: 'Prompt', glyph: '>_', art: 'keycaps/prompt-idle', rarity: 'common', face: 'green' },
  { id: 'coffee', name: 'Café', glyph: null, art: 'keycaps/coffee-idle', rarity: 'rare', face: 'yellow' },
  { id: 'braces', name: 'Llaves', glyph: '{ }', art: 'keycaps/braces-idle', rarity: 'common', face: 'yellow' },
  { id: 'bug', name: 'Bug', glyph: null, art: 'keycaps/bug-idle', rarity: 'rare', face: 'coral' },
  { id: 'duck', name: 'Pato', glyph: null, art: 'keycaps/duck-idle', rarity: 'legendary', face: 'pink' },
  { id: 'cloud', name: 'Nube', glyph: null, art: 'keycaps/cloud-idle', rarity: 'rare', face: 'white' },
  { id: 'bolt', name: 'Rayo', glyph: null, art: 'keycaps/bolt-idle', rarity: 'legendary', face: 'violet' },
];

export function findKeycap(id: KeycapId): KeycapDefinition {
  return KEYCAPS.find((k) => k.id === id) ?? KEYCAPS[0];
}
