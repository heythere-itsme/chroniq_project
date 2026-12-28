import { cn } from "@/lib/utils";
import React from "react";

type SkeletonRounded = "sm" | "bar" | "pill" | "circle" | "card";

const ROUNDED_MAP: Record<SkeletonRounded, string> = {
  sm: "rounded-[4px]",
  bar: "rounded-[6px]",
  pill: "rounded-full",
  circle: "rounded-full",
  card: "rounded-[10px]",
};

type SkeletonProps = React.ComponentProps<"div"> & {
  width?: number | string;
  height?: number | string;
  rounded?: SkeletonRounded;
};

function Skeleton({
  className,
  width,
  height,
  rounded = "bar",
  style,
  ...props
}: SkeletonProps) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      style={{
        width: typeof width === "number" ? `${width}px` : width,
        height: typeof height === "number" ? `${height}px` : height,
        ...style,
      }}
      className={cn("skeleton-shimmer shrink-0", ROUNDED_MAP[rounded], className)}
      {...props}
    />
  );
}

type SkeletonTextProps = {
  lines?: number;
  className?: string;
  lineHeight?: number | string;
  lastLineWidth?: string;
};

function SkeletonText({
  lines = 2,
  className,
  lineHeight = 12,
  lastLineWidth = "65%",
}: SkeletonTextProps) {
  return (
    <div aria-hidden="true" className={cn("space-y-2 w-full min-w-0", className)}>
      {Array.from({ length: lines }, (_, idx) => (
        <Skeleton
          key={idx}
          height={lineHeight}
          width={idx === lines - 1 && lines > 1 ? lastLineWidth : "100%"}
          rounded="bar"
        />
      ))}
    </div>
  );
}

export { Skeleton, SkeletonText };
