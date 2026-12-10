import { useEffect, useLayoutEffect, useRef } from "react";
import { gsap } from "./gsap";
import { prefersReducedMotion } from "./animation-config";
import { DUR_M, EASE_OUT, REVEAL_Y, STAGGER_M } from "./tokens";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export interface UseRevealOptions {
  y?: number;
  stagger?: number;
  duration?: number;
  start?: string;
  selector?: string;
}

/**
 * Reusable GSAP ScrollTrigger reveal hook for [data-reveal] children.
 * Initial hidden state is set strictly from JS so content stays visible if JS fails.
 */
export function useReveal<T extends HTMLElement>({
  y = REVEAL_Y,
  stagger = STAGGER_M,
  duration = DUR_M,
  start = "top 82%",
  selector = "[data-reveal]",
}: UseRevealOptions = {}) {
  const ref = useRef<T>(null);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>(selector, el);
      if (!items.length) return;
      gsap.fromTo(
        items,
        { y, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration,
          ease: EASE_OUT,
          stagger,
          clearProps: "transform,opacity,visibility",
          scrollTrigger: { trigger: el, start, once: true },
        }
      );
    }, ref);
    return () => ctx.revert();
  }, [y, stagger, duration, start, selector]);

  return ref;
}
