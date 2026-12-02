import { useEffect } from 'react';
import { Check } from 'lucide-react';
import type { ToastItem } from '@/hooks/useToast';

interface ToastProps extends ToastItem {
  onRemove: (id: number) => void;
}

export default function Toast({ id, message, type, duration, onRemove }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => onRemove(id), duration);
    return () => clearTimeout(timer);
  }, [id, duration, onRemove]);

  return (
    <div
      className={`motion-safe:animate-fade-in-scale fixed top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-3 rounded-lg px-6 py-3 shadow-xl ${
        type === 'success' ? 'bg-accent text-background' : 'bg-red-500 text-white'
      }`}
    >
      {type === 'success' && <Check aria-hidden="true" size={20} strokeWidth={3} />}
      {/* Make back-to-back identical messages distinct to assistive technology. */}
      <span className="font-medium">
        {message}
        {id % 2 === 0 ? '\u00A0' : ''}
      </span>
    </div>
  );
}
