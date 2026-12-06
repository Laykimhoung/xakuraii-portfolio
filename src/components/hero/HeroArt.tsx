import { lazy, Suspense, useEffect, useState } from "react";
import { ScanFace } from "lucide-react";
import { supportsGraphics, useVisible } from "../../hooks";
import { VisualBoundary } from "../common/VisualBoundary";

const Scene = lazy(() => import("../../scenes/PortraitScene"));

export function HeroArt({ still }: { still: boolean }) {
  const { ref, active } = useVisible();
  const [locked, setLocked] = useState(false),
    [over, setOver] = useState(false),
    [ready, setReady] = useState(false),
    [intro, setIntro] = useState(true);

  useEffect(() => {
    if (still) {
      setReady(false);
      setIntro(false);
      return;
    }
    setIntro(supportsGraphics());
  }, [still]);

  const awake = locked || over;

  return (
    <div className="artbox">
      <div className="orbit orbit-outer" aria-hidden />
      <div className="orbit" />
      <div className="axis horizontal" />
      <div className="axis vertical" />
      <div
        className="portrait"
        ref={ref}
        data-awake={awake}
        data-intro={intro}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") setOver(true);
        }}
        onPointerLeave={() => setOver(false)}
      >
        <img
          className="poster"
          alt="Lay Kimhoung, with an interactive armored alter ego"
          style={{ opacity: ready && !still ? 0 : 1 }}
          src={
            awake || (!still && intro && supportsGraphics())
              ? "/media/xakuraii-version.webp"
              : "/media/org-version.webp"
          }
        />
        {!still && supportsGraphics() && (
          <VisualBoundary>
            <Suspense fallback={null}>
              <Scene
                active={active}
                awake={awake}
                locked={locked}
                ready={() => setReady(true)}
                onIntro={() => setIntro(false)}
              />
            </Suspense>
          </VisualBoundary>
        )}
      </div>
      <button
        className="art-toggle"
        aria-pressed={locked}
        onClick={() => setLocked(!locked)}
      >
        <ScanFace size={16} />
        {locked ? "Show portrait" : "Reveal armor"}
      </button>
    </div>
  );
}
