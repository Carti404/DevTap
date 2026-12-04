import { StickerIcon } from '../../../components/ui/StickerIcon';
import { IconButton } from '../../../components/ui/IconButton';
import { formatDuration } from '../../../core/shared/format';
import { useGameStore } from '../../../store/gameStore';
import { useUiStore } from '../../../store/uiStore';
import { useComboHeat } from '../../fx/hooks/useComboHeat';
import { PlayKeys } from '../../keyboard/components/PlayKeys';
import { ProjectPanel } from '../../project/components/ProjectPanel';
import { ComboBubble } from '../../terminal/components/ComboBubble';
import { Terminal } from '../../terminal/components/Terminal';

/** Inicio: terminal, fila de acciones (logros · combo · boost) y las dos teclas. */
export function HomeScreen() {
  const openOverlay = useUiStore((s) => s.openOverlay);
  const activateBoost = useGameStore((s) => s.activateBoost);
  const boostExpiresAt = useGameStore((s) => s.boostExpiresAt);
  const boostCooldownUntil = useGameStore((s) => s.boostCooldownUntil);
  const comboHeat = useComboHeat();
  const now = Date.now();
  const activeSeconds = boostExpiresAt > now ? Math.ceil((boostExpiresAt - now) / 1000) : 0;
  const cooldownSeconds = !activeSeconds && boostCooldownUntil > now ? Math.ceil((boostCooldownUntil - now) / 1000) : 0;
  const boostReady = !activeSeconds && !cooldownSeconds;
  const boostLabel = activeSeconds
    ? `Boost activo: ${activeSeconds}s`
    : cooldownSeconds
      ? `Boost disponible en ${formatDuration(cooldownSeconds)}`
      : 'Activar boost x2';

  return (
    <section className="panel-stage home" aria-label="Inicio">
      <ProjectPanel />
      <Terminal heat={comboHeat} />
      <div className="action-row" data-in>
        <IconButton label="Logros" shape="round" tone="soft" onClick={() => openOverlay('logros')}>
          <StickerIcon name="trophy" size={23} />
        </IconButton>
        <ComboBubble heat={comboHeat} />
        <IconButton
          label={boostLabel}
          shape="round"
          tone="dark"
          badge={boostReady ? 1 : undefined}
          className={activeSeconds ? 'boost-btn is-active' : 'boost-btn'}
          onClick={activateBoost}
        >
          <StickerIcon name="bolt" size={23} />
          {(activeSeconds || cooldownSeconds) && <span className="boost-time">{activeSeconds ? `${activeSeconds}s` : formatDuration(cooldownSeconds)}</span>}
        </IconButton>
      </div>
      <PlayKeys heat={comboHeat} />
    </section>
  );
}
