/**
 * Centralized motion tokens and strict property ownership boundaries.
 *
 * Ownership map:
 * - GSAP + ScrollTrigger: hero entrance, `.scroll-rail`, section masked text reveals,
 *   `.blade-in` wipes, `.about-photo img` & `.project-art img` scrub parallax,
 *   `.journey-progress` spine scrub, and `.orbit` reticle quickTo parallax.
 * - Motion for React: `Nav` layout FLIP, mobile drawer, `Skills` shared-layout
 *   active rail (`layoutId`) & panel swap, `Projects` expandable `.notes` drawer.
 * - Three.js / R3F: `PortraitScene` GLSL combustion shader, `Steel` PBR katana.
 * - Lenis: smooth wheel scroll driven by `gsap.ticker` (`lagSmoothing(0)`).
 */

export const EASE = {
  out: [0.23, 1, 0.32, 1] as const,
  inOut: [0.77, 0, 0.175, 1] as const,
  gsapOut: "power3.out",
  gsapExpo: "expo.out",
  gsapHeavy: "power4.out",
} as const;

export const DURATION = {
  micro: 0.16,
  ui: 0.28,
  reveal: 0.85,
  cinematic: 1.05,
} as const;

export const SPRING = {
  nav: { type: "spring", visualDuration: 0.55, bounce: 0.18 } as const,
  ui: { type: "spring", stiffness: 380, damping: 32 } as const,
  soft: { type: "spring", stiffness: 260, damping: 28 } as const,
} as const;
