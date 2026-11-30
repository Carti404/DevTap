import Decimal from 'decimal.js';

export interface CareerLevel {
  level: number;
  title: string;
  xpRequired: number;
  unlock: string;
}

export const CAREER_LEVELS: CareerLevel[] = [
  { level: 1, title: 'Universidad', xpRequired: 0, unlock: 'Teclado de 2 teclas' },
  { level: 2, title: 'Pasantía', xpRequired: 350, unlock: 'Auto-clicker básico' },
  { level: 3, title: 'Becario', xpRequired: 1450, unlock: 'Redes y servidores' },
  { level: 4, title: 'Desarrollador Jr', xpRequired: 4500, unlock: 'Tienda de switches' },
  { level: 5, title: 'Desarrollador Semi Sr', xpRequired: 11200, unlock: 'Especialización' },
  { level: 6, title: 'Desarrollador Sr', xpRequired: 24000, unlock: 'Segundo slot automático' },
  { level: 7, title: 'Scrum Master', xpRequired: 46000, unlock: 'Bugs frecuentes' },
  { level: 8, title: 'Project Manager', xpRequired: 82000, unlock: 'Bonus offline +20%' },
  { level: 9, title: 'Tech Lead', xpRequired: 138000, unlock: 'Teclado de 4 teclas' },
  { level: 10, title: 'Director de Ingeniería', xpRequired: 220000, unlock: 'Bits mejorados' },
  { level: 11, title: 'CTO', xpRequired: 340000, unlock: 'Exit de Startup' },
];

export function getCareerLevel(xp: Decimal): CareerLevel {
  let current = CAREER_LEVELS[0];

  for (const careerLevel of CAREER_LEVELS) {
    if (xp.gte(careerLevel.xpRequired)) {
      current = careerLevel;
    } else {
      break;
    }
  }

  return current;
}

export interface LevelProgress {
  current: CareerLevel;
  next: CareerLevel | null;
  progress: number;
  xpIntoLevel: Decimal;
  xpNeededForNext: Decimal;
  isMaxLevel: boolean;
}

export function getLevelProgress(xp: Decimal): LevelProgress {
  const current = getCareerLevel(xp);
  const next = CAREER_LEVELS[current.level] ?? null;
  const xpIntoLevel = xp.minus(current.xpRequired);

  if (!next) {
    return {
      current,
      next,
      progress: 1,
      xpIntoLevel,
      xpNeededForNext: new Decimal(0),
      isMaxLevel: true,
    };
  }

  const xpNeededForNext = new Decimal(next.xpRequired).minus(current.xpRequired);
  const progress = xpIntoLevel.div(xpNeededForNext).toNumber();

  return {
    current,
    next,
    progress: Math.min(1, Math.max(0, progress)),
    xpIntoLevel,
    xpNeededForNext,
    isMaxLevel: false,
  };
}
