import { gsap, ScrollTrigger } from "./gsap";
import { ANIMATION_CONFIG, prefersReducedMotion } from "./animation-config";

/**
 * Sets up global scroll-linked progress bar and sticky header state via ScrollTrigger.
 * Returns a cleanup function.
 */
export function setupGlobalScrollChrome(rootEl: HTMLElement): () => void {
  const progressBar = rootEl.querySelector<HTMLElement>(".lg-progress");

  const st = ScrollTrigger.create({
    trigger: document.documentElement,
    start: "top top",
    end: "bottom bottom",
    onUpdate: (self) => {
      rootEl.classList.toggle("lg-scrolled", window.scrollY > 40);
      if (progressBar && !prefersReducedMotion()) {
        gsap.set(progressBar, { scaleX: self.progress });
      }
    },
  });

  // Ensure initial state is accurate
  rootEl.classList.toggle("lg-scrolled", window.scrollY > 40);
  if (progressBar) {
    gsap.set(progressBar, { scaleX: 0, transformOrigin: "0 50%" });
  }

  return () => {
    st.kill();
  };
}

/**
 * Helper to create a responsive GSAP matchMedia instance with reduced-motion guard.
 */
export function createResponsiveMotion(setup: (isMobile: boolean) => void): () => void {
  if (prefersReducedMotion()) return () => {};
  const mm = gsap.matchMedia();
  mm.add(
    {
      isDesktop: "(min-width: 768px)",
      isMobile: ANIMATION_CONFIG.BREAKPOINTS.MOBILE,
    },
    (context) => {
      const { isMobile } = context.conditions as { isMobile?: boolean };
      setup(Boolean(isMobile));
    }
  );
  return () => mm.revert();
}
