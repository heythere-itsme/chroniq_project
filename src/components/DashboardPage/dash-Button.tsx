"use client";
import { cn } from "@/lib/utils";
import { ElasticAnimation } from "@/lib/utils/gsapAnimation";
import { Loader } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import React, { cloneElement, JSX, useEffect, useRef, useState } from "react";

type SidebarItemProps = {
  name: string;
  path: string;
  icon: JSX.Element;
  className?: string;
};

const DashButton = ({ path, name, icon, className }: SidebarItemProps) => {
  const Textref = useRef(null);
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();
  const pathName = usePathname();
  const isActive = pathName === path;

    useEffect(() => {
    if (isLoading && pathName === path) {
      setIsLoading(false);
    }
  }, [pathName, path, isLoading]);

  const handleRedirect = () => {
    if (!isActive) {
      setIsLoading(true);
      router.push(path);
    }
  };
  
  const coloredIcon = cloneElement(icon, {
    stroke: isActive ? "#000000" : "#FFFFFF",
    strokeWidth: isActive ? 2 : 1.5,
  });

  return (
    <button
      type="button"
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "flex w-full rounded-[8px] py-2 px-3 cursor-pointer transition-colors duration-150 items-center justify-between gap-2 text-left",
        isActive ? "bg-Selected" : "hover:bg-primary-light",
        className
      )}
      onClick={handleRedirect}
      onMouseEnter={() => ElasticAnimation(Textref)}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {coloredIcon}
        <h4
          className={cn(
            "truncate text-[15px]",
            isActive && "!text-black font-semibold"
          )}
          ref={Textref}
        >
          {name}
        </h4>
      </div>
      {isLoading && (
        <Loader
          className={cn("animate-spin h-4 w-4 shrink-0", isActive ? "text-black" : "text-white")}
        />
      )}
    </button>
  );
};

export default DashButton;
