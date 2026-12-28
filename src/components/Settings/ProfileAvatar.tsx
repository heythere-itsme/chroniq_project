"use client";

import { cn } from "@/lib/utils";
import Image from "next/image";
import React, { useEffect, useState } from "react";

function getInitials(name?: string, fallback?: string): string {
  const source = (name || fallback || "U").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function isCustomAvatarUrl(url?: string | null): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed === "/chroniq.svg" || trimmed === "/favicon.svg") {
    return false;
  }
  if (trimmed.startsWith("/")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function ProfileAvatar({
  src,
  name,
  username,
  size = 64,
  className,
}: {
  src?: string | null;
  name?: string;
  username?: string;
  size?: number;
  className?: string;
}) {
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    setErrored(false);
  }, [src]);

  const showImage = isCustomAvatarUrl(src) && !errored;
  const initials = getInitials(name, username);

  return (
    <div
      style={{ width: size, height: size }}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/15 select-none",
        showImage ? "bg-primary-light" : "bg-Selected/15 text-Selected",
        className
      )}
    >
      {showImage ? (
        <Image
          src={src}
          width={size}
          height={size}
          alt={name ? `${name}'s avatar` : "Profile avatar"}
          className="h-full w-full object-cover"
          onError={() => setErrored(true)}
        />
      ) : (
        <span
          aria-label={name ? `${name}'s initials` : "Profile initials"}
          className="font-semibold tracking-tight leading-none text-Selected"
          style={{ fontSize: Math.max(14, Math.round(size * 0.34)) }}
        >
          {initials}
        </span>
      )}
    </div>
  );
}
