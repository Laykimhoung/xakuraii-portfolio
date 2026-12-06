import { useEffect, useLayoutEffect, useRef } from "react";
import type { FireButtonHandle } from "../../vendor/fire-button";

type FireButtonModule = typeof import("../../vendor/fire-button");

let loaded: Promise<FireButtonModule> | undefined;

/** Loads the vendored fire-button module once, as its own chunk. */
function loadFireButton() {
  loaded ??= import("../../vendor/fire-button.js");
  return loaded;
}

/** True once the user has clicked, tapped or pressed a key on the page. */
function pageIsActivated() {
  const activation = (
    navigator as Navigator & {
      userActivation?: { hasBeenActive?: boolean };
    }
  ).userActivation;
  return activation?.hasBeenActive === true;
}

/**
 * Lights the navigation on hover. In the joined (top of page) state the whole
 * nav pill burns as one capsule; once the nav splits into independent pills,
 * each pill burns around its own outline. Decorative only — it never blocks
 * clicks and is removed in still mode.
 */
export function FireButton({ still, split }: { still: boolean; split: boolean }) {
  const pointer = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const track = (event: PointerEvent) => {
      pointer.current = { x: event.clientX, y: event.clientY };
    };
    window.addEventListener("pointermove", track, { passive: true });
    return () => window.removeEventListener("pointermove", track);
  }, []);

  // Layout effect on purpose: when the nav splits, the old canvas is removed
  // and the new ones are mounted before Motion measures the layout, so the
  // FLIP animation between the joined and split nav stays intact.
  useLayoutEffect(() => {
    if (still) return;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const nav = document.querySelector<HTMLElement>(".navwrap");
    if (!nav) return;

    const hosts = split
      ? Array.from(nav.querySelectorAll<HTMLElement>(":scope > .navpart"))
      : [nav];

    let cancelled = false;
    const handles: FireButtonHandle[] = [];

    loadFireButton()
      .then((fire) => {
        if (cancelled) return;

        hosts.forEach((host) => {
          // Added at runtime so the page keeps its normal layout without JS.
          host.classList.add("fire-btn");
          const handle = fire.ignite(host, {
            // UI Peak's fire sound: a whoosh on ignition and crackle while it
            // burns. Browsers only allow audio after the first click or key
            // press, so nothing plays on a fresh page until the user interacts.
            sound: true,
            volume: 0.45,
            respectReducedMotion: true,
          });
          if (handle.running) handles.push(handle);
        });

        // Splitting destroys the previous handles, and with them their audio
        // context, so a pointer already resting on the nav would stay silent
        // until the next click. If the page is unlocked, re-create the audio
        // context (the vendor only listens for pointerdown) and carry the fire
        // over to the pill under the pointer.
        if (!pageIsActivated()) return;
        window.dispatchEvent(new Event("pointerdown"));

        const point = pointer.current;
        const host = point
          ? hosts.find((element) => {
              const rect = element.getBoundingClientRect();
              return (
                point.x >= rect.left &&
                point.x <= rect.right &&
                point.y >= rect.top &&
                point.y <= rect.bottom
              );
            })
          : undefined;
        if (host && point) {
          host.dispatchEvent(
            new PointerEvent("pointerenter", {
              bubbles: false,
              clientX: point.x,
              clientY: point.y,
              pointerType: "mouse",
            }),
          );
        }
      })
      .catch(() => {
        // A decorative enhancement must never break the page.
      });

    return () => {
      cancelled = true;
      handles.forEach((handle) => handle.destroy());
      hosts.forEach((host) => host.classList.remove("fire-btn"));
    };
  }, [still, split]);

  return null;
}
