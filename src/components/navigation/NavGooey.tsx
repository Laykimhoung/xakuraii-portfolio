import { useEffect, useLayoutEffect, useRef } from "react";

type Mode = "break" | "merge";

type Bubble = {
  el: HTMLSpanElement;
  side: -1 | 1;
  frac: number;
  yAmp: number;
  phase: number;
  r0: number;
  inertia: number;
  dur: number;
  snapDist: number | null;
  snapY: number | null;
  snapR: number;
};

type SeamRefs = {
  leftEl: HTMLElement;
  rightEl: HTMLElement;
  leftStem: HTMLSpanElement;
  rightStem: HTMLSpanElement;
  waist: HTMLSpanElement;
  bubbles: Bubble[];
  snappedAt: number | null;
};

const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function placeShape(
  el: HTMLElement,
  x: number,
  y: number,
  w: number,
  h: number,
  opacity = 1,
) {
  el.style.width = `${Math.max(0, w)}px`;
  el.style.height = `${Math.max(0, h)}px`;
  el.style.opacity = `${opacity}`;
  el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
}

/**
 * Liquid separation and merge effect built from the navbar pills' own glass
 * surfaces. Each pill renders as a metaball inside an SVG gooey + rim filter
 * so the buttons fuse into one capsule when joined, swell into a bubbling
 * liquid neck as they pull apart, break smoothly into clustered bubbles that
 * kiss and re-absorb into the pills, and coalesce cleanly when combining.
 */
export function NavGooey({ split, still }: { split: boolean; still: boolean }) {
  const layerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const armedRef = useRef(false);
  const prevSplitRef = useRef(split);
  const latestSplitRef = useRef(split);
  latestSplitRef.current = split;

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      armedRef.current = true;
      prevSplitRef.current = latestSplitRef.current;
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useLayoutEffect(() => {
    const layerEl = layerRef.current;
    const stageEl = stageRef.current;
    const headerEl = layerEl?.parentElement as HTMLElement | null;
    if (!layerEl || !stageEl || !headerEl) return;

    const clearStage = () => {
      delete headerEl.dataset.morphing;
      stageEl.replaceChildren();
      stageEl.style.opacity = "0";
    };

    if (still) {
      prevSplitRef.current = split;
      clearStage();
      return;
    }

    if (!armedRef.current || prevSplitRef.current === split) {
      prevSplitRef.current = split;
      return;
    }

    const mode: Mode = split ? "break" : "merge";
    prevSplitRef.current = split;

    const parts = Array.from(
      headerEl.querySelectorAll<HTMLElement>(":scope > .navpart, :scope > .mob-menu"),
    )
      .map((el) => ({ el, rect: el.getBoundingClientRect() }))
      .filter(({ rect }) => rect.width > 1 && rect.height > 1)
      .sort((a, b) => a.rect.left - b.rect.left)
      .map(({ el }) => el);

    if (parts.length < 2) {
      clearStage();
      return;
    }

    clearStage();
    headerEl.dataset.morphing = "true";
    stageEl.style.opacity = "1";

    const compact = window.innerWidth <= 690;
    const makeBody = (cls: string) => {
      const span = document.createElement("span");
      span.className = cls;
      stageEl.appendChild(span);
      return span;
    };

    const capsules = parts.map((el) => ({
      el,
      body: makeBody("nav-goo-capsule"),
    }));

    const seams: SeamRefs[] = [];
    const bubblesPerSide = compact ? 3 : 6;

    for (let s = 0; s < parts.length - 1; s++) {
      const bubbles: Bubble[] = [];
      for (const side of [-1, 1] as const) {
        for (let i = 0; i < bubblesPerSide; i++) {
          const t = i / Math.max(1, bubblesPerSide - 1);
          const sign = i % 2 === 0 ? -1 : 1;
          bubbles.push({
            el: makeBody("nav-goo-droplet"),
            side,
            frac: mix(0.06, 0.46, t),
            yAmp: sign * (compact ? 2 + (i % 3) * 2.2 : 2.5 + (i % 3) * 3.8),
            phase: s * 1.9 + i * 1.35 + (side < 0 ? 0 : 0.8),
            r0: compact
              ? 8.5 + (i % 3) * 1.4
              : 10.5 + ((i * 7) % 5) * 1.35,
            inertia: compact ? 8 + i * 3 : 22 + i * 9,
            dur: 380 + i * 36,
            snapDist: null,
            snapY: null,
            snapR: 0,
          });
        }
      }

      seams.push({
        leftEl: parts[s],
        rightEl: parts[s + 1],
        leftStem: makeBody("nav-goo-neck"),
        rightStem: makeBody("nav-goo-neck"),
        waist: makeBody("nav-goo-neck"),
        bubbles,
        snappedAt: null,
      });
    }

    const start = performance.now();
    const snapGap = compact ? 18 : 230;
    const morphEnd = 560;
    const fadeMs = 190;
    const totalMs = morphEnd + fadeMs;
    let raf = 0;
    let cancelled = false;
    let handedBack = false;

    const tick = (now: number) => {
      if (cancelled) return;
      const elapsed = now - start;
      const navRect = headerEl.getBoundingClientRect();

      for (const cap of capsules) {
        const r = cap.el.getBoundingClientRect();
        placeShape(
          cap.body,
          r.left - navRect.left + 1.5,
          r.top - navRect.top + 1.5,
          r.width - 3,
          r.height - 3,
          1,
        );
      }

      for (const seam of seams) {
        const lRect = seam.leftEl.getBoundingClientRect();
        const rRect = seam.rightEl.getBoundingClientRect();
        const leftEdge = lRect.right - navRect.left - 1.5;
        const rightEdge = rRect.left - navRect.left + 1.5;
        const gap = Math.max(0, rightEdge - leftEdge);
        const midX = (leftEdge + rightEdge) / 2;
        const midY =
          (lRect.top + lRect.height / 2 + (rRect.top + rRect.height / 2)) / 2 -
          navRect.top;
        const pillH = Math.min(lRect.height, rRect.height) - 3;

        if (mode === "break") {
          const stretch = clamp01(gap / snapGap);
          if (stretch >= 0.85 && seam.snappedAt === null) {
            seam.snappedAt = elapsed;
          }

          if (seam.snappedAt === null) {
            // Concave neck stretching between buttons while bubbles swell inside it.
            const stemLen = gap * 0.5 + 12;
            const stemH = mix(pillH * 0.72, 18, easeOut(stretch));
            placeShape(
              seam.leftStem,
              leftEdge - 16,
              midY - stemH / 2,
              stemLen + 16,
              stemH,
              1,
            );
            placeShape(
              seam.rightStem,
              rightEdge - stemLen,
              midY - stemH / 2,
              stemLen + 16,
              stemH,
              1,
            );

            const waistW = mix(32, 18, stretch);
            const waistH = mix(pillH * 0.72, 17, easeOut(stretch));
            placeShape(
              seam.waist,
              midX - waistW / 2,
              midY - waistH / 2,
              waistW,
              waistH,
              1,
            );

            const swell = easeOut(clamp01((stretch - 0.08) / 0.52));
            for (const b of seam.bubbles) {
              const dist = gap * b.frac;
              const wobbleY =
                b.yAmp * swell +
                Math.sin(elapsed * 0.015 + b.phase) * 2.5 * swell;
              const r = b.r0 * swell;
              const x = b.side < 0 ? leftEdge + dist : rightEdge - dist;
              const y = midY + wobbleY;
              b.snapDist = dist;
              b.snapY = wobbleY;
              b.snapR = r;
              placeShape(b.el, x - r, y - r, r * 2, r * 2, swell);
            }
          } else {
            // Smooth post-snap continuation from exact pre-snap bubble coordinates.
            const snapElapsed = elapsed - seam.snappedAt;
            const stemRecoil = 1 - easeOut(clamp01(snapElapsed / 130));
            const stemW = mix(0, compact ? 10 : 34, stemRecoil);
            const stemH = mix(6, 11, stemRecoil);
            placeShape(
              seam.leftStem,
              leftEdge - 10,
              midY - stemH / 2,
              stemW + 10,
              stemH,
              stemRecoil,
            );
            placeShape(
              seam.rightStem,
              rightEdge - stemW,
              midY - stemH / 2,
              stemW + 10,
              stemH,
              stemRecoil,
            );
            placeShape(seam.waist, midX, midY, 0, 0, 0);

            for (let idx = 0; idx < seam.bubbles.length; idx++) {
              const b = seam.bubbles[idx];
              const dt = clamp01(snapElapsed / b.dur);
              if (dt >= 1) {
                b.el.style.opacity = "0";
                continue;
              }
              const startDist = b.snapDist ?? gap * b.frac;
              const startY = b.snapY ?? b.yAmp;
              const startR = b.snapR || b.r0;

              const driftOut = easeOut(clamp01(dt / 0.45));
              if (idx % 2 === 0) {
                // Half the bubbles recoil smoothly back into their button's liquid body.
                const retract = easeInOut(clamp01((dt - 0.22) / 0.78));
                const dist = mix(startDist + b.inertia * 0.55 * driftOut, -10, retract);
                const bob =
                  startY * (1 - retract * 0.8) +
                  Math.sin(elapsed * 0.018 + b.phase) * 3.5 * (1 - retract);
                const r = startR * (1 + 0.08 * Math.sin(Math.PI * dt) - 0.25 * retract);
                const x = b.side < 0 ? leftEdge + dist : rightEdge - dist;
                const y = midY + bob;
                placeShape(b.el, x - r, y - r, r * 2, r * 2, 1);
              } else {
                // Half pinch off into free-floating liquid bubbles that bob and dissolve smoothly.
                const fade = clamp01((dt - 0.55) / 0.45);
                const dist = startDist + b.inertia * driftOut;
                const bob =
                  startY * (1 + 0.45 * driftOut) +
                  Math.sin(elapsed * 0.02 + b.phase) * 4.5;
                const r = Math.max(0, startR * (1.06 - 0.48 * easeInOut(fade)));
                const x = b.side < 0 ? leftEdge + dist : rightEdge - dist;
                const y = midY + bob;
                placeShape(b.el, x - r, y - r, r * 2, r * 2, 1 - fade * 0.5);
              }
            }
          }
        } else {
          // Merge mode: edges reach out with bubbling liquid tongues and coalesce smoothly.
          const approach = 1 - clamp01(gap / (snapGap * 0.92));
          if (approach > 0.02) {
            const reach =
              Math.min(gap * 0.56 + 12, snapGap * 0.45) * easeOut(approach);
            const stemH = mix(10, pillH * 0.66, easeInOut(approach));
            placeShape(
              seam.leftStem,
              leftEdge - 14,
              midY - stemH / 2,
              reach + 14,
              stemH,
              approach,
            );
            placeShape(
              seam.rightStem,
              rightEdge - reach,
              midY - stemH / 2,
              reach + 14,
              stemH,
              approach,
            );
            const waistW = gap < snapGap * 0.55 ? gap * 0.5 + 22 : 0;
            const waistH = waistW > 0 ? mix(10, pillH * 0.74, approach) : 0;
            placeShape(
              seam.waist,
              midX - waistW / 2,
              midY - waistH / 2,
              waistW,
              waistH,
              waistW > 0 ? approach : 0,
            );

            const splash = Math.sin(Math.PI * clamp01((approach - 0.25) / 0.75));
            for (const b of seam.bubbles) {
              if (splash <= 0.02) {
                b.el.style.opacity = "0";
                continue;
              }
              const dist = Math.min(gap * 0.46, reach * 0.95) * (1 - b.frac * 0.45);
              const r = b.r0 * 0.9 * splash;
              const x = b.side < 0 ? leftEdge + dist : rightEdge - dist;
              const y = midY + b.yAmp * 0.75 * splash;
              placeShape(b.el, x - r, y - r, r * 2, r * 2, approach);
            }
          } else {
            placeShape(seam.leftStem, leftEdge, midY, 0, 0, 0);
            placeShape(seam.rightStem, rightEdge, midY, 0, 0, 0);
            placeShape(seam.waist, midX, midY, 0, 0, 0);
            for (const b of seam.bubbles) b.el.style.opacity = "0";
          }
        }
      }

      if (elapsed >= morphEnd && !handedBack) {
        handedBack = true;
        delete headerEl.dataset.morphing;
      }

      if (elapsed < totalMs) {
        if (elapsed >= morphEnd) {
          stageEl.style.opacity = `${1 - clamp01((elapsed - morphEnd) / fadeMs)}`;
        } else {
          stageEl.style.opacity = "1";
        }
        raf = requestAnimationFrame(tick);
      } else {
        clearStage();
      }
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      clearStage();
    };
  }, [split, still]);

  return (
    <div className="nav-goo-layer" ref={layerRef} aria-hidden="true">
      <svg className="nav-goo-defs" aria-hidden="true" focusable="false">
        <defs>
          <filter
            id="nav-goo-dark"
            x="-12%"
            y="-100%"
            width="124%"
            height="300%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="goo"
            />
            <feMorphology in="goo" operator="dilate" radius="1" result="dilated" />
            <feComposite in="dilated" in2="goo" operator="out" result="rimMask" />
            <feFlood floodColor="rgba(241, 214, 223, 0.45)" result="rimColor" />
            <feComposite in="rimColor" in2="rimMask" operator="in" result="rim" />
            <feMerge>
              <feMergeNode in="goo" />
              <feMergeNode in="rim" />
            </feMerge>
          </filter>
          <filter
            id="nav-goo-light"
            x="-12%"
            y="-100%"
            width="124%"
            height="300%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="goo"
            />
            <feMorphology in="goo" operator="dilate" radius="1" result="dilated" />
            <feComposite in="dilated" in2="goo" operator="out" result="rimMask" />
            <feFlood floodColor="rgba(122, 90, 101, 0.4)" result="rimColor" />
            <feComposite in="rimColor" in2="rimMask" operator="in" result="rim" />
            <feMerge>
              <feMergeNode in="goo" />
              <feMergeNode in="rim" />
            </feMerge>
          </filter>
        </defs>
      </svg>
      <div className="nav-goo-stage" ref={stageRef} />
    </div>
  );
}
