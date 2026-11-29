"use client";

import React, { useRef, useState } from "react";
import { Upload, ImageIcon, RefreshCw } from "lucide-react";

interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
  folder?: string;
  label?: string;
}

export default function ImageUpload({
  value,
  onChange,
  folder = "products",
  label = "Product Image",
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(`/api/upload?folder=${encodeURIComponent(folder)}`, {
        method: "POST",
        body: formData,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success || !json.url) {
        setError(json.error || "Upload failed. Please try again.");
      } else {
        onChange(json.url);
      }
    } catch {
      setError("Network error uploading image.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-1.5">
      <span className="text-[12px] font-semibold text-[#8E8E93] block px-1">
        {label}
      </span>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="w-full rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] p-3 flex items-center gap-3.5 text-left hover:opacity-95 transition cursor-pointer disabled:opacity-60"
      >
        <div className="size-16 rounded-xl bg-white dark:bg-[#1C1C1E] flex items-center justify-center overflow-hidden shrink-0">
          {value ? (
            <img
              src={value}
              alt="Preview"
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <ImageIcon className="size-6 text-[#8E8E93]" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-[13.5px] font-semibold text-[#1C1C1E] dark:text-white flex items-center gap-1.5">
            {uploading ? (
              <>
                <RefreshCw className="size-3.5 animate-spin text-[#0A84FF]" />
                Uploading image...
              </>
            ) : value ? (
              <>
                <Upload className="size-3.5 text-[#0A84FF]" />
                Replace Image
              </>
            ) : (
              <>
                <Upload className="size-3.5 text-[#0A84FF]" />
                Choose Image from Device
              </>
            )}
          </p>
          <p className="text-[11.5px] text-[#8E8E93] mt-0.5 truncate">
            PNG, JPG or WEBP · Stored in MinIO
          </p>
        </div>
      </button>

      {error && (
        <p className="text-[12px] text-[#FF3B30] font-medium px-1">{error}</p>
      )}
    </div>
  );
}
