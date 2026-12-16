"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HeroVisualWrapper } from "@/components/home/HeroVisualWrapper";
import { GrowthScrollContext } from "@/components/home/GrowthScrollContext";
import type { GrowthScrollData } from "@/components/home/GrowthScrollContext";

interface StoryChapter {
  id: string;
  step: string;
  tag: string;
  accentColor: string;
  glowBg: string;
}

const CHAPTERS: StoryChapter[] = [
  {
    id: "opening",
    step: "01",
    tag: "CORE",
    accentColor: "#38bdf8",
    glowBg: "rgba(56, 189, 248, 0.18)",
  },
  {
    id: "attract",
    step: "02",
    tag: "ATTRACT",
    accentColor: "#22d3ee",
    glowBg: "rgba(34, 211, 238, 0.22)",
  },
  {
    id: "convert",
    step: "03",
    tag: "CONVERT",
    accentColor: "#8b5cf6",
    glowBg: "rgba(139, 92, 246, 0.22)",
  },
  {
    id: "automate",
    step: "04",
    tag: "AUTOMATE",
    accentColor: "#e879f9",
    glowBg: "rgba(232, 121, 249, 0.22)",
  },
  {
    id: "unified",
    step: "05",
    tag: "ENGINE",
    accentColor: "#38bdf8",
    glowBg: "rgba(168, 85, 247, 0.22)",
  },
];

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function getReducedMotionSnapshot(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia(REDUCED_MOTION_QUERY).matches
  );
}

function getServerReducedMotionSnapshot(): null {
  return null;
}

function getActiveSceneIndex(progress: number): number {
  if (progress < 0.235) return 0;
  if (progress < 0.465) return 1;
  if (progress < 0.685) return 2;
  if (progress < 0.895) return 3;
  return 4;
}

export function CinematicHeroSection() {
  const stageRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([
    null,
    null,
    null,
    null,
    null,
  ]);
  const chapterPillRefs = useRef<(HTMLDivElement | null)[]>([
    null,
    null,
    null,
    null,
    null,
  ]);
  const reducedMotionFocusRef = useRef<HTMLAnchorElement>(null);
  const pendingReducedMotionFocusRef = useRef(false);

  const scrollStateRef = useRef<GrowthScrollData>({
    progress: 0,
    reducedMotion: false,
  });

  const [activePanel, setActivePanel] = useState<number>(0);
  const activePanelRef = useRef<number>(0);

  const subscribeReducedMotion = useCallback(
    (onStoreChange: () => void) => {
      if (typeof window === "undefined" || !window.matchMedia) {
        return () => {};
      }

      const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
      const handleChange = (event: MediaQueryListEvent) => {
        const matches = event.matches;
        if (matches && typeof document !== "undefined") {
          const activeElement = document.activeElement;
          pendingReducedMotionFocusRef.current =
            activeElement instanceof HTMLElement &&
            panelRefs.current.some(
              (panel) => panel !== null && panel.contains(activeElement),
            );
        }

        scrollStateRef.current.reducedMotion = matches;
        if (matches) {
          scrollStateRef.current.progress = 0;
          activePanelRef.current = 0;
          setActivePanel(0);
        }

        onStoreChange();
      };

      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    },
    [],
  );
  // `null` on the server and during hydration prevents a mismatch before the
  // browser's motion preference is available.
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getServerReducedMotionSnapshot,
  );

  const syncActivePanel = useCallback((nextIdx: number) => {
    if (nextIdx === activePanelRef.current) return;

    if (typeof document !== "undefined") {
      const activeEl = document.activeElement;
      if (activeEl instanceof HTMLElement) {
        const focusedInsideOutgoing = panelRefs.current.some(
          (panel, idx) =>
            idx !== nextIdx && panel !== null && panel.contains(activeEl),
        );

        if (focusedInsideOutgoing) {
          const nextPanel = panelRefs.current[nextIdx];
          if (nextPanel) {
            nextPanel.inert = false;
            nextPanel.removeAttribute("aria-hidden");
            nextPanel.focus({ preventScroll: true });
          } else {
            activeEl.blur();
          }
        }
      }
    }

    activePanelRef.current = nextIdx;
    setActivePanel(nextIdx);
  }, []);

  useEffect(() => {
    if (reducedMotion === true && pendingReducedMotionFocusRef.current) {
      reducedMotionFocusRef.current?.focus();
      pendingReducedMotionFocusRef.current = false;
    }
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion !== false) {
      if (reducedMotion === true) {
        scrollStateRef.current.progress = 0;
        scrollStateRef.current.reducedMotion = true;
      }
      return;
    }

    const stageEl = stageRef.current;
    if (!stageEl) return;

    scrollStateRef.current.reducedMotion = false;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const panels = panelRefs.current;
      const pills = chapterPillRefs.current;

      // Initialize panel visibility: Scene 01 active, Scenes 02-05 hidden
      panels.forEach((panel, idx) => {
        if (!panel) return;
        gsap.set(panel, {
          autoAlpha: idx === 0 ? 1 : 0,
          y: idx === 0 ? 0 : 28,
        });
      });

      pills.forEach((pill, idx) => {
        if (!pill) return;
        gsap.set(pill, {
          opacity: idx === 0 ? 1 : 0.4,
          scale: idx === 0 ? 1.05 : 1,
        });
      });

      if (progressBarRef.current) {
        gsap.set(progressBarRef.current, {
          scaleX: 0,
          transformOrigin: "left",
        });
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stageEl,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.8,
          onUpdate: (self) => {
            scrollStateRef.current.progress = self.progress;
          },
          onRefresh: (self) => {
            scrollStateRef.current.progress = self.progress;
          },
        },
      });

      tl.eventCallback("onUpdate", () => {
        syncActivePanel(getActiveSceneIndex(tl.progress()));
      });

      // Continuous progress rail fill (0 -> 1)
      if (progressBarRef.current) {
        tl.to(
          progressBarRef.current,
          { scaleX: 1, ease: "none", duration: 1 },
          0,
        );
      }

      if (scrollHintRef.current) {
        tl.to(
          scrollHintRef.current,
          { autoAlpha: 0, y: -8, duration: 0.08, ease: "power2.out" },
          0.03,
        );
      }

      // Scene transitions across normalized [0..1] timeline
      // 01 -> 02 (ATTRACT)
      if (panels[0]) {
        tl.to(
          panels[0],
          { autoAlpha: 0, y: -24, duration: 0.08, ease: "power2.inOut" },
          0.14,
        );
      }
      if (panels[1]) {
        tl.to(
          panels[1],
          { autoAlpha: 1, y: 0, duration: 0.09, ease: "power2.out" },
          0.19,
        );
      }

      // 02 -> 03 (CONVERT)
      if (panels[1]) {
        tl.to(
          panels[1],
          { autoAlpha: 0, y: -24, duration: 0.08, ease: "power2.inOut" },
          0.37,
        );
      }
      if (panels[2]) {
        tl.to(
          panels[2],
          { autoAlpha: 1, y: 0, duration: 0.09, ease: "power2.out" },
          0.42,
        );
      }

      // 03 -> 04 (AUTOMATE)
      if (panels[2]) {
        tl.to(
          panels[2],
          { autoAlpha: 0, y: -24, duration: 0.08, ease: "power2.inOut" },
          0.59,
        );
      }
      if (panels[3]) {
        tl.to(
          panels[3],
          { autoAlpha: 1, y: 0, duration: 0.09, ease: "power2.out" },
          0.64,
        );
      }

      // 04 -> 05 (FINAL COMPOSITION)
      if (panels[3]) {
        tl.to(
          panels[3],
          { autoAlpha: 0, y: -24, duration: 0.08, ease: "power2.inOut" },
          0.79,
        );
      }
      if (panels[4]) {
        tl.to(
          panels[4],
          { autoAlpha: 1, y: 0, duration: 0.09, ease: "power2.out" },
          0.83,
        );
      }

      // Chapter pill highlights synced with scene windows
      const pillWindows: [number, number][] = [
        [0, 0.235],
        [0.235, 0.465],
        [0.465, 0.685],
        [0.685, 0.895],
        [0.895, 1.0],
      ];

      pills.forEach((pill, idx) => {
        if (!pill) return;
        const [enterAt, exitAt] = pillWindows[idx];
        if (idx > 0) {
          tl.to(pill, { opacity: 1, scale: 1.05, duration: 0.05 }, enterAt);
        }
        if (idx < pills.length - 1) {
          tl.to(
            pill,
            { opacity: 0.4, scale: 1, duration: 0.05 },
            exitAt - 0.03,
          );
        }
      });
    }, stageRef);

    return () => {
      ctx.revert();
    };
  }, [reducedMotion, syncActivePanel]);

  const stageClassName =
    reducedMotion === true
      ? "relative pb-8 pt-24 sm:pt-28 lg:pt-32"
      : reducedMotion === false
        ? "relative h-[190vh] md:h-[230vh] lg:h-[280vh]"
        : "relative motion-reduce:h-auto motion-reduce:pb-8 motion-reduce:pt-24 motion-reduce:sm:pt-28 motion-reduce:lg:pt-32 motion-safe:h-[190vh] motion-safe:md:h-[230vh] motion-safe:lg:h-[280vh]";

  const stickyClassName =
    reducedMotion === true
      ? "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      : reducedMotion === false
        ? "sticky top-0 flex h-[100svh] items-stretch overflow-hidden px-4 pb-4 pt-16 sm:px-6 sm:pb-6 sm:pt-20 md:items-center lg:h-auto lg:min-h-[100svh] lg:overflow-visible lg:px-8 lg:pb-6 lg:pt-20"
        : "motion-reduce:mx-auto motion-reduce:max-w-7xl motion-reduce:px-4 motion-reduce:sm:px-6 motion-reduce:lg:px-8 motion-safe:sticky motion-safe:top-0 motion-safe:flex motion-safe:h-[100svh] motion-safe:items-stretch motion-safe:overflow-hidden motion-safe:px-4 motion-safe:pb-4 motion-safe:pt-16 motion-safe:sm:px-6 motion-safe:sm:pb-6 motion-safe:sm:pt-20 motion-safe:md:items-center motion-safe:lg:h-auto motion-safe:lg:min-h-[100svh] motion-safe:lg:overflow-visible motion-safe:lg:px-8 motion-safe:lg:pb-6 motion-safe:lg:pt-20";

  const containerClassName =
    reducedMotion === true
      ? "mx-auto w-full max-w-7xl"
      : reducedMotion === false
        ? "mx-auto h-full w-full max-w-7xl md:h-auto"
        : "mx-auto w-full max-w-7xl motion-safe:h-full motion-safe:md:h-auto";

  const gridClassName =
    reducedMotion === true
      ? "grid items-center gap-6 lg:grid-cols-12 lg:gap-8"
      : reducedMotion === false
        ? "flex h-full flex-col justify-between gap-3 md:grid md:h-auto md:grid-cols-12 md:items-center md:gap-6 lg:gap-8"
        : "motion-reduce:grid motion-reduce:items-center motion-reduce:gap-6 motion-reduce:lg:grid-cols-12 motion-reduce:lg:gap-8 motion-safe:flex motion-safe:h-full motion-safe:flex-col motion-safe:justify-between motion-safe:gap-3 motion-safe:md:grid motion-safe:md:h-auto motion-safe:md:grid-cols-12 motion-safe:md:items-center motion-safe:md:gap-6 motion-safe:lg:gap-8";

  const leftColClassName =
    reducedMotion === true
      ? "lg:col-span-6"
      : reducedMotion === false
        ? "flex min-h-0 flex-col justify-center md:col-span-6 lg:col-span-6"
        : "motion-reduce:lg:col-span-6 motion-safe:flex motion-safe:min-h-0 motion-safe:flex-col motion-safe:justify-center motion-safe:md:col-span-6 motion-safe:lg:col-span-6";

  const canvasColClassName =
    reducedMotion === true
      ? "lg:col-span-6"
      : reducedMotion === false
        ? "shrink-0 md:col-span-6 lg:col-span-6"
        : "motion-reduce:lg:col-span-6 motion-safe:shrink-0 motion-safe:md:col-span-6 motion-safe:lg:col-span-6";

  const canvasFrameClassName =
    reducedMotion === true
      ? "w-full"
      : reducedMotion === false
        ? "relative h-[clamp(185px,33svh,275px)] w-full md:h-[clamp(280px,46svh,380px)] lg:h-auto max-lg:[&>div]:!h-full max-lg:[&>div]:!min-h-0"
        : "w-full motion-safe:relative motion-safe:h-[clamp(185px,33svh,275px)] motion-safe:md:h-[clamp(280px,46svh,380px)] motion-safe:lg:h-auto motion-safe:max-lg:[&>div]:!h-full motion-safe:max-lg:[&>div]:!min-h-0";

  return (
    <GrowthScrollContext.Provider value={scrollStateRef}>
      <div ref={stageRef} className={stageClassName}>
        <div className={stickyClassName}>
          <div className={containerClassName}>
            <div className={gridClassName}>
              {/* Left Column: Narrative Story Stage */}
              <div className={leftColClassName}>
                {reducedMotion !== false && (
                  <div
                    className={
                      reducedMotion === null
                        ? "hidden space-y-6 motion-reduce:block"
                        : "space-y-6"
                    }
                  >
                    <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]"
                      />
                      <span>3D Web, Lead Systems &amp; AI Automation</span>
                    </div>

                    <h1
                      id={reducedMotion === true ? "hero-heading" : undefined}
                      className="text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl"
                    >
                      Build Smarter.{" "}
                      <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-fuchsia-400 bg-clip-text text-transparent">
                        Grow Faster.
                      </span>{" "}
                      Scale Better.
                    </h1>

                    <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                      We engineer interactive 3D websites, high-converting lead
                      generation systems, and AI business automation connected
                      directly to your CRM pipeline.
                    </p>

                    <div className="flex flex-wrap items-center gap-4">
                      <a
                        ref={reducedMotionFocusRef}
                        href="#portfolio"
                        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-fuchsia-500 px-7 py-3.5 text-sm font-semibold text-white shadow-[0_0_30px_rgba(34,211,238,0.3)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#040714]"
                      >
                        <span>Explore Our Work</span>
                      </a>

                      <a
                        href="#services"
                        className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.04] px-7 py-3.5 text-sm font-semibold text-slate-100 backdrop-blur-md transition hover:border-cyan-400/50 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#040714]"
                      >
                        <span>View Services</span>
                      </a>
                    </div>

                    <div className="grid gap-3 pt-2 sm:grid-cols-3">
                      <div className="rounded-xl border border-cyan-400/25 bg-[#080d21]/75 p-3.5">
                        <p className="text-xs font-semibold tracking-wider text-cyan-300">
                          ATTRACT
                        </p>
                        <p className="mt-1 text-xs text-slate-300">
                          Immersive 3D websites that capture attention and build
                          trust.
                        </p>
                      </div>
                      <div className="rounded-xl border border-violet-400/25 bg-[#080d21]/75 p-3.5">
                        <p className="text-xs font-semibold tracking-wider text-violet-300">
                          CONVERT
                        </p>
                        <p className="mt-1 text-xs text-slate-300">
                          Capture qualified leads with high-converting landing
                          experiences.
                        </p>
                      </div>
                      <div className="rounded-xl border border-fuchsia-400/25 bg-[#080d21]/75 p-3.5">
                        <p className="text-xs font-semibold tracking-wider text-fuchsia-300">
                          AUTOMATE
                        </p>
                        <p className="mt-1 text-xs text-slate-300">
                          Connect AI workflows, CRM, and automated follow-up
                          systems.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {reducedMotion !== true && (
                  <div
                    className={
                      reducedMotion === null
                        ? "motion-reduce:hidden"
                        : undefined
                    }
                  >
                    {/* Chapter indicator strip & progress bar */}
                    <div aria-hidden="true" className="mb-2.5 sm:mb-4 lg:mb-5">
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 lg:gap-2.5">
                        {CHAPTERS.map((chapter, idx) => (
                          <div
                            key={chapter.id}
                            ref={(el) => {
                              chapterPillRefs.current[idx] = el;
                            }}
                            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#080d21]/80 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-slate-200 backdrop-blur-md sm:px-2.5 sm:py-1"
                            style={{
                              boxShadow: `0 0 12px ${chapter.glowBg}`,
                            }}
                          >
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: chapter.accentColor }}
                            />
                            <span>{chapter.step}</span>
                            <span className="hidden text-slate-400 md:inline">
                              {chapter.tag}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="mt-2 h-[2px] w-full max-w-md overflow-hidden rounded-full bg-white/10 sm:mt-2.5">
                        <div
                          ref={progressBarRef}
                          className="h-full w-full bg-gradient-to-r from-cyan-400 via-violet-400 to-fuchsia-400"
                        />
                      </div>
                    </div>

                    {/* Crossfading Narrative Panel Container */}
                    <div className="relative min-h-[205px] sm:min-h-[235px] md:min-h-[270px] lg:min-h-[325px]">
                      {/* SCENE 01 — OPENING */}
                      <div
                        ref={(el) => {
                          panelRefs.current[0] = el;
                        }}
                        tabIndex={-1}
                        aria-hidden={activePanel !== 0}
                        inert={activePanel !== 0}
                        className={`absolute inset-0 flex flex-col justify-center focus:outline-none focus:ring-2 focus:ring-cyan-400 ${
                          activePanel !== 0 ? "pointer-events-none" : ""
                        }`}
                      >
                        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3 py-0.5 text-[11px] font-medium text-slate-200 backdrop-blur-md sm:gap-2.5 sm:px-3.5 sm:py-1 sm:text-xs">
                          <span
                            aria-hidden="true"
                            className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]"
                          />
                          <span>3D Web, Lead Systems &amp; AI Automation</span>
                        </div>

                        <h1
                          id="hero-heading"
                          className="mt-2.5 text-[1.65rem] font-bold leading-[1.1] tracking-tight text-white sm:mt-3.5 sm:text-4xl md:text-[2.15rem] lg:mt-4 lg:text-[3.4rem] lg:leading-[1.08]"
                        >
                          Build Smarter.{" "}
                          <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-fuchsia-400 bg-clip-text text-transparent">
                            Grow Faster.
                          </span>{" "}
                          Scale Better.
                        </h1>

                        <p className="mt-2 max-w-xl text-xs leading-relaxed text-slate-300 sm:mt-3 sm:text-sm md:text-sm lg:mt-4 lg:text-lg">
                          We engineer interactive 3D websites, high-converting
                          lead generation systems, and AI business automation
                          connected directly to your CRM pipeline.
                        </p>

                        <div className="mt-3.5 flex flex-wrap items-center gap-2.5 sm:mt-5 sm:gap-3 lg:mt-6 lg:gap-4">
                          <a
                            href="#portfolio"
                            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-fuchsia-500 px-4 py-2 text-xs font-semibold text-white shadow-[0_0_30px_rgba(34,211,238,0.3)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#040714] sm:px-6 sm:py-2.5 lg:px-7 lg:py-3.5 lg:text-sm"
                          >
                            <span>Explore Our Work</span>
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

                          <a
                            href="#services"
                            className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-slate-100 backdrop-blur-md transition hover:border-cyan-400/50 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#040714] sm:px-6 sm:py-2.5 lg:px-7 lg:py-3.5 lg:text-sm"
                          >
                            <span>View Services</span>
                          </a>
                        </div>
                      </div>

                      {/* SCENE 02 — ATTRACT */}
                      <div
                        ref={(el) => {
                          panelRefs.current[1] = el;
                        }}
                        tabIndex={-1}
                        aria-hidden={activePanel !== 1}
                        inert={activePanel !== 1}
                        className={`absolute inset-0 flex flex-col justify-center opacity-0 focus:outline-none focus:ring-2 focus:ring-cyan-400 ${
                          activePanel !== 1 ? "pointer-events-none" : ""
                        }`}
                      >
                        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-500/10 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-300 sm:px-3.5 sm:py-1 sm:text-xs">
                          <span
                            aria-hidden="true"
                            className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]"
                          />
                          System 01 — Attract
                        </span>

                        <h2 className="mt-2.5 text-[1.45rem] font-bold leading-[1.12] tracking-tight text-white sm:mt-3.5 sm:text-3xl md:text-3xl lg:mt-4 lg:text-5xl">
                          ATTRACT —{" "}
                          <span className="bg-gradient-to-r from-cyan-300 to-blue-400 bg-clip-text text-transparent">
                            Build a Powerful Digital Presence
                          </span>
                        </h2>

                        <p className="mt-2.5 max-w-xl text-xs leading-relaxed text-slate-300 sm:mt-3 sm:text-sm lg:mt-4 lg:text-lg">
                          Create immersive 3D websites that capture attention
                          and build trust.
                        </p>
                      </div>

                      {/* SCENE 03 — CONVERT */}
                      <div
                        ref={(el) => {
                          panelRefs.current[2] = el;
                        }}
                        tabIndex={-1}
                        aria-hidden={activePanel !== 2}
                        inert={activePanel !== 2}
                        className={`absolute inset-0 flex flex-col justify-center opacity-0 focus:outline-none focus:ring-2 focus:ring-cyan-400 ${
                          activePanel !== 2 ? "pointer-events-none" : ""
                        }`}
                      >
                        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-violet-400/40 bg-violet-500/10 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-300 sm:px-3.5 sm:py-1 sm:text-xs">
                          <span
                            aria-hidden="true"
                            className="h-2 w-2 rounded-full bg-violet-400 shadow-[0_0_10px_#8b5cf6]"
                          />
                          System 02 — Convert
                        </span>

                        <h2 className="mt-2.5 text-[1.45rem] font-bold leading-[1.12] tracking-tight text-white sm:mt-3.5 sm:text-3xl md:text-3xl lg:mt-4 lg:text-5xl">
                          CONVERT —{" "}
                          <span className="bg-gradient-to-r from-violet-300 to-indigo-400 bg-clip-text text-transparent">
                            Turn Attention Into Opportunity
                          </span>
                        </h2>

                        <p className="mt-2.5 max-w-xl text-xs leading-relaxed text-slate-300 sm:mt-3 sm:text-sm lg:mt-4 lg:text-lg">
                          Capture qualified leads with high-converting landing
                          experiences.
                        </p>
                      </div>

                      {/* SCENE 04 — AUTOMATE */}
                      <div
                        ref={(el) => {
                          panelRefs.current[3] = el;
                        }}
                        tabIndex={-1}
                        aria-hidden={activePanel !== 3}
                        inert={activePanel !== 3}
                        className={`absolute inset-0 flex flex-col justify-center opacity-0 focus:outline-none focus:ring-2 focus:ring-cyan-400 ${
                          activePanel !== 3 ? "pointer-events-none" : ""
                        }`}
                      >
                        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-fuchsia-400/40 bg-fuchsia-500/10 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-fuchsia-300 sm:px-3.5 sm:py-1 sm:text-xs">
                          <span
                            aria-hidden="true"
                            className="h-2 w-2 rounded-full bg-fuchsia-400 shadow-[0_0_10px_#e879f9]"
                          />
                          System 03 — Automate
                        </span>

                        <h2 className="mt-2.5 text-[1.45rem] font-bold leading-[1.12] tracking-tight text-white sm:mt-3.5 sm:text-3xl md:text-3xl lg:mt-4 lg:text-5xl">
                          AUTOMATE —{" "}
                          <span className="bg-gradient-to-r from-fuchsia-300 to-pink-400 bg-clip-text text-transparent">
                            Connect Your Growth Infrastructure
                          </span>
                        </h2>

                        <p className="mt-2.5 max-w-xl text-xs leading-relaxed text-slate-300 sm:mt-3 sm:text-sm lg:mt-4 lg:text-lg">
                          Connect AI workflows, CRM, and automated follow-up
                          systems.
                        </p>
                      </div>

                      {/* SCENE 05 — FINAL COMPOSITION */}
                      <div
                        ref={(el) => {
                          panelRefs.current[4] = el;
                        }}
                        tabIndex={-1}
                        aria-hidden={activePanel !== 4}
                        inert={activePanel !== 4}
                        className={`absolute inset-0 flex flex-col justify-center opacity-0 focus:outline-none focus:ring-2 focus:ring-cyan-400 ${
                          activePanel !== 4 ? "pointer-events-none" : ""
                        }`}
                      >
                        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-3 py-0.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-200 sm:px-3.5 sm:py-1 sm:text-xs">
                          <span
                            aria-hidden="true"
                            className="h-2 w-2 rounded-full bg-gradient-to-r from-cyan-400 via-violet-400 to-fuchsia-400"
                          />
                          Growth Engine Core
                        </span>

                        <h2 className="mt-2.5 text-[1.45rem] font-bold leading-[1.12] tracking-tight text-white sm:mt-3.5 sm:text-3xl md:text-3xl lg:mt-4 lg:text-5xl">
                          One Engine.{" "}
                          <span className="bg-gradient-to-r from-cyan-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                            Three Growth Systems.
                          </span>
                        </h2>

                        <p className="mt-2 max-w-xl text-sm font-medium tracking-wide text-slate-200 sm:mt-3 sm:text-base lg:mt-4 lg:text-lg">
                          Attract. Convert. Automate.
                        </p>

                        <div className="mt-3.5 flex flex-wrap items-center gap-2.5 sm:mt-5 sm:gap-3 lg:mt-6 lg:gap-4">
                          <a
                            href="#services"
                            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-fuchsia-500 px-4 py-2 text-xs font-semibold text-white shadow-[0_0_26px_rgba(34,211,238,0.28)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 sm:px-6 sm:py-2.5 lg:px-7 lg:py-3.5 lg:text-sm"
                          >
                            <span>Explore Capabilities</span>
                          </a>
                          <a
                            href="#contact"
                            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-slate-100 backdrop-blur-md transition hover:border-fuchsia-400/50 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 sm:px-6 sm:py-2.5 lg:px-7 lg:py-3.5 lg:text-sm"
                          >
                            <span>Start Your Project</span>
                          </a>
                        </div>
                      </div>
                    </div>

                    {/* Subtle scroll prompt visible at start */}
                    <div
                      ref={scrollHintRef}
                      className="mt-3 hidden items-center gap-2 text-xs font-medium text-slate-400 lg:inline-flex"
                    >
                      <span className="inline-flex h-5 w-3.5 items-start justify-center rounded-full border border-white/25 p-0.5">
                        <span className="h-1.5 w-0.5 animate-bounce rounded-full bg-cyan-400" />
                      </span>
                      <span>Scroll to explore the Growth Engine</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Existing Growth Engine 3D Canvas */}
              <div className={canvasColClassName}>
                <div className={canvasFrameClassName}>
                  <HeroVisualWrapper />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </GrowthScrollContext.Provider>
  );
}
