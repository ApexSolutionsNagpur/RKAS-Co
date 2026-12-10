/**
 * Central motion design tokens and responsive breakpoints for RKAS & CO.
 */
export const ANIMATION_CONFIG = {
  DEFAULT_DURATION: 0.85,
  DEFAULT_EASE: "power4.out",
  DEFAULT_STAGGER: 0.1,
  IMAGE_REVEAL_DURATION: 1.2,
  TEXT_REVEAL_DURATION: 0.9,
  SCROLL_START: "top 88%",
  SCROLL_START_EARLY: "top 92%",
  DISTANCE_Y: 32,
  DISTANCE_X: 36,
  MOBILE_DISTANCE_Y: 16,
  MOBILE_STAGGER: 0.08,
  BREAKPOINTS: {
    MOBILE: "(max-width: 767px)",
    TABLET: "(min-width: 768px) and (max-width: 1024px)",
    DESKTOP: "(min-width: 1025px)",
    REDUCED_MOTION: "(prefers-reduced-motion: reduce)",
  },
  HERO_2: {
    EDITORIAL_REVEAL: { duration: 0.95, ease: "power4.out", lineStagger: 0.16, y: 42 },
    BACKGROUND_REVEAL: { duration: 2.0, ease: "power2.out", fromScale: 1.08 },
    FORM_REVEAL: { duration: 0.9, ease: "power3.out", fieldStagger: 0.1, submitDelay: 0.15 },
    BUTTON_INTERACTION: { duration: 0.3, ease: "power2.out" },
    PARALLAX: { scrub: 0.8, bgY: 36, copyY: -22 },
  },
} as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia(ANIMATION_CONFIG.BREAKPOINTS.REDUCED_MOTION).matches;
}
