"use client";

import React, { useRef, useState } from "react";
import { Camera, RefreshCw } from "lucide-react";

interface ProfileAvatarUploadProps {
  avatar?: string | null;
  initial: string;
  bgClass?: string;
  onUploaded: () => Promise<void> | void;
}

export default function ProfileAvatarUpload({
  avatar,
  initial,
  bgClass = "bg-[#007AFF] dark:bg-[#0A84FF]",
  onUploaded,
}: ProfileAvatarUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const uploadRes = await fetch("/api/upload?folder=avatars", {
        method: "POST",
        body: formData,
      });
      const uploadJson = await uploadRes.json().catch(() => ({}));
      if (!uploadRes.ok || !uploadJson.success || !uploadJson.url) {
        return;
      }

      const saveRes = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "details", avatar: uploadJson.url }),
      });
      if (saveRes.ok) {
        if (typeof window !== "undefined") {
          window.dispatchEvent(
            new CustomEvent("fnet-profile-updated", {
              detail: { avatar: uploadJson.url },
            })
          );
        }
        await onUploaded();
      }
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="relative shrink-0">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        aria-label="Upload profile photo"
        className={`relative size-16 rounded-full ${bgClass} text-white font-extrabold text-[22px] flex items-center justify-center overflow-hidden cursor-pointer hover:opacity-95 transition`}
      >
        {avatar && !imgError ? (
          <img
            src={avatar}
            alt="Profile avatar"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <span>{initial}</span>
        )}
        {uploading && (
          <div className="absolute inset-0 bg-black/45 flex items-center justify-center">
            <RefreshCw className="size-5 text-white animate-spin" />
          </div>
        )}
      </button>
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        aria-label="Change profile photo"
        className="absolute -bottom-0.5 -right-0.5 size-6 rounded-full bg-white dark:bg-[#2C2C2E] text-[#1C1C1E] dark:text-white shadow-md flex items-center justify-center border border-black/[0.06] dark:border-white/[0.1] cursor-pointer"
      >
        <Camera className="size-3.5" />
      </button>
    </div>
  );
}
