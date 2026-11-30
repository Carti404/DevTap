import { GameIcon } from '../../../components/ui/GameIcon';
import { IconButton } from '../../../components/ui/IconButton';
import { useUiStore } from '../../../store/uiStore';
import { useComboHeat } from '../../fx/hooks/useComboHeat';
import { PlayKeys } from '../../keyboard/components/PlayKeys';
import { ComboBubble } from '../../terminal/components/ComboBubble';
import { Terminal } from '../../terminal/components/Terminal';

/** Inicio: terminal, fila de acciones (logros · combo · boost) y las dos teclas. */
export function HomeScreen() {
  const openOverlay = useUiStore((s) => s.openOverlay);
  const showToast = useUiStore((s) => s.showToast);
  const comboHeat = useComboHeat();

  return (
    <section className="panel-stage home" aria-label="Inicio">
      <Terminal heat={comboHeat} />
      <div className="action-row" data-in>
        <IconButton label="Logros" shape="round" tone="soft" onClick={() => openOverlay('logros')}>
          <GameIcon name="ui/trophy" />
        </IconButton>
        <ComboBubble heat={comboHeat} />
        {/* PUNTO DE ENGANCHE: boost temporal (GDD §5.9). Hoy solo avisa. */}
        <IconButton label="Boost" shape="round" tone="dark" badge={1} onClick={() => showToast('Boosts: disponible pronto')}>
          <GameIcon name="ui/boost" />
        </IconButton>
      </div>
      <PlayKeys heat={comboHeat} />
    </section>
  );
}
