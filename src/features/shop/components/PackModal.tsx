import { useEffect, useRef, useState } from 'react';
import { ChunkyButton } from '../../../components/ui/ChunkyButton';
import { CloseButton } from '../../../components/ui/CloseButton';
import { dialogIn } from '../../../components/motion/motion';
import type { KeycapId, Rarity } from '../../../core/catalog/keycaps.catalog';
import { PACKS, type PackId } from '../../../core/catalog/shop.catalog';
import { gameEvents } from '../../../store/gameEvents';
import { useGameStore } from '../../../store/gameStore';
import { useUiStore } from '../../../store/uiStore';
import { PackCard } from './PackCard';
import { PackReveal } from './PackReveal';

type Reveal = { keyId: KeycapId; rarity: Rarity; isNew: boolean };

/** Modal «Abrir sobre» (marco oscuro, tarjeta scanline y CTA verde). */
export function PackModal() {
  const closeModal = useUiStore((s) => s.closeModal);
  const openPack = useGameStore((s) => s.openPack);
  const equipKey = useGameStore((s) => s.equipKey);
  const [selected, setSelected] = useState<PackId>('legendary');
  const [reveal, setReveal] = useState<Reveal | null>(null);
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => dialogIn(frame.current), []);
  useEffect(
    () =>
      gameEvents.subscribe((e) => {
        if (e.type === 'packOpened') setReveal({ keyId: e.keyId, rarity: e.rarity, isNew: e.isNew });
      }),
    [],
  );

  return (
    <div className="overlay-stage is-alone" role="dialog" aria-modal="true" aria-labelledby="pack-title">
      <div className="modal-frame" ref={frame}>
        <div className="modal-card scan-panel">
          <div className="modal-head">
            <h2 id="pack-title">Abrir sobre</h2>
            <CloseButton onClick={closeModal} />
          </div>
          {reveal ? (
            <PackReveal
              {...reveal}
              onEquip={() => {
                equipKey(reveal.keyId);
                closeModal();
              }}
              onDone={() => setReveal(null)}
            />
          ) : (
            <>
              {PACKS.map((pack) => (
                <PackCard key={pack.id} pack={pack} selected={pack.id === selected} onSelect={() => setSelected(pack.id)} />
              ))}
              <ChunkyButton variant="play" size="wide" onClick={() => openPack(selected)}>
                Abrir
              </ChunkyButton>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
