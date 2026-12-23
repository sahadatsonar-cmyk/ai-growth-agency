"use client";

import Image from "next/image";
import { useState } from "react";

interface ServiceItem {
  title: string;
  description: string;
  result: string;
}

interface ProjectVideo {
  label: string;
  src: string;
}

interface ProjectScreenshot {
  src: string;
  alt: string;
}

interface ProjectMedia {
  videos: ProjectVideo[];
  screenshots: ProjectScreenshot[];
}

interface Project {
  title: string;
  group: "Development" | "Client" | "Concept";
  category: string;
  description: string;
  highlights: string[];
  liveUrl?: string;
  githubUrl?: string;
  accent: string;
  initials: string;
  stack: string[];
  media?: ProjectMedia;
}

const SERVICES: ServiceItem[] = [
  {
    title: "Website Development",
    description:
      "Fast, responsive digital experiences designed around clear positioning and a focused user journey.",
    result: "A credible, conversion-ready web presence.",
  },
  {
    title: "Lead Generation",
    description:
      "Landing architecture, qualification flows, and technical foundations that turn relevant traffic into inquiries.",
    result: "Better visibility into acquisition intent.",
  },
  {
    title: "AI Automation",
    description:
      "Practical workflows for inquiry handling, knowledge retrieval, operational routines, and internal review.",
    result: "Less repetitive work with human oversight.",
  },
  {
    title: "CRM Integration",
    description:
      "Connected forms, pipelines, notifications, and data structures that keep every lead actionable.",
    result: "Reliable lead routing and record keeping.",
  },
  {
    title: "Paid Media Ads",
    description:
      "Campaign landing alignment and structured tracking for focused acquisition programs.",
    result: "A clearer path from ad to action.",
  },
  {
    title: "Data Analysis",
    description:
      "Measurement plans and dashboards that turn website and campaign activity into actionable decisions.",
    result: "Evidence for improving growth operations.",
  },
  {
    title: "AI Video Generation & Editing",
    description:
      "AI-assisted video workflows for campaign concepts, editing support, and repeatable content production.",
    result: "Faster production of visual campaign assets.",
  },
];

const DEVELOPMENT_PROJECTS: Project[] = [
  {
    title: "Smart Mudi Dokan",
    group: "Development",
    category:
      "Business Management Software / Retail POS & Inventory Management",
    description:
      "A comprehensive retail management platform designed to simplify daily shop operations. It combines point-of-sale, inventory tracking, customer and supplier ledgers, cash management, staff permissions, subscription management, and business performance reporting in one system.",
    highlights: [
      "POS & Sales",
      "Inventory Management",
      "Customer Ledger",
      "Cash Management",
      "Profit & Loss Reports",
      "Staff Permissions",
    ],
    accent: "cyan",
    initials: "SM",
    stack: [],
    media: {
      videos: [
        {
          label: "Smart Mudi Manager Video",
          src: "/Smart%20mudi/Smart%20mudi%20manager%20video.mp4",
        },
      ],
      screenshots: [
        { src: "/Smart%20mudi/P-1.png", alt: "Smart Mudi Dokan screenshot 1 of 10" },
        { src: "/Smart%20mudi/P-2.png", alt: "Smart Mudi Dokan screenshot 2 of 10" },
        { src: "/Smart%20mudi/P-3.png", alt: "Smart Mudi Dokan screenshot 3 of 10" },
        { src: "/Smart%20mudi/P-4.png", alt: "Smart Mudi Dokan screenshot 4 of 10" },
        { src: "/Smart%20mudi/P-5.png", alt: "Smart Mudi Dokan screenshot 5 of 10" },
        { src: "/Smart%20mudi/P-6.png", alt: "Smart Mudi Dokan screenshot 6 of 10" },
        { src: "/Smart%20mudi/P-7.png", alt: "Smart Mudi Dokan screenshot 7 of 10" },
        { src: "/Smart%20mudi/P-8.png", alt: "Smart Mudi Dokan screenshot 8 of 10" },
        { src: "/Smart%20mudi/P-9.png", alt: "Smart Mudi Dokan screenshot 9 of 10" },
        { src: "/Smart%20mudi/P-10.png", alt: "Smart Mudi Dokan screenshot 10 of 10" },
      ],
    },
  },
  {
    title: "ONONNO",
    group: "Development",
    category: "EdTech / AI-Powered Learning Management System",
    description:
      "ONONNO is an integrated Islamic and academic learning platform designed to support students through structured education, interactive learning experiences, and AI-assisted study tools. It combines student learning dashboards with a comprehensive administration workspace for curriculum management, AI content generation, PDF-based content import, lesson review and publishing, user management, analytics, and platform administration.",
    highlights: [
      "Islamic & Quran Learning",
      "Structured Academic Learning",
      "Interactive Kids Learning",
      "AI-Assisted Study & Content Generation",
      "PDF-Based Curriculum Import",
      "Curriculum, Chapter & Lesson Management",
      "Student & Admin Dashboards",
      "Role-Based User Management",
      "Learning Analytics & Announcements",
    ],
    liveUrl: "https://ononno-two.vercel.app/",
    accent: "emerald",
    initials: "ON",
    stack: [],
    media: {
      videos: [
        { label: "Primary Video", src: "/ononno/Ononno%20video.mp4" },
        { label: "Additional Video", src: "/ononno/Ononno%20video-2.mp4" },
      ],
      screenshots: [
        { src: "/ononno/P-1.png", alt: "ONONNO platform screenshot 1 of 7" },
        { src: "/ononno/P-2.png", alt: "ONONNO platform screenshot 2 of 7" },
        { src: "/ononno/P-3.png", alt: "ONONNO platform screenshot 3 of 7" },
        { src: "/ononno/P-4.png", alt: "ONONNO platform screenshot 4 of 7" },
        { src: "/ononno/P-5.png", alt: "ONONNO platform screenshot 5 of 7" },
        { src: "/ononno/P-6.png", alt: "ONONNO platform screenshot 6 of 7" },
        { src: "/ononno/P-7.png", alt: "ONONNO platform screenshot 7 of 7" },
      ],
    },
  },
  {
    title: "Chakri Khujhi",
    group: "Development",
    category: "Recruitment / HR Tech / AI-Powered Job Portal",
    description:
      "Chakri Khujhi is an AI-assisted recruitment platform designed to connect job seekers with companies across Bangladesh. It provides job discovery, category-based search, advanced filtering, company registration, and an AI career assistant to help candidates with resume preparation, interview guidance, and career development.",
    highlights: [
      "Job Search & Advanced Filtering",
      "Job Categories & Listings",
      "Job Seeker and Company Registration",
      "Company Hiring Portal",
      "Job Application Interface",
      "AI-Powered Career Assistant",
      "Resume & Interview Guidance",
      "Responsive Job Portal Experience",
    ],
    liveUrl: "https://chakri-khuji.vercel.app/",
    accent: "blue",
    initials: "CK",
    stack: [],
    media: {
      videos: [
        {
          label: "Chakri Khujhi Video",
          src: "/Chkari/Chakri-khuji%20video.mp4",
        },
      ],
      screenshots: [
        { src: "/Chkari/p-1.png", alt: "Chakri Khujhi screenshot 1 of 9" },
        { src: "/Chkari/p-2.png", alt: "Chakri Khujhi screenshot 2 of 9" },
        { src: "/Chkari/p-3.png", alt: "Chakri Khujhi screenshot 3 of 9" },
        { src: "/Chkari/p-4.png", alt: "Chakri Khujhi screenshot 4 of 9" },
        { src: "/Chkari/p-5.png", alt: "Chakri Khujhi screenshot 5 of 9" },
        { src: "/Chkari/p-6.png", alt: "Chakri Khujhi screenshot 6 of 9" },
        { src: "/Chkari/p-7.png", alt: "Chakri Khujhi screenshot 7 of 9" },
        { src: "/Chkari/p-8.png", alt: "Chakri Khujhi screenshot 8 of 9" },
        { src: "/Chkari/p-9.png", alt: "Chakri Khujhi screenshot 9 of 9" },
      ],
    },
  },
  {
    title: "Get Me a Chai",
    group: "Development",
    category: "Creator Economy / FinTech / Creator Support Platform",
    description:
      "Get Me a Chai is a creator-support platform built for Bangladesh, enabling content creators to receive direct financial support from their audiences. It provides creator registration, personalized profile links, and local payment support through bKash and Nagad, making it easier for supporters to contribute to their favorite creators.",
    highlights: [
      "Creator Registration & Profile Creation",
      "Custom Username & Profile URL",
      "Direct Creator Support",
      "bKash & Nagad Payment Support",
      "Bengali-Language UX",
      "Light & Dark Theme",
      "Responsive Web Interface",
    ],
    liveUrl: "https://getmeachai-kappa.vercel.app/",
    accent: "amber",
    initials: "MC",
    stack: [],
    media: {
      videos: [
        {
          label: "Get Me a Chai Video",
          src: "/Get%20me%20a%20chai/Getme%20a%20chai%20video.mp4",
        },
      ],
      screenshots: [
        { src: "/Get%20me%20a%20chai/p-1.png", alt: "Get Me a Chai screenshot 1 of 4" },
        { src: "/Get%20me%20a%20chai/p-2.png", alt: "Get Me a Chai screenshot 2 of 4" },
        { src: "/Get%20me%20a%20chai/p-3.png", alt: "Get Me a Chai screenshot 3 of 4" },
        { src: "/Get%20me%20a%20chai/p-4.png", alt: "Get Me a Chai screenshot 4 of 4" },
      ],
    },
  },
  {
    title: "SecureNexus",
    group: "Development",
    category: "SaaS / Dashboard & Administration Platform",
    description:
      "SecureNexus is a SaaS-style management platform featuring a centralized user dashboard, account activity tracking, subscription management, billing history, and administrative controls. It provides role-based user management, system status monitoring, account settings, and operational tools through a modern dashboard interface.",
    highlights: [
      "User Authentication Interface",
      "Centralized Dashboard",
      "User Growth & Role Analytics",
      "Activity Log",
      "Subscription & Billing Management",
      "Payment Method Management",
      "Profile & Password Settings",
      "Admin Control Panel",
      "Role-Based User Management",
      "Maintenance Mode & Cache Management",
      "Light & Dark Theme",
    ],
    liveUrl: "https://securenexus-final.vercel.app/",
    accent: "violet",
    initials: "SN",
    stack: [],
    media: {
      videos: [
        {
          label: "SecureNexus Video",
          src: "/SecureNexus/Securenexus%20video.mp4",
        },
      ],
      screenshots: [
        { src: "/SecureNexus/p-1.png", alt: "SecureNexus screenshot 1 of 5" },
        { src: "/SecureNexus/p-2.png", alt: "SecureNexus screenshot 2 of 5" },
        { src: "/SecureNexus/p-3.png", alt: "SecureNexus screenshot 3 of 5" },
        { src: "/SecureNexus/p-4.png", alt: "SecureNexus screenshot 4 of 5" },
        { src: "/SecureNexus/p-5.png", alt: "SecureNexus screenshot 5 of 5" },
      ],
    },
  },
  {
    title: "AgentOS",
    group: "Development",
    category: "AI / Autonomous Agent Platform",
    description:
      "AgentOS is an autonomous AI agent platform designed to interpret natural-language goals, plan tasks, execute actions, observe outcomes, and verify results. Its proposed workflow includes recovery and replanning, human approval for high-risk actions, live activity monitoring, session memory, and coding assistance.",
    highlights: [
      "Natural-Language Task Interface",
      "Autonomous Task Planning",
      "Plan & Execute Workflow",
      "Observe, Verify & Recover",
      "Human-in-the-Loop Approval",
      "Live Activity Monitoring",
      "Session Memory",
      "AI Coding Agent Interface",
    ],
    liveUrl: "https://agent-os-web-zeta.vercel.app/",
    accent: "fuchsia",
    initials: "AO",
    stack: [],
    media: {
      videos: [
        { label: "AgentOS Video", src: "/AgentOS/AgentOS%20video.mp4" },
      ],
      screenshots: [
        { src: "/AgentOS/p-1.png", alt: "AgentOS screenshot 1 of 2" },
        { src: "/AgentOS/p-2.png", alt: "AgentOS screenshot 2 of 2" },
      ],
    },
  },
  {
    title: "Sahadat Portfolio",
    group: "Development",
    category: "Personal Portfolio / Developer Portfolio",
    description:
      "A personal developer portfolio designed to present Sahadat Hossain's technical skills, development journey, and software projects. The platform features a modern interactive interface with dedicated sections for personal introduction, technology stack, project showcases, professional experience, education, video CV, and contact opportunities.",
    highlights: [
      "Personal Developer Profile",
      "Technical Skills & Technology Stack",
      "Project Portfolio with Live Demo Links",
      "Development Journey & Education Timeline",
      "90-Second Video CV",
      "Resume & Hiring CTA",
      "Contact Form",
      "GitHub & LinkedIn Integration",
      "Responsive Dark-Themed Interface",
    ],
    liveUrl: "https://sahadat-portfolio.vercel.app/",
    accent: "cyan",
    initials: "SP",
    stack: [],
    media: {
      videos: [
        { label: "Portfolio Video", src: "/Portfolio/Portfolio%20video.mp4" },
      ],
      screenshots: [
        { src: "/Portfolio/p-1.png", alt: "Sahadat Portfolio screenshot 1 of 5" },
        { src: "/Portfolio/p-2.png", alt: "Sahadat Portfolio screenshot 2 of 5" },
        { src: "/Portfolio/p-3.png", alt: "Sahadat Portfolio screenshot 3 of 5" },
        { src: "/Portfolio/p-4.png", alt: "Sahadat Portfolio screenshot 4 of 5" },
        { src: "/Portfolio/p-5.png", alt: "Sahadat Portfolio screenshot 5 of 5" },
      ],
    },
  },
  {
    title: "AI Growth Agency",
    group: "Development",
    category: "Digital Growth Agency / AI Solutions",
    description:
      "AI Growth Agency helps businesses attract customers, convert opportunities, and automate business operations through modern digital solutions.",
    highlights: [
      "Customer Acquisition",
      "Opportunity Conversion",
      "Business Automation",
    ],
    liveUrl: "https://ai-growth-agency2.vercel.app/",
    accent: "cyan",
    initials: "AG",
    stack: [],
    media: {
      videos: [
        {
          label: "AI Agency Video",
          src: "/AI%20agency/AI%20agency%20video.mp4",
        },
        {
          label: "Screen Recording 2026-12-20 140205",
          src: "/AI%20agency/Screen%20Recording%202026-12-20%20140205.mp4",
        },
        {
          label: "Screen Recording 2026-12-20 140250",
          src: "/AI%20agency/Screen%20Recording%202026-12-20%20140250.mp4",
        },
      ],
      screenshots: [
        {
          src: "/AI%20agency/p-1.png",
          alt: "AI Growth Agency website screenshot 1 of 4",
        },
        {
          src: "/AI%20agency/p-2.png",
          alt: "AI Growth Agency website screenshot 2 of 4",
        },
        {
          src: "/AI%20agency/p-3.png",
          alt: "AI Growth Agency website screenshot 3 of 4",
        },
        {
          src: "/AI%20agency/p-4.png",
          alt: "AI Growth Agency website screenshot 4 of 4",
        },
      ],
    },
  },
];

const CLIENT_PROJECTS: Project[] = [
  {
    title: "Client Website",
    group: "Client",
    category: "Client Website",
    description:
      "A client website showcased with its supplied project video and screenshots.",
    highlights: [],
    accent: "blue",
    initials: "CW",
    stack: [],
    media: {
      videos: [
        {
          label: "Client Video",
          src: "/Client%20video/Client.mp4",
        },
      ],
      screenshots: [
        {
          src: "/Client%20video/p-1.png",
          alt: "Client Website screenshot 1 of 4",
        },
        {
          src: "/Client%20video/p-2.png",
          alt: "Client Website screenshot 2 of 4",
        },
        {
          src: "/Client%20video/p-3.png",
          alt: "Client Website screenshot 3 of 4",
        },
        {
          src: "/Client%20video/p-4.png",
          alt: "Client Website screenshot 4 of 4",
        },
      ],
    },
  },
];

const CONCEPT_PROJECTS: Project[] = [
  {
    title: "Aether Robotics Showcase",
    group: "Concept",
    category: "3D Product Experience",
    description:
      "Concept interactive launch site featuring a real-time WebGL hardware preview, guided specification layers, and an embedded enterprise demo funnel.",
    highlights: ["Three.js", "Next.js App Router", "Lead Routing"],
    accent: "cyan",
    initials: "AR",
    stack: ["Three.js", "Next.js App Router", "Lead Routing"],
  },
  {
    title: "PulseFlow B2B Funnel",
    group: "Concept",
    category: "Lead Generation & CRM Sync",
    description:
      "Concept qualification architecture connecting interactive scoping inputs directly to structured spreadsheet logging and instant team email alerts.",
    highlights: ["Form Validation", "Sheets & Email Sync", "Conversion UX"],
    accent: "violet",
    initials: "PF",
    stack: ["Form Validation", "Sheets & Email Sync", "Conversion UX"],
  },
  {
    title: "NexusOps Support Copilot",
    group: "Concept",
    category: "AI Workflow Automation",
    description:
      "Concept operations portal combining automated inquiry categorization, draft response generation, and CRM pipeline updates with manual approval.",
    highlights: ["AI Triage", "API Webhooks", "TypeScript"],
    accent: "fuchsia",
    initials: "NO",
    stack: ["AI Triage", "API Webhooks", "TypeScript"],
  },
];

const ALL_PROJECTS = [
  ...DEVELOPMENT_PROJECTS,
  ...CLIENT_PROJECTS,
  ...CONCEPT_PROJECTS,
];
const FEATURED_PROJECTS = DEVELOPMENT_PROJECTS.filter(
  (project): project is Project & { liveUrl: string } =>
    Boolean(project.liveUrl),
).slice(0, 3);

function accentClasses(accent: string): string {
  const map: Record<string, string> = {
    cyan: "from-cyan-500/25 via-blue-600/10",
    emerald: "from-emerald-500/25 via-teal-600/10",
    blue: "from-blue-500/25 via-indigo-600/10",
    amber: "from-amber-500/20 via-orange-600/10",
    violet: "from-violet-500/25 via-purple-600/10",
    fuchsia: "from-fuchsia-500/25 via-pink-600/10",
  };
  return map[accent] ?? map.cyan;
}

function featuredSummary(description: string): string {
  const sentenceEnd = description.indexOf(". ");
  return sentenceEnd === -1
    ? description
    : description.slice(0, sentenceEnd + 1);
}

export function ServiceHighlights() {
  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="scroll-reveal relative scroll-mt-24 overflow-hidden px-4 py-20 sm:px-6 lg:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-6 lg:grid-cols-[1fr_0.45fr] lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300">
              Core capabilities
            </p>
            <h2
              id="services-heading"
              className="mt-4 max-w-3xl text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-6xl"
            >
              One connected growth system.
            </h2>
          </div>
          <p className="max-w-md text-base leading-7 text-slate-300 lg:justify-self-end">
            Strategy, development, acquisition, and automation aligned around a
            clear business objective.
          </p>
        </div>

        <div className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.08] md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service, index) => (
            <article
              key={service.title}
              className="group min-h-[280px] bg-[#090d20]/95 p-7 transition hover:bg-[#0d1429] sm:p-8"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-[0.18em] text-slate-500">
                  0{index + 1}
                </span>
                <span className="h-px w-12 bg-gradient-to-r from-cyan-400/60 to-transparent" />
              </div>
              <h3 className="mt-8 text-xl font-semibold text-white">
                {service.title}
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                {service.description}
              </p>
              <p className="mt-6 border-t border-white/[0.08] pt-5 text-xs font-semibold leading-5 text-cyan-200">
                {service.result}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FeaturedProjectsSection() {
  return (
    <section
      id="featured-projects"
      aria-labelledby="featured-projects-heading"
      className="scroll-reveal relative isolate overflow-hidden border-y border-white/[0.06] bg-[#070b19] px-4 py-20 sm:px-6 lg:px-8 lg:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_18%_0%,rgba(34,211,238,0.08),transparent_38%),radial-gradient(ellipse_at_88%_100%,rgba(124,58,237,0.1),transparent_40%)]"
      />
      <div className="relative mx-auto max-w-7xl">
        <div className="grid gap-6 lg:grid-cols-[1fr_0.55fr] lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300">
              Work in progress
            </p>
            <h2
              id="featured-projects-heading"
              className="mt-4 text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-6xl"
            >
              Featured Projects
            </h2>
          </div>
          <p className="max-w-lg text-sm leading-7 text-slate-300 lg:justify-self-end sm:text-base">
            Three owned projects with existing live demos. Each is still in
            development; the complete index below includes eight owned
            projects, one client project, and three concepts.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {FEATURED_PROJECTS.map((project, index) => (
            <article
              key={project.title}
              className="group overflow-hidden rounded-3xl border border-white/[0.09] bg-[#090e20] transition-colors duration-300 hover:border-cyan-200/25 hover:bg-[#0b1228]"
            >
              <div
                className={`relative flex aspect-[16/10] items-center justify-center overflow-hidden bg-gradient-to-br ${accentClasses(project.accent)} to-[#030611]`}
              >
                <div
                  aria-hidden="true"
                  className="hero-grid absolute inset-0 opacity-20"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(255,255,255,0.09),transparent_44%)]"
                />
                <span
                  aria-hidden="true"
                  className="relative font-semibold tracking-[-0.08em] text-white/85 drop-shadow-[0_0_28px_rgba(103,232,249,0.25)] text-7xl sm:text-8xl"
                >
                  {project.initials}
                </span>
                <span className="absolute left-5 top-5 rounded-full border border-white/15 bg-[#050816]/65 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-300">
                  {String(index + 1).padStart(2, "0")} / 03
                </span>
                <span className="absolute bottom-4 right-4 rounded-full border border-white/15 bg-[#050816]/75 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-300">
                  Preview not supplied
                </span>
              </div>

              <div className="p-6 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="rounded-full border border-amber-300/25 bg-amber-300/[0.08] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.13em] text-amber-100">
                    In Development
                  </span>
                  <span className="text-xs font-medium text-slate-400">
                    {project.category}
                  </span>
                </div>
                <h3 className="mt-5 text-2xl font-semibold tracking-tight text-white">
                  {project.title}
                </h3>
                <p className="mt-3 min-h-[5.5rem] text-sm leading-7 text-slate-300">
                  {featuredSummary(project.description)}
                </p>
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 text-sm font-semibold text-white transition hover:border-cyan-200/40 hover:bg-cyan-200/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                >
                  View {project.title} live demo
                  <span aria-hidden="true">↗</span>
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PortfolioSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const [activeScreenshotIndex, setActiveScreenshotIndex] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const project = ALL_PROJECTS[activeIndex];
  const media = project.media;
  const currentVideo = media
    ? (media.videos[activeVideoIndex] ?? media.videos[0])
    : null;
  const currentScreenshot = media
    ? (media.screenshots[activeScreenshotIndex] ?? media.screenshots[0])
    : null;

  const selectProject = (index: number) => {
    setActiveIndex(index);
    setActiveVideoIndex(0);
    setActiveScreenshotIndex(0);
    setAnnouncement(
      `Project ${String(index + 1).padStart(2, "0")} of ${ALL_PROJECTS.length}: ${ALL_PROJECTS[index].title}`,
    );
  };
  const previous = () =>
    selectProject(
      (activeIndex - 1 + ALL_PROJECTS.length) % ALL_PROJECTS.length,
    );
  const next = () => selectProject((activeIndex + 1) % ALL_PROJECTS.length);

  const previousScreenshot = () => {
    if (!media) return;
    setActiveScreenshotIndex(
      (prev) =>
        (prev - 1 + media.screenshots.length) % media.screenshots.length,
    );
  };

  const nextScreenshot = () => {
    if (!media) return;
    setActiveScreenshotIndex((prev) => (prev + 1) % media.screenshots.length);
  };

  return (
    <section
      id="portfolio"
      aria-labelledby="portfolio-heading"
      className="scroll-reveal relative scroll-mt-24 overflow-hidden px-4 py-20 sm:px-6 lg:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-6 lg:grid-cols-[1fr_0.45fr] lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300">
              Complete project index
            </p>
            <h2
              id="portfolio-heading"
              className="mt-4 text-4xl font-semibold tracking-tight text-white sm:text-6xl"
            >
              All twelve projects, in one index.
            </h2>
          </div>
          <p className="max-w-md text-base leading-7 text-slate-300 lg:justify-self-end">
            Browse eight owned projects, one client project, and three
            concepts.
          </p>
        </div>
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {announcement}
        </p>

        <div className="mt-12 grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
          <aside
            aria-label="Project index"
            className="lg:sticky lg:top-24 lg:h-fit"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                Project index
              </p>
              <span className="text-xs text-slate-500">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {ALL_PROJECTS.length}
              </span>
            </div>
            <div className="mt-2 hidden lg:block">
              {ALL_PROJECTS.map((item, index) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => selectProject(index)}
                  aria-current={index === activeIndex ? "true" : undefined}
                  className={`flex w-full items-center gap-3 border-b border-white/[0.07] px-1 py-3 text-left text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${index === activeIndex ? "text-white" : "text-slate-400 hover:text-slate-200"}`}
                >
                  <span className="w-6 text-xs font-semibold text-cyan-300">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="line-clamp-2">{item.title}</span>
                </button>
              ))}
            </div>
            <label className="mt-4 block lg:hidden">
              <span className="sr-only">Select project</span>
              <select
                value={activeIndex}
                onChange={(event) => selectProject(Number(event.target.value))}
                className="min-h-12 w-full rounded-xl border border-white/10 bg-[#09101f] px-4 text-sm text-white outline-none focus:border-cyan-400"
              >
                {ALL_PROJECTS.map((item, index) => (
                  <option key={item.title} value={index}>
                    {String(index + 1).padStart(2, "0")} — {item.title}
                  </option>
                ))}
              </select>
            </label>
          </aside>

          <article className="min-w-0 overflow-hidden rounded-[2rem] border border-white/[0.09] bg-[#080d20]/95 shadow-[0_24px_70px_rgba(2,6,23,0.45)]">
            {media && currentVideo && currentScreenshot ? (
              <div
                key={`media-${project.title}`}
                className={`portfolio-project-transition relative border-b border-white/[0.08] bg-gradient-to-br ${accentClasses(project.accent)} to-[#050816] p-4 sm:p-6 lg:p-8`}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_14%,rgba(34,211,238,0.12),transparent_36%),radial-gradient(circle_at_12%_86%,rgba(16,185,129,0.1),transparent_36%)]"
                />
                <div className="relative grid gap-6 md:grid-cols-2 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
                  {/* Main Video Area */}
                  <div className="min-w-0">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-cyan-300"
                          aria-hidden="true"
                        />
                        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-200">
                          Project Video
                        </span>
                      </div>
                      <span className="rounded-full border border-cyan-300/25 bg-[#050816]/75 px-2.5 py-0.5 text-[11px] font-medium text-cyan-200">
                        {currentVideo.label}
                      </span>
                    </div>

                    <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/15 bg-[#030612] shadow-[0_20px_50px_rgba(2,6,23,0.65)]">
                      <video
                        key={currentVideo.src}
                        src={currentVideo.src}
                        controls
                        playsInline
                        preload="metadata"
                        aria-label={`${project.title} — ${currentVideo.label}`}
                        className="h-full w-full object-contain"
                      >
                        Your browser does not support HTML5 video playback.
                      </video>
                    </div>

                    {media.videos.length > 1 && (
                      <div
                        role="group"
                        aria-label={`${project.title} video switcher`}
                        className="mt-3 flex flex-wrap items-center gap-2"
                      >
                        {media.videos.map((video, index) => {
                          const isSelected = index === activeVideoIndex;
                          return (
                            <button
                              key={video.src}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => setActiveVideoIndex(index)}
                              className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${
                                isSelected
                                  ? "border-cyan-300/60 bg-cyan-400/15 text-white shadow-[0_0_20px_rgba(34,211,238,0.18)]"
                                  : "border-white/15 bg-[#050816]/70 text-slate-300 hover:border-white/30 hover:text-white"
                              }`}
                            >
                              <span className="text-[10px] tracking-[0.14em] text-cyan-300">
                                0{index + 1}
                              </span>
                              <span>{video.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Screenshot Carousel */}
                  <div className="min-w-0">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-200">
                        Screenshots
                      </span>
                      <div className="flex items-center gap-2">
                        <span
                          aria-live="polite"
                          className="text-xs font-medium text-slate-300"
                        >
                          {activeScreenshotIndex + 1} /{" "}
                          {media.screenshots.length}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={previousScreenshot}
                            aria-label="Previous screenshot"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#050816]/75 text-xs text-slate-200 transition hover:border-cyan-300/45 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                          >
                            ←
                          </button>
                          <button
                            type="button"
                            onClick={nextScreenshot}
                            aria-label="Next screenshot"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#050816]/75 text-xs text-slate-200 transition hover:border-cyan-300/45 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                          >
                            →
                          </button>
                        </div>
                      </div>
                    </div>

                    <div
                      key={currentScreenshot.src}
                      className="portfolio-project-transition relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/15 bg-[#040714] shadow-[0_18px_45px_rgba(2,6,23,0.6)]"
                    >
                      <Image
                        src={currentScreenshot.src}
                        alt={currentScreenshot.alt}
                        fill
                        sizes="(max-width: 767px) 100vw, (max-width: 1279px) 46vw, 390px"
                        className="object-contain"
                      />
                    </div>

                    <div
                      role="group"
                      aria-label={`${project.title} screenshot thumbnails`}
                      className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-7"
                    >
                      {media.screenshots.map((screenshot, index) => {
                        const isSelected = index === activeScreenshotIndex;
                        return (
                          <button
                            key={screenshot.src}
                            type="button"
                            aria-label={`View screenshot ${index + 1} of ${media.screenshots.length}`}
                            aria-current={isSelected ? "true" : undefined}
                            onClick={() => setActiveScreenshotIndex(index)}
                            className={`group relative aspect-[16/10] w-full overflow-hidden rounded-lg border bg-[#040714] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${
                              isSelected
                                ? "border-cyan-300 ring-2 ring-cyan-400/30"
                                : "border-white/15 opacity-70 hover:border-white/35 hover:opacity-100"
                            }`}
                          >
                            <Image
                              src={screenshot.src}
                              alt=""
                              fill
                              sizes="96px"
                              className="object-cover object-top"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div
                key={`preview-${project.title}`}
                className={`portfolio-project-transition relative flex aspect-[16/10] items-center justify-center overflow-hidden bg-gradient-to-br ${accentClasses(project.accent)} to-[#050816] sm:aspect-[16/8]`}
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[radial-gradient(circle_at_72%_24%,rgba(255,255,255,0.12),transparent_18%),linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[size:auto,48px_48px,48px_48px]"
                />
                <div className="relative w-[82%] rounded-2xl border border-white/10 bg-[#060a16]/75 p-4 shadow-[0_30px_90px_rgba(2,6,23,0.65)] backdrop-blur-md sm:w-[72%] sm:p-6">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                      Project media coming soon
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-xs font-bold text-white">
                      {project.initials}
                    </span>
                  </div>
                  <div className="mt-4 grid grid-cols-[1fr_0.38fr] gap-3">
                    <div className="flex h-24 items-end rounded-lg border border-white/[0.07] bg-white/[0.035] p-3">
                      <span className="text-xs font-medium text-slate-400">
                        {project.title}
                      </span>
                    </div>
                    <div className="h-24 rounded-lg border border-cyan-300/10 bg-cyan-300/[0.04]" />
                  </div>
                </div>
                <div className="absolute bottom-5 left-5 rounded-full border border-white/10 bg-[#050816]/80 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-300 backdrop-blur-md">
                  Project media coming soon
                </div>
              </div>
            )}

            <div
              key={`details-${project.title}`}
              className="portfolio-project-transition grid gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_0.42fr] lg:p-10"
            >
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-full border border-amber-400/25 bg-amber-400/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-amber-200">
                    {project.group === "Development"
                      ? "In Development"
                      : project.group === "Client"
                        ? "Client Project"
                        : "Concept Project"}
                  </span>
                  <span className="text-xs text-slate-500">
                    {String(activeIndex + 1).padStart(2, "0")} /{" "}
                    {ALL_PROJECTS.length}
                  </span>
                </div>
                <h3 className="mt-5 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  {project.title}
                </h3>
                <p className="mt-2 text-sm font-medium text-cyan-300">
                  {project.category}
                </p>
                <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300">
                  {project.description}
                </p>

                {project.highlights.length > 0 && (
                  <div className="mt-8">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                      Key highlights
                    </p>
                    <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                      {project.highlights.map((highlight) => (
                        <li
                          key={highlight}
                          className="border-l border-cyan-400/30 pl-3 text-sm leading-6 text-slate-300"
                        >
                          {highlight}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="border-t border-white/10 pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                  Technology
                </p>
                {project.stack.length > 0 ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {project.stack.map((item) => (
                      <span
                        key={item}
                        className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-slate-300"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 text-sm leading-6 text-slate-400">
                    Verified project stack not supplied.
                  </p>
                )}

                <div className="mt-8 flex flex-wrap gap-3">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center rounded-full bg-white px-5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                    >
                      Live Demo
                    </a>
                  )}
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center rounded-full border border-white/15 px-5 text-sm font-semibold text-white"
                    >
                      GitHub
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/[0.08] px-6 py-4 sm:px-8">
              <button
                type="button"
                onClick={previous}
                className="min-h-11 rounded-lg px-2 text-sm text-slate-300 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                ← Previous
              </button>
              <button
                type="button"
                onClick={next}
                className="min-h-11 rounded-lg px-2 text-sm text-slate-300 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                Next →
              </button>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

const PROCESS_STEPS = [
  [
    "01",
    "Discovery & Architecture",
    "We audit the offer, buyer journey, and existing tools to define the right web and automation architecture.",
  ],
  [
    "02",
    "Interface & Engineering",
    "We build responsive, accessible Next.js experiences with clear hierarchy and maintainable code.",
  ],
  [
    "03",
    "CRM & AI Wiring",
    "We connect capture flows to CRM, spreadsheets, notifications, and practical AI workflows.",
  ],
  [
    "04",
    "Verification & Launch",
    "We verify submissions, responsive behavior, accessibility states, and operational handoff.",
  ],
] as const;

export function ProcessSection() {
  return (
    <section
      id="process"
      aria-labelledby="process-heading"
      className="scroll-reveal relative scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300">
          How we work
        </p>
        <h2
          id="process-heading"
          className="mt-4 max-w-3xl text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-6xl"
        >
          From focused architecture to dependable launch.
        </h2>
        <ol className="mt-12 grid overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.08] sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS_STEPS.map(([step, title, description]) => (
            <li key={step} className="min-h-[260px] bg-[#090d20]/95 p-7 sm:p-8">
              <span className="text-xs font-semibold tracking-[0.18em] text-cyan-300">
                {step}
              </span>
              <h3 className="mt-8 text-xl font-semibold text-white">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                {description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function AboutSection() {
  const pillars = [
    [
      "Integrated growth",
      "Strategy, website, acquisition, and automation planned as one system.",
    ],
    [
      "Modern development",
      "Maintainable Next.js implementations with responsive, accessible interfaces.",
    ],
    [
      "Automation-focused",
      "Practical workflows that reduce manual handoffs and improve consistency.",
    ],
    [
      "Continuous improvement",
      "Clear measurement and thoughtful iteration based on real usage.",
    ],
  ] as const;

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="scroll-reveal relative scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8 lg:py-28"
    >
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-violet-300">
            About the agency
          </p>
          <h2
            id="about-heading"
            className="mt-4 text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-6xl"
          >
            Engineering credibility into every digital touchpoint.
          </h2>
          <p className="mt-6 max-w-xl text-base leading-8 text-slate-300">
            AI Growth Agency bridges premium visual storytelling with dependable
            business infrastructure. We design each engagement around the
            complete journey—from first impression, to qualified inquiry, to a
            more efficient internal workflow.
          </p>
          <a
            href="#contact"
            className="mt-8 inline-flex min-h-12 items-center rounded-full bg-white px-6 text-sm font-semibold text-slate-950 transition hover:bg-cyan-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            Discuss your project
          </a>
        </div>
        <div className="grid gap-px overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.08] sm:grid-cols-2">
          {pillars.map(([title, body], index) => (
            <div key={title} className="min-h-[190px] bg-[#090d20]/95 p-6">
              <span className="text-[10px] font-semibold tracking-[0.18em] text-slate-500">
                0{index + 1}
              </span>
              <h3 className="mt-5 text-base font-semibold text-white">
                {title}
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-300">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#030612] px-4 pt-14 sm:px-6 lg:px-8 lg:pt-16">
      <div className="mx-auto grid max-w-7xl gap-10 pb-12 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <a href="#home" className="text-xl font-semibold text-white">
            AI Growth <span className="text-cyan-300">Agency</span>
          </a>
          <p className="mt-3 max-w-md text-sm leading-6 text-slate-400">
            Premium websites, lead-generation systems, and AI business
            automation.
          </p>
        </div>
        <nav aria-label="Footer navigation">
          <ul className="flex flex-wrap gap-6 text-sm text-slate-300">
            {[
              "Home",
              "Services",
              "Portfolio",
              "Process",
              "About",
              "Contact",
            ].map((label) => (
              <li key={label}>
                <a
                  href={`#${label.toLowerCase()}`}
                  className="hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                >
                  {label}
                </a>
              </li>
            ))}
            <li>
              <a
                href="/admin/login"
                className="hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                Admin Login
              </a>
            </li>
          </ul>
        </nav>
      </div>
      <div className="mx-auto flex max-w-7xl border-t border-white/[0.08] py-6 text-xs text-slate-500">
        © AI Growth Agency
      </div>
    </footer>
  );
}
