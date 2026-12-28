"use client";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { cloneElement, type JSX } from "react";

type SidebarItemProps = {
  name: string;
  path: string;
  icon: JSX.Element;
  className?: string;
};

const DashButton = ({ path, name, icon, className }: SidebarItemProps) => {
  const pathName = usePathname();
  const isActive = pathName === path;

  const coloredIcon = cloneElement(icon, {
    size: 18,
    className: "size-[18px] shrink-0 block",
    stroke: isActive ? "#000000" : "#FFFFFF",
    strokeWidth: isActive ? 2.1 : 1.7,
  });

  return (
    <Link
      href={path}
      prefetch
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "flex w-full rounded-[8px] py-2 px-3 cursor-pointer transition-colors duration-150 items-center gap-2.5 text-left",
        isActive ? "bg-Selected" : "hover:bg-primary-light",
        className
      )}
    >
      {coloredIcon}
      <span
        className={cn(
          "truncate text-[15px] leading-none",
          isActive ? "text-black font-semibold" : "font-medium"
        )}
      >
        {name}
      </span>
    </Link>
  );
};

export default DashButton;
