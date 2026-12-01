import Decimal from 'decimal.js';

const suffixes = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi'];

function trimZeros(value: string): string {
  return value.replace(/\.0+$|(\.\d*?)0+$/, '$1');
}

export function formatDecimal(value: Decimal, decimals = 1): string {
  if (!value.isFinite()) return '∞';
  if (value.lt(1000)) {
    return trimZeros(value.toFixed(value.lt(10) ? Math.max(decimals, 1) : 0));
  }

  let scaled = value;
  let suffixIndex = 0;

  while (scaled.gte(1000) && suffixIndex < suffixes.length - 1) {
    scaled = scaled.div(1000);
    suffixIndex += 1;
  }

  return `${trimZeros(scaled.toFixed(decimals))}${suffixes[suffixIndex]}`;
}

export function formatBits(value: Decimal): string {
  return trimZeros(value.toFixed(3));
}

export function formatXp(value: Decimal): string {
  return formatDecimal(value.floor(), 0);
}

export function formatPercent(value: number): string {
  return `${Math.round(value * 100)}%`;
}

/** Precios de la tienda: separador de miles hasta 99,999; después notación corta (12K, 3.4M). */
export function formatPrice(value: Decimal): string {
  if (value.lt(100000)) return value.floor().toNumber().toLocaleString('en-US');
  return formatDecimal(value, 1);
}

/** Duración compacta para temporizadores: «11m 48s», «2h 05m», «9s». */
export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  if (m > 0) return `${m}m ${String(sec).padStart(2, '0')}s`;
  return `${sec}s`;
}

/** Número corto sin ceros sobrantes: 1.2, 1.08, 20.4. */
export function formatShort(value: number, decimals = 2): string {
  return trimZeros(value.toFixed(decimals));
}
