import React, { useEffect } from "react";
import { ScrollTrigger, registerGsapPlugins } from "./gsap";
import { prefersReducedMotion } from "./animation-config";

/**
 * Smoothly scrolls to an in-page selector or element using browser-native scrolling
 * with sticky-header offset compensation, respecting prefers-reduced-motion.
 */
export function scrollToTarget(
  target: string | HTMLElement,
  opts: { offset?: number } = {}
): void {
  const el =
    typeof target === "string"
      ? (document.querySelector(target) as HTMLElement | null)
      : target;
  if (!el) return;

  const offset = opts.offset ?? -80;
  const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY + offset);

  window.scrollTo({
    top,
    behavior: prefersReducedMotion() ? "auto" : "smooth",
  });
}

export interface MotionProviderProps {
  children: React.ReactNode;
}

/**
 * Registers GSAP ScrollTrigger once and refreshes trigger positions after
 * page assets load or tab visibility is restored. Preserves browser-native scrolling.
 */
export function MotionProvider({ children }: MotionProviderProps) {
  useEffect(() => {
    registerGsapPlugins();

    const onRefresh = () => ScrollTrigger.refresh();
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        ScrollTrigger.refresh();
      }
    };

    window.addEventListener("load", onRefresh);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.removeEventListener("load", onRefresh);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <>{children}</>;
}
