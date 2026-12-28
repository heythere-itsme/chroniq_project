"use client";
import { handleLogout } from "@/lib/(fetchings)/fetchClient";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import React from "react";

const LogoutBut = () => {
  const router = useRouter();

  const handleButton = async () => {
    await handleLogout();
    router.push("/login");
  };
  return (
    <button
      type="button"
      onClick={handleButton}
      className="group w-full flex items-center justify-center gap-2 bg-[#BA494B] hover:bg-[#a63d3f] px-3 py-2 rounded-[8px] transition-colors cursor-pointer"
    >
      <span className="text-sm font-semibold leading-normal">Log Out</span>
      <LogOut className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
    </button>
  );
};

export default LogoutBut;
