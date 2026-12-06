import { Code2, Layers3, Orbit } from "lucide-react";

export const NAV_SECTIONS = [
  "Home",
  "About",
  "Skills",
  "Projects",
  "Journey",
] as const;

export const PROFILE_URL = "https://github.com/Laykimhoung";

export const ABOUT_META = [
  { label: "Alias", value: "Xakuraii" },
  { label: "Craft", value: "UI, Motion & WebGL" },
  { label: "Profile", value: "@Laykimhoung" },
] as const;

export const TOOLKIT_SYSTEMS = [
  {
    name: "Interface",
    icon: Code2,
    stack: "React · TypeScript · Tailwind CSS",
    tags: ["React", "TypeScript", "Tailwind CSS"],
    detail:
      "Responsive layouts, keyboard controls and a navigation bar that changes shape as you scroll.",
  },
  {
    name: "Motion",
    icon: Orbit,
    stack: "GSAP · Lenis · Motion",
    tags: ["GSAP", "Lenis", "Motion"],
    detail:
      "Scroll-linked sequences, interruptible gestures and timing that follows the movement of the page.",
  },
  {
    name: "Graphics",
    icon: Layers3,
    stack: "Three.js · React Three Fiber · GLSL",
    tags: ["Three.js", "React Three Fiber", "GLSL"],
    detail:
      "Layered portraits, procedural combustion and light moving across a sculpted steel surface.",
  },
] as const;

export const JOURNEY_MILESTONES = [
  {
    title: "Identity",
    description:
      "A red dragon crest and a formal portrait established the two sides of Xakuraii.",
  },
  {
    title: "Transformation",
    description:
      "Matching portraits made it possible to reveal the armor around the same face.",
  },
  {
    title: "Interaction",
    description:
      "The burn, the glass navigation and the steel study brought that identity into the browser.",
  },
] as const;
