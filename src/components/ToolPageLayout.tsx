"use client";

import { useState, useCallback } from "react";
import { getToolBySlug } from "@/src/config/toolsConfig";
import type { ProcessedFileResult } from "@/src/services/mockApi";
import UploadZone from "./UploadZone";
import ProcessButton from "./ProcessButton";
import ResultCard from "./ResultCard";

type ToolState = "idle" | "fileSelected" | "processing" | "done";

interface ToolPageLayoutProps {
  toolSlug: string;
}

export default function ToolPageLayout({ toolSlug }: ToolPageLayoutProps) {
  const tool = getToolBySlug(toolSlug);
  const [file, setFile] = useState<File | null>(null);
  const [state, setState] = useState<ToolState>("idle");
  const [result, setResult] = useState<ProcessedFileResult | null>(null);

  if (!tool) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Tool Not Found</h1>
        <p className="mt-2 text-slate-500">The requested tool does not exist.</p>
      </div>
    );
  }

  const handleFileSelect = useCallback((f: File | null) => {
    setFile(f);
    setState(f ? "fileSelected" : "idle");
    setResult(null);
  }, []);

  const handleProcess = useCallback(async () => {
    if (!file) return;
    setState("processing");
    try {
      const res = await tool.processFn(file);
      setResult(res);
      setState("done");
    } catch {
      setResult({
        success: false,
        fileName: file.name,
        originalSize: "",
        processedSize: "",
        downloadUrl: "",
        message: "An unexpected error occurred. Please try again.",
      });
      setState("done");
    }
  }, [file, tool]);

  const handleReset = useCallback(() => {
    setFile(null);
    setState("idle");
    setResult(null);
  }, []);

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6 sm:py-16">
      {/* Header */}
      <div className="mb-8 text-center">
        <div
          className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${tool.gradient} shadow-lg`}
        >
          <svg className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tool.svgIconPath} />
          </svg>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          {tool.name}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-slate-500">
          {tool.longDescription}
        </p>
      </div>

      {/* Main card */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
        {/* Step 1: Upload */}
        <div className={state === "done" ? "hidden" : ""}>
          <UploadZone
            acceptedTypes={tool.acceptedTypes}
            acceptedLabel={tool.acceptedLabel}
            file={file}
            onFileSelect={handleFileSelect}
            disabled={state === "processing"}
          />
        </div>

        {/* Step 2: Process */}
        {(state === "fileSelected" || state === "processing") && (
          <div className="mt-5">
            <ProcessButton
              onClick={handleProcess}
              disabled={state !== "fileSelected"}
              isProcessing={state === "processing"}
              label={`${tool.shortName} File`}
              processingLabel={`${tool.shortName.replace(/e$/, "")}ing…`}
            />
          </div>
        )}

        {/* Step 3: Result */}
        {state === "done" && result && (
          <ResultCard result={result} onReset={handleReset} />
        )}
      </div>

      {/* Info section */}
      <div className="mt-8 rounded-2xl bg-slate-50 p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-700">How it works</p>
            <ol className="mt-1.5 list-inside list-decimal space-y-1 text-sm text-slate-500">
              <li>Upload your file using drag & drop or the file browser</li>
              <li>Click the process button to start</li>
              <li>Download your processed file when ready</li>
            </ol>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
              <svg className="h-3.5 w-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Files are processed securely and never stored. No account required.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
