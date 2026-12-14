"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from "lucide-react";

type ToastType = "success" | "error" | "warning" | "info";

interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
  duration: number;
}

interface ToastContextType {
  success: (message: string, duration?: number) => void;
  error: (message: string, duration?: number) => void;
  warning: (message: string, duration?: number) => void;
  info: (message: string, duration?: number) => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}

const MAX_TOASTS = 5;
const DEFAULT_DURATION = 4500;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (type: ToastType, message: string, duration = DEFAULT_DURATION) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
      setToasts((prev) => {
        const next = [...prev, { id, type, message, duration }];
        return next.slice(-MAX_TOASTS);
      });
    },
    [],
  );

  const contextValue: ToastContextType = {
    success: (message, duration) => addToast("success", message, duration),
    error: (message, duration) => addToast("error", message, duration),
    warning: (message, duration) => addToast("warning", message, duration),
    info: (message, duration) => addToast("info", message, duration),
  };

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  );
}

function ToastContainer({
  toasts,
  onRemove,
}: {
  toasts: ToastItem[];
  onRemove: (id: string) => void;
}) {
  return (
    <div
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:bottom-4 z-100 flex flex-col gap-3 sm:w-full sm:max-w-sm pointer-events-none"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((t) => (
        <ToastCard key={t.id} toast={t} onRemove={onRemove} />
      ))}
    </div>
  );
}

function ToastCard({
  toast,
  onRemove,
}: {
  toast: ToastItem;
  onRemove: (id: string) => void;
}) {
  useEffect(() => {
    const timer = setTimeout(() => onRemove(toast.id), toast.duration);
    return () => clearTimeout(timer);
  }, [toast.id, toast.duration, onRemove]);

  const styles = {
    success: {
      Icon: CheckCircle2,
      bg: "bg-green-50 dark:bg-green-950/70",
      border: "border-green-200 dark:border-green-800/60",
      icon: "text-green-600 dark:text-green-400",
    },
    error: {
      Icon: XCircle,
      bg: "bg-red-50 dark:bg-red-950/70",
      border: "border-red-200 dark:border-red-800/60",
      icon: "text-red-600 dark:text-red-400",
    },
    warning: {
      Icon: AlertTriangle,
      bg: "bg-orange-50 dark:bg-orange-950/70",
      border: "border-orange-200 dark:border-orange-800/60",
      icon: "text-orange-600 dark:text-orange-400",
    },
    info: {
      Icon: Info,
      bg: "bg-blue-50 dark:bg-blue-950/70",
      border: "border-blue-200 dark:border-blue-800/60",
      icon: "text-blue-600 dark:text-blue-400",
    },
  }[toast.type];

  const { Icon } = styles;

  return (
    <div
      className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border shadow-lg backdrop-blur-md ${styles.bg} ${styles.border} animate-in slide-in-from-right-5 fade-in duration-300`}
      role={toast.type === "error" ? "alert" : "status"}
    >
      <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${styles.icon}`} />
      <p className="flex-1 text-sm font-medium text-foreground leading-snug">
        {toast.message}
      </p>
      <button
        onClick={() => onRemove(toast.id)}
        className="shrink-0 p-1 -m-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 text-foreground/60 hover:text-foreground transition-colors"
        aria-label="Fermer la notification"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
