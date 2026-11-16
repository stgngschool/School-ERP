"use client";

import { useEffect } from "react";
import { RefreshCw, AlertTriangle, Home } from "lucide-react";

export default function GlobalErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[GlobalErrorBoundary] App-level error caught:", error);

    // Auto-reload once if the error is due to an updated Vercel deployment chunk mismatch
    const isChunkError =
      error?.name === "ChunkLoadError" ||
      error?.message?.includes("Loading chunk") ||
      error?.message?.includes("Failed to fetch dynamically imported module");

    if (isChunkError && typeof window !== "undefined") {
      const hasReloaded = sessionStorage.getItem("chunk_reload_attempted");
      if (!hasReloaded) {
        sessionStorage.setItem("chunk_reload_attempted", "true");
        window.location.reload();
      }
    }
  }, [error]);

  const handleHardReload = () => {
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("chunk_reload_attempted");
      window.location.href = "/?view=erp&ts=" + Date.now();
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-4 sm:p-6 text-center">
      <div className="bg-slate-800/90 border border-slate-700/80 p-6 sm:p-8 rounded-3xl max-w-md w-full shadow-2xl space-y-5">
        <div className="w-14 h-14 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
          <AlertTriangle className="w-7 h-7" />
        </div>

        <div className="space-y-1.5">
          <h2 className="text-lg sm:text-xl font-black text-slate-100 tracking-tight">
            Application Refresh Required
          </h2>
          <p className="text-xs text-slate-400 font-medium leading-relaxed">
            The school portal was recently updated or some files were refreshed. Please reload the page to load the latest version.
          </p>
        </div>

        <div className="space-y-2.5 pt-2">
          <button
            onClick={handleHardReload}
            className="w-full py-3 px-5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white text-xs font-black rounded-2xl shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
          >
            <RefreshCw className="w-4 h-4" />
            Reload Portal
          </button>

          <button
            onClick={() => {
              if (typeof window !== "undefined") {
                window.location.href = "/";
              }
            }}
            className="w-full py-2.5 px-4 bg-slate-700/50 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-2xl border border-slate-600/50 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
            Go to School Home
          </button>
        </div>
      </div>
    </div>
  );
}
