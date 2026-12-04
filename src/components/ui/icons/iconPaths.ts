import { circle } from './circle';

/**
 * Set de iconos propio de DevTap (24×24, trazo 1.8, esquinas redondeadas).
 * `fill` es la capa duotono (relleno suave con el color actual); `stroke` es el contorno.
 */
export interface IconDef {
  fill?: string;
  stroke: string;
}

const GEAR =
  'M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z';
const LOCK_BODY = 'M7 11h10a1.5 1.5 0 0 1 1.5 1.5v6A1.5 1.5 0 0 1 17 20H7a1.5 1.5 0 0 1-1.5-1.5v-6A1.5 1.5 0 0 1 7 11Z';
const HOME = 'M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H15v-5.5H9v5.5H5.5A1.5 1.5 0 0 1 4 19Z';
const STAR = 'M12 3.6l2.6 5.2 5.8.9-4.2 4 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4 5.8-.9Z';
const BOLT = 'M13.2 3 5 13.6h6.2L10.6 21 19 10.4h-6.2Z';
const SHIELD = 'M12 3.5 19 6.2v5.4c0 4.3-2.9 7.6-7 9-4.1-1.4-7-4.7-7-9V6.2Z';
const BAG = 'M5.6 8h12.8l-1 11.2A1.5 1.5 0 0 1 15.9 20.5H8.1a1.5 1.5 0 0 1-1.5-1.3Z';
const MAIL = 'M5 5.5h14A1.5 1.5 0 0 1 20.5 7v10a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 17V7A1.5 1.5 0 0 1 5 5.5Z';

export const ICONS = {
  menu: { stroke: 'M4 7h16M4 12h16M4 17h10' },
  home: { fill: HOME, stroke: HOME },
  network: { fill: `${circle(6, 7, 2.6)}${circle(18, 7, 2.6)}${circle(12, 18, 2.6)}`, stroke: `${circle(6, 7, 2.6)}${circle(18, 7, 2.6)}${circle(12, 18, 2.6)}M8.6 7h6.8M7.3 9.3l3.4 6.4M16.7 9.3l-3.4 6.4` },
  upgrades: { stroke: 'M7 12.5l5-5 5 5M7 18l5-5 5 5' },
  bag: { fill: BAG, stroke: `${BAG}M9 10V7a3 3 0 0 1 6 0v3` },
  gear: { fill: circle(12, 12, 3.2), stroke: `${GEAR}${circle(12, 12, 3.2)}` },
  back: { stroke: 'M15 5l-7 7 7 7' },
  close: { stroke: 'M6.5 6.5l11 11M17.5 6.5l-11 11' },
  info: { fill: circle(12, 12, 9), stroke: `${circle(12, 12, 9)}M12 11v5.2M12 7.8h.01` },
  user: { fill: circle(12, 8, 4), stroke: `${circle(12, 8, 4)}M4.5 20.2c1.4-3.4 4.2-5.2 7.5-5.2s6.1 1.8 7.5 5.2` },
  gamepad: {
    fill: 'M7 7.5h10a4.5 4.5 0 0 1 4.5 4.5v2a3 3 0 0 1-5.4 1.8L14.6 14H9.4l-1.5 1.8A3 3 0 0 1 2.5 14v-2A4.5 4.5 0 0 1 7 7.5Z',
    stroke: 'M7 7.5h10a4.5 4.5 0 0 1 4.5 4.5v2a3 3 0 0 1-5.4 1.8L14.6 14H9.4l-1.5 1.8A3 3 0 0 1 2.5 14v-2A4.5 4.5 0 0 1 7 7.5ZM7.5 10v3M6 11.5h3M16 10.5h.01M18 12.5h.01',
  },
  palette: {
    fill: 'M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.5-1.5 0-1.2-1-1.5-1-2.5s.8-1.5 1.8-1.5H17a4 4 0 0 0 4-4c0-4.7-4-8.5-9-8.5Z',
    stroke: 'M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.5-1.5 0-1.2-1-1.5-1-2.5s.8-1.5 1.8-1.5H17a4 4 0 0 0 4-4c0-4.7-4-8.5-9-8.5ZM7.5 11.5h.01M10 7.5h.01M14.5 7.5h.01',
  },
  globe: { fill: circle(12, 12, 9), stroke: `${circle(12, 12, 9)}M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9Z` },
  bug: { fill: 'M8 9a4 4 0 0 1 8 0v5a4 4 0 0 1-8 0Z', stroke: 'M8 9a4 4 0 0 1 8 0v5a4 4 0 0 1-8 0ZM12 10v8M4 12h4M16 12h4M5 7l3 2M19 7l-3 2M5 18l3-2M19 18l-3-2M10 5 9 3M14 5l1-2' },
  volume: { fill: 'M4 9.5h3.5L12 6v12l-4.5-3.5H4Z', stroke: 'M4 9.5h3.5L12 6v12l-4.5-3.5H4ZM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11' },
  vibrate: { fill: 'M9 4h6a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z', stroke: 'M9 4h6a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM4 8.5v7M20 8.5v7M11 17h2' },
  motion: { stroke: 'M4 12h10M4 7h6M4 17h6M15 7l5 5-5 5' },
  keyboard: { fill: 'M4.5 6.5h15A1.5 1.5 0 0 1 21 8v8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16V8a1.5 1.5 0 0 1 1.5-1.5Z', stroke: 'M4.5 6.5h15A1.5 1.5 0 0 1 21 8v8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16V8a1.5 1.5 0 0 1 1.5-1.5ZM7 10.5h.01M11 10.5h.01M15 10.5h.01M8 14h8' },
  trophy: { fill: 'M8 4h8v5a4 4 0 0 1-8 0Z', stroke: 'M8 4h8v5a4 4 0 0 1-8 0ZM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4' },
  logout: { stroke: 'M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14M10 8l-4 4 4 4M6 12h10' },
  bolt: { fill: BOLT, stroke: BOLT },
  star: { fill: STAR, stroke: STAR },
  check: { stroke: 'M5 12.5l4.5 4.5L19 7.5' },
  lock: { fill: LOCK_BODY, stroke: `${LOCK_BODY}M8.5 11V8a3.5 3.5 0 0 1 7 0v3M12 15v1.5` },
  undo: { stroke: 'M9 7 4.5 11.5 9 16M5 11.5h9.5a4.5 4.5 0 0 1 0 9H12' },
  alert: { fill: 'M12 4 2.8 19.5h18.4Z', stroke: 'M10.7 5.2 3.3 17.8A1.5 1.5 0 0 0 4.6 20h14.8a1.5 1.5 0 0 0 1.3-2.2L13.3 5.2a1.5 1.5 0 0 0-2.6 0ZM12 10v4.5M12 17.2h.01' },
  mail: { fill: MAIL, stroke: `${MAIL}M4.5 7.5l7.5 5.5 7.5-5.5` },
  key: { fill: circle(8, 15, 4), stroke: `${circle(8, 15, 4)}M10.8 12.2 19 4M16 7l2.5 2.5M14 9l2 2` },
  eye: { fill: circle(12, 12, 3), stroke: `M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z${circle(12, 12, 3)}` },
  eyeOff: { stroke: 'M3 3l18 18M10.6 5.6A9.8 9.8 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.6 3.4M6.6 6.6C4 8.2 2.5 12 2.5 12s3.5 6.5 9.5 6.5c1.6 0 3-.4 4.3-1M9.9 9.9a3 3 0 0 0 4.2 4.2' },
  shield: { fill: SHIELD, stroke: `${SHIELD}M9 12l2.2 2.2L15.5 10` },
  sun: { fill: circle(12, 12, 4), stroke: `${circle(12, 12, 4)}M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4` },
  moon: { fill: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z', stroke: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z' },
  code: { stroke: 'M8.5 8l-4 4 4 4M15.5 8l4 4-4 4M13.5 5.5l-3 13' },
  sparkles: { fill: 'M10 4l1.6 4.4L16 10l-4.4 1.6L10 16l-1.6-4.4L4 10l4.4-1.6Z', stroke: 'M10 4l1.6 4.4L16 10l-4.4 1.6L10 16l-1.6-4.4L4 10l4.4-1.6ZM18 14.5l.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8Z' },
  chevronRight: { stroke: 'M9.5 6l6 6-6 6' },
  refresh: { stroke: 'M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4' },
} satisfies Record<string, IconDef>;

export type LineIconName = keyof typeof ICONS;
