import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowUpRight,
  ArrowUp,
  Rotate3D,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { VisualBoundary } from "../common/VisualBoundary";
import { Mark } from "../navigation/Nav";
import { useVisible, useSpotlight, supportsGraphics } from "../../hooks";
import { DURATION, EASE, SPRING } from "../../lib/motion";
import {
  ABOUT_META,
  JOURNEY_MILESTONES,
  PROFILE_URL as profiles,
  TOOLKIT_SYSTEMS as systems,
} from "../../data/portfolio";
import "../../styles/sections.css";

const Steel = lazy(() => import("../../scenes/SteelScene"));

export function Sections({ still }: { still: boolean }) {
  const [system, select] = useState(0),
    [angle, setAngle] = useState(0),
    [detail, setDetail] = useState(false);

  const { ref, active } = useVisible();
  const skillPanelRef = useRef<HTMLDivElement>(null);
  const projectCardRef = useRef<HTMLElement>(null);
  const scrollGlintRef = useRef(0);
  const dragRef = useRef({ x: 0, y: 0 });
  const dragSession = useRef<{
    id: number;
    sx: number;
    sy: number;
    ox: number;
    oy: number;
  } | null>(null);

  useSpotlight(skillPanelRef, { still });
  useSpotlight(projectCardRef, { still });

  useEffect(() => {
    const host = ref.current;
    if (!host || still) {
      scrollGlintRef.current = 0;
      return;
    }
    const trigger = ScrollTrigger.create({
      trigger: host,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        scrollGlintRef.current = (self.progress - 0.5) * 0.48;
      },
    });
    return () => trigger.kill();
  }, [ref, still]);

  const tech = systems[system];

  return (
    <>
      <section className="spread about" id="about">
        <div className="about-photo blade-in">
          <img
            src="/media/studio.webp"
            alt="Lay Kimhoung in a blue shirt"
            loading="lazy"
          />
          <span className="frame-corner tl" aria-hidden="true" />
          <span className="frame-corner br" aria-hidden="true" />
        </div>
        <div>
          <p className="kicker">About me</p>
          <h2>
            Behind the
            <br />
            armor.
          </h2>
          <p className="bodycopy">
            I'm Lay Kimhoung. Xakuraii is the identity I use for my creative
            work. The red crest, the armor and the portrait on this page are all
            part of that identity.
          </p>
          <p className="bodycopy">
            I’m interested in the point where an interface becomes something you
            can explore. Move over my portrait or turn the steel study to see
            what I mean.
          </p>
          <dl className="about-meta">
            {ABOUT_META.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="band" id="skills">
        <div className="section-head">
          <div>
            <p className="kicker">Capabilities</p>
            <h2>Toolkit</h2>
          </div>
          <p>Technologies behind this portfolio</p>
        </div>
        <div className="skills">
          <div className="skill-list">
            {systems.map(({ name, icon: Icon }, i) => (
              <button
                key={name}
                aria-label={name}
                aria-pressed={system === i}
                onClick={() => select(i)}
              >
                {system === i && (
                  <motion.span
                    layoutId="active-skill-rail"
                    className="skill-rail"
                    transition={still ? { duration: 0 } : SPRING.ui}
                    aria-hidden="true"
                  />
                )}
                <span className="skill-index" aria-hidden="true">
                  0{i + 1}
                </span>
                <Icon size={20} />
                <span>{name}</span>
                <ArrowUpRight size={18} />
              </button>
            ))}
          </div>
          <div
            ref={skillPanelRef}
            className="skill-detail spotlight-surface"
            aria-live="polite"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={system}
                initial={still ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={still ? undefined : { opacity: 0, y: -6 }}
                transition={
                  still
                    ? { duration: 0 }
                    : { duration: DURATION.ui, ease: EASE.out }
                }
                className="skill-detail-inner"
              >
                <div className="skill-badge">
                  <tech.icon size={32} strokeWidth={1.3} />
                </div>
                <h3>{tech.stack}</h3>
                <p>{tech.detail}</p>
                <ul className="stack-pills" aria-label={`${tech.name} tools`}>
                  {tech.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      <section className="band work" id="projects">
        <div className="section-head">
          <div>
            <p className="kicker">Case study</p>
            <h2>Selected work</h2>
          </div>
        </div>
        <article ref={projectCardRef} className="project spotlight-surface">
          <div className="project-art blade-in">
            <div className="project-orbit" aria-hidden="true" />
            <img
              src="/media/logo.webp"
              loading="lazy"
              alt="Xakuraii’s red and steel dragon crest"
            />
          </div>
          <div className="project-info">
            <p className="kicker">Interactive portfolio</p>
            <h3>Xakuraii</h3>
            <p>
              A personal identity in two portraits. A custom shader gradually
              burns through the armor to reveal the person underneath.
            </p>
            <ul className="stack-pills stack" aria-label="Project stack">
              <li>React</li>
              <li>Three.js</li>
              <li>GLSL</li>
            </ul>
            <div className="project-actions">
              <button
                className="text-action"
                aria-expanded={detail}
                onClick={() => setDetail(!detail)}
              >
                {detail ? "Close project notes" : "Project notes"}{" "}
                <ArrowUpRight size={17} />
              </button>
              <a className="text-action" href="#home">
                Explore the live piece <ArrowUp size={16} />
              </a>
            </div>
            <AnimatePresence initial={false}>
              {detail && (
                <motion.div
                  className="notes-wrap"
                  initial={still ? false : { height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={still ? undefined : { height: 0, opacity: 0 }}
                  transition={
                    still
                      ? { duration: 0 }
                      : { duration: DURATION.ui, ease: EASE.out }
                  }
                >
                  <p className="notes">
                    Both portraits share the same square frame. A moving noise
                    threshold reveals one through the other, with sparks tracing
                    the edge. A still-image control keeps both portraits
                    accessible on touch devices.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </article>
      </section>

      <section className="steel-study" aria-labelledby="steel-title" ref={ref}>
        <div className="steel-reticle" aria-hidden="true" />
        <div className="steel-copy">
          <p className="kicker">Material study</p>
          <h2 id="steel-title">Steel in light.</h2>
          <p>Drag the blade or rotate the study to catch the reflection.</p>
        </div>
        <div
          className="steel-render"
          onPointerDown={(event) => {
            if (still) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            dragSession.current = {
              id: event.pointerId,
              sx: event.clientX,
              sy: event.clientY,
              ox: dragRef.current.x,
              oy: dragRef.current.y,
            };
          }}
          onPointerMove={(event) => {
            const session = dragSession.current;
            if (!session || session.id !== event.pointerId) return;
            dragRef.current.x =
              session.ox + (event.clientX - session.sx) * 0.008;
            dragRef.current.y =
              session.oy + (event.clientY - session.sy) * 0.006;
          }}
          onPointerUp={(event) => {
            if (dragSession.current?.id === event.pointerId) {
              dragSession.current = null;
            }
          }}
          onPointerCancel={() => {
            dragSession.current = null;
          }}
        >
          <img
            className="steel-fallback"
            src="/media/steel.svg"
            alt="A curved polished blade with a dark wrapped grip"
          />
          {active && !still && supportsGraphics() && (
            <VisualBoundary>
              <Suspense fallback={null}>
                <Steel
                  angle={angle}
                  active={active}
                  scrollGlintRef={scrollGlintRef}
                  dragRef={dragRef}
                />
              </Suspense>
            </VisualBoundary>
          )}
        </div>
        <button
          className="art-control"
          onClick={() => setAngle((n) => n + 0.65)}
          disabled={still}
        >
          <Rotate3D size={18} /> Rotate study
        </button>
      </section>

      <section className="band" id="journey">
        <div className="section-head">
          <div>
            <p className="kicker">Process</p>
            <h2>Journey</h2>
          </div>
          <p>Making this portfolio</p>
        </div>
        <div className="journey-wrap">
          <div className="journey-track" aria-hidden="true">
            <div className="journey-progress" />
          </div>
          <ol className="journey">
            {JOURNEY_MILESTONES.map(({ title, description }, i) => (
              <li key={title}>
                <span>0{i + 1}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <footer id="contact">
        <div className="end-inner">
          <p className="kicker">Contact</p>
          <h2>
            Find me on
            <br />
            <a href={profiles}>
              GitHub <ArrowUpRight />
            </a>
          </h2>
          <div className="footer-base">
            <span>
              <Mark /> Lay Kimhoung
            </span>
            <a className="top-link" href="#home">
              Back to top ↑
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
