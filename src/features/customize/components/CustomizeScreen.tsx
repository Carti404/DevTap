import { useState } from 'react';
import { SegmentedControl } from '../../../components/ui/SegmentedControl';
import { KEYCAPS } from '../../../core/catalog/keycaps.catalog';
import { useGameStore } from '../../../store/gameStore';
import { useSettingsStore } from '../../../store/settingsStore';
import { useUiStore } from '../../../store/uiStore';
import { SWITCH_OPTIONS, THEME_OPTIONS } from '../data/customizeOptions';
import { ItemTile } from './ItemTile';
import { PreviewBoard } from './PreviewBoard';

type CustomizeTab = 'teclas' | 'switches' | 'temas';
const TABS = [
  { id: 'teclas', label: 'Teclas', icon: 'ui/customize' },
  { id: 'switches', label: 'Switches', icon: 'icons/bolt' },
  { id: 'temas', label: 'Temas', icon: 'icons/star' },
] as const;

/** Personalizar: preview del set, pestañas de carpeta y retícula con candados y checks. */
export function CustomizeScreen() {
  const [tab, setTab] = useState<CustomizeTab>('teclas');
  const owned = useGameStore((s) => s.ownedKeys);
  const equipped = useGameStore((s) => s.equippedKeys);
  const equipKey = useGameStore((s) => s.equipKey);
  const settings = useSettingsStore();
  const showToast = useUiStore((s) => s.showToast);

  const keyTiles = KEYCAPS.slice(0, 6).map((k) => (
    <ItemTile
      key={k.id}
      art={k.art}
      label={k.name}
      isOn={equipped.includes(k.id)}
      isLocked={!owned.includes(k.id)}
      onSelect={() => (owned.includes(k.id) ? equipKey(k.id) : showToast('Consíguela en un sobre'))}
    />
  ));
  const switchTiles = SWITCH_OPTIONS.map((o) => (
    <ItemTile key={o.id} art={o.art} label={o.label} caption={o.label} isOn={settings.switchId === o.id} isLocked={false}
      onSelect={() => settings.update({ switchId: o.id })} />
  ));
  const themeTiles = THEME_OPTIONS.map((o) => (
    <ItemTile key={o.id} art={o.art} label={o.label} caption={o.label} isOn={settings.theme === o.id} isLocked={false}
      onSelect={() => settings.update({ theme: o.id })} />
  ));

  return (
    <section className="panel-stage" aria-label="Personalizar">
      <h1 className="sr-only">Personalizar</h1>
      <PreviewBoard />
      <SegmentedControl segments={TABS} active={tab} onChange={setTab} label="Categorías" />
      <div className="clean-panel" role="tabpanel">
        <div className="item-grid" key={tab}>
          {tab === 'teclas' ? keyTiles : tab === 'switches' ? switchTiles : themeTiles}
        </div>
      </div>
    </section>
  );
}
