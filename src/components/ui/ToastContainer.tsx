import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useSimrap } from '../../context/SimrapContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useSimrap();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)] pointer-events-none no-print"
    >
      {toasts.map((toast) => {
        const toneClasses =
          toast.tone === 'success'
            ? 'bg-light-success-container text-light-on-success-container border-light-success/20'
            : toast.tone === 'error'
              ? 'bg-light-error-container text-light-on-error-container border-light-error/20'
              : toast.tone === 'warning'
                ? 'bg-light-warning-container text-light-on-warning-container border-light-warning/20'
                : 'bg-light-primary-container text-light-on-primary-container border-light-primary/20';

        const Icon =
          toast.tone === 'success'
            ? CheckCircle2
            : toast.tone === 'error'
              ? XCircle
              : toast.tone === 'warning'
                ? AlertTriangle
                : Info;

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-2.5 rounded-lg border px-4 py-3 shadow-md transition-all duration-200 ${toneClasses}`}
          >
            <Icon className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-body-sm font-medium flex-1">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Tutup pemberitahuan"
              className="shrink-0 opacity-70 hover:opacity-100 rounded p-0.5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
