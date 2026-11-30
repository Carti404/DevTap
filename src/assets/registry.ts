/**
 * Registro de SVG de la identidad v1.2 (Flat 2.0). Vite resuelve cada archivo a una URL con hash.
 * Las claves son rutas relativas sin extensión: `icons/coin`, `keycaps/code-idle`, `servers/router-ok`…
 */
const files = import.meta.glob<string>('./svg/**/*.svg', { eager: true, query: '?url', import: 'default' });

const registry: Record<string, string> = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.replace('./svg/', '').replace('.svg', ''), url]),
);

export type AssetKey = string;

export function assetUrl(key: AssetKey): string {
  const url = registry[key];
  if (!url && import.meta.env.DEV) console.warn(`[assets] SVG no encontrado: ${key}`);
  return url ?? '';
}

export function hasAsset(key: AssetKey): boolean {
  return key in registry;
}
