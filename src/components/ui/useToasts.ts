import { useCallback } from 'react';
import { toastStore, type ToastOptions } from './toastStore';

/** Hook compatible con la API de notificaciones apiladas (message, success, warning, error). */
export function useToasts() {
  return {
    message: useCallback((options: Omit<ToastOptions, 'type'> | string) => {
      toastStore.add(typeof options === 'string' ? { text: options, type: 'message' } : { ...options, type: 'message' });
    }, []),
    success: useCallback((text: string) => {
      toastStore.add({ text, type: 'success' });
    }, []),
    warning: useCallback((text: string) => {
      toastStore.add({ text, type: 'warning' });
    }, []),
    error: useCallback((text: string) => {
      toastStore.add({ text, type: 'error' });
    }, []),
  };
}
