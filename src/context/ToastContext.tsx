import { createContext, useContext, useMemo } from 'react';
import type { ReactNode } from 'react';
import { useToast } from '@/hooks/useToast';
import Toast from '@/components/Toast';

type ToastContextType = Pick<ReturnType<typeof useToast>, 'showToast'>;
const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const { toast, showToast, removeToast } = useToast();
  const context = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={context}>
      {children}
      <div className="pointer-events-none fixed inset-0 z-50" role="status" aria-atomic="true">
        {toast && <Toast key={toast.id} {...toast} onRemove={removeToast} />}
      </div>
    </ToastContext.Provider>
  );
}

export function useToastContext(): ToastContextType {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToastContext must be used within a ToastProvider');
  return context;
}
