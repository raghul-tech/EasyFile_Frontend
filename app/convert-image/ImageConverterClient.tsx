"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { apiClient } from "@/src/services/apiClient";
import { formatBytes } from "@/src/services/mockApi";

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

// ─── Supported formats ────────────────────────────────────────────────────────

const IMAGE_FORMATS = [
  { ext: "jpg",  label: "JPG",  color: "from-orange-400 to-amber-400",   ring: "ring-orange-300"  },
  { ext: "jpeg", label: "JPEG", color: "from-yellow-400 to-orange-400",  ring: "ring-yellow-300"  },
  { ext: "png",  label: "PNG",  color: "from-sky-400 to-blue-500",       ring: "ring-sky-300"     },
  { ext: "webp", label: "WebP", color: "from-violet-400 to-purple-500",  ring: "ring-violet-300"  },
  { ext: "bmp",  label: "BMP",  color: "from-teal-400 to-emerald-500",   ring: "ring-teal-300"    },
  { ext: "tiff", label: "TIFF", color: "from-pink-400 to-rose-500",      ring: "ring-pink-300"    },
  { ext: "ico",  label: "ICO",  color: "from-indigo-400 to-blue-500",    ring: "ring-indigo-300"  },
] as const;

type ImageFormat = (typeof IMAGE_FORMATS)[number]["ext"];

// ─── Helper: image file type check ────────────────────────────────────────────

function isImageFile(file: File): boolean {
  return file.type.startsWith("image/");
}

// ─── Upload Zone ──────────────────────────────────────────────────────────────

interface UploadZoneProps {
  file: File | null;
  previewUrl: string | null;
  onFileSelect: (f: File | null) => void;
  disabled?: boolean;
}

function UploadZone({ file, previewUrl, onFileSelect, disabled }: UploadZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragOver(false);
      if (disabled) return;
      const f = e.dataTransfer.files[0];
      if (f && isImageFile(f)) onFileSelect(f);
    },
    [disabled, onFileSelect]
  );

  // File selected state — show preview
  if (file && previewUrl) {
    return (
      <div className="rounded-2xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50/60 to-violet-50/40 p-5 transition-all">
        <div className="flex items-start gap-4">
          {/* Thumbnail */}
          <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Preview"
              className="h-full w-full object-cover"
            />
          </div>

          {/* Info */}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-800">{file.name}</p>
            <p className="mt-0.5 text-xs text-slate-500">
              {formatBytes(file.size)} · {file.type || "Image"}
            </p>
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Ready to convert
            </span>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-1.5">
            <button
              onClick={() => inputRef.current?.click()}
              disabled={disabled}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-indigo-600 transition-colors hover:bg-indigo-100 disabled:opacity-50"
            >
              Replace
            </button>
            <button
              onClick={() => onFileSelect(null)}
              disabled={disabled}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-red-500 transition-colors hover:bg-red-50 disabled:opacity-50"
            >
              Remove
            </button>
          </div>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f && isImageFile(f)) onFileSelect(f);
            e.target.value = "";
          }}
          className="hidden"
        />
      </div>
    );
  }

  // Empty / drag state
  return (
    <div
      onDrop={handleDrop}
      onDragOver={(e) => { e.preventDefault(); if (!disabled) setIsDragOver(true); }}
      onDragLeave={() => setIsDragOver(false)}
      onClick={() => !disabled && inputRef.current?.click()}
      className={`
        group relative cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center
        transition-all duration-300 select-none
        ${isDragOver
          ? "border-indigo-400 bg-indigo-50/60 scale-[1.01]"
          : "border-slate-300 bg-slate-50/50 hover:border-indigo-300 hover:bg-indigo-50/30"
        }
        ${disabled ? "pointer-events-none opacity-50" : ""}
      `}
      id="upload-zone-droparea"
    >
      {/* Icon */}
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-100 to-violet-100 transition-transform duration-300 group-hover:scale-110">
        <svg className="h-7 w-7 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>

      <p className="text-sm font-semibold text-slate-700">Drag & drop your image here</p>
      <p className="mt-1 text-xs text-slate-400">
        or <span className="font-medium text-indigo-500 underline underline-offset-2">click to browse</span>
      </p>
      <p className="mt-3 text-xs text-slate-400">
        Accepted: JPG, PNG, WebP, BMP, TIFF, ICO and more
      </p>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f && isImageFile(f)) onFileSelect(f);
          e.target.value = "";
        }}
        className="hidden"
      />
    </div>
  );
}

// ─── Format Selector ─────────────────────────────────────────────────────────

interface FormatSelectorProps {
  selected: ImageFormat;
  onChange: (f: ImageFormat) => void;
  sourceExt?: string;
}

function FormatSelector({ selected, onChange, sourceExt }: FormatSelectorProps) {
  return (
    <div>
      <p className="mb-3 text-sm font-semibold text-slate-700">Convert to</p>
      <div className="flex flex-wrap gap-2.5">
        {IMAGE_FORMATS.map(({ ext, label, color, ring }) => {
          const isSelected = selected === ext;
          const isSame = sourceExt === ext;
          return (
            <button
              key={ext}
              onClick={() => onChange(ext as ImageFormat)}
              id={`format-btn-${ext}`}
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
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [targetFormat, setTargetFormat] = useState<ImageFormat>("png");
  const [state, setState] = useState<ToolState>("idle");
  const [result, setResult] = useState<ConversionResult | null>(null);
  const [error, setError] = useState<ConversionError | null>(null);

  // Build/revoke preview URL
  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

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
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 text-3xl shadow-lg shadow-violet-200">
          🔄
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
              file={file}
              previewUrl={previewUrl}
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
            <p className="mt-3 text-xs text-slate-400">
              🔒 Files are processed securely and never stored on our servers.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
