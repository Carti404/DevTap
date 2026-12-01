import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { toastStore } from './toastStore';

describe('toastStore', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    const fakeWindow = {
      setTimeout: globalThis.setTimeout.bind(globalThis),
      clearTimeout: globalThis.clearTimeout.bind(globalThis),
    };
    vi.stubGlobal('window', fakeWindow);
    for (const item of toastStore.getSnapshot()) toastStore.remove(item.id);
  });

  afterEach(() => {
    for (const item of toastStore.getSnapshot()) toastStore.remove(item.id);
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('agrega toasts con tipo semántico y los cierra automáticamente', () => {
    toastStore.add({ text: '¡Nivel 2!', type: 'success' });
    expect(toastStore.getSnapshot()).toHaveLength(1);
    expect(toastStore.getSnapshot()[0]?.type).toBe('success');

    vi.advanceTimersByTime(3300);
    expect(toastStore.getSnapshot()).toHaveLength(0);
  });

  it('pausa y reanuda el cierre automático sin perder el tiempo restante', () => {
    toastStore.add({ text: 'Bug detectado', type: 'warning' });
    vi.advanceTimersByTime(2000);
    toastStore.pauseAll();
    vi.advanceTimersByTime(5000);
    expect(toastStore.getSnapshot()).toHaveLength(1);

    toastStore.resumeAll();
    vi.advanceTimersByTime(1300);
    expect(toastStore.getSnapshot()).toHaveLength(0);
  });

  it('limita la cola a 6 toasts y permite eliminar manualmente', () => {
    const ids: number[] = [];
    for (let i = 0; i < 8; i += 1) ids.push(toastStore.add({ text: `Aviso ${i}`, preserve: true }));
    expect(toastStore.getSnapshot()).toHaveLength(6);

    toastStore.remove(ids[ids.length - 1]);
    expect(toastStore.getSnapshot()).toHaveLength(5);
  });
});
