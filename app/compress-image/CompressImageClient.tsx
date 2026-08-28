"use client";

import { useState, useCallback, useEffect, useId, useMemo } from "react";
import {
  apiClient,
  CompressionLevelItem,
  CompressionLevelQualityItem,
  QualityRange,
} from "@/src/services/apiClient";
import { formatBytes, fetchImageCompressMetadata } from "@/src/services/mockApi";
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

const DEFAULT_LEVEL_QUALITIES: CompressionLevelQualityItem[] = [
  { id: 80, identity: "Low" },
  { id: 60, identity: "Medium" },
  { id: 35, identity: "High" },
];

const DEFAULT_QUALITY_RANGE: QualityRange = {
  min: 1,
  max: 95,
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
      className="overflow-hidden rounded-2xl border-2 border-emerald-200 bg-emerald-50/50 animate-in"
      id="result-card-success"
    >
      {/* Header */}
      <div className="flex items-center gap-2 bg-emerald-100/80 px-6 py-3.5">
        <svg
          className="h-5 w-5 text-emerald-600"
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
        <span className="text-sm font-semibold text-emerald-800">
          Image Compressed Successfully!
        </span>
      </div>

      <div className="p-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-white/90 p-3 text-center shadow-xs">
            <p className="text-xs font-medium text-slate-400">File Name</p>
            <p className="mt-0.5 truncate text-sm font-semibold text-slate-700" title={result.fileName}>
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
            <p className="text-xs font-medium text-slate-400">Compressed Size</p>
            <p className="mt-0.5 text-sm font-semibold text-emerald-600">
              {result.compressedSize}
            </p>
          </div>
          <div className="rounded-xl bg-white/90 p-3 text-center shadow-xs">
            <p className="text-xs font-medium text-slate-400">Reduction</p>
            <p className={`mt-0.5 text-sm font-bold ${isSmaller ? "text-emerald-600" : "text-slate-600"}`}>
              {isSmaller ? `-${result.savingsPercentage}%` : "Optimized"}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            onClick={handleDownload}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-green-500 px-5 py-3.5 text-sm font-semibold text-white shadow-sm shadow-emerald-200 transition-all hover:shadow-md hover:shadow-emerald-300 hover:brightness-110 active:scale-[0.98]"
            id="download-compressed-button"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
            Download Compressed Image
          </button>
          <button
            onClick={onReset}
            className="flex-1 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 active:scale-[0.98]"
            id="compress-another-button"
          >
            Compress Another Image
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
        <svg className="h-4 w-4 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}

// ─── Main Compress Image Client Component ─────────────────────────────────────

export default function CompressImageClient() {
  const [file, setFile] = useState<File | null>(null);

  // Dynamic Metadata State (loaded once from GET /filetools/compress-img)
  const [levels, setLevels] = useState<CompressionLevelItem[]>(DEFAULT_LEVELS);
  const [levelQualities, setLevelQualities] = useState<CompressionLevelQualityItem[]>(DEFAULT_LEVEL_QUALITIES);
  const [qualityRange, setQualityRange] = useState<QualityRange>(DEFAULT_QUALITY_RANGE);
  const [selectedLevel, setSelectedLevel] = useState<string>("medium");
  const [quality, setQuality] = useState<number>(60);

  // Tool status & Result
  const [state, setState] = useState<ToolState>("idle");
  const [result, setResult] = useState<CompressResult | null>(null);
  const [error, setError] = useState<CompressError | null>(null);

  const qualityInputId = useId();

  // Helper to lookup level quality from dynamic meta
  const getQualityForLevel = useCallback(
    (lvl: CompressionLevelItem | string, metaQualities: CompressionLevelQualityItem[] = levelQualities): number | null => {
      const targetId = typeof lvl === "string" ? lvl.toLowerCase() : lvl.id.toLowerCase();
      const targetIdentity = typeof lvl === "string" ? lvl.toLowerCase() : (lvl.identity || lvl.id).toLowerCase();

      const match = metaQualities.find(
        (q) =>
          q.identity.toLowerCase() === targetIdentity ||
          q.identity.toLowerCase() === targetId ||
          String(q.id).toLowerCase() === targetId
      );
      return match ? match.id : null;
    },
    [levelQualities]
  );

  // Fetch dynamic metadata from GET /filetools/compress-img once on mount
  useEffect(() => {
    fetchImageCompressMetadata().then((meta) => {
      if (meta) {
        if (Array.isArray(meta.compression_levels) && meta.compression_levels.length > 0) {
          setLevels(meta.compression_levels);
        }
        if (Array.isArray(meta.compression_levels_quality) && meta.compression_levels_quality.length > 0) {
          setLevelQualities(meta.compression_levels_quality);
        }
        if (meta.quality_range) {
          setQualityRange(meta.quality_range);
        }
        // Initialize default_level dynamically from API response
        if (meta.default_level) {
          setSelectedLevel(meta.default_level);

          const qualitiesList = meta.compression_levels_quality || DEFAULT_LEVEL_QUALITIES;
          const matchQ = qualitiesList.find(
            (q) =>
              q.identity.toLowerCase() === meta.default_level.toLowerCase() ||
              String(q.id).toLowerCase() === meta.default_level.toLowerCase()
          );
          const defaultQ = matchQ?.id ?? 60;
          const min = meta.quality_range?.min ?? 1;
          const max = meta.quality_range?.max ?? 95;
          setQuality(Math.min(max, Math.max(min, defaultQ)));
        }
      }
    });
  }, []);

  const handleFileSelect = useCallback((f: File | null) => {
    setFile(f);
    setResult(null);
    setError(null);
    setState(f ? "fileSelected" : "idle");
  }, []);

  // When user clicks a compression level pill
  const handleLevelChange = (levelId: string) => {
    setSelectedLevel(levelId);
    const suggestedQ = getQualityForLevel(levelId);
    if (suggestedQ !== null) {
      const clampedQ = Math.min(qualityRange.max, Math.max(qualityRange.min, suggestedQ));
      setQuality(clampedQ);
    }
  };

  // When user adjusts the quality slider or input (user can give any value between min and max)
  const handleQualityChange = (val: number) => {
    const clampedVal = Math.min(qualityRange.max, Math.max(qualityRange.min, val));
    setQuality(clampedVal);
  };

  // Perform Image Compression POST /filetools/compress-img
  const handleCompress = useCallback(async () => {
    if (!file) return;

    setState("compressing");
    setError(null);

    try {
      const { blob, fileName } = await apiClient.compressImage({
        file,
        compression_level: selectedLevel,
        quality,
      });

      const savings = file.size > 0 && blob.size < file.size
        ? Math.round(((file.size - blob.size) / file.size) * 100)
        : 0;

      setResult({
        blob,
        fileName: fileName || file.name,
        originalSize: formatBytes(file.size),
        compressedSize: formatBytes(blob.size),
        savingsPercentage: savings,
      });
      setState("done");
    } catch (err: any) {
      setError({ message: err.message || "An unexpected error occurred during compression." });
      setState("error");
    }
  }, [file, selectedLevel, quality]);

  const handleReset = useCallback(() => {
    handleFileSelect(null);
  }, [handleFileSelect]);

  // Dynamic presets derived from metadata qualities
  const dynamicPresets = useMemo(() => {
    const metaNumbers = levelQualities.map((lq) => lq.id).filter((n) => typeof n === "number");
    if (metaNumbers.length > 0) {
      return Array.from(new Set(metaNumbers)).sort((a, b) => b - a);
    }
    return [80, 60, 35];
  }, [levelQualities]);

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6 sm:py-16">
      {/* ── Header ── */}
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 text-white shadow-lg shadow-emerald-200">
          <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 9V4.5M9 9H4.5M9 9L3.75 3.75M9 15v4.5M9 15H4.5M9 15l-5.25 5.25M15 9h4.5M15 9V4.5M15 9l5.25-5.25M15 15h4.5M15 15v4.5m0-4.5l5.25 5.25"
            />
          </svg>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Compress Image
        </h1>
        <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-slate-500">
          Reduce image file sizes drastically without losing visual quality.
          Fast, private, and customizable.
        </p>
      </div>

      {/* ── Main Card ── */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
        {/* ── Show Result ── */}
        {state === "done" && result ? (
          <SuccessCard result={result} onReset={handleReset} />
        ) : (
          <>
            {/* ── Step 1: Standard UploadZone Component ── */}
            <UploadZone
              acceptedTypes=".jpg,.jpeg,.png,.webp,.gif,.bmp,.tiff,.ico"
              acceptedLabel="Any image (JPG, PNG, WebP, GIF, BMP, TIFF, ICO …)"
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

            {/* ── Step 2: Dynamic Compression Settings from Metadata ── */}
            {(state === "fileSelected" || state === "compressing" || state === "error") && file && (
              <div className="mt-6 space-y-5">
                
                {/* Divider */}
                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-slate-100" />
                  <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Compression Settings
                  </span>
                  <div className="h-px flex-1 bg-slate-100" />
                </div>

                {/* Dynamic Compression Level Pills from Metadata */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Compression Level
                    </label>
                    <span className="text-xs font-medium text-emerald-600 capitalize">
                      Active: {selectedLevel}
                    </span>
                  </div>
                  
                  <div
                    className="grid gap-2 rounded-2xl bg-slate-100/90 p-1.5 border border-slate-200/60"
                    style={{ gridTemplateColumns: `repeat(${levels.length || 3}, minmax(0, 1fr))` }}
                  >
                    {levels.map((lvl) => {
                      const isSelected = selectedLevel === lvl.id;
                      const lvlQualityNum = getQualityForLevel(lvl);

                      return (
                        <button
                          key={lvl.id}
                          type="button"
                          id={`level-btn-${lvl.id}`}
                          onClick={() => handleLevelChange(lvl.id)}
                          className={`
                            flex flex-col items-center justify-center rounded-xl py-3 px-2 text-xs sm:text-sm font-semibold transition-all duration-200 select-none
                            ${isSelected
                              ? "bg-emerald-600 text-white shadow-md shadow-emerald-200 font-bold scale-[1.02]"
                              : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
                            }
                          `}
                        >
                          <span className="capitalize">{lvl.identity || lvl.id}</span>
                          {lvlQualityNum !== null && (
                            <span className="mt-0.5 text-[11px] opacity-80 font-normal">
                              Quality ~{lvlQualityNum}%
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Dynamic Quality Range Slider & Custom Input */}
                <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor={qualityInputId}
                      className="text-xs font-semibold text-slate-700"
                    >
                      Image Quality
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={qualityRange.min}
                        max={qualityRange.max}
                        value={quality}
                        onChange={(e) => handleQualityChange(Number(e.target.value))}
                        className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 text-center text-xs font-bold text-emerald-700 focus:border-emerald-500 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                      />
                      <span className="text-xs font-semibold text-slate-500">%</span>
                    </div>
                  </div>

                  {/* Range Slider (dynamic min and max from quality_range in meta) */}
                  <div>
                    <input
                      id={qualityInputId}
                      type="range"
                      min={qualityRange.min}
                      max={qualityRange.max}
                      step={1}
                      value={quality}
                      onChange={(e) => handleQualityChange(Number(e.target.value))}
                      className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-emerald-600"
                    />
                    <div className="mt-1 flex justify-between text-[10px] text-slate-400">
                      <span>{qualityRange.min}% (Smallest Size)</span>
                      <span>{qualityRange.max}% (Highest Quality)</span>
                    </div>
                  </div>

                  {/* Dynamic Presets from metadata */}
                  {dynamicPresets.length > 0 && (
                    <div>
                      <p className="mb-2 text-xs font-semibold text-slate-600">Quick Presets</p>
                      <div className="flex flex-wrap gap-2">
                        {dynamicPresets.map((presetQ) => {
                          const isPresetActive = quality === presetQ;
                          return (
                            <button
                              key={presetQ}
                              type="button"
                              onClick={() => handleQualityChange(presetQ)}
                              className={`
                                flex-1 rounded-xl border py-2 text-xs font-semibold transition-all shadow-2xs
                                ${isPresetActive
                                  ? "border-emerald-500 bg-emerald-50 text-emerald-700 ring-1 ring-emerald-500 font-bold"
                                  : "border-slate-200 bg-white text-slate-600 hover:border-emerald-200 hover:bg-emerald-50/40"
                                }
                              `}
                            >
                              {presetQ}%
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* File Size & Output Summary Pill */}
                <div className="flex items-center justify-between rounded-xl bg-emerald-50/70 px-4 py-3 text-xs border border-emerald-100 text-slate-700">
                  <span className="text-slate-500">
                    Original File: <strong className="text-slate-700">{formatBytes(file.size)}</strong>
                  </span>
                  <span className="font-semibold text-emerald-700">
                    Target Quality: <strong>{quality}%</strong> ({selectedLevel.toUpperCase()})
                  </span>
                </div>

                {/* ── Submit Compress Button ── */}
                <button
                  onClick={handleCompress}
                  disabled={state === "compressing"}
                  id="compress-submit-button"
                  className={`
                    relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl px-6 py-3.5 text-sm font-semibold
                    text-white shadow-md transition-all duration-200
                    ${state === "compressing"
                      ? "bg-emerald-400 cursor-not-allowed"
                      : "bg-gradient-to-r from-emerald-600 via-teal-600 to-green-600 hover:shadow-lg hover:shadow-emerald-200 hover:brightness-110 active:scale-[0.98]"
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
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                      </svg>
                      Compressing…
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                      </svg>
                      Compress Image Now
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
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-700">How Image Compression Works</p>
            <ol className="mt-1.5 list-inside list-decimal space-y-1 text-sm text-slate-500">
              <li>Upload your image (JPG, PNG, WebP, GIF, BMP, TIFF, ICO).</li>
              <li>Choose a compression level or set custom quality ({qualityRange.min}% to {qualityRange.max}%).</li>
              <li>Click <strong>Compress Image Now</strong> and download the lightweight result instantly.</li>
            </ol>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
              <svg className="h-3.5 w-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Privacy first: Your images are processed securely and never stored on our servers.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
