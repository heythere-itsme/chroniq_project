"use client";
import { cn } from "@/lib/utils";
import { ElasticAnimation } from "@/lib/utils/gsapAnimation";
import React, { cloneElement, type JSX, useRef } from "react";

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
  const Textref = useRef(null);

  const coloredIcon = cloneElement(compo, {
    stroke: isActive ? "#000000" : "#FFFFFF",
    strokeWidth: isActive ? 2 : 1.5,
  });

  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      className={cn(
        "w-fit shrink-0 whitespace-nowrap px-2.5 py-1.5 cursor-pointer flex gap-2 rounded-[8px] items-center border transition-colors",
        isActive
          ? "bg-Selected border-Selected"
          : "border-transparent hover:bg-Secondary hover:border-white/10"
      )}
      onClick={Click}
      onMouseEnter={() => ElasticAnimation(Textref)}
    >
      {coloredIcon}
      <h5
        className={cn("text-sm", isActive && "!text-black font-semibold")}
        ref={Textref}
      >
        {name}
      </h5>
    </button>
  );
};
