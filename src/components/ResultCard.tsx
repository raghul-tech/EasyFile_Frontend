"use client";

import type { ProcessedFileResult } from "@/src/services/mockApi";

interface ResultCardProps {
  result: ProcessedFileResult;
  onReset: () => void;
}

export default function ResultCard({ result, onReset }: ResultCardProps) {
  const handleDownload = () => {
    if (result.downloadUrl && (result.downloadUrl.startsWith("blob:") || result.downloadUrl.startsWith("http"))) {
      const a = document.createElement("a");
      a.href = result.downloadUrl;
      a.download = result.fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } else {
      alert("Download URL not available.");
    }
  };

  // --- Success state ---
  if (result.success) {
    return (
      <div className="overflow-hidden rounded-2xl border-2 border-emerald-200 bg-emerald-50/50" id="result-card-success">
        {/* Header bar */}
        <div className="flex items-center gap-2 bg-emerald-100/80 px-6 py-3">
          <svg className="h-5 w-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-sm font-semibold text-emerald-800">Processing Complete</span>
        </div>

        <div className="p-6">
          {/* File info grid */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-white/80 p-3">
              <p className="text-xs font-medium text-slate-400">File Name</p>
              <p className="mt-0.5 truncate text-sm font-semibold text-slate-700">{result.fileName}</p>
            </div>
            <div className="rounded-xl bg-white/80 p-3">
              <p className="text-xs font-medium text-slate-400">Original Size</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-700">{result.originalSize}</p>
            </div>
            <div className="rounded-xl bg-white/80 p-3">
              <p className="text-xs font-medium text-slate-400">Processed Size</p>
              <p className="mt-0.5 text-sm font-semibold text-emerald-600">{result.processedSize}</p>
            </div>
          </div>

          <p className="mt-4 text-sm text-emerald-700">{result.message}</p>

          {/* Actions */}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={handleDownload}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-green-500 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-emerald-200 transition-all hover:shadow-md hover:shadow-emerald-300 hover:brightness-110 active:scale-[0.98]"
              id="download-button"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download
            </button>
            <button
              onClick={onReset}
              className="flex-1 rounded-xl border border-slate-200 px-5 py-3 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
              id="process-another-button"
            >
              Process Another File
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- Error state ---
  return (
    <div className="overflow-hidden rounded-2xl border-2 border-red-200 bg-red-50/50" id="result-card-error">
      {/* Header bar */}
      <div className="flex items-center gap-2 bg-red-100/80 px-6 py-3">
        <svg className="h-5 w-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span className="text-sm font-semibold text-red-800">Processing Failed</span>
      </div>

      <div className="p-6">
        <p className="text-sm text-red-700">{result.message}</p>
        <p className="mt-2 text-xs text-red-400">
          Tip: To test error handling, upload a file with &quot;error&quot; or &quot;fail&quot; in its name.
        </p>

        <button
          onClick={onReset}
          className="mt-5 w-full rounded-xl border border-red-200 px-5 py-3 text-sm font-medium text-red-600 transition-colors hover:bg-red-100"
          id="try-again-button"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
