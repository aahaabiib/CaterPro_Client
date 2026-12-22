"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  ImagePlus,
  Trash2,
} from "lucide-react";

import { toast } from "sonner";

export default function ImageUpload({
  label = "Upload Image",
  value,
  onChange,
  error,
  busy = false,
}) {
  const input = useRef(null);

  const preview = useRef(null);

  const [over, setOver] = useState(false);

  // ==========================================
  // Image Preview
  // ==========================================

  useEffect(() => {
    if (!value || !preview.current) return;

    const local = typeof value !== "string";

    const url = local
      ? URL.createObjectURL(value)
      : value;

    preview.current.src = url;

    return () => {
      if (local) {
        URL.revokeObjectURL(url);
      }
    };
  }, [value]);

  // ==========================================
  // File Validation
  // ==========================================

  function choose(file) {
    if (!file || busy) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      return toast.error(
        "Select a JPG, PNG or WebP image."
      );
    }

    // Maximum 5 MB

    if (
      !file.size ||
      file.size > 5 * 1024 * 1024
    ) {
      return toast.error(
        "Image size must be within 5 MB."
      );
    }

    onChange(file);
  }

  // ==========================================
  // Component UI
  // ==========================================

  return (
    <div className="min-w-0 space-y-2">

      {/* Label and Remove Button */}

      <div className="flex items-center justify-between gap-2">

        <span className="text-sm font-semibold text-secondary">
          {label}
        </span>

        {value && (
          <button
            type="button"
            disabled={busy}
            onClick={() => onChange("")}
            className="btn btn-ghost btn-xs text-error"
          >
            <Trash2 size={14} />

            Remove
          </button>
        )}

      </div>

      {/* Hidden File Input */}

      <input
        ref={input}
        type="file"
        hidden
        disabled={busy}
        aria-label={label}
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => {
          choose(e.target.files?.[0]);

          e.target.value = "";
        }}
      />

      {/* Upload Area */}

      <button
        type="button"
        disabled={busy}

        onClick={() => input.current?.click()}

        onDragOver={(e) => {
          e.preventDefault();

          setOver(true);
        }}

        onDragLeave={() => {
          setOver(false);
        }}

        onDrop={(e) => {
          e.preventDefault();

          setOver(false);

          choose(e.dataTransfer.files?.[0]);
        }}

        className={`
          flex w-full flex-col
          items-center justify-center
          gap-3 rounded-xl
          border-2 border-dashed
          p-5 transition-all duration-200
          hover:border-primary
          hover:bg-primary/5
          disabled:opacity-60
          cursor-pointer
          ${
            over
              ? "border-primary bg-primary/10"
              : "border-base-300 bg-base-100"
          }
        `}
      >

        {/* Image Preview */}

        {value ? (
          <img
            ref={preview}
            alt={label}
            className="h-36 w-full rounded-lg object-contain"
          />
        ) : (
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">

            <ImagePlus
              className="text-primary"
              size={28}
            />

          </div>
        )}

        {/* Upload Text */}

        <span className="text-center">

          <span className="block text-sm font-semibold text-primary">

            {value
              ? "Change Image"
              : "Click to upload or drag and drop"}

          </span>

          <span className="mt-1 block text-xs text-base-content/60">

            JPG, JPEG, PNG or WebP

          </span>

          <span className="mt-1 block text-xs text-base-content/60">

            Maximum file size: 5 MB

          </span>

        </span>

      </button>

      {/* Selected File Information */}

      {value && typeof value !== "string" && (
        <div className="flex items-center justify-between gap-2">

          <span className="truncate text-xs text-base-content/70">
            {value.name}
          </span>

          <span className="shrink-0 text-xs text-base-content/60">
            {(value.size / 1024 / 1024).toFixed(2)} MB
          </span>

        </div>
      )}

      {/* Upload Loading */}

      {busy &&
        value &&
        typeof value !== "string" && (

          <div className="space-y-1">

            <progress
              aria-label="Uploading image"
              className="progress progress-primary w-full"
            />

            <p className="text-xs text-primary">
              Saving image...
            </p>

          </div>

        )}

      {/* Validation Error */}

      {error && !value && (
        <p
          role="alert"
          className="text-xs font-medium text-error"
        >
          {error}
        </p>
      )}

      {/* Privacy Notice */}

      {value && typeof value !== "string" && (
        <p className="text-xs text-base-content/60">
          Saving uploads this image to ImgBB.
          Anyone with the image link can view it.
        </p>
      )}

    </div>
  );
}