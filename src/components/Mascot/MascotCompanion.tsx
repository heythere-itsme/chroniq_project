"use client";

import React, { useEffect, useRef } from "react";
import { Bell, BellOff, ChevronDown, Sparkles, X } from "lucide-react";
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

const IDLE_TIMEOUT_MS = 90_000;
const BUBBLE_AUTO_DISMISS_MS = 4_200;

export const MascotCompanion = () => {
  const {
    mood,
    comment,
    sparkKey,
    minimized,
    muted,
    emit,
    clearComment,
    toggleMinimized,
    toggleMuted,
    hydratePrefs,
  } = useMascot();

  const idleSentRef = useRef(false);

  useEffect(() => {
    hydratePrefs();
  }, [hydratePrefs]);

  // Auto-dismiss ambient micro-comments smoothly
  useEffect(() => {
    if (!comment) return;
    if (comment.event === "chat:thinking") return;
    const t = setTimeout(() => {
      clearComment();
    }, BUBBLE_AUTO_DISMISS_MS);
    return () => clearTimeout(t);
  }, [comment, clearComment]);

  // Gentle inactivity observer (fires at most once per idle cycle)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    const reset = () => {
      idleSentRef.current = false;
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (!idleSentRef.current) {
          idleSentRef.current = true;
          emit("user:idle_long");
        }
      }, IDLE_TIMEOUT_MS);
    };

    reset();
    window.addEventListener("pointerdown", reset, { passive: true });
    window.addEventListener("keydown", reset, { passive: true });
    window.addEventListener("scroll", reset, { passive: true });

    return () => {
      clearTimeout(timer);
      window.removeEventListener("pointerdown", reset);
      window.removeEventListener("keydown", reset);
      window.removeEventListener("scroll", reset);
    };
  }, [emit]);

  if (minimized) {
    return (
      <div className="pointer-events-none fixed bottom-3 right-3 sm:bottom-4 sm:right-4 z-30">
        <button
          type="button"
          onClick={toggleMinimized}
          title="Show companion"
          aria-label="Show ChroniQ companion"
          className="pointer-events-auto inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#161918]/90 text-text-secondary shadow-[0_6px_18px_rgba(0,0,0,0.3)] backdrop-blur-md transition-colors duration-150 hover:border-Selected/40 hover:text-text-primary cursor-pointer"
        >
          <Sparkles className="size-3.5 shrink-0 text-Selected" />
        </button>
      </div>
    );
  }

  return (
    <div
      className="pointer-events-none fixed bottom-3 right-3 sm:bottom-4 sm:right-4 z-30 flex flex-col items-end gap-2 max-w-[calc(100vw-1.5rem)]"
      aria-live="polite"
    >
      {/* Contextual micro-comment pill */}
      {comment && !muted && (
        <button
          type="button"
          onClick={clearComment}
          title="Dismiss note"
          className={cn(
            "pointer-events-auto mascot-bubble-in flex max-w-[260px] items-start gap-2 rounded-[10px] border border-white/10 bg-[#161918]/92 px-3 py-2 text-left text-xs leading-snug text-text-primary shadow-[0_10px_28px_rgba(0,0,0,0.32)] backdrop-blur-md transition-colors duration-150 hover:border-white/20 cursor-pointer"
          )}
        >
          <span
            aria-hidden="true"
            className="mt-1 size-1.5 shrink-0"
            style={{ backgroundColor: MOOD_DOT[comment.mood] }}
          />
          <span className="min-w-0 flex-1">{comment.text}</span>
          <X className="mt-0.5 size-3 shrink-0 text-text-secondary" />
        </button>
      )}

      {/* Compact anchored companion + mute/minimize controls */}
      <div className="pointer-events-auto group relative flex items-end gap-1.5">
        <div className="flex items-center gap-0.5 rounded-[8px] border border-white/10 bg-[#161918]/90 p-0.5 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity duration-150 backdrop-blur-md">
          <button
            type="button"
            onClick={toggleMuted}
            title={muted ? "Unmute companion notes" : "Mute companion notes"}
            aria-label={muted ? "Unmute companion notes" : "Mute companion notes"}
            aria-pressed={muted}
            className="inline-flex h-6 w-6 items-center justify-center rounded-[6px] text-text-secondary hover:bg-white/5 hover:text-text-primary transition-colors duration-150 cursor-pointer"
          >
            {muted ? (
              <BellOff className="size-3 shrink-0" />
            ) : (
              <Bell className="size-3 shrink-0" />
            )}
          </button>
          <button
            type="button"
            onClick={toggleMinimized}
            title="Hide companion"
            aria-label="Hide companion"
            className="inline-flex h-6 w-6 items-center justify-center rounded-[6px] text-text-secondary hover:bg-white/5 hover:text-text-primary transition-colors duration-150 cursor-pointer"
          >
            <ChevronDown className="size-3.5 shrink-0" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => (comment ? clearComment() : emit("login:welcome", { force: true }))}
          aria-label={`ChroniQ companion (${mood})`}
          title="ChroniQ companion"
          className="flex h-11 w-11 items-center justify-center rounded-[11px] border border-white/10 bg-[#161918]/88 shadow-[0_8px_24px_rgba(0,0,0,0.32)] backdrop-blur-md transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
        >
          <Mascot3D
            mood={mood}
            size="sm"
            sparkKey={sparkKey}
            trackCursor
          />
        </button>
      </div>
    </div>
  );
};

export default MascotCompanion;
