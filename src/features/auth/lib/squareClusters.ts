/**
 * Racimos de cuadros en las esquinas (referencia Colorma) con la paleta DevTap.
 * Cada fila es más corta que la anterior; el color se interpola en diagonal.
 */
export interface ClusterCell {
  row: number;
  col: number;
  color: string;
}

const TOP: readonly string[] = ['#1B1660', '#6B4BC4', '#3D5CCC', '#2A58A4', '#22A2DD', '#77B8E6'];
const BOTTOM: readonly string[] = ['#FFC72C', '#E0A608', '#22A2DD', '#2A58A4', '#1C3D75'];
const TOP_ROWS = [5, 4, 3, 2, 1];
const BOTTOM_ROWS = [1, 2, 3, 4];

function mix(a: string, b: string, t: number): string {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
}

function ramp(stops: readonly string[], t: number): string {
  const x = Math.min(0.999, Math.max(0, t)) * (stops.length - 1);
  const i = Math.floor(x);
  return mix(stops[i], stops[i + 1], x - i);
}

function build(rows: number[], stops: readonly string[], reverse: boolean): ClusterCell[] {
  const max = rows.length + Math.max(...rows);
  return rows.flatMap((len, row) =>
    Array.from({ length: len }, (_, col) => {
      const t = (row + col) / max;
      return { row, col, color: ramp(stops, reverse ? 1 - t : t) };
    }),
  );
}

export const TOP_CLUSTER = build(TOP_ROWS, [...TOP].reverse(), false);
export const BOTTOM_CLUSTER = build(BOTTOM_ROWS, BOTTOM, true);
export const DRIFT_COLORS = ['#2A58A4', '#22A2DD', '#77B8E6', '#FFC72C', '#3D5CCC'] as const;
