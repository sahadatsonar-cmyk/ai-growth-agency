import ContactForm from "@/components/ContactForm";
import { Navbar } from "@/components/home/Navbar";
import { CinematicHeroSection } from "@/components/home/CinematicHeroSection";
import {
  ServiceHighlights,
  PortfolioSection,
  ProcessSection,
  AboutSection,
  Footer,
} from "@/components/home/AgencySections";

const HERO_CAPABILITY_STRIP = [
  { label: "Interactive 3D Web", detail: "Three.js & React Three Fiber" },
  { label: "Lead Generation", detail: "High-Intent Conversion Funnels" },
  { label: "AI Automation", detail: "Smart Lead & Ops Workflows" },
  { label: "CRM Integration", detail: "Sheets, Email & API Sync" },
];

export default function HomePage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-[#040714] text-slate-100 selection:bg-cyan-500/30 selection:text-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-cyan-500 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-950"
      >
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content" className="relative">
        {/* Global ambient background gradients */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(circle_at_15%_15%,rgba(34,211,238,0.12),transparent_38%),radial-gradient(circle_at_85%_20%,rgba(217,70,239,0.11),transparent_40%),radial-gradient(circle_at_50%_80%,rgba(59,130,246,0.09),transparent_45%)]"
        />

        {/* Pinned Cinematic Hero Section */}
        <section id="home" aria-labelledby="hero-heading" className="relative">
          <CinematicHeroSection />

          {/* 4-Card Capability Strip transitioning into Services */}
          <div className="relative px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pb-24">
            <div className="mx-auto max-w-7xl">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {HERO_CAPABILITY_STRIP.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-white/10 bg-[#080d21]/70 px-5 py-4 backdrop-blur-md"
                  >
                    <p className="text-sm font-semibold text-white">
                      {item.label}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">{item.detail}</p>
                  </div>
                ))}
              </div>

              <div className="mt-10 flex justify-center">
                <a
                  href="#services"
                  aria-label="Scroll to services section"
                  className="inline-flex flex-col items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium text-slate-400 transition hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/5">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className="h-4 w-4"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 3a.75.75 0 01.75.75v10.638l3.96-4.158a.75.75 0 111.08 1.04l-5.25 5.5a.75.75 0 01-1.08 0l-5.25-5.5a.75.75 0 111.08-1.04l3.96 4.158V3.75A.75.75 0 0110 3z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </span>
                  <span>Scroll to Explore</span>
                </a>
              </div>
            </div>
          </div>

          {/* Subtle glowing bottom horizon accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent"
          />
        </section>

        <ServiceHighlights />
        <PortfolioSection />
        <ProcessSection />
        <AboutSection />

        {/* Existing ContactForm Section */}
        <section
          id="contact"
          aria-labelledby="contact-heading"
          className="relative scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8 lg:py-28"
        >
          <div className="mx-auto max-w-4xl rounded-3xl border border-white/10 bg-[#080d21]/80 p-6 shadow-[0_0_50px_rgba(34,211,238,0.08)] backdrop-blur-xl sm:p-10">
            <div className="mb-8 text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
                Start a Conversation
              </p>
              <h2
                id="contact-heading"
                className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl"
              >
                Ready to Build Your{" "}
                <span className="bg-gradient-to-r from-cyan-400 to-fuchsia-400 bg-clip-text text-transparent">
                  Growth Engine?
                </span>
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                Share your goals below. Every inquiry is routed directly into
                our lead pipeline for fast follow-up.
              </p>
            </div>

            <ContactForm />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
