/** Iconos de trazo fino (currentColor) para chrome y pantallas oscuras: se ven nítidos en ambos temas. */
const PATHS = {
  gear: 'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z',
  back: 'M15 5l-7 7 7 7',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5',
  gamepad: 'M6 8h12a4 4 0 0 1 4 4v2a3 3 0 0 1-5.4 1.8L15 14H9l-1.6 1.8A3 3 0 0 1 2 14v-2a4 4 0 0 1 4-4Z M7 11v3 M5.5 12.5h3 M16 11.5h.01 M18 13.5h.01',
  palette: 'M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.5-1.5 0-1.2-1-1.5-1-2.5s.8-1.5 1.8-1.5H17a4 4 0 0 0 4-4c0-4.7-4-8.5-9-8.5Z M7.5 11.5h.01 M10 7.5h.01 M14.5 7.5h.01',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z M3 12h18 M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9Z',
  bug: 'M8 9a4 4 0 0 1 8 0v5a4 4 0 0 1-8 0V9Z M12 10v8 M4 12h4 M16 12h4 M5 7l3 2 M19 7l-3 2 M5 18l3-2 M19 18l-3-2 M10 5 9 3 M14 5l1-2',
  volume: 'M4 9.5h3.5L12 6v12l-4.5-3.5H4v-5Z M15.5 9a4 4 0 0 1 0 6 M18 6.5a7.5 7.5 0 0 1 0 11',
  vibrate: 'M8 4h8v16H8z M4 8v8 M20 8v8 M11 17h2',
  motion: 'M4 12h10 M4 7h6 M4 17h6 M15 7l5 5-5 5',
  keyboard: 'M3 7h18v11H3z M7 11h.01 M11 11h.01 M15 11h.01 M7 14.5h10',
  trophy: 'M8 4h8v5a4 4 0 0 1-8 0V4Z M8 6H5a3 3 0 0 0 3 4 M16 6h3a3 3 0 0 1-3 4 M12 13v4 M8.5 20h7 M10 17h4',
  bag: 'M5 8h14l-1 12H6L5 8Z M9 8V6a3 3 0 0 1 6 0v2',
  logout: 'M14 4h5v16h-5 M10 8l-4 4 4 4 M6 12h10',
  home: 'M4 11 12 4l8 7 M6 10v10h12V10 M10 20v-6h4v6',
  network: 'M12 5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z M4 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z M20 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z M10.8 4.6 5.4 15.2 M13.2 4.6l5.4 10.6 M6.5 17.5h11',
  upgrades: 'M12 20V8 M6 14l6-6 6 6 M4 4h16',
  bolt: 'M13 2 5 13h5l-1 9 8-11h-5l1-9Z',
  star: 'm12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.4l6.1-.9L12 3Z',
  check: 'm5 12 4.5 4.5L19 7',
  lock: 'M7 11V8a5 5 0 0 1 10 0v3 M5 11h14v10H5V11Z M12 15v3',
} as const;

export type LineIconName = keyof typeof PATHS;

interface LineIconProps {
  name: LineIconName;
  className?: string;
  size?: number;
}

export function LineIcon({ name, className = '', size = 24 }: LineIconProps) {
  return (
    <svg
      className={`line-icon ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
