import React from "react";

export type SpotVariant =
  | "empty-tasks"
  | "empty-timeline"
  | "empty-completed"
  | "empty-notes"
  | "empty-search"
  | "error-offline";

/**
 * Lightweight inline spot illustrations matching the calm matte-slate + sage-emerald
 * voxel motif. Zero external requests, dark-surface native.
 */
export function SpotIllustration({
  variant,
  size = 56,
  className,
}: {
  variant: SpotVariant;
  size?: number;
  className?: string;
}) {
  if (variant === "empty-timeline") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className={className}
      >
        <rect x="8" y="14" width="48" height="36" rx="8" fill="#161918" stroke="#2f3633" strokeWidth="1.5" />
        <line x1="22" y1="14" x2="22" y2="50" stroke="#262c29" strokeWidth="1" />
        <line x1="36" y1="14" x2="36" y2="50" stroke="#5da87a" strokeWidth="1.2" strokeDasharray="3 3" />
        <rect x="14" y="23" width="20" height="6" rx="2.5" fill="#5da87a" fillOpacity="0.35" stroke="#5da87a" strokeOpacity="0.7" />
        <rect x="26" y="34" width="22" height="6" rx="2.5" fill="#6e9cc4" fillOpacity="0.3" stroke="#6e9cc4" strokeOpacity="0.65" />
        <rect x="34" y="11" width="4" height="4" rx="1" fill="#5da87a" />
      </svg>
    );
  }

  if (variant === "empty-completed") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className={className}
      >
        <rect x="14" y="16" width="36" height="32" rx="9" fill="#161918" stroke="#5da87a" strokeOpacity="0.55" strokeWidth="1.5" />
        <rect x="23" y="29" width="4" height="4" rx="1" fill="#5da87a" />
        <rect x="27" y="33" width="4" height="4" rx="1" fill="#5da87a" />
        <rect x="31" y="29" width="4" height="4" rx="1" fill="#5da87a" />
        <rect x="35" y="25" width="4" height="4" rx="1" fill="#5da87a" />
        <rect x="46" y="10" width="4" height="4" rx="1" fill="#5da87a" fillOpacity="0.7" />
        <rect x="11" y="12" width="3" height="3" rx="0.5" fill="#5da87a" fillOpacity="0.45" />
      </svg>
    );
  }

  if (variant === "empty-notes") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className={className}
      >
        <rect x="15" y="11" width="34" height="42" rx="7" fill="#161918" stroke="#2f3633" strokeWidth="1.5" />
        <rect x="22" y="21" width="14" height="3.5" rx="1.5" fill="#5da87a" fillOpacity="0.7" />
        <rect x="22" y="29" width="20" height="2.5" rx="1.2" fill="#3a423f" />
        <rect x="22" y="36" width="16" height="2.5" rx="1.2" fill="#3a423f" />
        <rect x="22" y="43" width="11" height="2.5" rx="1.2" fill="#2b322f" />
      </svg>
    );
  }

  if (variant === "empty-search") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className={className}
      >
        <circle cx="29" cy="29" r="14" fill="#161918" stroke="#3a423f" strokeWidth="1.8" />
        <line x1="39.5" y1="39.5" x2="50" y2="50" stroke="#5da87a" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="23" y="26" width="3.5" height="3.5" rx="0.8" fill="#8e9794" />
        <rect x="31" y="26" width="3.5" height="3.5" rx="0.8" fill="#8e9794" />
        <rect x="25.5" y="33" width="7" height="2" rx="1" fill="#5da87a" fillOpacity="0.6" />
      </svg>
    );
  }

  if (variant === "error-offline") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className={className}
      >
        <rect x="14" y="16" width="36" height="32" rx="9" fill="#1d1818" stroke="#c96f6b" strokeOpacity="0.6" strokeWidth="1.5" />
        <rect x="22" y="27" width="4" height="4" rx="1" fill="#c96f6b" />
        <rect x="38" y="27" width="4" height="4" rx="1" fill="#c96f6b" />
        <rect x="27" y="37" width="10" height="2.5" rx="1" fill="#c96f6b" fillOpacity="0.75" />
        <rect x="30" y="11" width="4" height="3.5" rx="1" fill="#c96f6b" fillOpacity="0.5" />
      </svg>
    );
  }

  // Default: empty-tasks (minimal voxel desk-buddy silhouette)
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="14" y="16" width="36" height="32" rx="9" fill="#161918" stroke="#2f3633" strokeWidth="1.5" />
      <rect x="20" y="22" width="24" height="20" rx="5" fill="#111413" stroke="#262c29" />
      <rect x="24" y="28" width="4" height="5" rx="1" fill="#5da87a" fillOpacity="0.85" />
      <rect x="36" y="28" width="4" height="5" rx="1" fill="#5da87a" fillOpacity="0.85" />
      <rect x="29.5" y="36" width="5" height="2" rx="1" fill="#5da87a" fillOpacity="0.55" />
      <rect x="29" y="11" width="6" height="4" rx="1.5" fill="#5da87a" fillOpacity="0.7" />
    </svg>
  );
}
