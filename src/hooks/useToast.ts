import { useCallback, useRef, useState } from 'react';

export interface ToastItem {
  id: number;
  message: string;
  type: 'success' | 'error';
  duration: number;
}

export function useToast() {
  const [toast, setToast] = useState<ToastItem | null>(null);
  const nextId = useRef(0);

  const showToast = useCallback(
    (message: string, type: ToastItem['type'] = 'success', duration = 2000) => {
      setToast({ id: ++nextId.current, message, type, duration });
    },
    []
  );

  const removeToast = useCallback((id: number) => {
    setToast((current) => (current?.id === id ? null : current));
  }, []);

  return { toast, showToast, removeToast };
}
