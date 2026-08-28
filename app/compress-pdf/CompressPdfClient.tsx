"use client";

import { useState, useCallback, useEffect } from "react";
import { apiClient, CompressionLevelItem } from "@/src/services/apiClient";
import { formatBytes, fetchPdfCompressMetadata } from "@/src/services/mockApi";
import UploadZone from "@/src/components/UploadZone";

// ─── Types ────────────────────────────────────────────────────────────────────

type ToolState = "idle" | "fileSelected" | "compressing" | "done" | "error";

interface CompressError {
  message: string;
}

interface CompressResult {
  blob: Blob;
  fileName: string;
  originalSize: string;
  compressedSize: string;
  savingsPercentage: number;
}

const DEFAULT_LEVELS: CompressionLevelItem[] = [
  { id: "low", identity: "Low" },
  { id: "medium", identity: "Medium" },
  { id: "high", identity: "High" },
];

// Level descriptions shown under each pill
const LEVEL_DESCRIPTIONS: Record<string, string> = {
  low: "Slight reduction, max quality",
  medium: "Balanced size & quality",
  high: "Smallest size, lower quality",
};

// ─── Success Result Card ──────────────────────────────────────────────────────

interface SuccessCardProps {
  result: CompressResult;
  onReset: () => void;
}

function SuccessCard({ result, onReset }: SuccessCardProps) {
  const handleDownload = () => {
    const url = URL.createObjectURL(result.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = result.fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const isSmaller = result.savingsPercentage > 0;

  return (
    <div
      className="overflow-hidden rounded-2xl border-2 border-indigo-200 bg-indigo-50/50 animate-in"
      id="result-card-success"
    >
      {/* Header */}
      <div className="flex items-center gap-2 bg-indigo-100/80 px-6 py-3.5">
        <svg
          className="h-5 w-5 text-indigo-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <span className="text-sm font-semibold text-indigo-800">
          PDF Compressed Successfully!
        </span>
      </div>

      <div className="p-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-white/90 p-3 text-center shadow-xs">
            <p className="text-xs font-medium text-slate-400">File Name</p>
            <p
              className="mt-0.5 truncate text-sm font-semibold text-slate-700"
              title={result.fileName}
            >
              {result.fileName}
            </p>
          </div>
          <div className="rounded-xl bg-white/90 p-3 text-center shadow-xs">
            <p className="text-xs font-medium text-slate-400">Original Size</p>
            <p className="mt-0.5 text-sm font-semibold text-slate-700">
              {result.originalSize}
            </p>
          </div>
          <div className="rounded-xl bg-white/90 p-3 text-center shadow-xs">
            <p className="text-xs font-medium text-slate-400">Compressed</p>
            <p className="mt-0.5 text-sm font-semibold text-indigo-600">
              {result.compressedSize}
            </p>
          </div>
          <div className="rounded-xl bg-white/90 p-3 text-center shadow-xs">
            <p className="text-xs font-medium text-slate-400">Reduction</p>
            <p
              className={`mt-0.5 text-sm font-bold ${
                isSmaller ? "text-indigo-600" : "text-slate-600"
              }`}
            >
              {isSmaller ? `-${result.savingsPercentage}%` : "Optimized"}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            onClick={handleDownload}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition-all hover:shadow-md hover:shadow-indigo-300 hover:brightness-110 active:scale-[0.98]"
            id="download-compressed-pdf-button"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
            Download Compressed PDF
          </button>
          <button
            onClick={onReset}
            className="flex-1 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 active:scale-[0.98]"
            id="compress-another-pdf-button"
          >
            Compress Another PDF
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Error Alert ──────────────────────────────────────────────────────────────

interface ErrorAlertProps {
  message: string;
  onDismiss: () => void;
}

function ErrorAlert({ message, onDismiss }: ErrorAlertProps) {
  return (
    <div
      className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50/80 p-4 animate-in"
      id="error-alert"
      role="alert"
    >
      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-red-100">
        <svg
          className="h-4 w-4 text-red-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-red-800">Compression Failed</p>
        <p className="mt-0.5 text-sm text-red-600">{message}</p>
      </div>
      <button
        onClick={onDismiss}
        className="flex-shrink-0 rounded-lg p-1 text-red-400 transition-colors hover:bg-red-100 hover:text-red-600"
        aria-label="Dismiss error"
      >
        <svg
          className="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </button>
    </div>
  );
}

// ─── Main Compress PDF Client Component ───────────────────────────────────────

export default function CompressPdfClient() {
  const [file, setFile] = useState<File | null>(null);

  // Dynamic Metadata State
  const [levels, setLevels] = useState<CompressionLevelItem[]>(DEFAULT_LEVELS);
  const [selectedLevel, setSelectedLevel] = useState<string>("medium");

  // Tool status & Result
  const [state, setState] = useState<ToolState>("idle");
  const [result, setResult] = useState<CompressResult | null>(null);
  const [error, setError] = useState<CompressError | null>(null);

  // Fetch metadata on mount
  useEffect(() => {
    fetchPdfCompressMetadata().then((meta) => {
      if (Array.isArray(meta.compression_levels) && meta.compression_levels.length > 0) {
        setLevels(meta.compression_levels);
      }
      if (meta.default_level) {
        setSelectedLevel(meta.default_level);
      }
    });
  }, []);

  const handleFileSelect = useCallback((f: File | null) => {
    setFile(f);
    setResult(null);
    setError(null);
    setState(f ? "fileSelected" : "idle");
  }, []);

  const handleCompress = useCallback(async () => {
    if (!file) return;

    setState("compressing");
    setError(null);

    try {
      const { blob, fileName } = await apiClient.compressPdf({
        file,
        compression_level: selectedLevel,
      });

      const savings =
        file.size > 0 && blob.size < file.size
          ? Math.round(((file.size - blob.size) / file.size) * 100)
          : 0;

      setResult({
        blob,
        fileName,
        originalSize: formatBytes(file.size),
        compressedSize: formatBytes(blob.size),
        savingsPercentage: savings,
      });
      setState("done");
    } catch (err: any) {
      setError({
        message: err.message || "An unexpected error occurred during compression.",
      });
      setState("error");
    }
  }, [file, selectedLevel]);

  const handleReset = useCallback(() => {
    handleFileSelect(null);
  }, [handleFileSelect]);

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6 sm:py-16">
      {/* ── Header ── */}
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-600 to-purple-600 text-white shadow-lg shadow-indigo-200">
          <svg
            className="h-8 w-8"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Compress PDF
        </h1>
        <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-slate-500">
          Reduce PDF file size without losing readability. Fast, private, and
          free — no account needed.
        </p>
      </div>

      {/* ── Main Card ── */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
        {/* ── Show Result ── */}
        {state === "done" && result ? (
          <SuccessCard result={result} onReset={handleReset} />
        ) : (
          <>
            {/* ── Step 1: Upload Zone ── */}
            <UploadZone
              acceptedTypes=".pdf"
              acceptedLabel="PDF files (.pdf)"
              file={file}
              onFileSelect={handleFileSelect}
              disabled={state === "compressing"}
            />

            {/* ── Error Alert ── */}
            {state === "error" && error && (
              <div className="mt-4">
                <ErrorAlert
                  message={error.message}
                  onDismiss={() => {
                    setError(null);
                    setState(file ? "fileSelected" : "idle");
                  }}
                />
              </div>
            )}

            {/* ── Step 2: Compression Level Selector ── */}
            {(state === "fileSelected" ||
              state === "compressing" ||
              state === "error") &&
              file && (
                <div className="mt-6 space-y-5">
                  {/* Divider */}
                  <div className="flex items-center gap-3">
                    <div className="h-px flex-1 bg-slate-100" />
                    <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                      Compression Level
                    </span>
                    <div className="h-px flex-1 bg-slate-100" />
                  </div>

                  {/* Level Pills */}
                  <div
                    className="grid gap-2 rounded-2xl bg-slate-100/90 p-1.5 border border-slate-200/60"
                    style={{
                      gridTemplateColumns: `repeat(${levels.length || 3}, minmax(0, 1fr))`,
                    }}
                  >
                    {levels.map((lvl) => {
                      const isSelected = selectedLevel === lvl.id;
                      return (
                        <button
                          key={lvl.id}
                          type="button"
                          id={`pdf-level-btn-${lvl.id}`}
                          onClick={() => setSelectedLevel(lvl.id)}
                          className={`
                            flex flex-col items-center justify-center rounded-xl py-3 px-2 text-xs sm:text-sm font-semibold transition-all duration-200 select-none
                            ${
                              isSelected
                                ? "bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-200 scale-[1.02]"
                                : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
                            }
                          `}
                        >
                          <span className="capitalize">
                            {lvl.identity || lvl.id}
                          </span>
                          <span
                            className={`mt-0.5 text-[10px] leading-tight font-normal text-center ${
                              isSelected ? "opacity-90" : "opacity-60"
                            }`}
                          >
                            {LEVEL_DESCRIPTIONS[lvl.id] ?? ""}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* File info pill */}
                  <div className="flex items-center justify-between rounded-xl bg-indigo-50/70 px-4 py-3 text-xs border border-indigo-100 text-slate-700">
                    <span className="text-slate-500">
                      File:{" "}
                      <strong className="text-slate-700 truncate max-w-[160px] inline-block align-bottom">
                        {file.name}
                      </strong>
                    </span>
                    <span className="font-semibold text-indigo-700">
                      Size: <strong>{formatBytes(file.size)}</strong>
                    </span>
                  </div>

                  {/* ── Submit Button ── */}
                  <button
                    onClick={handleCompress}
                    disabled={state === "compressing"}
                    id="compress-pdf-submit-button"
                    className={`
                      relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl px-6 py-3.5 text-sm font-semibold
                      text-white shadow-md transition-all duration-200
                      ${
                        state === "compressing"
                          ? "bg-indigo-300 cursor-not-allowed"
                          : "bg-gradient-to-r from-indigo-500 via-violet-600 to-purple-600 hover:shadow-lg hover:shadow-indigo-200 hover:brightness-110 active:scale-[0.98]"
                      }
                    `}
                  >
                    {state === "compressing" ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg
                          className="h-4 w-4 animate-spin text-white/90"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          />
                        </svg>
                        Compressing PDF…
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 14l-7 7m0 0l-7-7m7 7V3"
                          />
                        </svg>
                        Compress PDF Now
                      </span>
                    )}
                  </button>
                </div>
              )}
          </>
        )}
      </div>

      {/* ── Info Section ── */}
      <div className="mt-8 rounded-2xl bg-slate-50 p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-700">
              How PDF Compression Works
            </p>
            <ol className="mt-1.5 list-inside list-decimal space-y-1 text-sm text-slate-500">
              <li>Upload your PDF file (any size).</li>
              <li>
                Choose a compression level — <strong>Low</strong> for best
                quality, <strong>High</strong> for smallest file.
              </li>
              <li>
                Click <strong>Compress PDF Now</strong> and download your
                lighter file instantly.
              </li>
            </ol>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
              <svg className="h-3.5 w-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Privacy first: Your files are processed securely and never
              stored on our servers.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
