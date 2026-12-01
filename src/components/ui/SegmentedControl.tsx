import { useLayoutEffect, useRef } from 'react';
import type { Flip } from 'gsap/Flip';
import { captureFlip, playFlip } from '../motion/motion';
import { StickerIcon } from './StickerIcon';
import type { LineIconName } from './LineIcon';

interface Segment<T extends string> {
  id: T;
  label: string;
  icon?: LineIconName;
}

interface SegmentedControlProps<T extends string> {
  segments: readonly Segment<T>[];
  active: T;
  onChange: (id: T) => void;
  label: string;
}

/** Control segmentado en píldora (referencia sudoku): la opción activa es una pastilla blanca que viaja con Flip. */
export function SegmentedControl<T extends string>({ segments, active, onChange, label }: SegmentedControlProps<T>) {
  const flip = useRef<Flip.FlipState | null>(null);
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    playFlip(flip.current);
    flip.current = null;
  }, [active]);

  const select = (id: T) => {
    if (id === active) return;
    flip.current = root.current ? captureFlip(root.current.querySelectorAll('.seg-thumb')[0] ?? root.current) : null;
    onChange(id);
  };

  return (
    <div className="segmented" role="tablist" aria-label={label} ref={root}>
      {segments.map((s) => {
        const isOn = s.id === active;
        return (
          <button key={s.id} type="button" role="tab" aria-selected={isOn} className={`seg ${isOn ? 'is-on' : ''}`.trim()} onClick={() => select(s.id)}>
            {isOn && <span className="seg-thumb" data-flip-id="seg-thumb" aria-hidden="true" />}
            {s.icon && <StickerIcon name={s.icon} size={18} />}
            <span>{s.label}</span>
          </button>
        );
      })}
    </div>
  );
}
