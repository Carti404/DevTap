import { useEffect } from 'react';
import { floatAt, floatFrom } from '../../../components/motion/floatText';
import { pop, shake } from '../../../components/motion/motion';
import { formatDecimal, formatDuration } from '../../../core/shared/format';
import { haptics } from '../../../services/haptics';
import { sfx } from '../../../services/audio';
import { gameEvents, type GameEvent } from '../../../store/gameEvents';
import { useUiStore } from '../../../store/uiStore';
import { fxBridge } from '../fxBridge';

const $ = (selector: string) => document.querySelector(selector);
/** El botón que disparó la acción conserva el foco; sirve de origen para los efectos. */
const actor = () => (document.activeElement instanceof HTMLElement ? document.activeElement : null);
const TAP_VISUAL_MS = 140;
let lastTapVisualAt = -Infinity;

function onTap(event: Extract<GameEvent, { type: 'tap' }>): void {
  const { origin, critical, amount } = event;
  sfx.play(critical ? 'crit' : 'key');
  haptics.cue(critical ? 'heavy' : 'tap');
  pop($('.orb-wallet'), 1.06);
  if (!origin) return;
  const now = window.performance.now();
  if (!critical && now - lastTapVisualAt < TAP_VISUAL_MS) return;
  lastTapVisualAt = now;
  fxBridge.burstAt(origin.x, origin.y, critical ? 'crit' : 'tap');
  floatAt(origin.x, origin.y - 28, `+${formatDecimal(amount, 1)}`, critical ? 'crit' : 'coin');
  if (critical) shake($('.term'), 6);
}

/** Traduce eventos de juego a sonido, háptica, partículas y texto flotante (patrón game-fx de Resoft). */
function react(event: GameEvent): void {
  const toast = useUiStore.getState().showToast;
  switch (event.type) {
    case 'tap': return onTap(event);
    case 'comboUp':
      sfx.play('combo', event.multiplier);
      return fxBridge.burstFrom($('.combo-pill'), 'combo');
    case 'levelUp':
      sfx.play('levelUp');
      haptics.cue('success');
      fxBridge.burstFrom($('.topbar-title'), 'reveal');
      return toast(`¡Nivel ${event.level}! ${event.title}`, 'success');
    case 'btcDrop':
      sfx.play('coin');
      floatFrom($('.btc-badge'), `+${event.amount.toString()}`, 'crit');
      return toast('Drop raro: BTC', 'success');
    case 'purchase':
      sfx.play('buy');
      haptics.cue('success');
      fxBridge.burstFrom(actor(), 'purchase');
      return floatFrom(actor(), `-${formatDecimal(event.cost, 1)}`, 'info');
    case 'denied':
      sfx.play('denied');
      haptics.cue('error');
      shake(actor());
      return toast(event.reason === 'funds' ? 'Te faltan monedas' : event.reason === 'max' ? 'Nivel máximo' : 'Aún bloqueado', 'error');
    case 'nodeOnline':
      sfx.play('unlock');
      return fxBridge.burstFrom($(`[data-node="${event.id}"]`), 'node');
    case 'packOpened':
      sfx.play('reveal');
      return haptics.cue('success');
    case 'equip':
      return sfx.play('toggle');
    case 'boost':
      if (event.phase === 'activated') {
        sfx.play('unlock');
        haptics.cue('success');
        fxBridge.burstFrom(actor(), 'reveal');
        return toast('Boost x2 activo por 60s', 'success');
      }
      if (event.phase === 'active') return toast(`Boost activo: ${formatDuration((event.remainingMs ?? 0) / 1000)} restantes`, 'message');
      if (event.phase === 'cooldown') {
        sfx.play('denied');
        return toast(`Boost disponible en ${formatDuration((event.remainingMs ?? 0) / 1000)}`, 'warning');
      }
      return toast('Boost terminado', 'message');
    case 'projectLayerCompleted':
      sfx.play('levelUp');
      haptics.cue('success');
      fxBridge.burstFrom($('.project-panel'), 'reveal');
      return toast('¡Frontend completado! La interfaz ya cobró vida', 'success');
    case 'offlineProgress':
      sfx.play('coin');
      haptics.cue('success');
      return toast(`Progreso offline: +${formatDecimal(event.coins, 1)} monedas en ${event.minutes} min`, 'success');
    case 'bug': {
      sfx.play(event.phase === 'spawn' ? 'bugAlarm' : event.phase === 'fixed' ? 'buy' : 'denied');
      haptics.cue(event.phase === 'spawn' ? 'warning' : event.phase === 'fixed' ? 'success' : 'error');
      if (event.phase === 'spawn') return toast('¡Bug en el código! Atácalo con las teclas', 'warning');
      if (event.phase === 'fixed') {
        const reward = [event.rewardXp && `+${formatDecimal(event.rewardXp, 0)} XP`, event.rewardCoins && `+${formatDecimal(event.rewardCoins, 1)} monedas`].filter(Boolean).join(' y ');
        return toast(`Bug corregido: ${reward}`, 'success');
      }
      return toast('El bug escapó', 'error');
    }
  }
}

export function useGameFx(): void {
  useEffect(() => gameEvents.subscribe(react), []);
}
