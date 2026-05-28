"use client";

import { useEffect } from "react";
import { useResearchStore } from "@/lib/store";
import { clsx } from "clsx";
import { CheckCircle, Info } from "lucide-react";

export function Toast() {
  const toast = useResearchStore((s) => s.toast);
  const clearToast = useResearchStore((s) => s.clearToast);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(clearToast, 3000);
      return () => clearTimeout(timer);
    }
  }, [toast, clearToast]);

  if (!toast) return null;

  return (
    <div
      className={clsx(
        "fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl border shadow-2xl backdrop-blur-md animate-in slide-in-from-bottom-4 duration-300",
        toast.type === "success"
          ? "bg-emerald-950/80 border-emerald-500/30 text-emerald-200"
          : "bg-violet-950/80 border-violet-500/30 text-violet-200"
      )}
    >
      {toast.type === "success" ? (
        <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
      ) : (
        <Info className="w-4 h-4 text-violet-400 shrink-0" />
      )}
      <span className="text-sm font-medium">{toast.message}</span>
    </div>
  );
}
