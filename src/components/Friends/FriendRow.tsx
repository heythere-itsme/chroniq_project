"use client";

import { cn } from "@/lib/utils";
import Image from "next/image";
import React, { useState } from "react";

const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "?";

const isValidHttpUrl = (value?: string) => {
  if (!value) return false;
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
};

type FriendRowProps = {
  url?: string;
  name: string;
  lastMsg?: string;
  time?: string;
  statusBadge?: string;
  isActive?: boolean;
  onClick?: () => void;
  actions?: React.ReactNode;
};

const FriendRow = ({
  url,
  name,
  lastMsg,
  time,
  statusBadge,
  isActive = false,
  onClick,
  actions,
}: FriendRowProps) => {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = isValidHttpUrl(url) && !imgFailed;

  const content = (
    <>
      <div className="relative size-9 shrink-0 rounded-full overflow-hidden bg-primary-light flex items-center justify-center border border-white/10">
        {showImage ? (
          <Image
            src={url!}
            width={36}
            height={36}
            alt={`${name} avatar`}
            onError={() => setImgFailed(true)}
            className="size-9 rounded-full object-cover"
          />
        ) : (
          <span className="text-xs font-semibold text-text-primary">
            {getInitials(name)}
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1 text-left">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm font-semibold text-text-primary">{name}</p>
          {time && (
            <span className="shrink-0 text-[11px] text-text-secondary tabular-nums">
              {time}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between gap-2 mt-0.5">
          <p className="truncate text-xs text-text-secondary">
            {lastMsg || (statusBadge === "Pending" ? "Request pending" : "No messages yet")}
          </p>
          {statusBadge && (
            <span className="shrink-0 rounded-[4px] bg-hold-accent/20 border border-hold-accent/40 px-1.5 py-0.5 text-[10px] font-medium text-hold-accent">
              {statusBadge}
            </span>
          )}
        </div>
      </div>
    </>
  );

  if (!onClick) {
    return (
      <div
        className={cn(
          "rounded-[8px] flex gap-3 items-center px-2.5 py-2 border transition-colors",
          isActive
            ? "bg-primary-light border-Selected/50"
            : "bg-primary-dark/70 border-white/5"
        )}
      >
        {content}
        {actions && <div className="shrink-0 flex items-center gap-1">{actions}</div>}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={isActive ? "true" : undefined}
      className={cn(
        "w-full rounded-[8px] flex gap-3 items-center px-2.5 py-2 border transition-colors cursor-pointer",
        isActive
          ? "bg-primary-light border-Selected/60"
          : "bg-primary-dark/70 border-white/5 hover:bg-primary-light/70 hover:border-white/15"
      )}
    >
      {content}
    </button>
  );
};

export default FriendRow;
