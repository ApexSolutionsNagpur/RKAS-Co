import { useEffect, useLayoutEffect, RefObject, DependencyList } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let pluginsRegistered = false;

export function registerGsapPlugins(): void {
  if (pluginsRegistered || typeof window === "undefined") return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  pluginsRegistered = true;
}

registerGsapPlugins();

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Runs a GSAP setup callback inside a scoped gsap.context() and automatically
 * reverts all animations and ScrollTriggers on unmount or dependency change.
 */
export function useGsapContext(
  scopeRef: RefObject<HTMLElement | null>,
  setup: (ctx: gsap.Context) => void,
  deps: DependencyList = []
): void {
  useIsomorphicLayoutEffect(() => {
    registerGsapPlugins();
    const el = scopeRef.current;
    if (!el) return;
    const ctx = gsap.context((self) => {
      setup(self);
    }, el);
    return () => {
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

export { gsap, ScrollTrigger };
