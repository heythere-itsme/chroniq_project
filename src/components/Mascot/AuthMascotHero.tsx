"use client";

import React, { useEffect } from "react";
import { Mascot3D } from "./Mascot3D";
import { useMascot, type MascotMood } from "@/lib/utils/mascotStore";
import { cn } from "@/lib/utils";

const MOOD_DOT: Record<MascotMood, string> = {
  idle: "#5da87a",
  curious: "#6e9cc4",
  thinking: "#9587c9",
  privacy: "#8e9794",
  peek: "#6e9cc4",
  happy: "#5da87a",
  nod: "#5da87a",
  empathetic: "#c96f6b",
  focused: "#5da87a",
  sleepy: "#8e9794",
};

export const AuthMascotHero = ({
  variant = "auth",
}: {
  variant?: "home" | "auth";
}) => {
  const { mood, comment, sparkKey, lookTarget, emit, clearComment } = useMascot();

  useEffect(() => {
    emit("login:welcome", { force: true });
    return () => {
      clearComment();
    };
  }, [emit, clearComment]);

  const isHome = variant === "home";

  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center select-none",
        isHome ? "w-full max-w-[400px] py-6" : "w-full max-w-[380px] py-2 lg:py-6"
      )}
    >
      {/* Subtle minimal floating workspace hint cards */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative flex items-center justify-center"
        style={{ width: isHome ? 300 : 240, height: isHome ? 250 : 185 }}
      >
        <div
          className={cn(
            "absolute rounded-[10px] border border-white/[0.08] bg-[#161918]/80 px-3 py-2 backdrop-blur-sm shadow-[0_8px_24px_rgba(0,0,0,0.22)]",
            isHome ? "left-0 top-6" : "-left-2 top-3 hidden sm:block"
          )}
        >
          <div className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-Selected" />
            <span className="h-1.5 w-14 rounded-full bg-white/15" />
          </div>
          <div className="mt-2 h-1.5 w-20 rounded-full bg-Selected/35" />
        </div>

        <div
          className={cn(
            "absolute rounded-[10px] border border-white/[0.08] bg-[#161918]/80 px-3 py-2 backdrop-blur-sm shadow-[0_8px_24px_rgba(0,0,0,0.22)]",
            isHome ? "right-0 bottom-8" : "-right-2 bottom-4 hidden sm:block"
          )}
        >
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-6 rounded-full bg-sky-accent/45" />
            <span className="h-1.5 w-10 rounded-full bg-white/12" />
          </div>
          <div className="mt-2 flex items-center gap-1.5">
            <span className="h-1.5 w-10 rounded-full bg-hold-accent/45" />
            <span className="h-1.5 w-4 rounded-full bg-white/10" />
          </div>
        </div>

        {/* Interactive 3D voxel desk-buddy */}
        <Mascot3D
          mood={mood}
          size={isHome ? "lg" : "md"}
          sparkKey={sparkKey}
          lookTarget={lookTarget}
          trackCursor
          label="ChroniQ desk-buddy mascot"
        />
      </div>

      {/* Calm, restrained greeting / reaction line */}
      <div
        className={cn(
          "mt-2 min-h-[30px] flex items-center justify-center",
          isHome ? "max-w-[280px]" : "max-w-[260px]"
        )}
        aria-live="polite"
      >
        {comment && (
          <div
            key={comment.id}
            className="mascot-bubble-in inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#161918]/88 px-3.5 py-1.5 text-xs text-text-primary shadow-[0_6px_20px_rgba(0,0,0,0.24)] backdrop-blur-sm"
          >
            <span
              aria-hidden="true"
              className="size-1.5 shrink-0"
              style={{ backgroundColor: MOOD_DOT[comment.mood] }}
            />
            <span>{comment.text}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthMascotHero;
