import ContactForm from "@/components/ContactForm";
import { Navbar } from "@/components/home/Navbar";
import { CinematicHeroSection } from "@/components/home/CinematicHeroSection";
import {
  ServiceHighlights,
  FeaturedProjectsSection,
  PortfolioSection,
  ProcessSection,
  AboutSection,
  Footer,
} from "@/components/home/AgencySections";

const HERO_CAPABILITY_STRIP = [
  { index: "01", label: "Website Development", detail: "Premium responsive experiences" },
  { index: "02", label: "Lead Generation", detail: "Qualified acquisition systems" },
  { index: "03", label: "AI Automation", detail: "Operational workflows with AI" },
  { index: "04", label: "CRM Integration", detail: "Connected revenue infrastructure" },
];

export default function HomePage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-[#050816] text-slate-100 selection:bg-cyan-300/30 selection:text-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-cyan-500 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-950"
      >
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content" className="relative" tabIndex={-1}>
        {/* Global ambient background treatment */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(circle_at_12%_18%,rgba(34,211,238,0.08),transparent_32%),radial-gradient(circle_at_88%_22%,rgba(124,58,237,0.07),transparent_34%),linear-gradient(180deg,#050816_0%,#070a1a_55%,#050816_100%)]"
        />

        {/* Cinematic 2D Hero Section */}
        <section id="home" aria-labelledby="hero-heading" className="relative">
          <CinematicHeroSection />

          {/* Capability strip */}
          <div className="relative px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pb-20">
            <div className="mx-auto max-w-7xl">
              <div className="grid overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.025] shadow-[0_24px_80px_rgba(2,6,23,0.24)] backdrop-blur-sm sm:grid-cols-2 lg:grid-cols-4">
                {HERO_CAPABILITY_STRIP.map((item) => (
                  <div
                    key={item.label}
                    className="group border-b border-white/[0.07] px-5 py-5 last:border-b-0 sm:[&:nth-child(2)]:border-r-0 sm:[&:nth-child(odd)]:border-r lg:border-b-0 lg:border-r lg:last:border-r-0"
                  >
                    <div className="flex items-start gap-4">
                      <span className="text-xs font-semibold tracking-[0.18em] text-cyan-300/70">{item.index}</span>
                      <div>
                        <p className="text-sm font-semibold text-white">{item.label}</p>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{item.detail}</p>
                      </div>
                    </div>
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

        <section aria-label="Growth engine" className="scroll-reveal px-4 pb-12 sm:px-6 lg:px-8 lg:pb-16">
          <div className="mx-auto grid max-w-7xl overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.025] md:grid-cols-3">
            {[
              ["01", "ATTRACT", "Premium website development", "Build a clear, credible first impression."],
              ["02", "CONVERT", "Lead generation and paid media", "Turn qualified attention into actionable inquiries."],
              ["03", "AUTOMATE", "AI automation and CRM systems", "Connect follow-up and internal operations."],
            ].map(([index, label, title, description], position) => (
              <article key={label} className={`p-7 sm:p-8 ${position < 2 ? "border-b border-white/[0.08] md:border-b-0 md:border-r" : ""}`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-[0.18em] text-cyan-300">{index}</span>
                  <span className="text-[10px] font-bold tracking-[0.18em] text-slate-500">{label}</span>
                </div>
                <h2 className="mt-7 text-xl font-semibold text-white">{title}</h2>
                <p className="mt-3 text-sm leading-7 text-slate-400">{description}</p>
              </article>
            ))}
          </div>
        </section>

        <ServiceHighlights />
        <FeaturedProjectsSection />
        <PortfolioSection />
        <ProcessSection />
        <AboutSection />

        {/* Existing ContactForm Section */}
        <section
          id="contact"
          aria-labelledby="contact-heading"
          className="scroll-reveal relative scroll-mt-24 overflow-hidden px-4 py-20 sm:px-6 lg:px-8 lg:py-28"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/[0.06] blur-[100px]"
          />
          <div className="relative mx-auto grid max-w-7xl overflow-hidden rounded-[2rem] border border-white/[0.09] bg-[linear-gradient(145deg,rgba(12,18,43,0.96),rgba(7,10,26,0.98))] shadow-[0_30px_100px_rgba(2,6,23,0.38)] lg:grid-cols-[0.82fr_1.18fr]">
            <div className="flex flex-col justify-between border-b border-white/[0.08] p-7 sm:p-10 lg:border-b-0 lg:border-r lg:p-12">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300">
                  Start a Conversation
                </p>
                <h2
                  id="contact-heading"
                  className="mt-4 max-w-lg text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl"
                >
                  Build the growth system your next stage demands.
                </h2>
                <p className="mt-5 max-w-md text-sm leading-7 text-slate-300 sm:text-base">
                  Tell us what you are building, converting, or automating. We
                  will map the fastest credible path from idea to launch.
                </p>
              </div>
              <div className="mt-10 grid grid-cols-3 gap-3 border-t border-white/[0.08] pt-6">
                {["Attract", "Convert", "Automate"].map((value) => (
                  <div key={value}>
                    <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">{value}</span>
                    <span className="mt-2 block h-px w-8 bg-gradient-to-r from-cyan-400 to-fuchsia-400" />
                  </div>
                ))}
              </div>
            </div>
            <div className="p-7 sm:p-10 lg:p-12">
              <ContactForm />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
