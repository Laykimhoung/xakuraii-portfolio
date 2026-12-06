import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowUpRight,
  Pause,
  Play,
} from "lucide-react";
import { Nav } from "./components/navigation/Nav";
import { FireCursor } from "./components/effects/FireCursor";
import { HeroArt } from "./components/hero/HeroArt";
import { Sections } from "./components/sections/Sections";
import { useMagnetic, useStill } from "./hooks";
import { DURATION, EASE } from "./lib/motion";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function App() {
  const { still, paused, toggle, pref } = useStill();
  const root = useRef<HTMLDivElement>(null);
  const primaryBtn = useRef<HTMLAnchorElement>(null);

  useMagnetic(primaryBtn, { still, strength: 0.22 });

  useGSAP(
    () => {
      if (still) return;

      const lenis = new Lenis({ anchors: true, syncTouch: false });
      const tick = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      lenis.on("scroll", ScrollTrigger.update);

      let active = true;
      document.fonts?.ready
        .then(() => {
          if (active) ScrollTrigger.refresh();
        })
        .catch(() => {});

      gsap.to(".scroll-rail", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.25,
        },
      });

      gsap.from(".name-line span", {
        yPercent: 108,
        stagger: 0.1,
        duration: DURATION.reveal,
        ease: EASE.gsapHeavy,
      });

      gsap.from(".identity, .lead, .buttons, .hero-foot", {
        autoAlpha: 0,
        y: 18,
        stagger: 0.1,
        delay: 0.22,
        duration: 0.72,
        ease: EASE.gsapOut,
      });

      // Animate text by its own block so links and assistive technology keep their semantics.
      gsap.utils
        .toArray<HTMLElement>(
          "main section:not(.hero) h2, main section:not(.hero) h3, main section:not(.hero) p, main section:not(.hero) .journey li > span, footer h2, footer .kicker, footer .footer-base",
        )
        .filter((element) => !element.closest(".skill-detail"))
        .forEach((element) => {
          gsap.fromTo(
            element,
            { autoAlpha: 0, y: 24, clipPath: "inset(0 0 100% 0)" },
            {
              autoAlpha: 1,
              y: 0,
              clipPath: "inset(-10% -5% -22% -5%)",
              duration: DURATION.reveal,
              ease: EASE.gsapOut,
              scrollTrigger: {
                trigger: element,
                start: "top 92%",
                toggleActions: "play none none reverse",
              },
            },
          );
        });

      gsap.utils.toArray<HTMLElement>(".blade-in").forEach((el) =>
        gsap.fromTo(
          el,
          { clipPath: "polygon(0 0,0 0,-20% 100%,0 100%)" },
          {
            clipPath: "polygon(0 0,120% 0,100% 100%,0 100%)",
            duration: 0.9,
            ease: EASE.gsapOut,
            scrollTrigger: { trigger: el, start: "top 96%", once: true },
          },
        ),
      );

      gsap.fromTo(
        ".about-photo img",
        { yPercent: -6 },
        {
          yPercent: 6,
          ease: "none",
          scrollTrigger: {
            trigger: ".about-photo",
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
        },
      );

      gsap.fromTo(
        ".project-art img",
        { yPercent: -4 },
        {
          yPercent: 4,
          ease: "none",
          scrollTrigger: {
            trigger: ".project-art",
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
        },
      );

      gsap.fromTo(
        ".journey-progress",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: ".journey",
            start: "top 78%",
            end: "bottom 72%",
            scrub: 0.8,
          },
        },
      );

      const hero = root.current?.querySelector<HTMLElement>(".hero");
      const finePointer = matchMedia(
        "(hover: hover) and (pointer: fine)",
      ).matches;
      let cleanHeroPointer: (() => void) | undefined;
      if (hero && finePointer) {
        const orbitX = gsap.quickTo(".orbit", "x", {
          duration: 0.7,
          ease: EASE.gsapOut,
        });
        const orbitY = gsap.quickTo(".orbit", "y", {
          duration: 0.7,
          ease: EASE.gsapOut,
        });
        const onMove = (event: PointerEvent) => {
          const rect = hero.getBoundingClientRect();
          const nx = (event.clientX - rect.left) / rect.width - 0.5;
          const ny = (event.clientY - rect.top) / rect.height - 0.5;
          orbitX(nx * 16);
          orbitY(ny * 12);
        };
        const onLeave = () => {
          orbitX(0);
          orbitY(0);
        };
        hero.addEventListener("pointermove", onMove, { passive: true });
        hero.addEventListener("pointerleave", onLeave);
        cleanHeroPointer = () => {
          hero.removeEventListener("pointermove", onMove);
          hero.removeEventListener("pointerleave", onLeave);
        };
      }

      return () => {
        active = false;
        cleanHeroPointer?.();
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    },
    { scope: root, dependencies: [still], revertOnUpdate: true },
  );

  return (
    <div ref={root} data-still={still}>
      <div className="scroll-rail" aria-hidden="true" />
      <a href="#projects" className="skip">
        Skip to work
      </a>
      <Nav still={still} />
      <FireCursor still={still} />
      <main>
        <section id="home" className="hero">
          <div className="contours" aria-hidden />
          <div className="hero-inner">
            <div className="intro">
              <p className="identity">
                <i /> Developer portfolio
              </p>
              <h1>
                <span className="name-line">
                  <span>Lay</span>
                </span>
                <span className="name-line outlined">
                  <span>Kimhoung</span>
                </span>
              </h1>
              <p className="lead">
                I build for the web and create as <strong>Xakuraii.</strong>
              </p>
              <div className="buttons">
                <a ref={primaryBtn} className="primary" href="#projects">
                  Explore my work <ArrowDownRight size={19} />
                </a>
                <a className="quiet" href="#about">
                  About me <ArrowUpRight size={16} />
                </a>
              </div>
            </div>
            <HeroArt still={still} />
          </div>
          <div className="hero-foot">
            <a href="#about">
              <ArrowDown size={15} /> Scroll to explore
            </a>
            <button onClick={toggle} disabled={pref} aria-pressed={still}>
              {still ? <Play size={14} /> : <Pause size={14} />}{" "}
              {pref
                ? "Reduced motion"
                : paused
                  ? "Resume motion"
                  : "Pause motion"}
            </button>
          </div>
        </section>
        <Sections still={still} />
      </main>
    </div>
  );
}
