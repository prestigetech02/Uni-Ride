import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { cn } from "./cn";

const ToastContext = createContext(null);

const tones = {
  success: "border-success bg-success-soft text-success",
  error: "border-danger bg-danger-soft text-danger",
  info: "border-primary bg-primary-soft text-primary",
};

// Wrap the app once: <ToastProvider><App /></ToastProvider>. Then: const toast = useToast(); toast.success("Driver approved");
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(1);

  const remove = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  const push = useCallback(
    (tone, message) => {
      const id = nextId.current++;
      setToasts((list) => [...list, { id, tone, message }]);
      setTimeout(() => remove(id), 5000);
    },
    [remove]
  );

  const api = useMemo(
    () => ({
      success: (message) => push("success", message),
      error: (message) => push("error", message),
      info: (message) => push("info", message),
    }),
    [push]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div aria-live="polite" className="fixed bottom-4 right-4 z-[60] flex w-[min(92vw,22rem)] flex-col gap-2">
        {toasts.map((t) => (
          <div key={t.id} className={cn("flex items-start justify-between gap-3 rounded-md border-l-4 px-4 py-3 text-sm shadow-md", tones[t.tone])}>
            <span>{t.message}</span>
            <button type="button" onClick={() => remove(t.id)} className="font-semibold underline" aria-label="Dismiss message">
              Dismiss
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}
