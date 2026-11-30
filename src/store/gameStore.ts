import { create } from 'zustand';
import Decimal from 'decimal.js';
import {
  BITS_DROP_AMOUNT,
  BITS_DROP_CHANCE,
  COMBO_WINDOW_MS,
  calculateTap,
} from '../core/economy/economy';
import { getCareerLevel } from '../core/progression/progression';

export interface TerminalLine {
  id: number;
  text: string;
  tone: 'code' | 'success' | 'critical' | 'bits' | 'level';
}

export interface TapBurst {
  id: number;
  keyId: string;
  text: string;
  critical: boolean;
  createdAt: number;
}

interface GameState {
  coins: Decimal;
  bits: Decimal;
  xp: Decimal;
  totalTaps: number;
  criticalTaps: number;
  comboCount: number;
  comboExpiresAt: number;
  uptimeChain: number;
  exits: number;
  terminalLines: TerminalLine[];
  tapBursts: TapBurst[];
  processTap: (keyId: string) => void;
  tick: () => void;
}

const codeSnippets = [
  'const coffee = brew("strong");',
  'npm run deploy:production',
  'interface Dev { passion: boolean }',
  'git commit -m "fix: tiny bug"',
  '<Button variant="cozy" />',
  'await server.warmup()',
  'type Coffee = "latte" | "mocha"',
  'if (bug) patch(bug)',
  'kubectl scale app --replicas=3',
  'console.log("hello devtap")',
  'SELECT * FROM ideas;',
  'docker compose up -d',
  'useEffect(() => sparkle(), [])',
  'ssh root@production --carefully',
  'catch (err) { hydrate(err) }',
  'const uptime = "100%"',
];

let lineId = 0;
let burstId = 0;

function pickSnippet(): string {
  return codeSnippets[Math.floor(Math.random() * codeSnippets.length)];
}

function pushLine(lines: TerminalLine[], line: Omit<TerminalLine, 'id'>): TerminalLine[] {
  return [...lines, { ...line, id: lineId++ }].slice(-18);
}

export const useGameStore = create<GameState>((set, get) => ({
  coins: new Decimal(0),
  bits: new Decimal(0),
  xp: new Decimal(0),
  totalTaps: 0,
  criticalTaps: 0,
  comboCount: 0,
  comboExpiresAt: 0,
  uptimeChain: 0,
  exits: 0,
  terminalLines: [
    {
      id: lineId++,
      text: 'DevTap terminal lista. Empieza a programar.',
      tone: 'success',
    },
  ],
  tapBursts: [],

  processTap: (keyId) => {
    const now = Date.now();

    set((state) => {
      const previousCareer = getCareerLevel(state.xp);
      const comboIsActive = state.comboExpiresAt > now;
      const nextComboCount = Math.min(comboIsActive ? state.comboCount + 1 : 1, 100);
      const result = calculateTap({
        careerLevel: previousCareer.level,
        comboCount: nextComboCount,
        uptimeChain: state.uptimeChain,
      });

      const nextCoins = state.coins.add(result.coins);
      const nextXp = state.xp.add(result.xp);
      const nextCareer = getCareerLevel(nextXp);
      const droppedBits = Math.random() < BITS_DROP_CHANCE;
      const bitsGain = droppedBits ? BITS_DROP_AMOUNT : new Decimal(0);

      let lines = pushLine(state.terminalLines, {
        text: pickSnippet(),
        tone: 'code',
      });

      if (result.isCritical) {
        lines = pushLine(lines, {
          text: `CRÍTICO x2.5 — commit perfecto +${result.coins.toFixed(1)} monedas`,
          tone: 'critical',
        });
      }

      if (droppedBits) {
        lines = pushLine(lines, {
          text: `Drop raro encontrado: +${BITS_DROP_AMOUNT.toFixed(2)} Bits`,
          tone: 'bits',
        });
      }

      if (nextCareer.level !== previousCareer.level) {
        lines = pushLine(lines, {
          text: `Nuevo cargo desbloqueado: ${nextCareer.title}`,
          tone: 'level',
        });
      }

      const burst: TapBurst = {
        id: burstId++,
        keyId,
        text: `+${result.coins.toFixed(result.coins.lt(10) ? 1 : 0)}`,
        critical: result.isCritical,
        createdAt: now,
      };

      return {
        coins: nextCoins,
        bits: state.bits.add(bitsGain),
        xp: nextXp,
        totalTaps: state.totalTaps + 1,
        criticalTaps: state.criticalTaps + (result.isCritical ? 1 : 0),
        comboCount: nextComboCount,
        comboExpiresAt: now + COMBO_WINDOW_MS,
        terminalLines: lines,
        tapBursts: [...state.tapBursts.filter((item) => now - item.createdAt < 850), burst],
      };
    });
  },

  tick: () => {
    const now = Date.now();
    const state = get();

    const nextComboCount = state.comboExpiresAt <= now ? 0 : state.comboCount;
    const nextBursts = state.tapBursts.filter((burst) => now - burst.createdAt < 850);

    if (nextComboCount !== state.comboCount || nextBursts.length !== state.tapBursts.length) {
      set({
        comboCount: nextComboCount,
        tapBursts: nextBursts,
      });
    }
  },
}));
