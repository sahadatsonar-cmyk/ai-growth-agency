import React from "react";

interface ServiceItem {
  id: string;
  title: string;
  description: string;
  highlights: string[];
  accentClass: string;
  icon: React.ReactNode;
}

interface ConceptProject {
  title: string;
  category: string;
  summary: string;
  capabilities: string[];
  gradientClass: string;
}

interface ProcessStep {
  step: string;
  title: string;
  description: string;
}

interface AgencyPillar {
  title: string;
  body: string;
}

const SERVICES: ServiceItem[] = [
  {
    id: "3d-web",
    title: "3D Website Development",
    description:
      "Interactive WebGL experiences engineered with Next.js and Three.js that showcase complex products with fast load times and accessible fallbacks.",
    highlights: [
      "Custom Three.js & React Three Fiber scenes",
      "Performance-budgeted 3D assets",
      "Responsive layouts with static fallbacks",
    ],
    accentClass:
      "from-cyan-400/20 to-blue-500/20 border-cyan-400/30 text-cyan-300",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-6 w-6"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 12l8-4.5M12 12v9M12 12L4 7.5"
        />
      </svg>
    ),
  },
  {
    id: "lead-gen",
    title: "Lead Generation",
    description:
      "Conversion-focused landing architecture, interactive qualification flows, and technical SEO foundations built to turn qualified traffic into inquiries.",
    highlights: [
      "High-intent landing page architecture",
      "Validated lead capture & routing",
      "Clear conversion event tracking",
    ],
    accentClass:
      "from-blue-400/20 to-indigo-500/20 border-blue-400/30 text-blue-300",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-6 w-6"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 17l6-6 4 4 8-8"
        />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 7h6v6" />
      </svg>
    ),
  },
  {
    id: "ai-automation",
    title: "AI Automation",
    description:
      "Practical AI workflows for lead triage, inquiry enrichment, knowledge retrieval, and internal operations with transparent human oversight.",
    highlights: [
      "Automated lead triage & enrichment",
      "Custom API workflow orchestration",
      "Human-in-the-loop review safeguards",
    ],
    accentClass:
      "from-violet-400/20 to-fuchsia-500/20 border-violet-400/30 text-violet-300",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-6 w-6"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 4v2m0 12v2M4 12h2m12 0h2m-2.93-5.07l-1.41 1.41M8.34 15.66l-1.41 1.41m0-10.14l1.41 1.41m7.32 7.32l1.41 1.41"
        />
        <circle cx="12" cy="12" r="3.5" />
      </svg>
    ),
  },
  {
    id: "crm-integration",
    title: "CRM Integration",
    description:
      "Reliable pipelines connecting web forms, spreadsheets, email notifications, and CRM databases so every new lead is logged and actionable immediately.",
    highlights: [
      "Zero-drop webhook & API pipelines",
      "Structured schema mapping",
      "Instant team email notifications",
    ],
    accentClass:
      "from-fuchsia-400/20 to-cyan-500/20 border-fuchsia-400/30 text-fuchsia-300",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-6 w-6"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
      >
        <rect x="3" y="4" width="7" height="6" rx="1.5" />
        <rect x="14" y="4" width="7" height="6" rx="1.5" />
        <rect x="8.5" y="14" width="7" height="6" rx="1.5" />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M6.5 10v1.5a1 1 0 001 1h9a1 1 0 001-1V10M12 12.5V14"
        />
      </svg>
    ),
  },
];

const CONCEPT_PROJECTS: ConceptProject[] = [
  {
    title: "Aether Robotics Showcase",
    category: "3D Product Experience",
    summary:
      "Concept interactive launch site featuring a real-time WebGL hardware preview, guided specification layers, and an embedded enterprise demo funnel.",
    capabilities: ["Three.js", "Next.js App Router", "Lead Routing"],
    gradientClass: "from-cyan-500/20 via-blue-600/10 to-transparent",
  },
  {
    title: "PulseFlow B2B Funnel",
    category: "Lead Generation & CRM Sync",
    summary:
      "Concept qualification architecture connecting interactive scoping inputs directly to structured spreadsheet logging and instant team email alerts.",
    capabilities: ["Form Validation", "Sheets & Email Sync", "Conversion UX"],
    gradientClass: "from-indigo-500/20 via-violet-600/10 to-transparent",
  },
  {
    title: "NexusOps Support Copilot",
    category: "AI Workflow Automation",
    summary:
      "Concept operations portal combining automated inquiry categorization, draft response generation, and CRM pipeline updates with manual approval.",
    capabilities: ["AI Triage", "API Webhooks", "TypeScript"],
    gradientClass: "from-fuchsia-500/20 via-purple-600/10 to-transparent",
  },
];

const PROCESS_STEPS: ProcessStep[] = [
  {
    step: "01",
    title: "Discovery & Architecture",
    description:
      "We audit your offer, buyer journey, and existing tools to map the highest-leverage web, 3D, and automation architecture.",
  },
  {
    step: "02",
    title: "3D & Frontend Engineering",
    description:
      "We build fast, accessible Next.js interfaces with selective WebGL visuals and clean responsive fallbacks across devices.",
  },
  {
    step: "03",
    title: "AI & CRM Wiring",
    description:
      "We connect lead capture endpoints directly to your CRM, spreadsheets, notifications, and AI enrichment workflows.",
  },
  {
    step: "04",
    title: "Verification & Launch",
    description:
      "Every form submission, accessibility state, and performance budget is verified before production launch and handoff.",
  },
];

const AGENCY_PILLARS: AgencyPillar[] = [
  {
    title: "Production TypeScript",
    body: "Maintainable Next.js App Router codebases built without bloated third-party runtime overhead.",
  },
  {
    title: "Resilient Pipelines",
    body: "Lead capture connected directly to API routes, spreadsheets, and real-time email alerts.",
  },
  {
    title: "Accessible by Default",
    body: "Semantic landmarks, keyboard focus states, reduced-motion support, and WebGL fallbacks.",
  },
  {
    title: "Selective 3D Craft",
    body: "Purpose-built Three.js scenes that elevate brand authority without sacrificing page speed.",
  },
];

export function ServiceHighlights() {
  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="relative scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
            Core Capabilities
          </p>
          <h2
            id="services-heading"
            className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl"
          >
            Engineering That Connects{" "}
            <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-fuchsia-400 bg-clip-text text-transparent">
              Design to Pipeline
            </span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-300">
            Four focused disciplines built to elevate brand credibility, capture
            qualified leads, and automate follow-through.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {SERVICES.map((service) => (
            <article
              key={service.id}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#080d21]/75 p-7 backdrop-blur-md transition duration-300 hover:border-cyan-400/40 hover:bg-[#0b122b]/90 motion-reduce:transition-none"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-gradient-to-br from-cyan-500/10 to-fuchsia-500/10 blur-2xl"
              />
              <div
                className={`inline-flex h-12 w-12 items-center justify-center rounded-xl border bg-gradient-to-br ${service.accentClass}`}
              >
                {service.icon}
              </div>
              <h3 className="mt-5 text-xl font-semibold text-white">
                {service.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                {service.description}
              </p>
              <ul className="mt-5 space-y-2 border-t border-white/10 pt-4 text-sm text-slate-300">
                {service.highlights.map((point) => (
                  <li key={point} className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-cyan-400"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PortfolioSection() {
  return (
    <section
      id="portfolio"
      aria-labelledby="portfolio-heading"
      className="relative scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-fuchsia-400">
              Concept Showcase
            </p>
            <h2
              id="portfolio-heading"
              className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl"
            >
              Interactive Concept Projects
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-300">
              Original concept builds demonstrating how we combine 3D web
              experiences, lead capture architecture, and CRM automation.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-slate-300">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-fuchsia-400"
            />
            All entries shown are original concept projects
          </span>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {CONCEPT_PROJECTS.map((project) => (
            <article
              key={project.title}
              className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#080d21]/75 p-6 backdrop-blur-md transition hover:border-fuchsia-400/40 motion-reduce:transition-none"
            >
              <div>
                <div
                  className={`relative mb-6 flex h-44 flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br ${project.gradientClass} p-4`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-cyan-400/35 bg-cyan-500/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-cyan-200">
                      Concept Project
                    </span>
                    <span className="text-xs font-medium text-slate-300">
                      {project.category}
                    </span>
                  </div>
                  <div
                    aria-hidden="true"
                    className="h-16 w-full rounded-lg border border-white/10 bg-[#040714]/60 p-3"
                  >
                    <div className="h-2 w-1/3 rounded bg-cyan-400/40" />
                    <div className="mt-2 h-2 w-2/3 rounded bg-white/15" />
                    <div className="mt-2 h-2 w-1/2 rounded bg-fuchsia-400/30" />
                  </div>
                </div>

                <h3 className="text-xl font-semibold text-white">
                  {project.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  {project.summary}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                <div className="flex flex-wrap gap-2">
                  {project.capabilities.map((cap) => (
                    <span
                      key={cap}
                      className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-slate-300"
                    >
                      {cap}
                    </span>
                  ))}
                </div>
                <a
                  href="#contact"
                  className="inline-flex items-center gap-1 rounded text-xs font-semibold text-cyan-300 transition hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                >
                  <span>Request Similar Build</span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="h-3.5 w-3.5"
                  >
                    <path
                      fillRule="evenodd"
                      d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z"
                      clipRule="evenodd"
                    />
                  </svg>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ProcessSection() {
  return (
    <section
      id="process"
      aria-labelledby="process-heading"
      className="relative scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-7xl rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-6 sm:p-10 lg:p-12">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
            How We Work
          </p>
          <h2
            id="process-heading"
            className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl"
          >
            From Architecture to Verified Launch
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-300">
            A transparent four-stage delivery workflow built for reliability,
            maintainability, and clean handoff.
          </p>
        </div>

        <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS_STEPS.map((item) => (
            <li
              key={item.step}
              className="rounded-2xl border border-white/10 bg-[#050918]/80 p-6"
            >
              <span className="inline-block bg-gradient-to-r from-cyan-400 to-fuchsia-400 bg-clip-text text-2xl font-bold text-transparent">
                {item.step}
              </span>
              <h3 className="mt-3 text-lg font-semibold text-white">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {item.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8 lg:py-28"
    >
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-400">
            About AI Growth Agency
          </p>
          <h2
            id="about-heading"
            className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl"
          >
            Built by Web Engineers &amp; Automation Specialists
          </h2>
          <p className="mt-5 text-base leading-relaxed text-slate-300">
            AI Growth Agency bridges the gap between high-impact visual
            storytelling and dependable revenue infrastructure. Rather than
            shipping disconnected landing pages or fragile workarounds, we
            engineer full-stack web experiences where every 3D interaction, form
            validation, CRM sync, and AI workflow works together cleanly.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <a
              href="#contact"
              className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-cyan-500 via-blue-600 to-fuchsia-600 px-6 py-3 text-sm font-semibold text-white shadow-[0_0_24px_rgba(34,211,238,0.25)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              Discuss Your Project
            </a>
            <a
              href="#services"
              className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              Explore Capabilities
            </a>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5">
          {AGENCY_PILLARS.map((pillar) => (
            <div
              key={pillar.title}
              className="rounded-2xl border border-white/10 bg-[#080d21]/75 p-5 backdrop-blur-md"
            >
              <h3 className="text-base font-semibold text-white">
                {pillar.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {pillar.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#030612] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 md:flex-row md:items-center">
        <div>
          <a
            href="#home"
            className="rounded text-lg font-semibold tracking-tight text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            AI Growth{" "}
            <span className="bg-gradient-to-r from-cyan-400 to-fuchsia-400 bg-clip-text text-transparent">
              Agency
            </span>
          </a>
          <p className="mt-2 text-sm text-slate-400">
            3D Web Experiences, Lead Generation &amp; AI Business Automation.
          </p>
        </div>

        <nav aria-label="Footer navigation">
          <ul className="flex flex-wrap gap-6 text-sm text-slate-300">
            <li>
              <a
                href="#home"
                className="rounded hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                Home
              </a>
            </li>
            <li>
              <a
                href="#services"
                className="rounded hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                Services
              </a>
            </li>
            <li>
              <a
                href="#portfolio"
                className="rounded hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                Portfolio
              </a>
            </li>
            <li>
              <a
                href="#process"
                className="rounded hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                Process
              </a>
            </li>
            <li>
              <a
                href="#about"
                className="rounded hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                About
              </a>
            </li>
            <li>
              <a
                href="#contact"
                className="rounded hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                Contact
              </a>
            </li>

            <li>
              <a
                href="/admin/login"
                className="rounded hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                Admin Login
              </a>
            </li>
          </ul>
        </nav>
      </div>

      <div className="mx-auto mt-8 max-w-7xl border-t border-white/10 pt-6 text-xs text-slate-500">
        © 2026 AI Growth Agency. All rights reserved.
      </div>
    </footer>
  );
}
