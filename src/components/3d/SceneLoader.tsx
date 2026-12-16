"use client";

import dynamic from "next/dynamic";

const HeroScene = dynamic(() => import("./HeroScene"), {
  ssr: false,
  loading: () => (
    <div className="h-[420px] w-full flex items-center justify-center text-cyan-400">
      Loading 3D Experience...
    </div>
  ),
});

export default function SceneLoader() {
  return <HeroScene />;
}
