"use client";

interface ProcessButtonProps {
  onClick: () => void;
  disabled?: boolean;
  isProcessing?: boolean;
  label?: string;
  processingLabel?: string;
}

export default function ProcessButton({
  onClick,
  disabled = false,
  isProcessing = false,
  label = "Process File",
  processingLabel = "Processing…",
}: ProcessButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || isProcessing}
      className={`
        group relative flex w-full items-center justify-center gap-2.5 overflow-hidden rounded-xl px-6 py-4 text-base font-semibold text-white transition-all duration-300
        ${
          disabled && !isProcessing
            ? "cursor-not-allowed bg-slate-300"
            : isProcessing
            ? "cursor-wait bg-gradient-to-r from-indigo-500 to-violet-600"
            : "bg-gradient-to-r from-indigo-500 to-violet-600 shadow-lg shadow-indigo-200 hover:shadow-xl hover:shadow-indigo-300 hover:brightness-110 active:scale-[0.98]"
        }
      `}
      id="process-button"
    >
      {/* Shimmer effect during processing */}
      {isProcessing && (
        <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
      )}

      {isProcessing ? (
        <>
          {/* Spinner */}
          <svg
            className="h-5 w-5 animate-spin"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          {processingLabel}
        </>
      ) : (
        <>
          <svg className="h-5 w-5 transition-transform group-hover:scale-110" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          {label}
        </>
      )}
    </button>
  );
}
