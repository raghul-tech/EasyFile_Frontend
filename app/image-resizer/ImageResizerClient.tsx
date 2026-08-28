"use client";

import { useState, useCallback, useEffect, useId } from "react";
import { apiClient, ResizeUnitItem } from "@/src/services/apiClient";
import { formatBytes, fetchImageResizeMetadata } from "@/src/services/mockApi";
import UploadZone from "@/src/components/UploadZone";

// ─── Types ────────────────────────────────────────────────────────────────────

type ToolState = "idle" | "fileSelected" | "resizing" | "done" | "error";

interface ResizerError {
  message: string;
}

interface ResizerResult {
  blob: Blob;
  fileName: string;
  originalSize: string;
  resizedSize: string;
  originalDimensions?: { width: number; height: number };
  targetDimensions?: { width: number; height: number };
}

// Fallback units if metadata fetch fails
const FALLBACK_UNITS: ResizeUnitItem[] = [
  { id: "px", identity: "Pixels" },
  { id: "percent", identity: "Percentage" },
];

// Quick resolution presets for pixel mode
const PX_PRESETS = [
  { label: "1080p FHD", width: 1920, height: 1080 },
  { label: "720p HD", width: 1280, height: 720 },
  { label: "Square (1:1)", width: 1080, height: 1080 },
  { label: "Web Medium", width: 800, height: 600 },
  { label: "Thumbnail", width: 400, height: 400 },
];

const PERCENT_PRESETS = [25, 50, 75, 100, 150, 200];

// ─── Success Result Card ──────────────────────────────────────────────────────

interface SuccessCardProps {
  result: ResizerResult;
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
          Image Resized Successfully!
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
            <p className="text-xs font-medium text-slate-400">Resized Size</p>
            <p className="mt-0.5 text-sm font-semibold text-emerald-600">
              {result.resizedSize}
            </p>
          </div>
          <div className="rounded-xl bg-white/90 p-3 text-center shadow-xs">
            <p className="text-xs font-medium text-slate-400">Output Dimensions</p>
            <p className="mt-0.5 text-sm font-semibold text-blue-600">
              {result.targetDimensions
                ? `${result.targetDimensions.width} × ${result.targetDimensions.height} px`
                : "Resized"}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            onClick={handleDownload}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-green-500 px-5 py-3.5 text-sm font-semibold text-white shadow-sm shadow-emerald-200 transition-all hover:shadow-md hover:shadow-emerald-300 hover:brightness-110 active:scale-[0.98]"
            id="download-resized-button"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
            Download Resized Image
          </button>
          <button
            onClick={onReset}
            className="flex-1 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 active:scale-[0.98]"
            id="resize-another-button"
          >
            Resize Another Image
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
        <p className="text-sm font-semibold text-red-800">Resizing Failed</p>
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

// ─── Main Image Resizer Client Component ──────────────────────────────────────

export default function ImageResizerClient() {
  const [file, setFile] = useState<File | null>(null);

  // Dynamic Units loaded from metadata GET /filetools/resize-img
  const [units, setUnits] = useState<ResizeUnitItem[]>(FALLBACK_UNITS);
  const [selectedUnit, setSelectedUnit] = useState<string>("px");

  // Dimensions & Settings State
  const [origDimensions, setOrigDimensions] = useState<{ width: number; height: number } | null>(null);
  
  // Pixel values
  const [pixelWidth, setPixelWidth] = useState<number>(0);
  const [pixelHeight, setPixelHeight] = useState<number>(0);
  
  // Percentage values
  const [percentWidth, setPercentWidth] = useState<number>(100);
  const [percentHeight, setPercentHeight] = useState<number>(100);
  
  // Maintain aspect ratio
  const [maintainAspectRatio, setMaintainAspectRatio] = useState<boolean>(true);

  // Status & Output State
  const [state, setState] = useState<ToolState>("idle");
  const [result, setResult] = useState<ResizerResult | null>(null);
  const [error, setError] = useState<ResizerError | null>(null);

  const pxWidthInputId = useId();
  const pxHeightInputId = useId();
  const pctWidthInputId = useId();
  const pctHeightInputId = useId();

  // Fetch dynamic units from metadata API GET /filetools/resize-img on mount
  useEffect(() => {
    fetchImageResizeMetadata().then((resUnits) => {
      if (resUnits && resUnits.length > 0) {
        setUnits(resUnits);
        // Default to first unit or "px" if available
        const hasPx = resUnits.some((u) => u.id === "px");
        setSelectedUnit(hasPx ? "px" : resUnits[0].id);
      }
    });
  }, []);

  // When a file is chosen, read natural width/height
  const handleFileSelect = useCallback((f: File | null) => {
    setFile(f);
    setResult(null);
    setError(null);

    if (!f) {
      setOrigDimensions(null);
      setPixelWidth(0);
      setPixelHeight(0);
      setPercentWidth(100);
      setPercentHeight(100);
      setState("idle");
      return;
    }

    setState("fileSelected");

    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      const w = img.naturalWidth || 800;
      const h = img.naturalHeight || 600;
      setOrigDimensions({ width: w, height: h });
      setPixelWidth(w);
      setPixelHeight(h);
      setPercentWidth(100);
      setPercentHeight(100);
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      setOrigDimensions({ width: 800, height: 600 });
      setPixelWidth(800);
      setPixelHeight(600);
      setPercentWidth(100);
      setPercentHeight(100);
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }, []);

  // Aspect ratio helper
  const aspectRatio = origDimensions && origDimensions.height > 0
    ? origDimensions.width / origDimensions.height
    : 1;

  // ─── Pixel Handlers ───
  const handlePixelWidthChange = (newWidth: number) => {
    setPixelWidth(newWidth);
    if (maintainAspectRatio && aspectRatio > 0) {
      setPixelHeight(Math.max(1, Math.round(newWidth / aspectRatio)));
    }
  };

  const handlePixelHeightChange = (newHeight: number) => {
    setPixelHeight(newHeight);
    if (maintainAspectRatio && aspectRatio > 0) {
      setPixelWidth(Math.max(1, Math.round(newHeight * aspectRatio)));
    }
  };

  const handleApplyPxPreset = (presetW: number, presetH: number) => {
    setPixelWidth(presetW);
    setPixelHeight(presetH);
  };

  // ─── Percentage Handlers ───
  const handlePercentWidthChange = (newPctW: number) => {
    setPercentWidth(newPctW);
    if (maintainAspectRatio) {
      setPercentHeight(newPctW);
    }
  };

  const handlePercentHeightChange = (newPctH: number) => {
    setPercentHeight(newPctH);
    if (maintainAspectRatio) {
      setPercentWidth(newPctH);
    }
  };

  const handleApplyPercentPreset = (pct: number) => {
    setPercentWidth(pct);
    setPercentHeight(pct);
  };

  // Calculate live effective target dimensions for preview
  const effectiveTarget = {
    width: selectedUnit === "percent" && origDimensions
      ? Math.max(1, Math.round((origDimensions.width * percentWidth) / 100))
      : pixelWidth,
    height: selectedUnit === "percent" && origDimensions
      ? Math.max(1, Math.round((origDimensions.height * percentHeight) / 100))
      : pixelHeight,
  };

  // Perform Resize API call POST /filetools/resize-img
  const handleResize = useCallback(async () => {
    if (!file) return;

    setState("resizing");
    setError(null);

    // Payload width/height depending on unit
    const payloadWidth = selectedUnit === "percent" ? percentWidth : pixelWidth;
    const payloadHeight = selectedUnit === "percent" ? percentHeight : pixelHeight;

    try {
      const { blob, fileName } = await apiClient.resizeImage({
        file,
        width: payloadWidth,
        height: payloadHeight,
        unit: selectedUnit, // Sends the unit id from metadata ("px" or "percent")
        maintain_aspect_ratio: maintainAspectRatio,
      });

      setResult({
        blob,
        fileName,
        originalSize: formatBytes(file.size),
        resizedSize: formatBytes(blob.size),
        originalDimensions: origDimensions || undefined,
        targetDimensions: effectiveTarget,
      });
      setState("done");
    } catch (err: any) {
      setError({ message: err.message || "An unexpected error occurred during resizing." });
      setState("error");
    }
  }, [file, pixelWidth, pixelHeight, percentWidth, percentHeight, selectedUnit, maintainAspectRatio, origDimensions, effectiveTarget]);

  const handleReset = useCallback(() => {
    handleFileSelect(null);
  }, [handleFileSelect]);

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6 sm:py-16">
      {/* ── Header ── */}
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-200">
          <svg className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
          </svg>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Image Resizer
        </h1>
        <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-slate-500">
          Resize your images by exact pixels or percentage scale with aspect ratio control.
          Fast, free, and nothing is stored.
        </p>
      </div>

      {/* ── Main Card ── */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
        {/* ── Show Result ── */}
        {state === "done" && result ? (
          <SuccessCard result={result} onReset={handleReset} />
        ) : (
          <>
            {/* ── Step 1: Upload Zone (Reused directly from shared component) ── */}
            <UploadZone
              acceptedTypes=".jpg,.jpeg,.png,.webp,.gif,.bmp,.tiff,.ico"
              acceptedLabel="Any image (JPG, PNG, WebP, GIF, BMP, TIFF, ICO …)"
              file={file}
              onFileSelect={handleFileSelect}
              disabled={state === "resizing"}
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

            {/* ── Step 2: Dynamic Resize Controls ── */}
            {(state === "fileSelected" || state === "resizing" || state === "error") && file && (
              <div className="mt-6 space-y-5">
                
                {/* Divider */}
                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-slate-100" />
                  <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Resize Settings
                  </span>
                  <div className="h-px flex-1 bg-slate-100" />
                </div>

                {/* Dynamic Unit Selector Tabs from Metadata API */}
                <div>
                  <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Resize Unit
                  </p>
                  <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100/90 p-1.5 border border-slate-200/60">
                    {units.map((unitItem) => {
                      const isSelected = selectedUnit === unitItem.id;
                      return (
                        <button
                          key={unitItem.id}
                          type="button"
                          id={`unit-btn-${unitItem.id}`}
                          onClick={() => setSelectedUnit(unitItem.id)}
                          className={`
                            flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs sm:text-sm font-semibold transition-all duration-200 select-none
                            ${isSelected
                              ? "bg-white text-blue-600 shadow-sm shadow-slate-200 font-bold"
                              : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
                            }
                          `}
                        >
                          {unitItem.id === "px" ? (
                            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                            </svg>
                          ) : (
                            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                          )}
                          <span>{unitItem.identity || (unitItem.id === "px" ? "Pixels" : "Percentage")}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* ── Unit 1: Pixels Controls (unit == 'px') ── */}
                {selectedUnit === "px" && (
                  <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5">
                    {/* Width & Height Inputs */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                      <div>
                        <label
                          htmlFor={pxWidthInputId}
                          className="mb-1.5 block text-xs font-medium text-slate-600"
                        >
                          Width (px)
                        </label>
                        <div className="relative">
                          <input
                            id={pxWidthInputId}
                            type="number"
                            min={1}
                            max={10000}
                            value={pixelWidth || ""}
                            onChange={(e) => handlePixelWidthChange(Number(e.target.value))}
                            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:border-blue-500 focus:outline-hidden focus:ring-2 focus:ring-blue-100"
                            placeholder="Width"
                          />
                          <span className="pointer-events-none absolute right-3.5 top-2.5 text-xs font-medium text-slate-400">
                            px
                          </span>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor={pxHeightInputId}
                          className="mb-1.5 block text-xs font-medium text-slate-600"
                        >
                          Height (px)
                        </label>
                        <div className="relative">
                          <input
                            id={pxHeightInputId}
                            type="number"
                            min={1}
                            max={10000}
                            value={pixelHeight || ""}
                            onChange={(e) => handlePixelHeightChange(Number(e.target.value))}
                            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:border-blue-500 focus:outline-hidden focus:ring-2 focus:ring-blue-100"
                            placeholder="Height"
                          />
                          <span className="pointer-events-none absolute right-3.5 top-2.5 text-xs font-medium text-slate-400">
                            px
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Maintain Aspect Ratio Toggle */}
                    <div className="flex items-center justify-between rounded-xl bg-white p-3 border border-slate-200/70">
                      <div className="flex items-center gap-2">
                        <div className={`flex h-7 w-7 items-center justify-center rounded-lg ${maintainAspectRatio ? "bg-blue-100 text-blue-600" : "bg-slate-100 text-slate-400"}`}>
                          {maintainAspectRatio ? (
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                          ) : (
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
                            </svg>
                          )}
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-slate-800">
                            Maintain Aspect Ratio
                          </span>
                          <p className="text-[11px] text-slate-400">
                            Keeps proportional dimensions when resizing
                          </p>
                        </div>
                      </div>

                      <label className="relative inline-flex cursor-pointer items-center">
                        <input
                          type="checkbox"
                          checked={maintainAspectRatio}
                          onChange={(e) => setMaintainAspectRatio(e.target.checked)}
                          className="peer sr-only"
                          id="aspect-ratio-toggle"
                        />
                        <div className="peer h-6 w-11 rounded-full bg-slate-200 peer-focus:outline-hidden peer-focus:ring-2 peer-focus:ring-blue-300 peer-checked:bg-blue-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                      </label>
                    </div>

                    {/* Quick Presets */}
                    <div>
                      <p className="mb-2 text-xs font-semibold text-slate-600">Quick Presets</p>
                      <div className="flex flex-wrap gap-1.5">
                        {PX_PRESETS.map((preset) => (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => handleApplyPxPreset(preset.width, preset.height)}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-600 transition-colors shadow-2xs"
                          >
                            {preset.label}
                          </button>
                        ))}
                        {origDimensions && (
                          <button
                            type="button"
                            onClick={() => handleApplyPxPreset(origDimensions.width, origDimensions.height)}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-600 transition-colors shadow-2xs"
                          >
                            Original ({origDimensions.width}×{origDimensions.height})
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* ── Unit 2: Percentage Controls (unit == 'percent') ── */}
                {selectedUnit === "percent" && (
                  <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5">
                    {/* Width & Height Percentage Inputs */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                      <div>
                        <label
                          htmlFor={pctWidthInputId}
                          className="mb-1.5 block text-xs font-medium text-slate-600"
                        >
                          Width (%)
                        </label>
                        <div className="relative">
                          <input
                            id={pctWidthInputId}
                            type="number"
                            min={1}
                            max={500}
                            value={percentWidth || ""}
                            onChange={(e) => handlePercentWidthChange(Number(e.target.value))}
                            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:border-blue-500 focus:outline-hidden focus:ring-2 focus:ring-blue-100"
                            placeholder="Width %"
                          />
                          <span className="pointer-events-none absolute right-3.5 top-2.5 text-xs font-medium text-slate-400">
                            %
                          </span>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor={pctHeightInputId}
                          className="mb-1.5 block text-xs font-medium text-slate-600"
                        >
                          Height (%)
                        </label>
                        <div className="relative">
                          <input
                            id={pctHeightInputId}
                            type="number"
                            min={1}
                            max={500}
                            value={percentHeight || ""}
                            onChange={(e) => handlePercentHeightChange(Number(e.target.value))}
                            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:border-blue-500 focus:outline-hidden focus:ring-2 focus:ring-blue-100"
                            placeholder="Height %"
                          />
                          <span className="pointer-events-none absolute right-3.5 top-2.5 text-xs font-medium text-slate-400">
                            %
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Scale Range Slider */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-medium text-slate-600">Quick Scale Slider</span>
                        <span className="rounded-md bg-blue-100 px-2 py-0.5 text-xs font-bold text-blue-700">
                          {percentWidth}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={10}
                        max={300}
                        step={1}
                        value={percentWidth}
                        onChange={(e) => handleApplyPercentPreset(Number(e.target.value))}
                        className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-blue-600"
                      />
                      <div className="mt-1 flex justify-between text-[10px] text-slate-400">
                        <span>10%</span>
                        <span>100% (Original)</span>
                        <span>300%</span>
                      </div>
                    </div>

                    {/* Percentage Quick Presets */}
                    <div>
                      <p className="mb-2 text-xs font-semibold text-slate-600">Scale Presets</p>
                      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                        {PERCENT_PRESETS.map((pct) => (
                          <button
                            key={pct}
                            type="button"
                            onClick={() => handleApplyPercentPreset(pct)}
                            className={`
                              rounded-xl border py-2 text-xs font-semibold transition-all shadow-2xs
                              ${percentWidth === pct && percentHeight === pct
                                ? "border-blue-500 bg-blue-50 text-blue-700 ring-1 ring-blue-500"
                                : "border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:bg-blue-50/40"
                              }
                            `}
                          >
                            {pct}%
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Maintain Aspect Ratio Toggle */}
                    <div className="flex items-center justify-between rounded-xl bg-white p-3 border border-slate-200/70">
                      <div className="flex items-center gap-2">
                        <div className={`flex h-7 w-7 items-center justify-center rounded-lg ${maintainAspectRatio ? "bg-blue-100 text-blue-600" : "bg-slate-100 text-slate-400"}`}>
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                        </div>
                        <span className="text-xs font-semibold text-slate-800">
                          Maintain Aspect Ratio
                        </span>
                      </div>
                      <label className="relative inline-flex cursor-pointer items-center">
                        <input
                          type="checkbox"
                          checked={maintainAspectRatio}
                          onChange={(e) => {
                            setMaintainAspectRatio(e.target.checked);
                            if (e.target.checked) setPercentHeight(percentWidth);
                          }}
                          className="peer sr-only"
                          id="aspect-ratio-toggle-percent"
                        />
                        <div className="peer h-6 w-11 rounded-full bg-slate-200 peer-focus:outline-hidden peer-focus:ring-2 peer-focus:ring-blue-300 peer-checked:bg-blue-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                      </label>
                    </div>
                  </div>
                )}

                {/* ── Dimensions Summary Badge ── */}
                {origDimensions && (
                  <div className="flex items-center justify-between rounded-xl bg-blue-50/70 px-4 py-3 text-xs border border-blue-100 text-slate-700">
                    <span className="text-slate-500">
                      Original: <strong className="text-slate-700">{origDimensions.width} × {origDimensions.height} px</strong>
                    </span>
                    <span className="font-semibold text-blue-700">
                      Target: <strong>{effectiveTarget.width} × {effectiveTarget.height} px</strong>
                    </span>
                  </div>
                )}

                {/* ── Submit Resize Button ── */}
                <button
                  onClick={handleResize}
                  disabled={state === "resizing"}
                  id="resize-submit-button"
                  className={`
                    relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl px-6 py-3.5 text-sm font-semibold
                    text-white shadow-md transition-all duration-200
                    ${state === "resizing"
                      ? "bg-blue-400 cursor-not-allowed"
                      : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:shadow-lg hover:shadow-blue-200 hover:brightness-110 active:scale-[0.98]"
                    }
                  `}
                >
                  {state === "resizing" ? (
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
                      Resizing…
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                      </svg>
                      Resize Image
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
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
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
            <p className="text-sm font-semibold text-slate-700">How it works</p>
            <ol className="mt-1.5 list-inside list-decimal space-y-1 text-sm text-slate-500">
              <li>Upload your image (JPG, PNG, WebP, GIF, BMP, TIFF, ICO)</li>
              <li>Choose between <strong>Pixels</strong> or <strong>Percentage</strong> scale from dynamic units</li>
              <li>Adjust dimensions or choose a quick preset with aspect ratio locking</li>
              <li>Click <strong>Resize Image</strong> and download instantly</li>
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
