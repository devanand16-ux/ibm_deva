import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from 'lucide-react';
import type { ToastMessage } from '@/types';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) {
    return null;
  }

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2.5 pl-4"
    >
      {toasts.map((toast) => {
        const iconMap = {
          success: <CheckCircle2 className="h-4 w-4 shrink-0 text-[#13C6B1]" aria-hidden="true" />,
          error: <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" aria-hidden="true" />,
          warning: <TriangleAlert className="h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />,
          info: <Info className="h-4 w-4 shrink-0 text-[#367BFA]" aria-hidden="true" />,
        };

        return (
          <div
            key={toast.id}
            role={toast.variant === 'error' ? 'alert' : 'status'}
            className="pointer-events-auto cv-glass-card cv-animate-in flex items-start gap-3 p-3.5"
          >
            <div className="mt-0.5">{iconMap[toast.variant]}</div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[var(--cv-text-primary)]">{toast.title}</p>
              {toast.description ? (
                <p className="mt-0.5 text-xs text-[var(--cv-text-secondary)]">
                  {toast.description}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-[var(--cv-text-muted)] hover:bg-[var(--cv-surface-alt)] hover:text-[var(--cv-text-primary)]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
