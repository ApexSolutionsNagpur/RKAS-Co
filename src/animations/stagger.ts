import { gsap } from "./gsap";
import { ANIMATION_CONFIG, prefersReducedMotion } from "./animation-config";

export interface StaggerOptions {
  trigger?: gsap.DOMTarget;
  start?: string;
  duration?: number;
  stagger?: number;
  distance?: number;
  ease?: string;
  delay?: number;
}

/**
 * Staggers a list of child elements into view using GSAP ScrollTrigger.
 */
export function animateStaggerChildren(
  targets: gsap.TweenTarget,
  opts: StaggerOptions = {}
): gsap.core.Tween | null {
  if (prefersReducedMotion()) return null;
  const dist = opts.distance ?? ANIMATION_CONFIG.DISTANCE_Y;
  return gsap.fromTo(
    targets,
    { autoAlpha: 0, y: dist },
    {
      autoAlpha: 1,
      y: 0,
      duration: opts.duration ?? ANIMATION_CONFIG.DEFAULT_DURATION,
      delay: opts.delay ?? 0,
      stagger: opts.stagger ?? ANIMATION_CONFIG.DEFAULT_STAGGER,
      ease: opts.ease ?? ANIMATION_CONFIG.DEFAULT_EASE,
      clearProps: "transform,opacity,visibility",
      scrollTrigger: opts.trigger
        ? {
            trigger: opts.trigger,
            start: opts.start ?? ANIMATION_CONFIG.SCROLL_START,
            once: true,
          }
        : undefined,
    }
  );
}
