"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

type ToastVariant = "error" | "success";

interface Toast {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  toast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

let toastId = 0;

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const toast = useCallback(
    (message: string, variant: ToastVariant = "error") => {
      const id = ++toastId;
      setToasts((prev) => [...prev, { id, message, variant }]);
    },
    []
  );

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      {mounted &&
        createPortal(
          <div
            aria-live="assertive"
            className="fixed top-4 right-4 z-[9999] flex flex-col gap-2.5 pointer-events-none"
          >
            {toasts.map((t) => (
              <ToastItem key={t.id} toast={t} onDismiss={dismiss} />
            ))}
          </div>,
          document.body
        )}
    </ToastContext.Provider>
  );
}

function ToastItem({
  toast,
  onDismiss,
}: {
  toast: Toast;
  onDismiss: (id: number) => void;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(() => onDismiss(toast.id), 300);
    }, 4500);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const isError = toast.variant === "error";

  return (
    <div
      role="alert"
      className={`pointer-events-auto flex items-start gap-3 w-[360px] max-w-[calc(100vw-2rem)] rounded-xl border px-4 py-3.5 shadow-lg backdrop-blur-sm transition-all duration-300 ease-out ${
        visible
          ? "opacity-100 translate-x-0"
          : "opacity-0 translate-x-8"
      } ${
        isError
          ? "bg-red-50 border-red-200 text-red-800"
          : "bg-lime/10 border-lime/40 text-navy"
      }`}
    >
      <div className="shrink-0 mt-0.5">
        {isError ? (
          <AlertCircle className="h-4.5 w-4.5 text-red-600" />
        ) : (
          <CheckCircle2 className="h-4.5 w-4.5 text-navy" />
        )}
      </div>
      <p className="flex-1 text-sm font-medium leading-snug">
        {toast.message}
      </p>
      <button
        type="button"
        onClick={() => {
          setVisible(false);
          setTimeout(() => onDismiss(toast.id), 300);
        }}
        className={`shrink-0 mt-0.5 cursor-pointer transition-colors duration-200 ${
          isError
            ? "text-red-400 hover:text-red-700"
            : "text-navy/40 hover:text-navy"
        }`}
        aria-label="Dismiss"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
