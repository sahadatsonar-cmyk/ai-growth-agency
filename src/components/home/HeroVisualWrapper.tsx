"use client";

import React, { Component, ReactNode } from "react";
import SceneLoader from "@/components/3d/SceneLoader";

interface SceneErrorBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}

interface SceneErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<
  SceneErrorBoundaryProps,
  SceneErrorBoundaryState
> {
  constructor(props: SceneErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): SceneErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function StaticCubeFallback() {
  return (
    <div
      role="img"
      aria-label="Iridescent 3D glass cube visual representation"
      className="relative flex h-full w-full items-center justify-center"
    >
      <div className="relative flex h-56 w-56 items-center justify-center sm:h-64 sm:w-64">
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-3xl border border-cyan-300/40 bg-gradient-to-br from-cyan-400/20 via-indigo-500/15 to-fuchsia-500/25 shadow-[0_0_60px_rgba(34,211,238,0.25),inset_0_0_30px_rgba(217,70,239,0.2)] backdrop-blur-xl [transform:rotateX(16deg)_rotateY(-22deg)]"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 180 180"
          className="relative h-44 w-44 drop-shadow-[0_0_28px_rgba(34,211,238,0.45)]"
          fill="none"
        >
          <defs>
            <linearGradient
              id="fallbackCubeEdge"
              x1="20"
              y1="20"
              x2="160"
              y2="160"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#22D3EE" />
              <stop offset="0.5" stopColor="#818CF8" />
              <stop offset="1" stopColor="#E879F9" />
            </linearGradient>
          </defs>
          <polygon
            points="90,18 154,54 154,126 90,162 26,126 26,54"
            stroke="url(#fallbackCubeEdge)"
            strokeWidth="2.5"
            fill="rgba(34,211,238,0.06)"
          />
          <polyline
            points="26,54 90,90 154,54"
            stroke="url(#fallbackCubeEdge)"
            strokeWidth="2"
          />
          <line
            x1="90"
            y1="90"
            x2="90"
            y2="162"
            stroke="url(#fallbackCubeEdge)"
            strokeWidth="2"
          />
          <path
            d="M90 58L66 112H80L90 88L100 112H114L90 58Z"
            fill="url(#fallbackCubeEdge)"
          />
        </svg>
      </div>
    </div>
  );
}

export function HeroVisualWrapper() {
  return (
    <div className="relative mx-auto flex h-[460px] min-h-[460px] w-full max-w-[540px] items-center justify-center">
      {/* Ambient radial lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.22)_0%,rgba(99,102,241,0.16)_38%,rgba(217,70,239,0.12)_60%,transparent_75%)] blur-2xl"
      />

      {/* Orbital rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-[74%] w-[92%] rounded-full border border-cyan-400/25 [transform:rotate(-16deg)_scaleY(0.42)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-[74%] w-[92%] rounded-full border border-fuchsia-400/20 [transform:rotate(14deg)_scaleY(0.38)]"
      />

      {/* Glowing pedestal base */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-5 h-16 w-[76%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(34,211,238,0.35)_0%,rgba(168,85,247,0.22)_45%,transparent_75%)] blur-md"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-7 h-10 w-[62%] rounded-full border border-cyan-300/35 shadow-[0_0_32px_rgba(34,211,238,0.35)] [transform:perspective(500px)_rotateX(72deg)]"
      />

      {/* Existing 3D SceneLoader protected by ErrorBoundary */}
      <div className="relative z-10 h-full w-full">
        <SceneErrorBoundary fallback={<StaticCubeFallback />}>
          <SceneLoader />
        </SceneErrorBoundary>
      </div>
    </div>
  );
}
