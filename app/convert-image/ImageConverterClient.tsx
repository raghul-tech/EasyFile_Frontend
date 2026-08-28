"use client";

import { useState, useCallback, useEffect } from "react";
import { apiClient } from "@/src/services/apiClient";
import { formatBytes, fetchImageConvertMetadata } from "@/src/services/mockApi";
import UploadZone from "@/src/components/UploadZone";

// ─── Types ────────────────────────────────────────────────────────────────────

type ToolState = "idle" | "fileSelected" | "converting" | "done" | "error";

interface ConversionError {
  message: string;
}

interface ConversionResult {
  blob: Blob;
  fileName: string;
  originalSize: string;
  convertedSize: string;
  downloadUrl: string;
}

export interface FormatItem {
  id: string;
  label: string;
  color: string;
  ring: string;
}

// ─── Default Fallback Formats ─────────────────────────────────────────────────

const DEFAULT_FORMATS: FormatItem[] = [
  { id: "jpg",  label: "JPG",  color: "from-orange-400 to-amber-400",  ring: "ring-orange-300"  },
  { id: "jpeg", label: "JPEG", color: "from-yellow-400 to-orange-400", ring: "ring-yellow-300"  },
  { id: "png",  label: "PNG",  color: "from-sky-400 to-blue-500",      ring: "ring-sky-300"     },
  { id: "webp", label: "WebP", color: "from-violet-400 to-purple-500", ring: "ring-violet-300"  },
  { id: "bmp",  label: "BMP",  color: "from-teal-400 to-emerald-500",  ring: "ring-teal-300"    },
  { id: "tiff", label: "TIFF", color: "from-pink-400 to-rose-500",     ring: "ring-pink-300"    },
  { id: "ico",  label: "ICO",  color: "from-indigo-400 to-blue-500",   ring: "ring-indigo-300"  },
];

const COLOR_MAP: Record<string, { color: string; ring: string }> = {
  jpg:  { color: "from-orange-400 to-amber-400",  ring: "ring-orange-300"  },
  jpeg: { color: "from-yellow-400 to-orange-400", ring: "ring-yellow-300"  },
  png:  { color: "from-sky-400 to-blue-500",      ring: "ring-sky-300"     },
  webp: { color: "from-violet-400 to-purple-500", ring: "ring-violet-300"  },
  bmp:  { color: "from-teal-400 to-emerald-500",  ring: "ring-teal-300"    },
  tiff: { color: "from-pink-400 to-rose-500",     ring: "ring-pink-300"    },
  ico:  { color: "from-indigo-400 to-blue-500",   ring: "ring-indigo-300"  },
  gif:  { color: "from-fuchsia-400 to-pink-500",  ring: "ring-fuchsia-300" },
  svg:  { color: "from-emerald-400 to-teal-500",  ring: "ring-emerald-300" },
  heic: { color: "from-cyan-400 to-blue-500",     ring: "ring-cyan-300"    },
  avif: { color: "from-amber-500 to-red-500",     ring: "ring-amber-300"   },
};

export function getFormatStyle(id: string) {
  return (
    COLOR_MAP[id.toLowerCase()] || {
      color: "from-indigo-500 to-violet-600",
      ring: "ring-indigo-300",
    }
  );
}

// ─── Format Selector ─────────────────────────────────────────────────────────

interface FormatSelectorProps {
  formats: FormatItem[];
  selected: string;
  onChange: (f: string) => void;
  sourceExt?: string;
}

function FormatSelector({ formats, selected, onChange, sourceExt }: FormatSelectorProps) {
  return (
    <div>
      <p className="mb-3 text-sm font-semibold text-slate-700">Convert to</p>
      <div className="flex flex-wrap gap-2.5">
        {formats.map(({ id, label, color, ring }) => {
          const isSelected = selected === id;
          const isSame = sourceExt === id;
          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              id={`format-btn-${id}`}
              title={isSame ? "Same as source format" : undefined}
              className={`
                relative flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold
                transition-all duration-200 select-none
                ${isSelected
                  ? `bg-gradient-to-r ${color} text-white shadow-md ring-2 ${ring} ring-offset-1 scale-105`
                  : "bg-white border border-slate-200 text-slate-600 hover:border-indigo-200 hover:text-indigo-600 hover:bg-indigo-50/50 shadow-sm"
                }
              `}
            >
              {label}
              {isSame && (
                <span className="ml-0.5 text-[10px] opacity-70">(same)</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Success Result Card ──────────────────────────────────────────────────────

interface SuccessCardProps {
  result: ConversionResult;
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

  return (
    <div
      className="overflow-hidden rounded-2xl border-2 border-emerald-200 bg-emerald-50/50 animate-in"
      id="result-card-success"
    >
      {/* Header */}
      <div className="flex items-center gap-2 bg-emerald-100/80 px-6 py-3">
        <svg className="h-5 w-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span className="text-sm font-semibold text-emerald-800">Conversion Complete!</span>
      </div>

      <div className="p-6">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl bg-white/80 p-3 text-center">
            <p className="text-xs font-medium text-slate-400">File Name</p>
            <p className="mt-0.5 truncate text-sm font-semibold text-slate-700">{result.fileName}</p>
          </div>
          <div className="rounded-xl bg-white/80 p-3 text-center">
            <p className="text-xs font-medium text-slate-400">Original</p>
            <p className="mt-0.5 text-sm font-semibold text-slate-700">{result.originalSize}</p>
          </div>
          <div className="rounded-xl bg-white/80 p-3 text-center">
            <p className="text-xs font-medium text-slate-400">Converted</p>
            <p className="mt-0.5 text-sm font-semibold text-emerald-600">{result.convertedSize}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <button
            onClick={handleDownload}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-green-500 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-emerald-200 transition-all hover:shadow-md hover:shadow-emerald-300 hover:brightness-110 active:scale-[0.98]"
            id="download-button"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download {result.fileName.split(".").pop()?.toUpperCase()}
          </button>
          <button
            onClick={onReset}
            className="flex-1 rounded-xl border border-slate-200 px-5 py-3 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
            id="convert-another-button"
          >
            Convert Another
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
      className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50/70 p-4 animate-in"
      id="error-alert"
      role="alert"
    >
      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-red-100">
        <svg className="h-4 w-4 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-red-800">Conversion Failed</p>
        <p className="mt-0.5 text-sm text-red-600">{message}</p>
      </div>
      <button
        onClick={onDismiss}
        className="flex-shrink-0 rounded-lg p-1 text-red-400 transition-colors hover:bg-red-100 hover:text-red-600"
        aria-label="Dismiss error"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}

// ─── Main Page Client Component ───────────────────────────────────────────────

export default function ImageConverterClient() {
  const [file, setFile] = useState<File | null>(null);
  const [formats, setFormats] = useState<FormatItem[]>(DEFAULT_FORMATS);
  const [targetFormat, setTargetFormat] = useState<string>("png");
  const [state, setState] = useState<ToolState>("idle");
  const [result, setResult] = useState<ConversionResult | null>(null);
  const [error, setError] = useState<ConversionError | null>(null);

  // Fetch dynamic target extensions supported by the backend metadata endpoint GET /filetools/convert-img/
  useEffect(() => {
    fetchImageConvertMetadata().then((items) => {
      if (items && items.length > 0) {
        setFormats(
          items.map((item) => ({
            id: item.id,
            label: item.identity || item.id.toUpperCase(),
            ...getFormatStyle(item.id),
          }))
        );
      }
    });
  }, []);

  const handleFileSelect = useCallback((f: File | null) => {
    setFile(f);
    setState(f ? "fileSelected" : "idle");
    setResult(null);
    setError(null);
  }, []);

  const handleConvert = useCallback(async () => {
    if (!file) return;
    setState("converting");
    setError(null);
    try {
      const { blob, fileName } = await apiClient.convertImage(file, targetFormat);
      setResult({
        blob,
        fileName,
        originalSize: formatBytes(file.size),
        convertedSize: formatBytes(blob.size),
        downloadUrl: "",
      });
      setState("done");
    } catch (err: any) {
      setError({ message: err.message || "An unexpected error occurred." });
      setState("error");
    }
  }, [file, targetFormat]);

  const handleReset = useCallback(() => {
    setFile(null);
    setState("idle");
    setResult(null);
    setError(null);
  }, []);

  // Derive source extension for "same format" hint
  const sourceExt = file?.name.split(".").pop()?.toLowerCase();

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6 sm:py-16">
      {/* ── Header ── */}
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-lg shadow-violet-200">
          <svg className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Image Converter
        </h1>
        <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-slate-500">
          Convert images to JPG, PNG, WebP, BMP, TIFF, or ICO in seconds.
          Fast, free, and nothing is stored.
        </p>
      </div>

      {/* ── Main Card ── */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">

        {/* ── Show result ── */}
        {state === "done" && result ? (
          <SuccessCard result={result} onReset={handleReset} />
        ) : (
          <>
            {/* ── Step 1: Upload ── */}
            <UploadZone
              acceptedTypes="image/*"
              acceptedLabel="Any image (JPG, PNG, WebP, BMP, TIFF, ICO …)"
              file={file}
              onFileSelect={handleFileSelect}
              disabled={state === "converting"}
            />

            {/* ── Error alert (inline, preserves upload zone) ── */}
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

            {/* ── Step 2: Format + Convert ── */}
            {(state === "fileSelected" || state === "converting" || state === "error") && file && (
              <div className="mt-6 space-y-5">
                {/* Divider */}
                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-slate-100" />
                  <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Select Format
                  </span>
                  <div className="h-px flex-1 bg-slate-100" />
                </div>

                {/* Format pills */}
                <FormatSelector
                  formats={formats}
                  selected={targetFormat}
                  onChange={setTargetFormat}
                  sourceExt={sourceExt}
                />

                {/* Convert button */}
                <button
                  onClick={handleConvert}
                  disabled={state === "converting"}
                  id="convert-button"
                  className={`
                    relative w-full overflow-hidden rounded-xl px-6 py-3.5 text-sm font-semibold
                    text-white shadow-md transition-all duration-200
                    ${state === "converting"
                      ? "bg-indigo-400 cursor-not-allowed"
                      : "bg-gradient-to-r from-indigo-500 to-violet-600 hover:shadow-lg hover:shadow-indigo-200 hover:brightness-110 active:scale-[0.98]"
                    }
                  `}
                >
                  {state === "converting" ? (
                    <span className="flex items-center justify-center gap-2">
                      {/* Spinner */}
                      <svg
                        className="h-4 w-4 animate-spin text-white/80"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Converting…
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      Convert to {targetFormat.toUpperCase()}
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
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-700">How it works</p>
            <ol className="mt-1.5 list-inside list-decimal space-y-1 text-sm text-slate-500">
              <li>Upload your image (JPG, PNG, WebP, BMP, TIFF, ICO)</li>
              <li>Choose your target format from the pills above</li>
              <li>Click <strong>Convert</strong> and download instantly</li>
            </ol>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
              <svg className="h-3.5 w-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Files are processed securely and never stored on our servers.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
