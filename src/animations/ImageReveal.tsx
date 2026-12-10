import { gsap } from "./gsap";
import { ANIMATION_CONFIG, prefersReducedMotion } from "./animation-config";
import { DUR_L, DUR_M, EASE_OUT } from "./tokens";

export interface ImageClipRevealOptions {
  trigger?: gsap.DOMTarget;
  start?: string;
  duration?: number;
  delay?: number;
  fromScale?: number;
}

/**
 * Cinematic image wipe: clip-path inset reveal on the wrapper + subtle scale settle on the inner image.
 */
export function animateImageClipReveal(
  wrap: gsap.TweenTarget,
  img?: gsap.TweenTarget | null,
  opts: ImageClipRevealOptions = {}
): void {
  if (prefersReducedMotion()) return;
  const triggerEl = opts.trigger ?? (wrap as gsap.DOMTarget);
  const start = opts.start ?? ANIMATION_CONFIG.SCROLL_START;

  gsap.fromTo(
    wrap,
    { clipPath: "inset(0 0 100% 0)" },
    {
      clipPath: "inset(0 0 0% 0)",
      duration: opts.duration ?? DUR_M,
      delay: opts.delay ?? 0,
      ease: "expo.out",
      clearProps: "clipPath",
      scrollTrigger: { trigger: triggerEl, start, once: true },
    }
  );

  if (img) {
    gsap.fromTo(
      img,
      { scale: opts.fromScale ?? 1.2 },
      {
        scale: 1,
        duration: opts.duration ? opts.duration + 0.35 : DUR_L,
        delay: opts.delay ?? 0,
        ease: EASE_OUT,
        clearProps: "transform",
        scrollTrigger: { trigger: triggerEl, start, once: true },
      }
    );
  }
}
