import type React from "react";
import gsap from "gsap";
import { SplitText } from "gsap/all";

const CALM_EASE = "power2.out";

/**
 * Calm Notion-style fade/settle animations (replaces earlier elastic bounce motion).
 */
export const ElasticAnimation = (ref: React.RefObject<HTMLElement | null>) => {
  if (!ref.current) return;
  if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  gsap.fromTo(
    ref.current,
    { opacity: 0.78 },
    { opacity: 1, duration: 0.16, ease: CALM_EASE }
  );
};

gsap.registerPlugin(SplitText);

export const TextUptoDownAnimation = (ref: React.RefObject<HTMLElement | null>) => {
  if (!ref.current) return;
  if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  const split = new SplitText(ref.current, { type: "words" });
  gsap.fromTo(
    split.words,
    { y: -6, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.24, stagger: 0.03, ease: CALM_EASE }
  );
  return () => split.revert();
};

export const TextSlide = (
  TextRef: React.RefObject<HTMLElement | null>,
  IconRef: React.RefObject<Element | null>
) => {
  if (!TextRef.current || !IconRef.current) return;
  if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  gsap.fromTo(
    TextRef.current,
    { x: -6, opacity: 0 },
    { x: 0, opacity: 1, duration: 0.22, ease: CALM_EASE }
  );
  gsap.fromTo(
    IconRef.current,
    { opacity: 0 },
    { opacity: 1, duration: 0.2, ease: CALM_EASE }
  );
};

export const rotationAnimation = (
  ref: React.RefObject<Element | null>,
  shouldRotate: boolean
) => {
  if (!shouldRotate || !ref.current) return;
  if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  gsap.to(ref.current, {
    rotation: "+=90",
    duration: 0.6,
    ease: CALM_EASE,
  });
};

export const textAnimation = (
  textRef: React.RefObject<HTMLElement | null>,
  iconRef: React.RefObject<Element | null>
) => {
  const handleEnter = () => {
    if (!iconRef.current || !textRef.current) return;
    gsap.to(iconRef.current, { x: 2, duration: 0.16, ease: CALM_EASE });
    gsap.to(textRef.current, { opacity: 0.92, duration: 0.16, ease: CALM_EASE });
  };

  const handleLeave = () => {
    if (!iconRef.current || !textRef.current) return;
    gsap.to(iconRef.current, { x: 0, duration: 0.16, ease: CALM_EASE });
    gsap.to(textRef.current, { opacity: 1, duration: 0.16, ease: CALM_EASE });
  };

  return { handleEnter, handleLeave };
};
