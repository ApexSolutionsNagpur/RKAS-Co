import React, { useEffect, useRef, useState } from "react";
import "../styles/ledger.css";
import "../styles/motion.css";
import { Reveal, StaggerGroup, SplitWords, CountUp, AnimatedAmount, useScrollVars, useMagnetic, useInView } from "./motion";
import { ANIMATION_CONFIG, DUR_M, DUR_S, EASE_OUT, ScrollTrigger, gsap, prefersReducedMotion, scrollToTarget, useGsapContext } from "../animations";
import { WebsiteConfig, SectionConfig, sanitizeLink, getLinkAttributes } from "../core";
import { ArrowRight, ArrowLeft, Menu, Pause, Play, Plus, Phone, Mail, MapPin, Clock, Calculator, ShieldCheck, Award, FileCheck, X } from "lucide-react";
import { SHARED_SERVICES, SHARED_TAX_DATES, SHARED_CLIENT_REVIEWS, SHARED_FIRM_CONTACT } from "../data/sharedData";
import { useShell, NavItems, LeadForm, SiteFooter } from "../components/shared/parts";
import { PracticeGallerySection } from "../components/PracticeGallerySection";

export interface HomePageProps {
  config: WebsiteConfig;
}

export function HomePage({ config }: HomePageProps) {
  const page = config.pages[0];
  const shell = useShell("lg-hero-form");
  const firm = config.branding.firmName || "Ledger & Co.";
  const rootRef = useRef<HTMLDivElement>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showIntro, setShowIntro] = useState(() => {
    if (
      typeof window === "undefined" ||
      prefersReducedMotion() ||
      window.matchMedia(ANIMATION_CONFIG.BREAKPOINTS.MOBILE).matches
    ) {
      return false;
    }
    try {
      return !window.sessionStorage.getItem("rkas_intro_seen");
    } catch {
      return false;
    }
  });
  const [introDelay] = useState(() => (showIntro ? 1.65 : 0));
  useScrollVars(rootRef);

  useGsapContext(rootRef, () => {
    const el = rootRef.current;
    if (!el || !showIntro || prefersReducedMotion()) return;
    const overlay = el.querySelector<HTMLElement>(".lg-intro");
    const label = el.querySelector<HTMLElement>(".lg-intro-brand");
    if (!overlay) return;

    try {
      window.sessionStorage.setItem("rkas_intro_seen", "1");
    } catch {
      // ignore storage errors
    }

    const tl = gsap.timeline({
      onComplete: () => {
        setShowIntro(false);
        ScrollTrigger.refresh();
      },
    });
    if (label) {
      tl.fromTo(
        label,
        { autoAlpha: 0, y: 10 },
        { autoAlpha: 1, y: 0, duration: 0.5, ease: "power3.out" },
        0.1
      );
    }
    tl.to(
      overlay,
      {
        clipPath: "inset(0 0 100% 0)",
        duration: 0.5,
        ease: "expo.inOut",
      },
      1.5
    );
  }, [showIntro]);

  // 1px top hairline draw across each major section as it enters
  useGsapContext(rootRef, () => {
    const el = rootRef.current;
    if (!el || prefersReducedMotion()) return;
    const sections = el.querySelectorAll<HTMLElement>(".lg-section");
    sections.forEach((sec) => {
      gsap.fromTo(
        sec,
        { "--lg-line": 0 },
        {
          "--lg-line": 1,
          duration: DUR_M,
          ease: EASE_OUT,
          scrollTrigger: { trigger: sec, start: "top 88%", once: true },
        }
      );
    });
  }, []);

  // Route all in-page #anchor links through Lenis smooth scroll
  const handleAnchorClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.defaultPrevented) return;
    const anchor = (e.target as HTMLElement | null)?.closest("a[href^='#']") as HTMLAnchorElement | null;
    if (!anchor) return;
    const hash = anchor.getAttribute("href");
    if (!hash || hash === "#") return;
    const target = document.querySelector(hash) as HTMLElement | null;
    if (!target) return;
    e.preventDefault();
    scrollToTarget(target, { offset: -80 });
  };

  // Header initial entrance timeline
  useGsapContext(rootRef, () => {
    const el = rootRef.current;
    if (!el || prefersReducedMotion()) return;
    const header = el.querySelector(".lg-header");
    const brand = el.querySelector(".lg-brand");
    const navLinks = el.querySelectorAll(".lg-nav .lg-nav-link");
    const ctaBtn = el.querySelector(".lg-cta-link");

    const tl = gsap.timeline({ defaults: { ease: ANIMATION_CONFIG.DEFAULT_EASE } });
    if (header) {
      tl.fromTo(
        header,
        { y: -16, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.55, clearProps: "transform,opacity,visibility" },
        0
      );
    }
    if (brand) {
      tl.fromTo(
        brand,
        { autoAlpha: 0, y: -6 },
        { autoAlpha: 1, y: 0, duration: 0.45, clearProps: "transform,opacity,visibility" },
        0.1
      );
    }
    if (navLinks.length) {
      tl.fromTo(
        navLinks,
        { autoAlpha: 0, y: -8 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.45,
          stagger: 0.06,
          clearProps: "transform,opacity,visibility",
        },
        0.16
      );
    }
    if (ctaBtn) {
      tl.fromTo(
        ctaBtn,
        { autoAlpha: 0, y: -8 },
        { autoAlpha: 1, y: 0, duration: 0.45, clearProps: "transform,opacity,visibility" },
        0.35
      );
    }
  }, []);

  // Mobile drawer close on Escape + staggered link entrance
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileMenuOpen]);

  useGsapContext(
    rootRef,
    () => {
      if (!mobileMenuOpen || prefersReducedMotion()) return;
      const links = rootRef.current?.querySelectorAll(".lg-mobile-drawer a, .lg-mobile-drawer button.lg-mobile-cta");
      if (links?.length) {
        gsap.fromTo(
          links,
          { autoAlpha: 0, x: -12 },
          { autoAlpha: 1, x: 0, duration: 0.35, stagger: 0.05, ease: ANIMATION_CONFIG.DEFAULT_EASE, clearProps: "transform,opacity,visibility" }
        );
      }
    },
    [mobileMenuOpen]
  );

  const navLinks = (config.header.navLinks || []).filter((l) => l.enabled);
  const mobileItems: [string, string][] = navLinks.length
    ? navLinks.map((l) => [l.label, l.url])
    : [
        ["Services", "#services"],
        ["Tax Calendar", "#tax-calendar"],
        ["Calculators", "#calculators"],
        ["About", "#about"],
        ["Clients", "#testimonials"],
        ["Contact", "#contact"],
      ];

  return (
    <div className="ledger-root" ref={rootRef} onClick={handleAnchorClick}>
      {showIntro && (
        <div className="lg-intro" aria-hidden="true">
          <span className="lg-intro-brand">{firm}</span>
        </div>
      )}
      <div className="lg-progress" aria-hidden="true" />
      <header className="lg-header">
        <div className="lg-header-inner">
          <a href="#home" className="lg-brand" style={{ display: "inline-flex", alignItems: "center", gap: 12 }}>
            {config.branding.logoUrl && (
              <img src={config.branding.logoUrl} alt={firm} width={46} height={42} style={{ maxHeight: 42, width: "auto", objectFit: "contain" }} />
            )}
            <span>{firm}</span>
          </a>
          <nav className="lg-nav" aria-label="Main">
            <NavItems
              config={config}
              linkClass="lg-nav-link"
              menu={shell.menu}
              onSelect={shell.select}
              variant="ledger"
              fallback={[
                ["Services", "#services"],
                ["Tax Calendar", "#tax-calendar"],
                ["Calculators", "#calculators"],
                ["About", "#about"],
                ["Clients", "#testimonials"],
                ["Contact", "#contact"],
              ]}
            />
          </nav>
          {config.header.headerCta?.enabled !== false && (
            <a href="#contact" className="lg-cta-link" onClick={(e) => { e.preventDefault(); shell.select(shell.selectedService); }}>
              {config.header.headerCta?.label || "Book a call"} <ArrowRight size={15} />
            </a>
          )}
          <button
            type="button"
            className="lg-mobile-toggle"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="lg-mobile-drawer"
            onClick={() => setMobileMenuOpen((v) => !v)}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        {mobileMenuOpen && (
          <nav id="lg-mobile-drawer" className="lg-mobile-drawer" aria-label="Mobile navigation">
            {mobileItems.map(([label, url]) => {
              const safe = sanitizeLink(url, "#");
              return (
                <a
                  key={label}
                  href={safe}
                  {...getLinkAttributes(safe)}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {label}
                </a>
              );
            })}
            {config.header.headerCta?.enabled !== false && (
              <button
                type="button"
                className="lg-mobile-cta"
                onClick={() => {
                  setMobileMenuOpen(false);
                  shell.select(shell.selectedService);
                }}
              >
                {config.header.headerCta?.label || "Book a call"} <ArrowRight size={15} />
              </button>
            )}
          </nav>
        )}
      </header>

      <main>
        {page?.sections
          .filter((s) => s.enabled)
          .sort((a, b) => a.order - b.order)
          .map((sec) => (
            <Router key={sec.id} sec={sec} config={config} shell={shell} introDelay={introDelay} />
          ))}
      </main>

      <SiteFooter config={config} />
    </div>
  );
}

type Shell = ReturnType<typeof useShell>;

function Router({ sec, config, shell, introDelay }: { sec: SectionConfig; config: WebsiteConfig; shell: Shell; introDelay: number }) {
  const p = sec.props;
  switch (sec.type) {
    case "hero": return <Hero p={p} config={config} shell={shell} introDelay={introDelay} />;
    case "services": return <Services p={p} shell={shell} />;
    case "tax-calendar": return <Calendar p={p} />;
    case "calculators": return <Calculators p={p} />;
    case "about": return <About p={p} config={config} />;
    case "testimonials": return <Quotes p={p} />;
    case "cta": return <Cta p={p} />;
    case "contact": return <Contact p={p} config={config} shell={shell} />;
    default: return null;
  }
}

// ─── Hero: oversized serif headline left, ultramarine form panel right ──────────

function Hero({ p, config, shell, introDelay = 0 }: { p: any; config: WebsiteConfig; shell: Shell; introDelay?: number }) {
  const heroImg = p?.imageUrl || "/hero-advisory.jpg";
  const heroRef = useRef<HTMLElement>(null);
  const primaryCtaRef = useMagnetic<HTMLAnchorElement>(4);

  useGsapContext(heroRef, () => {
    const el = heroRef.current;
    if (!el || prefersReducedMotion()) return;
    const isMobile = window.matchMedia(ANIMATION_CONFIG.BREAKPOINTS.MOBILE).matches;
    const { BACKGROUND_REVEAL, FORM_REVEAL } = ANIMATION_CONFIG.HERO_2;

    const bg = el.querySelector(".lg-hero-bg");
    const rule = el.querySelector(".lg-hero-rule");
    const sub = el.querySelector(".lg-hero-copy-inner > p");
    const links = el.querySelectorAll(".lg-hero-links > a");
    const chartPath = el.querySelector(".lg-hero-chart path");
    const chartDot = el.querySelector(".lg-hero-chart circle");
    const scrollCue = el.querySelector(".lg-hero-scroll-cue");
    const panel = el.querySelector(".lg-hero-panel");
    const panelHeading = el.querySelectorAll(".lg-hero-panel > h2, .lg-hero-panel > p");
    const panelFields = el.querySelectorAll(".lg-hero-panel .tf-field");
    const panelSubmit = el.querySelector(".lg-hero-panel .tf-submit");

    const tl = gsap.timeline({ delay: introDelay, defaults: { ease: ANIMATION_CONFIG.DEFAULT_EASE } });

    // 1. Cinematic background scale & opacity reveal
    if (bg) {
      tl.fromTo(
        bg,
        { autoAlpha: 0.15, scale: isMobile ? 1.04 : BACKGROUND_REVEAL.fromScale },
        {
          autoAlpha: 1,
          scale: 1,
          duration: isMobile ? 1.2 : BACKGROUND_REVEAL.duration,
          ease: BACKGROUND_REVEAL.ease,
          clearProps: "opacity,visibility",
        },
        0
      );
    }

    // 2. Editorial hairline accent before headline
    if (rule) {
      tl.fromTo(
        rule,
        { scaleX: 0, autoAlpha: 0 },
        { scaleX: 1, autoAlpha: 1, duration: 0.55, ease: "power3.out", transformOrigin: "left center", clearProps: "opacity,visibility" },
        0.06
      );
    }

    // 3. Description fades upward after headline begins settling
    if (sub) {
      tl.fromTo(
        sub,
        { autoAlpha: 0, y: isMobile ? 14 : 20 },
        { autoAlpha: 1, y: 0, duration: 0.7, ease: "power3.out", clearProps: "transform,opacity,visibility" },
        isMobile ? 0.35 : 0.58
      );
    }

    // 4. CTA links appear sequentially
    if (links.length) {
      tl.fromTo(
        links,
        { autoAlpha: 0, y: 12 },
        { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.12, ease: "power3.out", clearProps: "transform,opacity,visibility" },
        isMobile ? 0.48 : 0.72
      );
    }

    // 5. Rising ledger line & dot
    if (chartPath) {
      tl.fromTo(
        chartPath,
        { strokeDashoffset: 1 },
        { strokeDashoffset: 0, duration: 1.35, ease: "power2.inOut" },
        0.8
      );
    }

    if (chartDot) {
      tl.fromTo(
        chartDot,
        { autoAlpha: 0, scale: 0 },
        { autoAlpha: 1, scale: 1, duration: 0.4, ease: "power2.out", transformOrigin: "center center" },
        2.0
      );
    }

    // 6. Enquiry form panel & sequential fields
    if (panel) {
      tl.fromTo(
        panel,
        isMobile ? { autoAlpha: 0, y: 18 } : { autoAlpha: 0, x: 40 },
        {
          autoAlpha: 1,
          x: 0,
          y: 0,
          duration: isMobile ? 0.65 : FORM_REVEAL.duration,
          ease: FORM_REVEAL.ease,
          clearProps: "transform,opacity,visibility",
        },
        0.2
      );
    }

    if (panelHeading.length) {
      tl.fromTo(
        panelHeading,
        { autoAlpha: 0, y: 12 },
        { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.08, clearProps: "transform,opacity,visibility" },
        0.42
      );
    }

    if (panelFields.length) {
      tl.fromTo(
        panelFields,
        { autoAlpha: 0, y: 12 },
        { autoAlpha: 1, y: 0, duration: 0.48, stagger: FORM_REVEAL.fieldStagger, clearProps: "transform,opacity,visibility" },
        0.54
      );
    }

    if (panelSubmit) {
      const submitStart = 0.54 + Math.max(0, panelFields.length - 1) * FORM_REVEAL.fieldStagger + FORM_REVEAL.submitDelay;
      tl.fromTo(
        panelSubmit,
        { autoAlpha: 0, y: 10 },
        { autoAlpha: 1, y: 0, duration: 0.45, clearProps: "transform,opacity,visibility" },
        submitStart
      );
    }

    // 7. Subtle scroll cue after main hero sequence
    if (scrollCue && !isMobile) {
      tl.fromTo(
        scrollCue,
        { autoAlpha: 0, y: -6 },
        { autoAlpha: 1, y: 0, duration: 0.5, clearProps: "transform,opacity,visibility" },
        1.15
      );
    }

    // 8. Controlled scroll-linked cinematic transition (desktop & tablet only)
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", () => {
      const copyEl = el.querySelector(".lg-hero-copy-inner");
      if (bg) {
        gsap.to(bg, {
          yPercent: 14,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom top",
            scrub: 1,
          },
        });
      }
      if (copyEl) {
        gsap.to(copyEl, {
          y: -48,
          opacity: 0.88,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom top",
            scrub: 1,
          },
        });
      }
      if (scrollCue) {
        gsap.to(scrollCue, {
          autoAlpha: 0,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "20% top",
            scrub: true,
          },
        });
      }
    });
  }, []);

  return (
    <section className="lg-hero" id="home" ref={heroRef}>
      <div className="lg-hero-copy">
        {heroImg && (
          <div
            className="lg-hero-bg"
            aria-hidden="true"
            style={{
              backgroundImage: `linear-gradient(135deg, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0.48) 55%, rgba(11, 27, 77, 0.14) 100%), url(${heroImg})`,
            }}
          />
        )}
        <div className="lg-hero-copy-inner">
          <span className="lg-hero-rule" aria-hidden="true" />
          <SplitWords
            as="h1"
            mode="lines"
            text={p?.headline || "The accounting firm that answers before the notice arrives."}
            baseDelay={Math.round(introDelay * 1000) + 120}
          />
          <p>
            {p?.subheadline ||
              "Statutory audit, GST, income tax and company law, signed off by chartered accountants who know your file."}
          </p>
          <div className="lg-hero-links">
            <a href="#services" className="lg-arrow-link lg-hero-cta-primary" ref={primaryCtaRef}>
              {p?.secondaryCtaText || "Browse services"} <ArrowRight size={16} />
            </a>
            <a href="#tax-calendar" className="lg-arrow-link lg-hero-cta-secondary">
              Check due dates <ArrowRight size={16} />
            </a>
          </div>
          <svg className="lg-hero-chart" viewBox="0 0 360 56" aria-hidden="true" focusable="false">
            <path pathLength={1} d="M2 50 L52 44 L96 47 L142 34 L188 38 L232 24 L276 27 L320 12 L352 6" />
            <circle cx="352" cy="6" r="5" />
          </svg>
        </div>
        <div className="lg-hero-scroll-cue" aria-hidden="true">
          <span className="lg-hero-scroll-line" />
        </div>
      </div>
      <aside id="lg-hero-form" className={`lg-hero-panel ${shell.formHighlight ? "lg-flash" : ""}`}>
        <h2>Start with a conversation</h2>
        <p>Free, 20 minutes, no obligation.</p>
        <LeadForm config={config} selectedService={shell.selectedService} onServiceChange={shell.select} source="Ledger Form" submitLabel="Request a call back" />
      </aside>
    </section>
  );
}

// ─── Services: expandable index rows ────────────────────────────────────────────

function Services({ p, shell }: { p: any; shell: Shell }) {
  const [open, setOpen] = useState<string | null>(null);
  const ids = Array.isArray(p?.visibleServiceIds) ? p.visibleServiceIds : null;
  const list = ids !== null ? SHARED_SERVICES.filter((s) => ids.includes(s.id)) : SHARED_SERVICES;

  return (
    <section className="lg-section" id="services">
      <div className="lg-wrap">
        <Reveal variant="heading">
          <SplitWords as="h2" mode="lines" scrollTrigger={true} className="lg-h2" text={p?.title || "What we do"} />
          <span className="lg-h2-rule" />
        </Reveal>
        <StaggerGroup as="ul" className="lg-index" stagger={0.1}>
          {list.map((s, idx) => {
            const isOpen = open === s.id;
            return (
              <li key={s.id} className={isOpen ? "open" : ""} data-stagger="" style={{ ["--i" as any]: idx }}>
                <button type="button" className="lg-index-row" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : s.id)}>
                  <span className="lg-index-title">{s.title}</span>
                  <span className="lg-index-plus"><Plus size={22} /></span>
                </button>
                <div className="lg-index-body">
                  <div>
                    <p>{s.description}</p>
                    <button type="button" className="lg-solid-btn" onClick={() => shell.select(s.title)}>
                      Ask about {s.title.toLowerCase()} <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </StaggerGroup>

        {/* Specialized Advisory Desks / Practice Visual Gallery */}
        <PracticeGallerySection
          tiles={p?.galleryTiles}
          title={p?.galleryTitle || "Specialized Advisory Desks"}
          tagline={p?.galleryTagline || "FULL PRACTICE SPECTRUM"}
          subtitle={p?.gallerySubtitle || "Specialized desks for company incorporation, GST compliance, startup India, and tax audits."}
          variant="classic"
          onSelectService={shell.select}
        />
      </div>
    </section>
  );
}

// ─── Calendar: table ────────────────────────────────────────────────────────────

function Calendar({ p }: { p: any }) {
  const [auth, setAuth] = useState("All");
  const rows = SHARED_TAX_DATES.filter((d) => auth === "All" || d.authority === auth);
  const tableWrapRef = useRef<HTMLDivElement>(null);

  useGsapContext(
    tableWrapRef,
    () => {
      const el = tableWrapRef.current;
      if (!el || prefersReducedMotion()) return;
      const trs = el.querySelectorAll("tbody tr");
      const thead = el.querySelector("thead");
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: ANIMATION_CONFIG.SCROLL_START, once: true },
      });
      if (thead) {
        tl.fromTo(
          thead,
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: 0.5, ease: ANIMATION_CONFIG.DEFAULT_EASE, clearProps: "transform,opacity,visibility" },
          0
        );
      }
      if (trs.length) {
        tl.fromTo(
          trs,
          { autoAlpha: 0, y: 16 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.05,
            ease: ANIMATION_CONFIG.DEFAULT_EASE,
            clearProps: "transform,opacity,visibility",
          },
          0.08
        );
      }
    },
    [auth]
  );

  return (
    <section className="lg-section lg-tint" id="tax-calendar">
      <div className="lg-wrap">
        <Reveal variant="heading" className="lg-head-row">
          <div>
            <h2 className="lg-h2">{p?.title || "Upcoming Statutory Due Dates – 2027"}</h2>
            <span className="lg-h2-rule" />
            {p?.subtitle && (
              <p style={{ margin: "12px 0 0", fontSize: "15.5px", color: "#4b5a8a" }}>
                {p.subtitle}
              </p>
            )}
          </div>
          <div className="lg-filters" role="group" aria-label="Filter by authority">
            {["All", "GSTN", "CBDT", "MCA"].map((a) => (
              <button key={a} type="button" aria-pressed={auth === a} className={auth === a ? "on" : ""} onClick={() => setAuth(a)}>{a}</button>
            ))}
          </div>
        </Reveal>
        <div className="lg-table-wrap" ref={tableWrapRef}>
          <table className="lg-table">
            <thead><tr><th>Due</th><th>Filing</th><th>Form</th><th>Authority</th></tr></thead>
            <tbody>
              {rows.map((d, i) => (
                <tr key={`${auth}-${i}`}>
                  <td className="lg-date">{d.date}</td>
                  <td>
                    <div>{d.title}</div>
                    {d.note && (
                      <div style={{ fontSize: "13px", color: "#4b5a8a", marginTop: "3px" }}>
                        {d.note}
                      </div>
                    )}
                  </td>
                  <td>{d.form}</td>
                  <td>{d.authority}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ margin: "24px 0 0", fontSize: "13.5px", color: "#4b5a8a", lineHeight: 1.6 }}>
          <strong>Note:</strong> Reflects the Income-tax Act, 2025 &amp; new Income-tax Rules effective 1 April 2026. MCA dates assume an AGM held on 30 September 2027; actual deadlines depend on the AGM date and company category. <em>Due dates are subject to government notifications and extensions. Please verify applicable deadlines on the respective government portals.</em>
        </p>
      </div>
    </section>
  );
}

// ─── Calculators ────────────────────────────────────────────────────────────

function Calculators({ p }: { p: any }) {
  const [gstAmount, setGstAmount] = useState<number>(50000);
  const [gstRate, setGstRate] = useState<number>(18);
  const [income, setIncome] = useState<number>(1200000);
  const calcRef = useRef<HTMLElement>(null);

  const gstTax = Math.round((gstAmount * gstRate) / 100);
  const gstTotal = gstAmount + gstTax;

  // New regime simplified tax computation (FY 2026-27 standard slab)
  const calcNewRegime = (inc: number) => {
    if (inc <= 300000) return 0;
    if (inc <= 700000) return Math.round((inc - 300000) * 0.05);
    if (inc <= 1000000) return Math.round(20000 + (inc - 700000) * 0.10);
    if (inc <= 1200000) return Math.round(50000 + (inc - 1000000) * 0.15);
    if (inc <= 1500000) return Math.round(80000 + (inc - 1200000) * 0.20);
    return Math.round(140000 + (inc - 1500000) * 0.30);
  };
  const estTax = calcNewRegime(income);

  useGsapContext(calcRef, () => {
    const el = calcRef.current;
    if (!el || prefersReducedMotion()) return;
    const isMobile = window.matchMedia(ANIMATION_CONFIG.BREAKPOINTS.MOBILE).matches;
    const grid = el.querySelector(".lg-calc-grid") ?? el;
    const cards = el.querySelectorAll(".lg-calc-card");
    const fields = el.querySelectorAll(".lg-calc-field");
    const tl = gsap.timeline({
      scrollTrigger: { trigger: grid, start: ANIMATION_CONFIG.SCROLL_START, once: true },
    });
    if (cards.length) {
      tl.fromTo(
        cards,
        isMobile
          ? { y: 20, autoAlpha: 0 }
          : { y: 40, rotateX: 4, transformPerspective: 900, autoAlpha: 0 },
        {
          y: 0,
          rotateX: 0,
          autoAlpha: 1,
          duration: 0.85,
          stagger: 0.14,
          ease: "power4.out",
          clearProps: "transform,opacity,visibility",
        },
        0
      );
    }
    if (fields.length) {
      tl.fromTo(
        fields,
        { autoAlpha: 0, y: 12 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.07,
          ease: ANIMATION_CONFIG.DEFAULT_EASE,
          clearProps: "transform,opacity,visibility",
        },
        0.18
      );
    }
  }, []);

  return (
    <section className="lg-section lg-tint" id="calculators" ref={calcRef}>
      <div className="lg-wrap">
        <Reveal variant="heading">
          <h2 className="lg-h2">{p?.title || "Financial & Tax Calculators"}</h2>
          <p className="lg-subhead">{p?.subtitle || "Instant estimations for GST liability, tax regime planning, and compliance."}</p>
        </Reveal>

        <div className="lg-calc-grid">
          {/* GST Calculator */}
          <div className="lg-calc-card">
            <div className="lg-calc-head">
              <Calculator size={22} className="lg-calc-icon" />
              <h3>GST Liability Estimator</h3>
            </div>
            <div className="lg-calc-body">
              <label className="lg-calc-field">
                <span>Net Transaction Amount (₹)</span>
                <input
                  type="number"
                  value={gstAmount}
                  onChange={(e) => setGstAmount(Math.max(0, Number(e.target.value)))}
                />
              </label>
              <label className="lg-calc-field">
                <span>GST Slab Rate</span>
                <select value={gstRate} onChange={(e) => setGstRate(Number(e.target.value))}>
                  <option value={5}>5% (Essential items / transport)</option>
                  <option value={12}>12% (Standard goods / software)</option>
                  <option value={18}>18% (Professional advisory & IT)</option>
                  <option value={28}>28% (Luxury & sin goods)</option>
                </select>
              </label>
              <div className="lg-calc-results" aria-live="polite">
                <div><span>GST Tax:</span> <strong><AnimatedAmount value={gstTax} /></strong></div>
                <div><span>Total Invoice:</span> <strong><AnimatedAmount value={gstTotal} /></strong></div>
              </div>
            </div>
          </div>

          {/* Tax Regime Calculator */}
          <div className="lg-calc-card">
            <div className="lg-calc-head">
              <Calculator size={22} className="lg-calc-icon" />
              <h3>New Regime Tax Estimator (Sec 115BAC)</h3>
            </div>
            <div className="lg-calc-body">
              <label className="lg-calc-field">
                <span>Annual Taxable Income (₹)</span>
                <input
                  type="number"
                  value={income}
                  step={50000}
                  onChange={(e) => setIncome(Math.max(0, Number(e.target.value)))}
                />
              </label>
              <div className="lg-calc-results" style={{ marginTop: 24 }} aria-live="polite">
                <div><span>Estimated Tax Liability:</span> <strong><AnimatedAmount value={estTax} /></strong></div>
                <div><span>Effective Surcharge & Cess:</span> <span>Inclusive of 4% standard cess</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── About ───────────────────────────────────────────────────────────────────

function About({ p, config }: { p?: any; config: WebsiteConfig }) {
  const firm = config.branding.firmName || "Ledger & Co.";
  const aboutRef = useRef<HTMLElement>(null);

  useGsapContext(aboutRef, () => {
    const el = aboutRef.current;
    if (!el || prefersReducedMotion()) return;
    const grid = el.querySelector(".lg-about-grid") ?? el;
    const cards = el.querySelectorAll(".lg-about-card");
    const icons = el.querySelectorAll(".lg-about-icon");
    const tl = gsap.timeline({
      scrollTrigger: { trigger: grid, start: ANIMATION_CONFIG.SCROLL_START, once: true },
    });
    if (cards.length) {
      tl.fromTo(
        cards,
        { autoAlpha: 0, y: 26 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.75,
          stagger: 0.12,
          ease: ANIMATION_CONFIG.DEFAULT_EASE,
          clearProps: "transform,opacity,visibility",
        },
        0
      );
    }
    if (icons.length) {
      tl.fromTo(
        icons,
        { scale: 0.6, autoAlpha: 0 },
        {
          scale: 1,
          autoAlpha: 1,
          duration: 0.6,
          stagger: 0.12,
          ease: "back.out(1.4)",
          clearProps: "transform,opacity,visibility",
        },
        0.1
      );
    }
  }, []);

  return (
    <section className="lg-section" id="about" ref={aboutRef}>
      <div className="lg-wrap lg-about-wrap">
        <Reveal className="lg-about-header" variant="heading">
          <span className="lg-tag">About the Practice</span>
          <SplitWords
            as="h2"
            mode="lines"
            scrollTrigger={true}
            className="lg-h2"
            text={p?.title || "Excellence in Statutory Audit, Tax & Corporate Governance"}
          />
          <p className="lg-about-lede">
            {p?.description ||
              `${firm} is a premier Chartered Accountancy firm delivering rigorous statutory compliance, taxation strategy, startup advisory, and corporate structuring. Founded with the conviction that timely compliance drives enterprise resilience.`}
          </p>
        </Reveal>

        <Reveal className="lg-stats" variant="fade">
          <div className="lg-stat"><strong><CountUp value={SHARED_SERVICES.length} /></strong><span>Practice areas under one roof</span></div>
          <div className="lg-stat"><strong><CountUp value={SHARED_TAX_DATES.length} /></strong><span>Statutory deadlines we track for you</span></div>
          <div className="lg-stat"><strong><CountUp value={3} /></strong><span>Regulators covered: GSTN, CBDT, MCA</span></div>
          <div className="lg-stat"><strong><CountUp value={20} suffix=" min" /></strong><span>Free first consultation</span></div>
        </Reveal>

        <div className="lg-about-grid">
          <div className="lg-about-card">
            <ShieldCheck size={28} className="lg-about-icon" />
            <h3>ICAI Standards of Practice</h3>
            <p>Every assignment is supervised by certified Chartered Accountants adhering to the highest ethical and statutory benchmarks.</p>
          </div>
          <div className="lg-about-card">
            <Award size={28} className="lg-about-icon" />
            <h3>Multi-Disciplinary Advisory</h3>
            <p>From company incorporation and ROC filings to cross-border transfer pricing and FEMA compliance desks.</p>
          </div>
          <div className="lg-about-card">
            <FileCheck size={28} className="lg-about-icon" />
            <h3>Zero-Delay Filing Assurance</h3>
            <p>Proactive compliance monitoring to safeguard your business against statutory penalties, late fees, and scrutiny notices.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Quotes: one at a time with prev/next ───────────────────────────────────────

const QUOTE_MS = 7000;

function Quotes({ p }: { p: any }) {
  const list = SHARED_CLIENT_REVIEWS.slice(0, 5);
  const [i, setI] = useState(0);
  const [dir, setDir] = useState<"next" | "prev">("next");
  const [paused, setPaused] = useState(false);
  const [moved, setMoved] = useState(false);
  const [ref, inView] = useInView<HTMLDivElement>();
  const stageRef = useRef<HTMLDivElement | null>(null);

  useGsapContext(
    stageRef,
    () => {
      if (!moved || prefersReducedMotion()) return;
      const q = stageRef.current?.querySelector(".lg-quote");
      const who = stageRef.current?.parentElement?.querySelector(".lg-quote-who");
      if (q) {
        gsap.fromTo(
          q,
          { autoAlpha: 0, x: dir === "next" ? 24 : -24 },
          { autoAlpha: 1, x: 0, duration: 0.55, ease: ANIMATION_CONFIG.DEFAULT_EASE, clearProps: "transform,opacity,visibility" }
        );
      }
      if (who) {
        gsap.fromTo(
          who,
          { autoAlpha: 0, y: 10 },
          { autoAlpha: 1, y: 0, duration: 0.45, delay: 0.12, ease: ANIMATION_CONFIG.DEFAULT_EASE, clearProps: "transform,opacity,visibility" }
        );
      }
    },
    [i, moved, dir]
  );

  if (!list.length) return null;
  const r = list[i];
  const go = (d: "next" | "prev") => {
    setDir(d);
    setMoved(true);
    setI((cur) => (d === "next" ? (cur + 1) % list.length : (cur - 1 + list.length) % list.length));
  };
  return (
    <section className="lg-section" id="testimonials">
      <Reveal className="lg-wrap lg-quote-wrap">
        <h2 className="lg-h2">{p?.title || "In their words"}</h2>
        <span className="lg-quote-mark" aria-hidden="true">&ldquo;</span>
        <div className="lg-quote-stage" ref={(node) => { (ref as any).current = node; stageRef.current = node; }}>
          <blockquote className="lg-quote" key={r.id}>{r.statement}</blockquote>
        </div>
        <div className={`lg-quote-bar ${paused || !inView ? "paused" : ""}`} aria-hidden="true">
          {list.length > 1 && <i key={`${r.id}-${i}`} onAnimationEnd={() => go("next")} />}
        </div>
        <div className="lg-quote-foot">
          <div className="lg-quote-who" key={`who-${r.id}`}>
            <strong>Client {r.clientInitials}</strong>
            <span>{r.businessSector}</span>
          </div>
          <div className="lg-stepper">
            <button type="button" aria-label="Previous review" onClick={() => go("prev")}><ArrowLeft size={18} /></button>
            <span className="lg-stepper-count" aria-live="polite">{i + 1} / {list.length}</span>
            <button type="button" aria-label="Next review" onClick={() => go("next")}><ArrowRight size={18} /></button>
            <button type="button" aria-label={paused ? "Play reviews" : "Pause reviews"} aria-pressed={paused} onClick={() => setPaused(!paused)}>
              {paused ? <Play size={16} /> : <Pause size={16} />}
            </button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function Cta({ p }: { p: any }) {
  const href = sanitizeLink(p?.buttonLink || p?.ctaLink, "#contact");
  const btnRef = useMagnetic<HTMLAnchorElement>(12);
  const ctaRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  useGsapContext(sectionRef, () => {
    const sec = sectionRef.current;
    const el = ctaRef.current;
    if (!sec || !el || prefersReducedMotion()) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", () => {
      gsap.fromTo(
        sec,
        { clipPath: "inset(5% 3% round 20px)" },
        {
          clipPath: "inset(0% 0% round 0px)",
          ease: "none",
          scrollTrigger: {
            trigger: sec,
            start: "top 90%",
            end: "top 45%",
            scrub: 0.8,
          },
        }
      );
    });

    const btn = el.querySelector(".lg-cta-btn");
    if (btn) {
      gsap.fromTo(
        btn,
        { autoAlpha: 0, y: 20 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.65,
          delay: 0.2,
          ease: ANIMATION_CONFIG.DEFAULT_EASE,
          clearProps: "transform,opacity,visibility",
          scrollTrigger: { trigger: el, start: ANIMATION_CONFIG.SCROLL_START, once: true },
        }
      );
    }
  }, []);

  return (
    <section className="lg-cta" ref={sectionRef}>
      <div className="lg-wrap" ref={ctaRef}>
        <SplitWords as="h2" mode="lines" text={p?.headline || "Bring us the messy file."} scrollTrigger={true} step={65} />
        <a href={href} {...getLinkAttributes(href)} className="lg-cta-btn" ref={btnRef}>{p?.buttonText || p?.ctaText || "Book a call"} <ArrowRight size={18} /></a>
      </div>
    </section>
  );
}

function Contact({ p, config, shell }: { p: any; config: WebsiteConfig; shell: Shell }) {
  const rows = [
    [MapPin, config.branding.address || SHARED_FIRM_CONTACT.primaryOffice],
    [Phone, config.branding.phone || SHARED_FIRM_CONTACT.phone],
    [Mail, config.branding.email || SHARED_FIRM_CONTACT.email],
    [Clock, "Mon to Sat, 9:30 AM to 6:30 PM"],
  ] as const;
  const contactRef = useRef<HTMLElement>(null);

  useGsapContext(contactRef, () => {
    const el = contactRef.current;
    if (!el || prefersReducedMotion()) return;
    const isMobile = window.matchMedia(ANIMATION_CONFIG.BREAKPOINTS.MOBILE).matches;
    const formWrap = el.querySelector(".lg-contact-form");
    const fields = el.querySelectorAll(".lg-contact-form .tf-field, .lg-contact-form .tf-submit");
    if (!formWrap) return;

    const tl = gsap.timeline({
      scrollTrigger: { trigger: formWrap, start: ANIMATION_CONFIG.SCROLL_START, once: true },
    });
    tl.fromTo(
      formWrap,
      isMobile ? { autoAlpha: 0, y: 20 } : { autoAlpha: 0, x: 32 },
      { autoAlpha: 1, x: 0, y: 0, duration: 0.75, ease: ANIMATION_CONFIG.DEFAULT_EASE, clearProps: "transform,opacity,visibility" },
      0
    );
    if (fields.length) {
      tl.fromTo(
        fields,
        { autoAlpha: 0, y: 12 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.08,
          ease: ANIMATION_CONFIG.DEFAULT_EASE,
          clearProps: "transform,opacity,visibility",
        },
        0.16
      );
    }
  }, []);

  return (
    <section className="lg-section" id="contact" ref={contactRef}>
      <div className="lg-wrap lg-contact">
        <div>
          <Reveal variant="heading"><h2 className="lg-h2">{p?.title || "Visit or call the office"}</h2><span className="lg-h2-rule" /></Reveal>
          <StaggerGroup as="ul" className="lg-contact-list">
            {rows.map(([Icon, text], i) => (
              <li key={i} data-stagger="" style={{ ["--i" as any]: i + 1 }}><Icon size={18} /> <span>{text}</span></li>
            ))}
          </StaggerGroup>
        </div>
        <div className="lg-contact-form">
          <LeadForm config={config} selectedService={shell.selectedService} onServiceChange={shell.select} source="Ledger Form" />
        </div>
      </div>
    </section>
  );
}
