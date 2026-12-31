import React, { useEffect } from 'react';
import { Check, Info, AlertTriangle } from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'info' | 'warning';
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onDismiss, 3200);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const toneClasses =
    toast.tone === 'success'
      ? 'bg-emerald-900 text-white border-emerald-700'
      : toast.tone === 'warning'
      ? 'bg-amber-900 text-amber-50 border-amber-700'
      : 'bg-slate-900 text-white border-slate-700';

  const Icon =
    toast.tone === 'success' ? Check : toast.tone === 'warning' ? AlertTriangle : Info;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 inset-x-0 z-50 flex justify-center px-4 pointer-events-none"
    >
      <div
        className={`pointer-events-auto flex items-center gap-2 px-4 py-2.5 rounded-xl border shadow-lg text-xs font-medium max-w-md animate-toast-in ${toneClasses}`}
      >
        <Icon className="w-4 h-4 shrink-0" />
        <span>{toast.text}</span>
      </div>
    </div>
  );
};
