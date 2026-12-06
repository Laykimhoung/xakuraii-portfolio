import { useEffect, useRef, useState, type RefObject } from "react";
import gsap from "gsap";
export function useVisible() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, set] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    let hit = false;
    const update = () => set(hit && !document.hidden);
    const io = new IntersectionObserver(([e]) => {
      hit = e.isIntersecting;
      update();
    });
    io.observe(node);
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return { ref, active };
}
export function useStill() {
  const [pref, setPref] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [paused, setPaused] = useState(
    () => localStorage.getItem("xaku-pause") === "yes",
  );
  useEffect(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setPref(m.matches);
    m.addEventListener("change", change);
    return () => m.removeEventListener("change", change);
  }, []);
  return {
    still: paused || pref,
    pref,
    paused,
    toggle: () => {
      localStorage.setItem("xaku-pause", paused ? "no" : "yes");
      setPaused(!paused);
    },
  };
}

let webGL: boolean | undefined;
export function supportsGraphics() {
  if (webGL !== undefined) return webGL;
  const context = document
    .createElement("canvas")
    .getContext("webgl2", { failIfMajorPerformanceCaveat: false });
  webGL = Boolean(context);
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return webGL;
}

/**
 * Magnetic pointer pull using GSAP quickTo without triggering React re-renders.
 * Disabled in still mode and on touch/coarse pointers.
 */
export function useMagnetic(
  ref: RefObject<HTMLElement | null>,
  { still, strength = 0.22 }: { still: boolean; strength?: number },
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || still) return;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const moveX = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" });
    const moveY = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" });

    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      moveX(dx * strength);
      moveY(dy * strength);
    };

    const onLeave = () => {
      moveX(0);
      moveY(0);
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("pointercancel", onLeave);

    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointercancel", onLeave);
      gsap.set(el, { clearProps: "x,y" });
    };
  }, [ref, still, strength]);
}

/**
 * Writes local pointer coordinates to `--spot-x`, `--spot-y`, and `--spot-alpha`
 * directly on the element style for a brushed specular highlight without state updates.
 */
export function useSpotlight(
  ref: RefObject<HTMLElement | null>,
  { still }: { still: boolean },
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || still) return;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
      el.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
      el.style.setProperty("--spot-alpha", "1");
    };

    const onLeave = () => {
      el.style.setProperty("--spot-alpha", "0");
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("pointercancel", onLeave);

    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointercancel", onLeave);
      el.style.removeProperty("--spot-x");
      el.style.removeProperty("--spot-y");
      el.style.removeProperty("--spot-alpha");
    };
  }, [ref, still]);
}
