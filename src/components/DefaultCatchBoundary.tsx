import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface Props {
  error?: Error;
  resetErrorBoundary?: () => void;
}

export function DefaultCatchBoundary({ error, resetErrorBoundary }: Props) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-[26px] gold-frame p-[2px] text-center">
        <div className="rounded-[24px] royal-panel px-6 py-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full gold-frame text-[#051324]">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-[#FFF3C4]">
            Something slipped off the board
          </h2>
          <p className="mt-2 text-xs text-[#9FB3C8]">
            {error?.message || "An unexpected error occurred."}
          </p>
          <button
            type="button"
            onClick={() => {
              if (resetErrorBoundary) resetErrorBoundary();
              else window.location.assign("/");
            }}
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-full gold-frame px-5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#051324]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reload
          </button>
        </div>
      </div>
    </div>
  );
}
