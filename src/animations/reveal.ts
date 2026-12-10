import { gsap } from "./gsap";
import { ANIMATION_CONFIG, prefersReducedMotion } from "./animation-config";

export interface RevealOptions {
  trigger?: gsap.DOMTarget;
  start?: string;
  duration?: number;
  delay?: number;
  ease?: string;
  distance?: number;
  stagger?: number;
  once?: boolean;
}

function baseScrollTrigger(
  target: gsap.DOMTarget,
  opts: RevealOptions
): ScrollTrigger.Vars | undefined {
  const triggerEl = opts.trigger ?? target;
  if (!triggerEl) return undefined;
  return {
    trigger: triggerEl,
    start: opts.start ?? ANIMATION_CONFIG.SCROLL_START,
    once: opts.once ?? true,
  };
}

export function animateFadeUp(
  targets: gsap.TweenTarget,
  opts: RevealOptions = {}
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
      stagger: opts.stagger ?? 0,
      ease: opts.ease ?? ANIMATION_CONFIG.DEFAULT_EASE,
      clearProps: "transform,opacity,visibility",
      scrollTrigger: baseScrollTrigger(
        (opts.trigger ?? (Array.isArray(targets) ? targets[0] : targets)) as gsap.DOMTarget,
        opts
      ),
    }
  );
}

export function animateFadeDown(
  targets: gsap.TweenTarget,
  opts: RevealOptions = {}
): gsap.core.Tween | null {
  if (prefersReducedMotion()) return null;
  const dist = opts.distance ?? ANIMATION_CONFIG.DISTANCE_Y;
  return gsap.fromTo(
    targets,
    { autoAlpha: 0, y: -dist },
    {
      autoAlpha: 1,
      y: 0,
      duration: opts.duration ?? ANIMATION_CONFIG.DEFAULT_DURATION,
      delay: opts.delay ?? 0,
      stagger: opts.stagger ?? 0,
      ease: opts.ease ?? ANIMATION_CONFIG.DEFAULT_EASE,
      clearProps: "transform,opacity,visibility",
      scrollTrigger: opts.trigger ? baseScrollTrigger(opts.trigger, opts) : undefined,
    }
  );
}

export function animateFadeLeft(
  targets: gsap.TweenTarget,
  opts: RevealOptions = {}
): gsap.core.Tween | null {
  if (prefersReducedMotion()) return null;
  const dist = opts.distance ?? ANIMATION_CONFIG.DISTANCE_X;
  return gsap.fromTo(
    targets,
    { autoAlpha: 0, x: -dist },
    {
      autoAlpha: 1,
      x: 0,
      duration: opts.duration ?? ANIMATION_CONFIG.DEFAULT_DURATION,
      delay: opts.delay ?? 0,
      stagger: opts.stagger ?? 0,
      ease: opts.ease ?? ANIMATION_CONFIG.DEFAULT_EASE,
      clearProps: "transform,opacity,visibility",
      scrollTrigger: baseScrollTrigger(
        (opts.trigger ?? (Array.isArray(targets) ? targets[0] : targets)) as gsap.DOMTarget,
        opts
      ),
    }
  );
}

export function animateFadeRight(
  targets: gsap.TweenTarget,
  opts: RevealOptions = {}
): gsap.core.Tween | null {
  if (prefersReducedMotion()) return null;
  const dist = opts.distance ?? ANIMATION_CONFIG.DISTANCE_X;
  return gsap.fromTo(
    targets,
    { autoAlpha: 0, x: dist },
    {
      autoAlpha: 1,
      x: 0,
      duration: opts.duration ?? ANIMATION_CONFIG.DEFAULT_DURATION,
      delay: opts.delay ?? 0,
      stagger: opts.stagger ?? 0,
      ease: opts.ease ?? ANIMATION_CONFIG.DEFAULT_EASE,
      clearProps: "transform,opacity,visibility",
      scrollTrigger: baseScrollTrigger(
        (opts.trigger ?? (Array.isArray(targets) ? targets[0] : targets)) as gsap.DOMTarget,
        opts
      ),
    }
  );
}

export function animateImageReveal(
  target: gsap.TweenTarget,
  opts: RevealOptions & { fromScale?: number } = {}
): gsap.core.Tween | null {
  if (prefersReducedMotion()) return null;
  return gsap.fromTo(
    target,
    { autoAlpha: 0, scale: opts.fromScale ?? 1.05 },
    {
      autoAlpha: 1,
      scale: 1,
      duration: opts.duration ?? ANIMATION_CONFIG.IMAGE_REVEAL_DURATION,
      delay: opts.delay ?? 0,
      ease: opts.ease ?? "power2.out",
      clearProps: "opacity,visibility",
      scrollTrigger: opts.trigger ? baseScrollTrigger(opts.trigger, opts) : undefined,
    }
  );
}

export function animateCardReveal(
  targets: gsap.TweenTarget,
  opts: RevealOptions = {}
): gsap.core.Tween | null {
  if (prefersReducedMotion()) return null;
  return gsap.fromTo(
    targets,
    { autoAlpha: 0, y: opts.distance ?? 24, scale: 0.98 },
    {
      autoAlpha: 1,
      y: 0,
      scale: 1,
      duration: opts.duration ?? ANIMATION_CONFIG.DEFAULT_DURATION,
      delay: opts.delay ?? 0,
      stagger: opts.stagger ?? ANIMATION_CONFIG.DEFAULT_STAGGER,
      ease: opts.ease ?? ANIMATION_CONFIG.DEFAULT_EASE,
      clearProps: "transform,opacity,visibility",
      scrollTrigger: baseScrollTrigger(
        (opts.trigger ?? (Array.isArray(targets) ? targets[0] : targets)) as gsap.DOMTarget,
        opts
      ),
    }
  );
}

export function animateCounter(
  from: number,
  to: number,
  onUpdate: (value: number) => void,
  opts: { duration?: number; ease?: string } = {}
): gsap.core.Tween | null {
  if (prefersReducedMotion()) {
    onUpdate(to);
    return null;
  }
  const proxy = { val: from };
  return gsap.to(proxy, {
    val: to,
    duration: opts.duration ?? 0.65,
    ease: opts.ease ?? "power3.out",
    onUpdate: () => onUpdate(proxy.val),
  });
}
