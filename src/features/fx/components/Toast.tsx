import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { LineIcon, type LineIconName } from '../../../components/ui/LineIcon';
import { toastStore, type ToastItem, type ToastType } from '../../../components/ui/toastStore';

const MAX_VISIBLE = 3;
const FALLBACK_HEIGHT = 54;

const TYPE_ICON: Record<ToastType, LineIconName> = {
  message: 'info',
  success: 'check',
  warning: 'bug',
  error: 'alert',
};

/** Notificaciones apiladas estilo Geist adaptadas a móvil: descienden desde la parte superior. */
export function Toast() {
  const toasts = useSyncExternalStore(toastStore.subscribe, toastStore.getSnapshot, toastStore.getSnapshot);
  const [shownIds, setShownIds] = useState<number[]>([]);
  const [expanded, setExpanded] = useState(false);

  const idsKey = toasts.map((t) => t.id).join(',');

  useEffect(() => {
    const ids = toasts.map((t) => t.id);
    if (!ids.length) {
      setShownIds([]);
      return;
    }
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setShownIds((prev) => {
          const kept = prev.filter((id) => ids.includes(id));
          const added = ids.filter((id) => !kept.includes(id));
          return added.length ? [...kept, ...added] : kept;
        });
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
    // Depend solo de los IDs para no cancelar la animación cuando measureRef actualiza la altura.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey]);

  useEffect(() => {
    if (toasts.length <= 1 && expanded) setExpanded(false);
  }, [toasts.length, expanded]);

  const measureRef = useCallback(
    (toast: ToastItem) => (node: HTMLDivElement | null) => {
      if (!node) return;
      const height = Math.round(node.getBoundingClientRect().height);
      if (height > 0 && toast.measuredHeight !== height) toastStore.setHeight(toast.id, height);
    },
    [],
  );

  if (!toasts.length) return null;

  const visibleStart = Math.max(0, toasts.length - MAX_VISIBLE);

  const transformFor = (index: number): string => {
    const offset = toasts.length - 1 - index;
    if (offset === 0) return 'translate3d(0, 0, 0) scale(1)';
    let y = 0;
    if (expanded) {
      for (let i = toasts.length - 1; i > index; i -= 1) {
        y += (toasts[i]?.measuredHeight ?? FALLBACK_HEIGHT) + 8;
      }
    } else {
      y = offset * 11;
    }
    const scale = expanded ? 1 : Math.max(0.86, 1 - 0.05 * offset);
    return `translate3d(0, ${y}px, 0) scale(${scale})`;
  };

  const pause = () => {
    setExpanded(true);
    toastStore.pauseAll();
  };

  const resume = () => {
    setExpanded(false);
    toastStore.resumeAll();
  };

  return (
    <div
      className="toast-viewport"
      aria-live="polite"
      onMouseEnter={pause}
      onMouseLeave={resume}
    >
      <div className="toast-stack">
        {toasts.map((toast, index) => {
          const offset = toasts.length - 1 - index;
          const isVisible = index >= visibleStart;
          const isShown = shownIds.includes(toast.id);
          const opacity = !isVisible ? 0 : expanded ? 1 : Math.max(0.55, 1 - offset * 0.14);

          return (
            <div
              key={toast.id}
              ref={measureRef(toast)}
              role="status"
              className={`toast toast-${toast.type}${isVisible ? '' : ' is-hidden'}`}
              style={{
                zIndex: 30 - offset,
                opacity: isShown ? opacity : 0,
                transform: isShown ? transformFor(index) : 'translate3d(0, -120%, 0) scale(0.96)',
              }}
            >
              <div className="toast-main">
                <span className="toast-ico" aria-hidden="true">
                  <LineIcon name={TYPE_ICON[toast.type]} size={18} />
                </span>
                <span className="toast-text">{toast.text}</span>
                {!toast.action && (
                  <div className="toast-controls">
                    {toast.onUndoAction && (
                      <button
                        type="button"
                        className="toast-icon-btn"
                        aria-label="Deshacer"
                        onClick={() => {
                          toast.onUndoAction?.();
                          toastStore.remove(toast.id);
                        }}
                      >
                        <LineIcon name="undo" size={14} />
                      </button>
                    )}
                    <button
                      type="button"
                      className="toast-icon-btn"
                      aria-label="Cerrar notificación"
                      onClick={() => toastStore.remove(toast.id)}
                    >
                      <LineIcon name="close" size={14} />
                    </button>
                  </div>
                )}
              </div>
              {toast.action && (
                <div className="toast-actions">
                  <button type="button" className="toast-btn is-ghost" onClick={() => toastStore.remove(toast.id)}>
                    Cerrar
                  </button>
                  <button
                    type="button"
                    className="toast-btn is-primary"
                    onClick={() => {
                      toast.onAction?.();
                      toastStore.remove(toast.id);
                    }}
                  >
                    {toast.action}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
