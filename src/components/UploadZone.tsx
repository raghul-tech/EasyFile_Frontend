"use client";

import { useCallback, useEffect, useRef, useState, type DragEvent } from "react";
import { formatBytes } from "@/src/services/mockApi";

interface UploadZoneProps {
  acceptedTypes: string;
  acceptedLabel: string;
  file: File | null;
  onFileSelect: (file: File | null) => void;
  disabled?: boolean;
}

export default function UploadZone({
  acceptedTypes,
  acceptedLabel,
  file,
  onFileSelect,
  disabled = false,
}: UploadZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isImage = file
    ? file.type.startsWith("image/") ||
      /\.(jpe?g|png|webp|gif|bmp|tiff|ico|svg)$/i.test(file.name)
    : false;

  useEffect(() => {
    if (!file || !isImage) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file, isImage]);

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragOver(false);
      if (disabled) return;
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile) {
        onFileSelect(droppedFile);
      }
    },
    [disabled, onFileSelect]
  );

  const handleDragOver = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      if (!disabled) setIsDragOver(true);
    },
    [disabled]
  );

  const handleDragLeave = useCallback(() => {
    setIsDragOver(false);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      onFileSelect(selected);
    }
    // Reset input so re-selecting the same file works
    e.target.value = "";
  };

  const handleRemove = () => {
    onFileSelect(null);
  };

  // --- File selected state ---
  if (file) {
    return (
      <div
        className="rounded-2xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50/60 to-violet-50/40 p-5 transition-all"
        id="upload-zone-selected"
      >
        <div className="flex items-center gap-4">
          {/* File Thumbnail or Icon */}
          {isImage && previewUrl ? (
            <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="File Preview"
                className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
              />
            </div>
          ) : (
            <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-xl bg-indigo-100/90 text-3xl shadow-sm">
              {file.name.endsWith(".pdf") ? "📄" : file.name.match(/\.(xlsx?|csv)$/i) ? "📊" : "📎"}
            </div>
          )}

          {/* File info */}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-800">{file.name}</p>
            <p className="mt-0.5 text-xs text-slate-500">
              {formatBytes(file.size)} · {file.type || "File"}
            </p>
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Ready to process
            </span>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-1.5 sm:gap-2">
            <button
              onClick={() => inputRef.current?.click()}
              disabled={disabled}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-indigo-600 transition-colors hover:bg-indigo-100 disabled:opacity-50"
            >
              Replace
            </button>
            <button
              onClick={handleRemove}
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
          accept={acceptedTypes}
          onChange={handleInputChange}
          className="hidden"
        />
      </div>
    );
  }

  // --- Empty / drag-and-drop state ---
  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={() => !disabled && inputRef.current?.click()}
      className={`
        group relative cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition-all duration-300
        ${isDragOver
          ? "border-indigo-400 bg-indigo-50/60 scale-[1.01]"
          : "border-slate-300 bg-slate-50/50 hover:border-indigo-300 hover:bg-indigo-50/30"
        }
        ${disabled ? "pointer-events-none opacity-50" : ""}
      `}
      id="upload-zone-droparea"
    >
      {/* Upload icon */}
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100/80 transition-transform duration-300 group-hover:scale-110">
        <svg className="h-7 w-7 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
      </div>

      <p className="text-sm font-semibold text-slate-700">
        Drag & drop your file here
      </p>
      <p className="mt-1 text-xs text-slate-400">
        or <span className="font-medium text-indigo-500 underline underline-offset-2">click to browse</span>
      </p>
      <p className="mt-3 text-xs text-slate-400">
        Accepted: {acceptedLabel}
      </p>

      <input
        ref={inputRef}
        type="file"
        accept={acceptedTypes}
        onChange={handleInputChange}
        className="hidden"
      />
    </div>
  );
}
