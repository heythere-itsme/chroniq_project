"use client";
import { cn } from "@/lib/utils";
import React, { cloneElement, type JSX } from "react";

export const TabDash = ({
  name,
  isActive,
  Click,
  compo,
}: {
  name: string;
  isActive: boolean;
  Click: () => void;
  compo: JSX.Element;
}) => {
  const coloredIcon = cloneElement(compo, {
    size: 16,
    className: "size-4 shrink-0 block",
    stroke: isActive ? "#000000" : "#FFFFFF",
    strokeWidth: isActive ? 2.2 : 1.75,
  });

  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      className={cn(
        "inline-flex items-center justify-center gap-2 shrink-0 whitespace-nowrap leading-none px-3 py-2 rounded-[8px] border transition-colors cursor-pointer",
        isActive
          ? "bg-Selected border-Selected text-black"
          : "border-transparent text-text-primary hover:bg-Secondary hover:border-white/10"
      )}
      onClick={Click}
    >
      {coloredIcon}
      <span
        className={cn(
          "text-sm leading-none",
          isActive ? "text-black font-semibold" : "font-medium"
        )}
      >
        {name}
      </span>
    </button>
  );
};
