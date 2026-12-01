import { useLayoutEffect, useRef } from 'react';
import { ChunkyButton } from '../../../components/ui/ChunkyButton';
import { GameIcon } from '../../../components/ui/GameIcon';
import { ensureGsap, reducedMotion } from '../../../components/motion/motion';
import { findKeycap, type KeycapId, type Rarity } from '../../../core/catalog/keycaps.catalog';
import { fxBridge } from '../../fx/fxBridge';

const RARITY_LABEL: Record<Rarity, string> = { common: 'Común', rare: 'Rara', legendary: 'Legendaria' };

interface PackRevealProps {
  keyId: KeycapId;
  rarity: Rarity;
  isNew: boolean;
  onEquip: () => void;
  onDone: () => void;
}

/** Revelado: la carta gira (GSAP), estalla confeti three.js y se ofrece equipar la tecla. */
export function PackReveal({ keyId, rarity, isNew, onEquip, onDone }: PackRevealProps) {
  const card = useRef<HTMLDivElement>(null);
  const keycap = findKeycap(keyId);

  useLayoutEffect(() => {
    const el = card.current;
    if (!el) return;
    if (reducedMotion()) return;
    ensureGsap().fromTo(
      el,
      { rotateY: 180, scale: 0.6, autoAlpha: 0 },
      { rotateY: 0, scale: 1, autoAlpha: 1, duration: 0.9, ease: 'back.out(1.4)', onComplete: () => fxBridge.burstFrom(el, 'reveal') },
    );
  }, [keyId]);

  return (
    <div className="pack-reveal">
      <div ref={card} className={`pack-card reveal-card rarity-${rarity}`}>
        <GameIcon name={keycap.art} label={keycap.name} />
        <strong>{keycap.name}</strong>
        <p>{`${RARITY_LABEL[rarity]} · ${isNew ? '¡Nueva!' : 'Repetida'}`}</p>
      </div>
      <ChunkyButton variant="play" size="wide" onClick={onEquip}>
        Equipar
      </ChunkyButton>
      <ChunkyButton variant="ghost" size="wide" onClick={onDone}>
        Listo
      </ChunkyButton>
    </div>
  );
}
