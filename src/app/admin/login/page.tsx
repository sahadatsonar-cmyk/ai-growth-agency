"use client";

import { useRouter } from "next/navigation";
import React, { useState, FormEvent } from "react";

export default function AdminLoginPage() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Card spotlight tracking
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ password }),
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || "Login failed. Please try again.");
        return;
      }

      setPassword("");
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#070B14] px-5 py-12 text-white selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Smooth Motion & Graphics Keyframes */}
      <style>{`
        @keyframes fadeUp {
          0% {
            opacity: 0;
            transform: translateY(20px) scale(0.985);
            filter: blur(6px);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
            filter: blur(0px);
          }
        }
        @keyframes floatOrb1 {
          0%, 100% { transform: translate(0px, 0px) scale(1); }
          50% { transform: translate(26px, -20px) scale(1.06); }
        }
        @keyframes floatOrb2 {
          0%, 100% { transform: translate(0px, 0px) scale(1); }
          50% { transform: translate(-24px, 22px) scale(1.08); }
        }
        @keyframes shakeAlert {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-5px); }
          40% { transform: translateX(5px); }
          60% { transform: translateX(-3px); }
          80% { transform: translateX(3px); }
        }
        .animate-fade-up {
          opacity: 0;
          animation: fadeUp 0.75s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .delay-100 { animation-delay: 100ms; }
        .delay-200 { animation-delay: 200ms; }
        .delay-300 { animation-delay: 300ms; }
        .animate-orb-1 { animation: floatOrb1 13s ease-in-out infinite; }
        .animate-orb-2 { animation: floatOrb2 16s ease-in-out infinite; }
        .animate-shake { animation: shakeAlert 0.4s ease-in-out; }

        @media (prefers-reduced-motion: reduce) {
          .animate-fade-up,
          .animate-orb-1,
          .animate-orb-2,
          .animate-shake {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
            filter: none !important;
          }
        }
      `}</style>

      {/* Ambient Animated Background Orbs & Cyber Grid */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="animate-orb-1 absolute -left-28 -top-28 h-[380px] w-[380px] rounded-full bg-cyan-500/15 blur-[120px]" />
        <div className="animate-orb-2 absolute -bottom-28 -right-28 h-[420px] w-[420px] rounded-full bg-indigo-600/15 blur-[130px]" />
        <div className="absolute left-1/2 top-1/3 h-[260px] w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400/[0.06] blur-[100px]" />

        <div
          className="absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
            maskImage:
              "radial-gradient(circle at 50% 45%, black 25%, transparent 75%)",
            WebkitMaskImage:
              "radial-gradient(circle at 50% 45%, black 25%, transparent 75%)",
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Top Brand & Title */}
        <div className="animate-fade-up delay-100 mb-8 text-center">
          <div className="relative mx-auto mb-5 inline-flex h-16 w-16 items-center justify-center">
            {/* Soft Pulse Aura */}
            <span className="absolute inset-0 animate-ping rounded-2xl bg-cyan-400/20 [animation-duration:3s]" />
            <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/30 bg-gradient-to-br from-cyan-400/20 via-cyan-500/10 to-indigo-500/20 shadow-[0_0_30px_-5px_rgba(34,211,238,0.35)] backdrop-blur-md">
              <span className="bg-gradient-to-br from-cyan-300 to-white bg-clip-text text-2xl font-bold tracking-tight text-transparent">
                AI
              </span>
            </div>
          </div>

          <h1 className="bg-gradient-to-r from-white via-white to-cyan-200/80 bg-clip-text text-3xl font-bold tracking-tight text-transparent">
            Admin Login
          </h1>

          <p className="mt-2.5 text-sm text-gray-400">
            AI Growth Agency Management Portal
          </p>
        </div>

        {/* Glassmorphic Login Card */}
        <div
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="animate-fade-up delay-200 relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-7 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.75)] backdrop-blur-xl transition-colors duration-500 hover:border-white/15"
        >
          {/* Cursor Spotlight */}
          <div
            className="pointer-events-none absolute -inset-px transition-opacity duration-500"
            style={{
              opacity: isHovered ? 1 : 0,
              background: `radial-gradient(360px circle at ${mousePos.x}px ${mousePos.y}px, rgba(34, 211, 238, 0.12), transparent 65%)`,
            }}
          />

          {/* Top Glass Edge Highlight */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/40 to-transparent" />

          <div className="relative z-10">
            <div className="mb-7 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-white">
                  Welcome Back
                </h2>
                <p className="mt-1.5 text-sm text-gray-400">
                  Enter your admin password to continue.
                </p>
              </div>

              {/* Security Badge Graphic */}
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Secured
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-2 block text-sm font-medium text-gray-300"
                >
                  Admin Password
                </label>

                <div className="group relative">
                  {/* Left Lock Icon */}
                  <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-500 transition-colors duration-300 group-focus-within:text-cyan-400">
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <rect x="3" y="11" width="18" height="11" rx="2" />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M7 11V7a5 5 0 0110 0v4"
                      />
                    </svg>
                  </span>

                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your admin password"
                    autoComplete="current-password"
                    required
                    maxLength={256}
                    className="w-full rounded-xl border border-white/10 bg-[#070B14]/80 py-3 pl-10 pr-11 text-sm text-white placeholder-gray-500 outline-none transition-all duration-300 focus:border-cyan-400/70 focus:bg-[#070B14] focus:shadow-[0_0_0_4px_rgba(34,211,238,0.1)]"
                  />

                  {/* Show/Hide Password Toggle */}
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-gray-500 transition-colors duration-200 hover:text-gray-200"
                  >
                    {showPassword ? (
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"
                        />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"
                        />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="animate-shake flex items-center gap-2.5 rounded-xl border border-red-400/25 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300"
                >
                  <svg
                    className="h-4 w-4 shrink-0 text-red-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div
                  role="status"
                  className="flex items-center gap-2.5 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3.5 py-2.5 text-sm text-emerald-300"
                >
                  <svg
                    className="h-4 w-4 shrink-0 text-emerald-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M20 6L9 17l-5-5"
                    />
                  </svg>
                  <span>{success}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !password}
                className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-cyan-400 to-sky-400 py-3 text-sm font-bold text-[#070B14] shadow-[0_8px_25px_-6px_rgba(34,211,238,0.45)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:from-cyan-300 hover:to-sky-300 hover:shadow-[0_12px_30px_-6px_rgba(34,211,238,0.6)] active:translate-y-0 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:translate-y-0"
              >
                {/* Hover Shimmer Sweep */}
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full group-disabled:hidden" />

                {loading ? (
                  <>
                    <svg
                      className="h-4 w-4 animate-spin text-[#070B14]"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="9"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      />
                      <path
                        className="opacity-90"
                        fill="currentColor"
                        d="M12 3a9 9 0 019 9h-2.5A6.5 6.5 0 0012 5.5V3z"
                      />
                    </svg>
                    <span>Signing In...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <span className="transition-transform duration-300 group-hover:translate-x-1">
                      →
                    </span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        <p className="animate-fade-up delay-300 mt-7 text-center text-xs text-gray-500">
          © 2026 AI Growth Agency. All rights reserved.
        </p>
      </div>
    </main>
  );
}
