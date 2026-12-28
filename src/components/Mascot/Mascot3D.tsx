"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { MascotMood } from "@/lib/utils/mascotStore";

export type MascotSize = "sm" | "md" | "lg";

const SIZE_PX: Record<MascotSize, number> = {
  sm: 40,
  md: 92,
  lg: 184,
};

const MOOD_ACCENT: Record<MascotMood, string> = {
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

type PixelRect = [number, number, number?, number?];

function getFacePixels(mood: MascotMood, blinking: boolean): {
  pixels: PixelRect[];
  color: string;
} {
  const color = MOOD_ACCENT[mood];
  if (blinking || mood === "sleepy") {
    return {
      color,
      pixels: [
        [1, 2], [2, 2],
        [5, 2], [6, 2],
        ...(mood === "sleepy" ? ([[3, 3], [4, 3]] as PixelRect[]) : []),
      ],
    };
  }

  switch (mood) {
    case "happy":
      return {
        color,
        pixels: [
          [1, 2], [2, 1],
          [5, 1], [6, 2],
          [2, 3], [3, 4], [4, 4], [5, 3],
        ],
      };
    case "nod":
      return {
        color,
        pixels: [
          [1, 1], [2, 1], [1, 2], [2, 2],
          [5, 1], [6, 1], [5, 2], [6, 2],
          [3, 3], [4, 3],
        ],
      };
    case "curious":
      return {
        color,
        pixels: [
          [1, 1], [2, 1], [1, 2], [2, 2],
          [5, 2], [6, 2],
          [3, 4], [4, 4],
        ],
      };
    case "thinking":
      return {
        color,
        pixels: [
          [1, 2], [3, 2], [5, 2],
          [2, 3], [4, 3],
        ],
      };
    case "privacy":
      return {
        color,
        pixels: [
          [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2],
        ],
      };
    case "peek":
      return {
        color,
        pixels: [
          [1, 2], [2, 2], [3, 2],
          [5, 1], [6, 1], [5, 2], [6, 2],
          [4, 4],
        ],
      };
    case "empathetic":
      return {
        color,
        pixels: [
          [1, 2], [2, 2],
          [5, 2], [6, 2],
          [2, 4], [3, 3], [4, 3], [5, 4],
        ],
      };
    case "focused":
      return {
        color,
        pixels: [
          [1, 2], [2, 2], [1, 1],
          [5, 2], [6, 2], [6, 1],
          [3, 3], [4, 3],
        ],
      };
    case "idle":
    default:
      return {
        color,
        pixels: [
          [1, 1], [2, 1], [1, 2], [2, 2],
          [5, 1], [6, 1], [5, 2], [6, 2],
          [3, 4], [4, 4],
        ],
      };
  }
}

const PixelFace = ({
  mood,
  blinking,
  className,
}: {
  mood: MascotMood;
  blinking: boolean;
  className?: string;
}) => {
  const { pixels, color } = getFacePixels(mood, blinking);
  return (
    <svg
      viewBox="0 0 8 5"
      shapeRendering="crispEdges"
      className={cn("w-full h-full", className)}
      aria-hidden="true"
    >
      {pixels.map(([x, y, w = 1, h = 1], idx) => (
        <rect
          key={`${x}-${y}-${idx}`}
          x={x}
          y={y}
          width={w}
          height={h}
          rx={0.12}
          fill={color}
          className={
            mood === "thinking"
              ? "animate-pulse"
              : undefined
          }
          style={
            mood === "thinking"
              ? { animationDelay: `${idx * 160}ms`, animationDuration: "1.1s" }
              : undefined
          }
        />
      ))}
    </svg>
  );
};

export interface Mascot3DProps {
  mood?: MascotMood;
  size?: MascotSize;
  sparkKey?: number;
  trackCursor?: boolean;
  lookTarget?: { x: number; y: number } | null;
  static2D?: boolean;
  className?: string;
  label?: string;
}

export const Mascot3D = ({
  mood = "idle",
  size = "md",
  sparkKey = 0,
  trackCursor = true,
  lookTarget = null,
  static2D = false,
  className,
  label,
}: Mascot3DProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const cubeRef = useRef<HTMLDivElement>(null);
  const visorRef = useRef<HTMLDivElement>(null);
  const [blinking, setBlinking] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const targetRotRef = useRef({ x: -8, y: 12 });
  const currentRotRef = useRef({ x: -8, y: 12 });
  const moodRef = useRef<MascotMood>(mood);
  const lookTargetRef = useRef(lookTarget);

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  useEffect(() => {
    lookTargetRef.current = lookTarget;
  }, [lookTarget]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Occasional subtle blink during calm states
  useEffect(() => {
    if (
      reducedMotion ||
      static2D ||
      (mood !== "idle" && mood !== "curious" && mood !== "focused")
    ) {
      setBlinking(false);
      return;
    }

    let timeoutId: ReturnType<typeof setTimeout>;
    let blinkEndId: ReturnType<typeof setTimeout>;

    const schedule = () => {
      const wait = 4200 + Math.random() * 3200;
      timeoutId = setTimeout(() => {
        setBlinking(true);
        blinkEndId = setTimeout(() => {
          setBlinking(false);
          schedule();
        }, 140);
      }, wait);
    };

    schedule();
    return () => {
      clearTimeout(timeoutId);
      clearTimeout(blinkEndId);
    };
  }, [mood, reducedMotion, static2D]);

  // Smooth rAF cursor tracking + pose rotation (zero React re-renders on pointermove)
  useEffect(() => {
    if (reducedMotion || static2D) return;

    let pointerX = 0;
    let pointerY = 0;
    let hasPointer = false;
    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      const el = containerRef.current;
      if (!el || !trackCursor) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / Math.max(window.innerWidth * 0.45, 220);
      const dy = (e.clientY - cy) / Math.max(window.innerHeight * 0.45, 220);
      pointerX = Math.max(-1, Math.min(1, dx));
      pointerY = Math.max(-1, Math.min(1, dy));
      hasPointer = true;
    };

    if (trackCursor) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    const tick = () => {
      const m = moodRef.current;
      const lt = lookTargetRef.current;

      let tx = -7;
      let ty = 12;

      if (m === "privacy") {
        tx = -6;
        ty = -30;
      } else if (m === "peek") {
        tx = -4;
        ty = 14;
      } else if (m === "sleepy") {
        tx = -16;
        ty = 8;
      } else if (m === "empathetic") {
        tx = -10;
        ty = -10;
      } else if (m === "nod") {
        tx = -18;
        ty = 4;
      } else if (m === "focused") {
        tx = -3;
        ty = 4;
      } else if (lt) {
        tx = -6 - lt.y * 10;
        ty = lt.x * 20;
      } else if (hasPointer && trackCursor) {
        tx = -6 - pointerY * 14;
        ty = pointerX * 22;
      }

      targetRotRef.current.x = tx;
      targetRotRef.current.y = ty;

      currentRotRef.current.x +=
        (targetRotRef.current.x - currentRotRef.current.x) * 0.09;
      currentRotRef.current.y +=
        (targetRotRef.current.y - currentRotRef.current.y) * 0.09;

      const tiltZ = m === "empathetic" ? -6 : m === "curious" ? 4 : 0;

      if (cubeRef.current) {
        cubeRef.current.style.transform = `rotateX(${currentRotRef.current.x.toFixed(2)}deg) rotateY(${currentRotRef.current.y.toFixed(2)}deg) rotateZ(${tiltZ}deg)`;
      }
      if (visorRef.current) {
        const vx = Math.max(-2, Math.min(2, currentRotRef.current.y * 0.08));
        const vy = Math.max(-1.5, Math.min(1.5, -currentRotRef.current.x * 0.06));
        visorRef.current.style.transform = `translate3d(${vx.toFixed(2)}px, ${vy.toFixed(2)}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      if (trackCursor) {
        window.removeEventListener("pointermove", onPointerMove);
      }
    };
  }, [trackCursor, reducedMotion, static2D]);

  const dim = SIZE_PX[size];
  const half = dim / 2;
  const depth = Math.round(dim * 0.72);
  const halfDepth = depth / 2;
  const accentColor = MOOD_ACCENT[mood];
  const radius = Math.max(6, Math.round(dim * 0.16));
  const use2D = static2D || reducedMotion;

  const faceBorder = "1px solid rgba(238, 240, 239, 0.10)";

  return (
    <div
      ref={containerRef}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        "relative inline-flex items-center justify-center select-none shrink-0",
        !use2D && mood !== "sleepy" && "mascot-breathe",
        className
      )}
      style={{
        width: dim,
        height: dim,
        perspective: dim * 4.5,
      }}
    >
      {/* Grounded contact shadow */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-8%] left-1/2 -translate-x-1/2 rounded-full"
        style={{
          width: dim * 0.68,
          height: Math.max(4, dim * 0.09),
          background: "rgba(0, 0, 0, 0.34)",
          filter: `blur(${Math.max(3, Math.round(dim * 0.06))}px)`,
        }}
      />

      {/* Tiny pixel spark dots on milestone moments */}
      {!use2D && sparkKey > 0 && (
        <div key={sparkKey} aria-hidden="true" className="pointer-events-none absolute inset-0">
          {[
            { sx: "-18px", sy: "-20px", left: "22%", top: "18%", delay: "0ms" },
            { sx: "18px", sy: "-22px", left: "78%", top: "16%", delay: "70ms" },
            { sx: "14px", sy: "-12px", left: "84%", top: "40%", delay: "130ms" },
          ].map((dot, idx) => (
            <span
              key={idx}
              className="mascot-spark absolute block"
              style={
                {
                  left: dot.left,
                  top: dot.top,
                  width: Math.max(3, Math.round(dim * 0.045)),
                  height: Math.max(3, Math.round(dim * 0.045)),
                  backgroundColor: idx === 1 ? "#8ec4a2" : "#5da87a",
                  animationDelay: dot.delay,
                  "--sx": dot.sx,
                  "--sy": dot.sy,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Layered CSS 3D voxel-cube desk-buddy */}
      {!use2D && (
        <div
          ref={cubeRef}
          className="mascot-3d-rig relative"
          style={{
            width: dim,
            height: dim,
            transformStyle: "preserve-3d",
            transform: "rotateX(-8deg) rotateY(12deg)",
            willChange: "transform",
          }}
        >
          {/* Antenna pip */}
          <div
            aria-hidden="true"
            className="absolute left-1/2 -translate-x-1/2"
            style={{
              top: -Math.max(5, Math.round(dim * 0.11)),
              width: Math.max(4, Math.round(dim * 0.085)),
              height: Math.max(4, Math.round(dim * 0.085)),
              backgroundColor: accentColor,
              borderRadius: Math.max(1, Math.round(dim * 0.018)),
              transform: "translateZ(0px)",
              boxShadow: `0 0 ${Math.max(4, dim * 0.08)}px ${accentColor}55`,
              transition: "background-color 320ms var(--ease-calm)",
            }}
          />

          {/* Front face */}
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{
              transform: `translateZ(${halfDepth}px)`,
              borderRadius: radius,
              border: faceBorder,
              background:
                "linear-gradient(155deg, #252b28 0%, #1b1f1e 55%, #141817 100%)",
              boxShadow:
                "inset 0 1px 0 rgba(238,240,239,0.12), inset 0 -2px 6px rgba(0,0,0,0.4)",
            }}
          >
            {/* Recessed dark visor with crisp pixel-LED face matrix */}
            <div
              className="flex items-center justify-center overflow-hidden"
              style={{
                width: "74%",
                height: "52%",
                borderRadius: Math.max(4, Math.round(dim * 0.08)),
                backgroundColor: "#0c0f0e",
                border: "1px solid rgba(238,240,239,0.09)",
                boxShadow: "inset 0 2px 6px rgba(0,0,0,0.65)",
                padding: `${Math.max(2, Math.round(dim * 0.05))}px`,
              }}
            >
              <div
                ref={visorRef}
                className="w-full h-full flex items-center justify-center"
                style={{ willChange: "transform" }}
              >
                <PixelFace mood={mood} blinking={blinking} />
              </div>
            </div>

            {/* Subtle pixel badge dot in lower-right bezel */}
            <span
              aria-hidden="true"
              className="absolute"
              style={{
                right: Math.max(4, Math.round(dim * 0.13)),
                bottom: Math.max(4, Math.round(dim * 0.11)),
                width: Math.max(2, Math.round(dim * 0.042)),
                height: Math.max(2, Math.round(dim * 0.042)),
                backgroundColor: accentColor,
                opacity: 0.85,
                transition: "background-color 320ms var(--ease-calm)",
              }}
            />
          </div>

          {/* Back face */}
          <div
            className="absolute inset-0"
            style={{
              transform: `rotateY(180deg) translateZ(${halfDepth}px)`,
              borderRadius: radius,
              border: faceBorder,
              background: "#121514",
            }}
          />

          {/* Right face */}
          <div
            className="absolute top-0 flex items-center justify-center"
            style={{
              width: depth,
              height: dim,
              left: half - halfDepth,
              transform: `rotateY(90deg) translateZ(${half}px)`,
              borderRadius: Math.max(4, radius - 2),
              border: faceBorder,
              background: "linear-gradient(180deg, #1f2422 0%, #141716 100%)",
            }}
          >
            <span
              aria-hidden="true"
              style={{
                width: "26%",
                height: "36%",
                borderRadius: Math.max(2, Math.round(dim * 0.04)),
                backgroundColor: accentColor,
                opacity: 0.38,
                transition: "background-color 320ms var(--ease-calm)",
              }}
            />
          </div>

          {/* Left face */}
          <div
            className="absolute top-0 flex items-center justify-center"
            style={{
              width: depth,
              height: dim,
              left: half - halfDepth,
              transform: `rotateY(-90deg) translateZ(${half}px)`,
              borderRadius: Math.max(4, radius - 2),
              border: faceBorder,
              background: "linear-gradient(180deg, #1d2220 0%, #121615 100%)",
            }}
          >
            <span
              aria-hidden="true"
              style={{
                width: "26%",
                height: "36%",
                borderRadius: Math.max(2, Math.round(dim * 0.04)),
                backgroundColor: accentColor,
                opacity: 0.3,
                transition: "background-color 320ms var(--ease-calm)",
              }}
            />
          </div>

          {/* Top face */}
          <div
            className="absolute left-0"
            style={{
              width: dim,
              height: depth,
              top: half - halfDepth,
              transform: `rotateX(90deg) translateZ(${half}px)`,
              borderRadius: Math.max(4, radius - 2),
              border: faceBorder,
              background: "linear-gradient(180deg, #2e3532 0%, #242a27 100%)",
            }}
          />

          {/* Bottom face */}
          <div
            className="absolute left-0"
            style={{
              width: dim,
              height: depth,
              top: half - halfDepth,
              transform: `rotateX(-90deg) translateZ(${half}px)`,
              borderRadius: Math.max(4, radius - 2),
              border: faceBorder,
              background: "#0e1110",
            }}
          />
        </div>
      )}

      {/* Clean 2D SVG fallback for reduced-motion, static mode, or CSS-3D-less engines */}
      <svg
        viewBox="0 0 64 64"
        width={dim}
        height={dim}
        className={cn(
          "mascot-2d-fallback",
          use2D ? "block" : "hidden"
        )}
        aria-hidden="true"
      >
        <rect x="29" y="5" width="6" height="6" rx="1.2" fill={accentColor} />
        <rect x="11" y="13" width="42" height="40" rx="9" fill="#1d2220" stroke="#343b38" strokeWidth="1.5" />
        <rect x="17" y="21" width="30" height="20" rx="4" fill="#0c0f0e" stroke="rgba(238,240,239,0.1)" strokeWidth="1" />
        <g transform="translate(20, 24)">
          <svg
            width="24"
            height="14"
            viewBox="0 0 8 5"
            shapeRendering="crispEdges"
            aria-hidden="true"
          >
            {getFacePixels(mood, blinking).pixels.map(([x, y, w = 1, h = 1], idx) => (
              <rect
                key={`fb-${x}-${y}-${idx}`}
                x={x}
                y={y}
                width={w}
                height={h}
                rx={0.12}
                fill={accentColor}
              />
            ))}
          </svg>
        </g>
        <rect x="43" y="45" width="3.5" height="3.5" fill={accentColor} opacity="0.85" />
      </svg>
    </div>
  );
};

export default Mascot3D;
