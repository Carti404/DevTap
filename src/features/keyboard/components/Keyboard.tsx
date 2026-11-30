import { useEffect, useState } from 'react';
import { BASE_COMBO_CAP, COMBO_WINDOW_MS, comboMultiplier } from '../../../core/economy/economy';
import { useGameStore } from '../../../store/gameStore';

const keys = [
  { id: 'build', symbol: '</>', label: 'build', accent: 'lavender' },
  { id: 'ship', symbol: '{ }', label: 'ship', accent: 'mint' },
] as const;

export function Keyboard() {
  const processTap = useGameStore((state) => state.processTap);
  const tick = useGameStore((state) => state.tick);
  const comboCount = useGameStore((state) => state.comboCount);
  const comboExpiresAt = useGameStore((state) => state.comboExpiresAt);
  const tapBursts = useGameStore((state) => state.tapBursts);
  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      tick();
      setNow(Date.now());
    }, 50);

    return () => window.clearInterval(timer);
  }, [tick]);

  const comboTimeRemaining = Math.max(0, comboExpiresAt - now);
  const comboTimeProgress = comboCount > 0 ? comboTimeRemaining / COMBO_WINDOW_MS : 0;
  const comboFillProgress = comboCount / 100;
  const multiplier = comboMultiplier(comboCount, BASE_COMBO_CAP);

  const handleTap = (keyId: string) => {
    processTap(keyId);
    setPressedKey(keyId);

    if ('vibrate' in navigator) {
      navigator.vibrate(8);
    }

    window.setTimeout(() => {
      setPressedKey((current) => (current === keyId ? null : current));
    }, 90);
  };

  return (
    <section className="keyboard-zone" aria-label="Teclado principal">
      <div className="combo-panel">
        <div className="combo-copy">
          <span>Combo</span>
          <strong>x{multiplier.toFixed(2)}</strong>
        </div>
        <div className="combo-meter" aria-label={`Combo ${comboCount} de 100`}>
          <div className="combo-fill" style={{ width: `${comboFillProgress * 100}%` }} />
          <div className="combo-time" style={{ width: `${comboTimeProgress * 100}%` }} />
        </div>
        <div className="combo-meta">
          <span>{comboCount}/100 taps</span>
          <span>{comboCount > 0 ? 'mantén el ritmo' : 'toca para iniciar'}</span>
        </div>
      </div>

      <div className="mechanical-keyboard">
        <div className="keyboard-glow" />
        <div className="keys-row">
          {keys.map((key) => {
            const bursts = tapBursts.filter((burst) => burst.keyId === key.id);

            return (
              <button
                key={key.id}
                type="button"
                className={`keycap keycap-${key.accent} ${pressedKey === key.id ? 'is-pressed' : ''}`}
                onClick={() => handleTap(key.id)}
                aria-label={`Tecla ${key.label}`}
              >
                <span className="keycap-shine" />
                <span className="keycap-symbol">{key.symbol}</span>
                <span className="keycap-label">{key.label}</span>

                {bursts.map((burst) => (
                  <span
                    key={burst.id}
                    className={`tap-burst ${burst.critical ? 'tap-burst-critical' : ''}`}
                  >
                    {burst.text}
                  </span>
                ))}
              </button>
            );
          })}
        </div>
        <div className="keyboard-base">
          <span />
          <span />
          <span />
        </div>
      </div>
    </section>
  );
}
