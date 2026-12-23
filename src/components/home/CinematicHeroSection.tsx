export function CinematicHeroSection() {
  return (
    <div className="relative isolate min-h-[680px] overflow-hidden px-4 pb-16 pt-28 sm:px-6 sm:pb-20 sm:pt-32 lg:min-h-[760px] lg:px-8 lg:pt-36">
      {/* Layered Deep Space Atmosphere */}
      <div
        aria-hidden="true"
        className="hero-space-backdrop absolute inset-0 -z-30"
      />
      <div
        aria-hidden="true"
        className="hero-nebula absolute inset-[-12%] -z-20"
      />
      <div
        aria-hidden="true"
        className="hero-starfield absolute inset-0 -z-10"
      />
      <div
        aria-hidden="true"
        className="hero-starfield-twinkle absolute inset-0 -z-10"
      />
      <div
        aria-hidden="true"
        className="hero-vignette absolute inset-0 -z-10"
      />
      <div
        aria-hidden="true"
        className="hero-grid absolute inset-0 -z-10 opacity-25"
      />

      {/* Ambient Celestial Accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-16 -z-10 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.16),rgba(139,92,246,0.08)_48%,transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 bottom-12 -z-10 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(99,102,241,0.15),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="absolute left-[8%] top-28 h-1.5 w-1.5 rounded-full bg-cyan-100 shadow-[0_0_18px_rgba(165,243,252,0.9)]"
      />
      <div
        aria-hidden="true"
        className="absolute right-[12%] top-44 h-1 w-1 rounded-full bg-violet-200 shadow-[0_0_14px_rgba(221,214,254,0.85)]"
      />

      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
        {/* Editorial Hero Copy */}
        <div>
          <div className="motion-blur-reveal inline-flex items-center gap-2.5 rounded-full border border-cyan-300/25 bg-cyan-300/[0.07] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-cyan-200 shadow-[0_0_24px_rgba(34,211,238,0.12)] backdrop-blur-md">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_10px_rgba(103,232,249,0.95)]"
            />
            Digital growth systems
          </div>

          <h1
            id="hero-heading"
            className="mt-7 max-w-4xl text-[clamp(2.6rem,7.6vw,7.1rem)] font-semibold leading-[0.94] tracking-[-0.06em] text-white"
          >
            <span className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
              <span className="motion-text-reveal motion-delay-100 block">
                Engineering
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.1em] -mb-[0.1em]">
              <span className="motion-text-reveal motion-delay-200 block">
                <span className="motion-gradient-text">Digital Growth.</span>
              </span>
            </span>
          </h1>

          <p className="motion-fade-up motion-delay-300 mt-7 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
            AI Growth Agency builds premium digital experiences, lead-generation
            systems, and intelligent automation to help businesses attract,
            convert, and operate more effectively.
          </p>

          <div className="motion-fade-up motion-delay-400 mt-9 flex flex-wrap gap-3.5">
            <a
              href="#portfolio"
              className="motion-btn group inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-slate-950 shadow-[0_0_28px_rgba(255,255,255,0.14)] hover:bg-cyan-100 hover:shadow-[0_0_34px_rgba(34,211,238,0.34)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050816]"
            >
              <span>Explore our work</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="h-4 w-4 text-slate-800 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none"
              >
                <path
                  fillRule="evenodd"
                  d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z"
                  clipRule="evenodd"
                />
              </svg>
            </a>
            <a
              href="#contact"
              className="motion-btn group inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-6 text-sm font-semibold text-white backdrop-blur-md hover:border-cyan-300/50 hover:bg-white/[0.1] hover:shadow-[0_0_28px_rgba(34,211,238,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050816]"
            >
              <span>Start a conversation</span>
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-cyan-300/80 transition-transform duration-300 group-hover:scale-125 motion-reduce:transition-none"
              />
            </a>
          </div>

          <div className="motion-fade-in motion-delay-400 mt-10 flex items-center gap-3 text-xs font-medium uppercase tracking-[0.16em] text-slate-400">
            <span className="h-px w-10 bg-gradient-to-r from-cyan-300/70 to-violet-400/50" />
            Attract &nbsp;·&nbsp; Convert &nbsp;·&nbsp; Automate
          </div>
        </div>

        {/* Growth Engine Visual */}
        <div
          aria-label="The AI Growth Agency growth engine"
          className="motion-blur-reveal motion-delay-200 relative mx-auto h-[410px] w-full max-w-[520px] sm:h-[500px]"
        >
          {/* Ambient Orbital Halo */}
          <div
            aria-hidden="true"
            className="absolute inset-[10%] rounded-full bg-[radial-gradient(circle,rgba(34,211,238,0.2),rgba(99,102,241,0.14)_44%,transparent_74%)] blur-2xl"
          />
          <div
            aria-hidden="true"
            className="absolute inset-[7%] rounded-full border border-cyan-200/20 shadow-[0_0_30px_rgba(34,211,238,0.08)] [transform:rotate(-12deg)_scaleY(0.62)]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-[13%] rounded-full border border-dashed border-violet-300/25 [transform:rotate(18deg)_scaleY(0.58)]"
          />
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.2),rgba(139,92,246,0.12)_46%,transparent_70%)] blur-xl"
          />

          {/* Orbital Node Accents */}
          <div
            aria-hidden="true"
            className="absolute left-[14%] top-[24%] h-2 w-2 rounded-full bg-cyan-300/80 shadow-[0_0_14px_rgba(34,211,238,0.9)]"
          />
          <div
            aria-hidden="true"
            className="absolute bottom-[20%] right-[12%] h-2 w-2 rounded-full bg-violet-300/80 shadow-[0_0_14px_rgba(167,139,250,0.9)]"
          />

          {/* Staggered 2x2 Engine Matrix */}
          <div className="absolute left-1/2 top-1/2 grid h-[272px] w-[272px] -translate-x-1/2 -translate-y-1/2 grid-cols-2 gap-3 min-[375px]:h-[296px] min-[375px]:w-[296px] sm:h-[344px] sm:w-[344px] sm:gap-3.5">
            {/* 01 ATTRACT */}
            <div className="motion-float-slow motion-card motion-border-glow group relative flex flex-col justify-between rounded-[1.85rem] border border-cyan-300/25 bg-[linear-gradient(155deg,rgba(34,211,238,0.13),rgba(10,18,40,0.78))] p-4 shadow-[0_14px_34px_rgba(2,6,23,0.45),0_0_26px_rgba(34,211,238,0.1),inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-md hover:border-cyan-300/50 hover:shadow-[0_18px_40px_rgba(2,6,23,0.55),0_0_34px_rgba(34,211,238,0.22)] sm:rounded-[2rem] sm:p-5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold tracking-[0.2em] text-cyan-300">
                  01
                </span>
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-cyan-300/80 transition-transform duration-300 group-hover:scale-125 motion-reduce:transition-none"
                />
              </div>
              <div>
                <p className="text-lg font-semibold tracking-tight text-white sm:text-xl">
                  ATTRACT
                </p>
                <p className="mt-1.5 text-xs leading-5 text-slate-300">
                  Premium websites
                </p>
              </div>
            </div>

            {/* 02 CONVERT */}
            <div className="motion-float-alt motion-card motion-border-glow group relative mt-8 flex flex-col justify-between rounded-[1.85rem] border border-violet-300/25 bg-[linear-gradient(155deg,rgba(139,92,246,0.14),rgba(12,16,42,0.8))] p-4 shadow-[0_14px_34px_rgba(2,6,23,0.45),0_0_26px_rgba(139,92,246,0.12),inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-md hover:border-violet-300/50 hover:shadow-[0_18px_40px_rgba(2,6,23,0.55),0_0_34px_rgba(139,92,246,0.24)] sm:mt-10 sm:rounded-[2rem] sm:p-5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold tracking-[0.2em] text-violet-300">
                  02
                </span>
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-violet-300/80 transition-transform duration-300 group-hover:scale-125 motion-reduce:transition-none"
                />
              </div>
              <div>
                <p className="text-lg font-semibold tracking-tight text-white sm:text-xl">
                  CONVERT
                </p>
                <p className="mt-1.5 text-xs leading-5 text-slate-300">
                  Lead systems
                </p>
              </div>
            </div>

            {/* 03 AUTOMATE */}
            <div className="motion-float-alt motion-card motion-border-glow group relative -mt-6 flex flex-col justify-between rounded-[1.85rem] border border-blue-300/25 bg-[linear-gradient(155deg,rgba(59,130,246,0.14),rgba(10,18,42,0.8))] p-4 shadow-[0_14px_34px_rgba(2,6,23,0.45),0_0_26px_rgba(59,130,246,0.12),inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-md hover:border-blue-300/50 hover:shadow-[0_18px_40px_rgba(2,6,23,0.55),0_0_34px_rgba(59,130,246,0.24)] sm:-mt-7 sm:rounded-[2rem] sm:p-5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold tracking-[0.2em] text-blue-300">
                  03
                </span>
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-blue-300/80 transition-transform duration-300 group-hover:scale-125 motion-reduce:transition-none"
                />
              </div>
              <div>
                <p className="text-lg font-semibold tracking-tight text-white sm:text-xl">
                  AUTOMATE
                </p>
                <p className="mt-1.5 text-xs leading-5 text-slate-300">
                  AI and CRM
                </p>
              </div>
            </div>

            {/* Core Growth Engine Hub */}
            <div className="mt-2 flex items-center justify-center rounded-full border border-white/15 bg-white/[0.04] p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-sm sm:mt-3">
              <div className="motion-core-pulse flex h-24 w-24 items-center justify-center rounded-full border border-cyan-300/25 bg-[radial-gradient(circle_at_30%_25%,rgba(34,211,238,0.18),rgba(8,13,32,0.96)_68%)] text-center text-[11px] font-semibold uppercase leading-5 tracking-[0.14em] text-slate-100 sm:h-28 sm:w-28 sm:text-xs">
                Growth
                <br />
                Engine
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
