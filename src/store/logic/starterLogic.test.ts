import { describe, expect, it } from 'vitest';
import { bugVariant } from '../../core/bugs/bugs';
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

  it('un tap avanza la capa frontend del proyecto', () => {
    const state = createInitialSnapshot();
    const { patch } = starterLogic.tap(state, 'code', ctx);

    expect(patch.project?.layers.frontend.progress).toBe(1);
    expect(patch.project?.layers.frontend.status).toBe('active');
  });

  it('completa frontend y emite celebración al llegar al trabajo requerido', () => {
    const initial = createInitialSnapshot();
    const state = {
      ...initial,
      project: {
        ...initial.project,
        layers: { ...initial.project.layers, frontend: { progress: 999, status: 'active' as const } },
      },
    };
    const { patch, events } = starterLogic.tap(state, 'code', ctx);

    expect(patch.project?.layers.frontend.progress).toBe(1000);
    expect(patch.project?.layers.frontend.status).toBe('complete');
    expect(events.some((event) => event.type === 'projectLayerCompleted' && event.layer === 'frontend')).toBe(true);
  });

  it('no compra una mejora sin fondos', () => {
    const state = createInitialSnapshot();
    const { patch } = starterLogic.buyUpgrade(state, 'tap-power', ctx);
    expect(patch.coins).toBeUndefined();
  });


  it('cada tirada de aparición elige una variante visual estable', () => {
    expect(bugVariant(0)).toBe('mite');
    expect(bugVariant(0.5)).toBe('beetle');
    expect(bugVariant(0.99)).toBe('worm');
  });

  it('un bug aparece cuando vence su temporizador', () => {
    const state = { ...createInitialSnapshot(), nextBugAt: ctx.now };
    const { patch, events } = starterLogic.tick(state, 250, ctx);
    expect(patch.bug?.hp).toBe(patch.bug?.maxHp);
    expect(patch.bug?.variant).toBe('worm');
    expect(events.some((e) => e.type === 'bug' && e.phase === 'spawn')).toBe(true);
  });

  it('los taps bajan la vida del bug y al derrotarlo otorgan recompensa', () => {
    const active = { hp: 1, maxHp: 10, expiresAt: ctx.now + 5000 };
    const state = { ...createInitialSnapshot(), bug: active, nextBugAt: ctx.now + 9000 };
    const { patch, events } = starterLogic.tap(state, 'code', ctx);
    const tapOnly = starterLogic.tap({ ...state, bug: null }, 'code', ctx).patch;
    if (!tapOnly.xp || !tapOnly.coins) throw new Error('El tap base debe producir XP y monedas');
    expect(patch.bug).toBeNull();
    expect(patch.stats?.bugsFixed).toBe(1);
    expect(patch.xp?.minus(tapOnly.xp).toString()).toBe('40');
    expect(patch.coins?.minus(tapOnly.coins).toString()).toBe('80');
    expect(patch.xp?.toString()).toBe('41.09');
    expect(patch.coins?.toString()).toBe('81.09');
    const fixed = events.find((event) => event.type === 'bug' && event.phase === 'fixed');
    expect(fixed?.type).toBe('bug');
    if (fixed?.type === 'bug') {
      expect(fixed.rewardXp?.toString()).toBe('40');
      expect(fixed.rewardCoins?.toString()).toBe('80');
    }
  });

  it('un bug activo recibe daño sin desaparecer si conserva vida', () => {
    const active = { hp: 5, maxHp: 10, expiresAt: ctx.now + 5000 };
    const state = { ...createInitialSnapshot(), bug: active, nextBugAt: ctx.now + 9000 };
    const { patch } = starterLogic.tap(state, 'code', ctx);
    expect(patch.bug?.hp).toBeLessThan(5);
    expect(patch.bug?.hp).toBeGreaterThan(0);
  });

  it('es determinista con el mismo contexto', () => {
    const state = createInitialSnapshot();
    const a = starterLogic.tap(state, 'code', ctx).patch.coins?.toString();
    const b = starterLogic.tap(state, 'code', ctx).patch.coins?.toString();
    expect(a).toBe(b);
  });

  it('activa el boost por 60 segundos y lo deja en enfriamiento', () => {
    const state = createInitialSnapshot();
    const { patch, events } = starterLogic.activateBoost(state, ctx);

    expect(patch.boostExpiresAt).toBe(ctx.now + 60_000);
    expect(patch.boostCooldownUntil).toBe(ctx.now + 360_000);
    expect(events.some((event) => event.type === 'boost' && event.phase === 'activated')).toBe(true);

    const active = { ...state, ...patch };
    const denied = starterLogic.activateBoost(active, ctx);
    expect(denied.patch.boostExpiresAt).toBeUndefined();
    expect(denied.events.some((event) => event.type === 'boost' && event.phase === 'active')).toBe(true);
  });

  it('el boost duplica monedas por tap sin duplicar XP', () => {
    const state = createInitialSnapshot();
    const normal = starterLogic.tap(state, 'code', ctx).patch;
    const boosted = starterLogic.tap({ ...state, boostExpiresAt: ctx.now + 1000 }, 'code', ctx).patch;

    expect(boosted.coins?.toString()).toBe(normal.coins?.mul(2).toString());
    expect(boosted.xp?.toString()).toBe(normal.xp?.toString());
  });

  it('el tick apaga el boost cuando expira', () => {
    const state = { ...createInitialSnapshot(), boostExpiresAt: ctx.now };
    const { patch, events } = starterLogic.tick(state, 250, ctx);

    expect(patch.boostExpiresAt).toBe(0);
    expect(events.some((event) => event.type === 'boost' && event.phase === 'expired')).toBe(true);
  });

  it('aplica progreso offline con eficiencia y sin uptime', () => {
    const initial = createInitialSnapshot();
    const state = {
      ...initial,
      upgradeLevels: { ...initial.upgradeLevels, 'passive-income': 1 },
      nodes: { ...initial.nodes, core: 'idle' as const },
    };
    const { patch, events } = starterLogic.applyOfflineProgress(state, 1200);

    expect(patch.coins?.toString()).toBe('480');
    expect(patch.stats?.offlineMinutes).toBe(20);
    expect(events.some((event) => event.type === 'offlineProgress')).toBe(true);
  });

  it('satura el contador acumulado de minutos offline dentro del formato de guardado', () => {
    const initial = createInitialSnapshot();
    const state = {
      ...initial,
      upgradeLevels: { ...initial.upgradeLevels, 'passive-income': 1 },
      stats: { ...initial.stats, offlineMinutes: 99_990 },
    };
    const { patch } = starterLogic.applyOfflineProgress(state, 1200);

    expect(patch.stats?.offlineMinutes).toBe(100_000);
  });
});
