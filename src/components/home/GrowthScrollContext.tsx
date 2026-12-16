"use client";

import { createContext, useContext } from "react";

export interface GrowthScrollData {
  progress: number;
  reducedMotion?: boolean;
}

export interface GrowthScrollRef {
  current: GrowthScrollData;
}

const FALLBACK_SCROLL_REF: GrowthScrollRef = {
  current: { progress: 0, reducedMotion: false },
};

export const GrowthScrollContext = createContext<GrowthScrollRef | null>(null);

export function useGrowthScrollRef(): GrowthScrollRef {
  const ctx = useContext(GrowthScrollContext);
  return ctx ?? FALLBACK_SCROLL_REF;
}
