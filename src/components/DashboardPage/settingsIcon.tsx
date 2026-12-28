"use client";
import { Settings } from "lucide-react";
import { useRouter } from "next/navigation";
import React from "react";

const SettingsIcon = () => {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => router.push("/u/setting")}
      aria-label="Open profile settings"
      className="group rounded-[6px] p-1 text-text-secondary hover:text-text-primary hover:bg-primary-light transition-colors cursor-pointer shrink-0"
    >
      <Settings className="size-4 transition-transform duration-200 ease-out group-hover:rotate-45" />
    </button>
  );
};

export default SettingsIcon;
