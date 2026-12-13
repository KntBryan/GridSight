"use client";

import * as React from "react";
import { AnimatePresence, LazyMotion, MotionConfig, domMax, m } from "framer-motion";

export const MOTION_DURATION = {
  fast: 0.14,
  base: 0.22,
  slow: 0.38,
} as const;

export const MOTION_EASE = {
  enter: [0.16, 1, 0.3, 1] as const,
  exit: [0.4, 0, 1, 1] as const,
  spring: [0.22, 1.2, 0.36, 1] as const,
};

/**
 * Provides tree-shaken Framer Motion features (`domMax` for exit + layout)
 * while respecting `prefers-reduced-motion` across all child animations.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}

export { AnimatePresence, m };
