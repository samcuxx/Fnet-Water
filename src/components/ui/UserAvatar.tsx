"use client";

import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

interface UserAvatarProps {
  initial: string;
  className?: string;
}

const globalAvatarCache: { url?: string | null } = {};

export default function UserAvatar({
  initial,
  className = "size-10 rounded-full bg-[#007AFF] dark:bg-[#0A84FF] text-white font-extrabold text-[15px] flex items-center justify-center shrink-0",
}: UserAvatarProps) {
  const { data: session } = useSession();
  const [avatarUrl, setAvatarUrl] = useState<string | null>(
    () => globalAvatarCache.url ?? session?.user?.image ?? null
  );

  useEffect(() => {
    let active = true;

    if (session?.user?.image && !globalAvatarCache.url) {
      setAvatarUrl(session.user.image);
    }

    fetch("/api/user/profile", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (data?.success && data.profile?.avatar) {
          globalAvatarCache.url = data.profile.avatar;
          setAvatarUrl(data.profile.avatar);
        }
      })
      .catch(() => {});

    const onProfileUpdated = (e: Event) => {
      const custom = e as CustomEvent<{ avatar?: string }>;
      if (custom.detail?.avatar) {
        globalAvatarCache.url = custom.detail.avatar;
        setAvatarUrl(custom.detail.avatar);
      }
    };

    window.addEventListener("fnet-profile-updated", onProfileUpdated);
    return () => {
      active = false;
      window.removeEventListener("fnet-profile-updated", onProfileUpdated);
    };
  }, [session?.user?.image]);

  return (
    <div className={`${className} overflow-hidden`}>
      {avatarUrl ? (
        <img
          src={avatarUrl}
          alt="User avatar"
          className="w-full h-full object-cover"
        />
      ) : (
        <span>{initial}</span>
      )}
    </div>
  );
}
