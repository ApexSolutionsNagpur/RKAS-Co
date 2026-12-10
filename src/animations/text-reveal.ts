import { gsap } from "./gsap";
import { ANIMATION_CONFIG, prefersReducedMotion } from "./animation-config";

export interface TextRevealOptions {
  trigger?: gsap.DOMTarget;
  start?: string;
  duration?: number;
  delay?: number;
  stagger?: number;
  ease?: string;
}

/**
 * Reveals masked text elements (e.g. .lg-split-word inside overflow:hidden wrappers).
 */
export function animateTextMaskReveal(
  targets: gsap.TweenTarget,
  opts: TextRevealOptions = {}
): gsap.core.Tween | null {
  if (prefersReducedMotion()) return null;
  return gsap.fromTo(
    targets,
    { yPercent: 108, autoAlpha: 0 },
    {
      yPercent: 0,
      autoAlpha: 1,
      duration: opts.duration ?? ANIMATION_CONFIG.TEXT_REVEAL_DURATION,
      delay: opts.delay ?? 0,
      stagger: opts.stagger ?? 0.055,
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

/**
 * Coordinates a section heading reveal: optional tag/eyebrow + heading + horizontal rule draw.
 */
export function animateSectionHeading(
  container: Element,
  opts: TextRevealOptions = {}
): gsap.core.Timeline | null {
  if (prefersReducedMotion()) return null;
  const heading = container.querySelector("h2, .lg-h2");
  const rule = container.querySelector(".lg-h2-rule");
  const sub = container.querySelector(".lg-subhead, .lg-about-lede");
  const tag = container.querySelector(".lg-tag");

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: opts.trigger ?? container,
      start: opts.start ?? ANIMATION_CONFIG.SCROLL_START,
      once: true,
    },
  });

  if (tag) {
    tl.fromTo(
      tag,
      { autoAlpha: 0, y: 12 },
      { autoAlpha: 1, y: 0, duration: 0.55, ease: ANIMATION_CONFIG.DEFAULT_EASE, clearProps: "transform,opacity,visibility" },
      0
    );
  }
  if (heading) {
    tl.fromTo(
      heading,
      { autoAlpha: 0, y: 24 },
      {
        autoAlpha: 1,
        y: 0,
        duration: ANIMATION_CONFIG.HERO_2.EDITORIAL_REVEAL.duration,
        ease: ANIMATION_CONFIG.HERO_2.EDITORIAL_REVEAL.ease,
        clearProps: "transform,opacity,visibility",
      },
      tag ? 0.08 : 0
    );
  }
  if (rule) {
    tl.fromTo(
      rule,
      { scaleX: 0 },
      { scaleX: 1, duration: 0.8, ease: "power3.out", transformOrigin: "left center" },
      0.18
    );
  }
  if (sub) {
    tl.fromTo(
      sub,
      { autoAlpha: 0, y: 16 },
      { autoAlpha: 1, y: 0, duration: 0.65, ease: ANIMATION_CONFIG.DEFAULT_EASE, clearProps: "transform,opacity,visibility" },
      0.22
    );
  }

  return tl;
}
