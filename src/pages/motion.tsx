import React, { useEffect, useRef, useState, CSSProperties, ElementType, ReactNode } from "react";
import {
  ANIMATION_CONFIG,
  prefersReducedMotion,
  gsap,
  ScrollTrigger,
  useGsapContext,
  animateFadeUp,
  animateFadeLeft,
  animateFadeRight,
  animateCardReveal,
  animateCounter,
  animateSectionHeading,
  animateStaggerChildren,
  animateTextMaskReveal,
  setupGlobalScrollChrome,
} from "../animations";

export { prefersReducedMotion };

export function usePrefersReducedMotion(): boolean {
  const [reduce, setReduce] = useState(prefersReducedMotion);
  useEffect(() => {
    const mq = window.matchMedia?.(ANIMATION_CONFIG.BREAKPOINTS.REDUCED_MOTION);
    if (!mq) return;
    const on = () => setReduce(mq.matches);
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);
  return reduce;
}

export function useInView<T extends Element>(): [React.RefObject<T>, boolean] {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) {
      setInView(true);
      return;
    }
    const st = ScrollTrigger.create({
      trigger: el,
      start: ANIMATION_CONFIG.SCROLL_START,
      once: true,
      onEnter: () => setInView(true),
    });
    return () => {
      st.kill();
    };
  }, []);

  return [ref, inView];
}

export type RevealVariant = "up" | "fade" | "left" | "right" | "scale" | "mask" | "heading";

interface RevealProps {
  as?: ElementType;
  variant?: RevealVariant;
  /** Stagger index; delay = index * DEFAULT_STAGGER */
  i?: number;
  /** Extra delay in ms */
  delay?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  [key: string]: any;
}

export function Reveal({
  as: Tag = "div",
  variant = "up",
  i = 0,
  delay = 0,
  className = "",
  style,
  children,
  ...rest
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useGsapContext(ref, () => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const isMobile = window.matchMedia(ANIMATION_CONFIG.BREAKPOINTS.MOBILE).matches;
    const totalDelay = (delay / 1000) + i * (isMobile ? ANIMATION_CONFIG.MOBILE_STAGGER : ANIMATION_CONFIG.DEFAULT_STAGGER);

    if (variant === "heading") {
      animateSectionHeading(el);
      return;
    }

    if (variant === "left" && !isMobile) {
      animateFadeLeft(el, { delay: totalDelay });
    } else if (variant === "right" && !isMobile) {
      animateFadeRight(el, { delay: totalDelay });
    } else if (variant === "scale") {
      animateCardReveal(el, { delay: totalDelay, distance: isMobile ? 14 : 20 });
    } else if (variant === "fade") {
      gsap.fromTo(
        el,
        { autoAlpha: 0 },
        {
          autoAlpha: 1,
          duration: ANIMATION_CONFIG.DEFAULT_DURATION,
          delay: totalDelay,
          ease: ANIMATION_CONFIG.DEFAULT_EASE,
          clearProps: "opacity,visibility",
          scrollTrigger: { trigger: el, start: ANIMATION_CONFIG.SCROLL_START, once: true },
        }
      );
    } else {
      animateFadeUp(el, {
        delay: totalDelay,
        distance: isMobile ? ANIMATION_CONFIG.MOBILE_DISTANCE_Y : ANIMATION_CONFIG.DISTANCE_Y,
      });
    }
  }, [variant, i, delay]);

  return (
    <Tag ref={ref} data-reveal={variant} className={className} style={style} {...rest}>
      {children}
    </Tag>
  );
}

/** Container whose direct [data-stagger] children animate in sequence when it enters view. */
export function StaggerGroup({
  as: Tag = "div",
  className = "",
  stagger,
  children,
  ...rest
}: {
  as?: ElementType;
  className?: string;
  stagger?: number;
  children?: ReactNode;
  [k: string]: any;
}) {
  const ref = useRef<HTMLElement>(null);

  useGsapContext(ref, () => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const items = el.querySelectorAll(":scope > [data-stagger]");
    if (!items.length) return;
    const isMobile = window.matchMedia(ANIMATION_CONFIG.BREAKPOINTS.MOBILE).matches;
    animateStaggerChildren(items, {
      trigger: el,
      stagger: stagger ?? (isMobile ? ANIMATION_CONFIG.MOBILE_STAGGER : ANIMATION_CONFIG.DEFAULT_STAGGER),
      distance: isMobile ? ANIMATION_CONFIG.MOBILE_DISTANCE_Y : 20,
    });
  }, [stagger]);

  return (
    <Tag ref={ref} data-stagger-group="" className={className} {...rest}>
      {children}
    </Tag>
  );
}

/** Headline split into words that rise from an overflow-hidden mask. Real text stays readable to screen readers. */
export function SplitWords({
  text,
  as: Tag = "span",
  className = "",
  baseDelay = 0,
  step = 55,
  play = true,
  scrollTrigger = false,
  mode = "words",
}: {
  text: string;
  as?: ElementType;
  className?: string;
  baseDelay?: number;
  step?: number;
  play?: boolean;
  scrollTrigger?: boolean;
  mode?: "words" | "lines";
}) {
  const ref = useRef<HTMLElement>(null);
  const words = text.split(/\s+/).filter(Boolean);

  useGsapContext(ref, () => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !play) return;
    const wordEls = Array.from(el.querySelectorAll<HTMLElement>(".lg-split-word"));
    if (!wordEls.length) return;

    if (mode === "lines") {
      const isMobile = window.matchMedia(ANIMATION_CONFIG.BREAKPOINTS.MOBILE).matches;
      const rows = new Map<number, HTMLElement[]>();
      for (const w of wordEls) {
        const top = Math.round(w.offsetTop / 8);
        const bucket = rows.get(top) ?? [];
        bucket.push(w);
        rows.set(top, bucket);
      }
      const lineGroups = Array.from(rows.values());
      const { duration, ease, lineStagger } = ANIMATION_CONFIG.HERO_2.EDITORIAL_REVEAL;
      const tl = gsap.timeline({
        delay: baseDelay / 1000,
        scrollTrigger: scrollTrigger
          ? { trigger: el, start: ANIMATION_CONFIG.SCROLL_START, once: true }
          : undefined,
      });
      lineGroups.forEach((group, idx) => {
        tl.fromTo(
          group,
          { yPercent: isMobile ? 65 : 108, autoAlpha: 0 },
          {
            yPercent: 0,
            autoAlpha: 1,
            duration: isMobile ? 0.68 : duration,
            ease,
            clearProps: "transform,opacity,visibility",
          },
          idx * (isMobile ? 0.1 : lineStagger)
        );
      });
      return;
    }

    animateTextMaskReveal(wordEls, {
      trigger: scrollTrigger ? el : undefined,
      delay: baseDelay / 1000,
      stagger: step / 1000,
      duration: ANIMATION_CONFIG.TEXT_REVEAL_DURATION,
    });
  }, [text, play, scrollTrigger, baseDelay, step, mode]);

  return (
    <Tag ref={ref} className={`lg-split ${className}`.trim()} aria-label={text}>
      {words.map((w, idx) => (
        <React.Fragment key={idx}>
          <span className="lg-split-mask" aria-hidden="true">
            <span className="lg-split-word">{w}</span>
          </span>
          {idx < words.length - 1 ? " " : null}
        </React.Fragment>
      ))}
    </Tag>
  );
}

const fmtIN = new Intl.NumberFormat("en-IN");

/** Tween a number toward `value` smoothly using GSAP. */
export function useCountUp(
  value: number,
  { duration = 0.75, start = true, initialValue }: { duration?: number; start?: boolean; initialValue?: number } = {}
) {
  const [shown, setShown] = useState(() => (prefersReducedMotion() ? value : (initialValue ?? 0)));
  const currentRef = useRef(shown);

  useEffect(() => {
    if (!start) return;
    if (prefersReducedMotion()) {
      currentRef.current = value;
      setShown(value);
      return;
    }
    const from = currentRef.current;
    if (from === value) return;

    const tween = animateCounter(
      from,
      value,
      (v) => {
        currentRef.current = v;
        setShown(v);
      },
      { duration }
    );

    return () => {
      tween?.kill();
    };
  }, [value, start, duration]);

  return shown;
}

export function CountUp({
  value,
  prefix = "",
  suffix = "",
  duration = 0.9,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}) {
  const [ref, inView] = useInView<HTMLSpanElement>();
  const shown = useCountUp(value, { start: inView, duration, initialValue: 0 });
  return (
    <span ref={ref} className="lg-count">
      <span aria-hidden="true">
        {prefix}
        {fmtIN.format(Math.round(shown))}
        {suffix}
      </span>
      <span className="lg-sr">
        {prefix}
        {fmtIN.format(value)}
        {suffix}
      </span>
    </span>
  );
}

/** Live (non scroll-gated) animated value for calculator results. Starts at initial value and interpolates on change. */
export function AnimatedAmount({ value }: { value: number }) {
  const shown = useCountUp(value, { duration: 0.45, start: true, initialValue: value });
  return <>₹{fmtIN.format(Math.round(shown))}</>;
}

/** Connects GSAP ScrollTrigger for the global scroll progress bar and sticky header state. */
export function useScrollVars(rootRef: React.RefObject<HTMLElement>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    return setupGlobalScrollChrome(root);
  }, [rootRef]);
}

/** Small pull toward the pointer on fine-pointer devices. Max 6px. */
export function useMagnetic<T extends HTMLElement>(strength = 6) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = ((e.clientX - (r.left + r.width / 2)) / (r.width / 2)) * strength;
      const dy = ((e.clientY - (r.top + r.height / 2)) / (r.height / 2)) * strength;
      gsap.to(el, { x: dx, y: dy, duration: 0.25, ease: "power2.out", overwrite: "auto" });
    };
    const leave = () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.4, ease: "power3.out", overwrite: "auto" });
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [strength]);
  return ref;
}
