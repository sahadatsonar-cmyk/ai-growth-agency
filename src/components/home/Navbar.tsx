"use client";

import { useState, useEffect } from "react";

interface NavItem {
  label: string;
  href: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "#home" },
  { label: "Services", href: "#services" },
  { label: "Portfolio", href: "#portfolio" },
  { label: "Process", href: "#process" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeHref, setActiveHref] = useState<string>("#home");

  useEffect(() => {
    const sectionElements = NAV_ITEMS.map((item) => ({
      href: item.href,
      el: document.getElementById(item.href.slice(1)),
    })).filter(
      (entry): entry is { href: string; el: HTMLElement } => entry.el !== null,
    );

    const visibleRatios = new Map<string, number>();
    let rafId: number | null = null;

    const resolveActiveHref = (): string => {
      if (sectionElements.length === 0) {
        return "#home";
      }

      const y = window.scrollY;
      if (y < 80) {
        return sectionElements[0].href;
      }

      const docHeight = document.documentElement.scrollHeight;
      if (window.innerHeight + y >= docHeight - 24) {
        return sectionElements[sectionElements.length - 1].href;
      }

      const anchorY = Math.min(Math.round(window.innerHeight * 0.3), 260);

      // 1. Prefer an observed visible section spanning the viewport anchor line
      for (let i = sectionElements.length - 1; i >= 0; i -= 1) {
        const item = sectionElements[i];
        if (visibleRatios.size > 0 && !visibleRatios.has(item.href)) {
          continue;
        }
        const rect = item.el.getBoundingClientRect();
        if (rect.top <= anchorY && rect.bottom > anchorY) {
          return item.href;
        }
      }

      // 2. If in a gap between sections, prefer the observed section with highest visibility ratio
      if (visibleRatios.size > 0) {
        let bestHref = sectionElements[0].href;
        let bestRatio = -1;
        for (const item of sectionElements) {
          const ratio = visibleRatios.get(item.href);
          if (ratio !== undefined && ratio > bestRatio) {
            bestRatio = ratio;
            bestHref = item.href;
          }
        }
        if (bestRatio >= 0) {
          return bestHref;
        }
      }

      // 3. Fallback for fast scroll or unavailable IntersectionObserver
      let fallbackHref = sectionElements[0].href;
      for (const item of sectionElements) {
        const rect = item.el.getBoundingClientRect();
        if (rect.top <= anchorY) {
          fallbackHref = item.href;
        } else {
          break;
        }
      }
      return fallbackHref;
    };

    const syncActiveHref = () => {
      const nextHref = resolveActiveHref();
      setActiveHref((prev) => (prev === nextHref ? prev : nextHref));
    };

    const onScroll = () => {
      setScrolled(window.scrollY > 24);

      if (sectionElements.length > 0 && rafId === null) {
        rafId = window.requestAnimationFrame(() => {
          rafId = null;
          syncActiveHref();
        });
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    let observer: IntersectionObserver | null = null;
    if (
      sectionElements.length > 0 &&
      typeof IntersectionObserver !== "undefined"
    ) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const matched = sectionElements.find(
              (item) => item.el === entry.target,
            );
            if (!matched) continue;

            if (entry.isIntersecting) {
              visibleRatios.set(matched.href, entry.intersectionRatio);
            } else {
              visibleRatios.delete(matched.href);
            }
          }
          syncActiveHref();
        },
        {
          rootMargin: "-15% 0px -40% 0px",
          threshold: [0, 0.1, 0.25, 0.5, 0.75],
        },
      );

      sectionElements.forEach(({ el }) => observer?.observe(el));
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
        scrolled
          ? "border-b border-white/[0.1] bg-[#050816]/85 shadow-[0_14px_44px_rgba(2,6,23,0.45)] backdrop-blur-xl"
          : "border-b border-transparent bg-gradient-to-b from-[#050816]/85 via-[#050816]/45 to-transparent"
      }`}
    >
      {/* Subtle top-edge luminous hairline when scrolled */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-cyan-400/35 to-transparent transition-opacity duration-300 motion-reduce:transition-none ${
          scrolled ? "opacity-100" : "opacity-0"
        }`}
      />

      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8"
      >
        {/* Brand */}
        <a
          href="#home"
          onClick={() => setActiveHref("#home")}
          className="group flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050816] sm:gap-3"
        >
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-300/25 bg-[linear-gradient(145deg,rgba(34,211,238,0.18),rgba(99,102,241,0.14),rgba(217,70,239,0.16))] shadow-[0_0_24px_rgba(34,211,238,0.16)] transition-all duration-300 group-hover:scale-[1.04] group-hover:border-cyan-300/55 group-hover:shadow-[0_0_30px_rgba(34,211,238,0.32)] motion-reduce:transition-none"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient
                  id="brandGrad"
                  x1="2"
                  y1="20"
                  x2="22"
                  y2="4"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#22D3EE" />
                  <stop offset="0.55" stopColor="#6366F1" />
                  <stop offset="1" stopColor="#D946EF" />
                </linearGradient>
              </defs>
              <path
                d="M12 3L3.5 20H7.8L12 11.2L16.2 20H20.5L12 3Z"
                fill="url(#brandGrad)"
              />
              <path d="M9.5 16.2H14.5L12 11.2L9.5 16.2Z" fill="#040714" />
            </svg>
          </span>
          <span className="text-base font-semibold tracking-tight text-white transition-colors sm:text-lg">
            AI Growth{" "}
            <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-fuchsia-400 bg-clip-text text-transparent transition-opacity group-hover:opacity-90">
              Agency
            </span>
          </span>
        </a>

        {/* Desktop Floating Glass Links */}
        <ul
          className={`hidden items-center gap-1 rounded-full border px-2 py-1.5 backdrop-blur-xl transition-all duration-300 motion-reduce:transition-none md:flex ${
            scrolled
              ? "border-white/[0.1] bg-white/[0.04] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
              : "border-white/[0.12] bg-[#070d22]/65 shadow-[0_8px_32px_rgba(2,6,23,0.35),inset_0_1px_0_rgba(255,255,255,0.08)]"
          }`}
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeHref === item.href;
            return (
              <li key={item.href}>
                <a
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setActiveHref(item.href)}
                  className={`group relative inline-flex items-center rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 motion-reduce:transition-none ${
                    isActive
                      ? "bg-white/[0.09] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
                      : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute bottom-1 left-4 right-4 h-[2px] origin-center rounded-full bg-gradient-to-r from-cyan-400 via-sky-300 to-violet-400 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                      isActive
                        ? "scale-x-100 opacity-100"
                        : "scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-80"
                    }`}
                  />
                </a>
              </li>
            );
          })}
        </ul>

        {/* Desktop CTA + Mobile Toggle */}
        <div className="flex items-center gap-3">
          <a
            href="#contact"
            onClick={() => setActiveHref("#contact")}
            className="motion-btn group hidden items-center gap-2 rounded-full border border-cyan-400/40 bg-gradient-to-r from-cyan-500/15 via-blue-500/15 to-fuchsia-500/15 px-5 py-2 text-sm font-medium text-white shadow-[0_0_24px_rgba(34,211,238,0.18)] hover:border-cyan-300/75 hover:from-cyan-500/25 hover:via-blue-500/25 hover:to-fuchsia-500/25 hover:shadow-[0_0_32px_rgba(34,211,238,0.32)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#040714] sm:inline-flex"
          >
            <span>Get Started</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-4 w-4 text-cyan-300 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none"
            >
              <path
                fillRule="evenodd"
                d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z"
                clipRule="evenodd"
              />
            </svg>
          </a>

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={
              mobileOpen ? "Close navigation menu" : "Open navigation menu"
            }
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-slate-200 transition-colors hover:border-cyan-300/40 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 md:hidden"
          >
            {mobileOpen ? (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 7h16M4 12h16M4 17h16"
                />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation Drawer (Always mounted for smooth entrance & exit) */}
      <div
        id="mobile-navigation"
        aria-hidden={!mobileOpen}
        className={`absolute inset-x-0 top-full border-t border-white/10 bg-[#050919]/95 px-4 pb-6 pt-4 shadow-[0_24px_48px_rgba(2,6,23,0.75)] backdrop-blur-xl transition-[opacity,transform,visibility] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:hidden ${
          mobileOpen
            ? "visible pointer-events-auto translate-y-0 opacity-100"
            : "invisible pointer-events-none -translate-y-2 opacity-0"
        }`}
      >
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          Navigation
        </p>
        <ul className="flex flex-col gap-1">
          {NAV_ITEMS.map((item, index) => {
            const isActive = activeHref === item.href;
            return (
              <li key={item.href}>
                <a
                  href={item.href}
                  tabIndex={mobileOpen ? 0 : -1}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => {
                    setActiveHref(item.href);
                    setMobileOpen(false);
                  }}
                  style={{
                    transitionDelay: mobileOpen ? `${index * 30}ms` : "0ms",
                  }}
                  className={`flex items-center justify-between rounded-xl px-3.5 py-3 text-base font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 motion-reduce:transition-none ${
                    isActive
                      ? "border border-cyan-300/25 bg-cyan-400/[0.1] text-white"
                      : "border border-transparent text-slate-200 hover:bg-white/[0.07] hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span className="text-[11px] font-semibold tracking-[0.14em] text-cyan-300/80">
                      0{index + 1}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className={`h-4 w-4 ${
                      isActive ? "text-cyan-300" : "text-slate-500"
                    }`}
                  >
                    <path
                      fillRule="evenodd"
                      d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z"
                      clipRule="evenodd"
                    />
                  </svg>
                </a>
              </li>
            );
          })}
        </ul>
        <div className="mt-4 border-t border-white/10 pt-4">
          <a
            href="#contact"
            tabIndex={mobileOpen ? 0 : -1}
            onClick={() => {
              setActiveHref("#contact");
              setMobileOpen(false);
            }}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 via-blue-600 to-fuchsia-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_0_26px_rgba(34,211,238,0.28)] transition hover:shadow-[0_0_32px_rgba(217,70,239,0.36)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <span>Get Started</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-4 w-4"
            >
              <path
                fillRule="evenodd"
                d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z"
                clipRule="evenodd"
              />
            </svg>
          </a>
        </div>
      </div>
    </header>
  );
}
