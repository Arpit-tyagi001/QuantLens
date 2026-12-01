import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    ({ title, description, type = 'info', duration = 3200 }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, type }]);
      if (duration > 0) {
        setTimeout(() => dismiss(id), duration);
      }
      return id;
    },
    [dismiss]
  );

  const getDotColor = (type) => {
    switch (type) {
      case 'success':
        return 'bg-emerald-500 shadow-[0_0_8px_#10b981]';
      case 'error':
        return 'bg-rose-500 shadow-[0_0_8px_#f43f5e]';
      default:
        return 'bg-white shadow-[0_0_8px_rgba(255,255,255,0.4)]';
    }
  };

  return (
    <ToastContext.Provider value={{ toast, dismiss }}>
      {children}

      {/* Bottom-Right Vercel Toast Stack */}
      <div
        className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
        aria-live="polite"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex items-start justify-between gap-3 px-4 py-3 rounded-lg bg-[#0a0a0a]/95 border border-neutral-800 shadow-2xl backdrop-blur-xl animate-fade-in vercel-card-shine"
          >
            <div className="flex items-start gap-2.5">
              <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${getDotColor(t.type)}`} />
              <div>
                <div className="text-xs font-medium text-white">{t.title}</div>
                {t.description && (
                  <div className="text-[11px] font-mono text-neutral-400 mt-0.5">{t.description}</div>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              className="text-neutral-500 hover:text-white text-xs transition-colors shrink-0"
              aria-label="Dismiss notification"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return { toast: () => {}, dismiss: () => {} };
  }
  return ctx;
}
