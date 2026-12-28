"use client";

import { cn } from "@/lib/utils";
import { Loader2, RefreshCw } from "lucide-react";
import React from "react";
import { Button } from "./button";
import { SpotIllustration } from "./SpotIllustration";

export function LoadingRegion({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div aria-busy="true" className={cn("min-w-0", className)}>
      <span role="status" className="sr-only">
        {label}
      </span>
      {children}
    </div>
  );
}

export function SyncIndicator({
  isSyncing,
  label = "Syncing…",
  className,
}: {
  isSyncing: boolean;
  label?: string;
  className?: string;
}) {
  if (!isSyncing) return null;
  return (
    <span
      role="status"
      aria-live="polite"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-Secondary px-2.5 py-0.5 text-[11px] font-medium text-text-secondary shrink-0 leading-none",
        className
      )}
    >
      <Loader2 className="size-3 animate-spin shrink-0 text-Selected" />
      <span>{label}</span>
    </span>
  );
}

export function InlineErrorState({
  title,
  message = "Check your connection and try again.",
  onRetry,
  className,
}: {
  title: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-[10px] border border-alert-accent/40 bg-alert-accent/10 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
        className
      )}
    >
      <div className="flex items-center gap-3 min-w-0">
        <SpotIllustration variant="error-offline" size={64} className="hidden sm:block" />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white">{title}</p>
          <p className="text-xs text-text-secondary break-words mt-0.5">{message}</p>
        </div>
      </div>
      {onRetry && (
        <Button
          type="button"
          size="sm"
          onClick={onRetry}
          className="h-8 px-3 bg-Secondary hover:bg-primary-light border border-white/15 text-xs cursor-pointer shrink-0 inline-flex items-center gap-1.5"
        >
          <RefreshCw className="size-3.5 shrink-0" />
          Retry
        </Button>
      )}
    </div>
  );
}
