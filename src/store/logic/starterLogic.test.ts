import { describe, expect, it } from 'vitest';
import { createInitialSnapshot } from '../initialState';
import { starterLogic } from './starterLogic';

const ctx = { now: 1_000, random: () => 0.99 };

describe('starterLogic', () => {
  it('un tap suma monedas y emite evento tap', () => {
    const state = createInitialSnapshot();
    const { patch, events } = starterLogic.tap(state, 'code', ctx);
    expect(patch.coins?.gt(0)).toBe(true);
    expect(events.some((e) => e.type === 'tap')).toBe(true);
  });

  it('taps seguidos dentro de la ventana acumulan combo', () => {
    let state = createInitialSnapshot();
    for (let i = 0; i < 5; i += 1) state = { ...state, ...starterLogic.tap(state, 'code', { ...ctx, now: ctx.now + i }).patch };
    expect(state.comboCount).toBe(5);
  });

  it('no compra una mejora sin fondos', () => {
    const state = createInitialSnapshot();
    const { patch } = starterLogic.buyUpgrade(state, 'tap-power', ctx);
    expect(patch.coins).toBeUndefined();
  });

  it('es determinista con el mismo contexto', () => {
    const state = createInitialSnapshot();
    const a = starterLogic.tap(state, 'code', ctx).patch.coins?.toString();
    const b = starterLogic.tap(state, 'code', ctx).patch.coins?.toString();
    expect(a).toBe(b);
  });
});
