export type ToastType = 'message' | 'success' | 'warning' | 'error';

export interface ToastOptions {
  text: string;
  type?: ToastType;
  preserve?: boolean;
  action?: string;
  onAction?: () => void;
  onUndoAction?: () => void;
}

export interface ToastItem {
  id: number;
  text: string;
  type: ToastType;
  measuredHeight?: number;
  preserve?: boolean;
  action?: string;
  onAction?: () => void;
  onUndoAction?: () => void;
}

interface TimerState {
  timeout?: number;
  remaining: number;
  start: number;
}

const DEFAULT_DURATION_MS = 3200;
const MAX_TOASTS = 6;

let nextId = 0;
let items: ToastItem[] = [];
const timers = new Map<number, TimerState>();
const listeners = new Set<() => void>();

function notify(): void {
  listeners.forEach((fn) => fn());
}

function scheduleClose(id: number, delay: number): void {
  const existing = timers.get(id);
  if (existing?.timeout !== undefined) window.clearTimeout(existing.timeout);
  const start = Date.now();
  const timeout = window.setTimeout(() => toastStore.remove(id), Math.max(200, delay));
  timers.set(id, { timeout, remaining: delay, start });
}

export const toastStore = {
  getSnapshot(): ToastItem[] {
    return items;
  },

  add(input: ToastOptions): number {
    const id = ++nextId;
    const item: ToastItem = {
      id,
      text: input.text,
      type: input.type ?? 'message',
      preserve: input.preserve,
      action: input.action,
      onAction: input.onAction,
      onUndoAction: input.onUndoAction,
    };
    items = [...items.slice(-(MAX_TOASTS - 1)), item];
    if (!item.preserve) scheduleClose(id, DEFAULT_DURATION_MS);
    notify();
    return id;
  },

  setHeight(id: number, height: number): void {
    let changed = false;
    items = items.map((t) => {
      if (t.id !== id || t.measuredHeight === height) return t;
      changed = true;
      return { ...t, measuredHeight: height };
    });
    if (changed) notify();
  },

  remove(id: number): void {
    const state = timers.get(id);
    if (state?.timeout !== undefined) window.clearTimeout(state.timeout);
    timers.delete(id);
    const next = items.filter((t) => t.id !== id);
    if (next.length === items.length) return;
    items = next;
    notify();
  },

  pauseAll(): void {
    const now = Date.now();
    timers.forEach((state) => {
      if (state.timeout === undefined) return;
      window.clearTimeout(state.timeout);
      state.timeout = undefined;
      state.remaining = Math.max(300, state.remaining - (now - state.start));
    });
  },

  resumeAll(): void {
    timers.forEach((state, id) => {
      if (state.timeout !== undefined) return;
      scheduleClose(id, state.remaining);
    });
  },

  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
