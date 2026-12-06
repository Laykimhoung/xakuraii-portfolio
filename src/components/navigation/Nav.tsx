import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, MotionConfig } from "motion/react";
import { flushSync } from "react-dom";
import { ArrowUpRight, Menu, X, Sun, Moon } from "lucide-react";
import { Fire } from "./NavFire";
import { FireButton } from "./FireButton";
import { NavGooey } from "./NavGooey";
import { NAV_SECTIONS as sections } from "../../data/portfolio";
export function Mark() {
  return (
    <svg width="27" height="28" viewBox="0 0 28 28" aria-hidden>
      <path
        fill="currentColor"
        d="M1 4h8l6 8-4 5zm12 15 4-5 10 11h-9zM17 4h10L8 25H1z"
      />
    </svg>
  );
}
export function Nav({ still }: { still: boolean }) {
  const [split, setSplit] = useState(false),
    [fireSplit, setFireSplit] = useState(false),
    [open, setOpen] = useState(false),
    [active, setActive] = useState("Home");
  const menu = useRef<HTMLButtonElement>(null);
  const themeButton = useRef<HTMLButtonElement>(null);
  const transitioning = useRef(false);
  const [light, setLight] = useState(() => localStorage.getItem("xaku-theme") === "light");
  useEffect(() => { document.documentElement.dataset.theme = light ? "light" : "dark"; localStorage.setItem("xaku-theme", light ? "light" : "dark"); }, [light]);
  const toggleTheme = () => {
    if (transitioning.current) return;
    const applyTheme = () => {
      const next = !light;
      document.documentElement.dataset.theme = next ? "light" : "dark";
      localStorage.setItem("xaku-theme", next ? "light" : "dark");
      setLight(next);
    };
    const button = themeButton.current;
    if (!button || still || typeof document.startViewTransition !== "function") {
      applyTheme();
      return;
    }

    const { left, top, width, height } = button.getBoundingClientRect();
    const x = left + width / 2, y = top + height / 2;
    const vw = window.innerWidth, vh = window.innerHeight;
    const radius = Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y));
    const center = `${(x / vw) * 100}% ${(y / vh) * 100}%`;
    const startClip = `circle(0% at ${center})`;
    const endRadius = (radius / (Math.hypot(vw, vh) / Math.SQRT2)) * 102;
    const endClip = `circle(${endRadius}% at ${center})`;
    const root = document.documentElement;
    root.dataset.themeTransition = "active";
    root.style.setProperty("--star-start", startClip);
    transitioning.current = true;
    const transition = document.startViewTransition(() => flushSync(applyTheme));
    transition.ready.then(() => {
      root.animate(
        { clipPath: [startClip, endClip] },
        { duration: 500, easing: "ease-in-out", fill: "forwards", pseudoElement: "::view-transition-new(root)" },
      );
    }).catch(() => {});
    transition.finished.finally(() => {
      transitioning.current = false;
      delete root.dataset.themeTransition;
      root.style.removeProperty("--star-start");
      window.dispatchEvent(new Event("theme-transition-end"));
    }).catch(() => {});
  };
  useEffect(() => {
    const update = () => {
      if (scrollY > 106) setSplit(true);
      if (scrollY < 48) setSplit(false);
      const current = [...sections, "Contact"]
        .filter(
          (s) =>
            (document.getElementById(s.toLowerCase())?.getBoundingClientRect()
              .top ?? Infinity) <
            innerHeight * 0.45,
        )
        .at(-1);
      if (current) setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  useLayoutEffect(() => {
    if (split || still) {
      setFireSplit(split);
      return;
    }
    // Keep per-pill fires attached while combining, then merge to the bar flame once joined.
    const timer = window.setTimeout(() => setFireSplit(false), 500);
    return () => window.clearTimeout(timer);
  }, [split, still]);
  const links = sections.map((s) => (
    <a
      key={s}
      href={"#" + s.toLowerCase()}
      aria-current={active === s ? "location" : undefined}
      onClick={() => setOpen(false)}
    >
      {s}
    </a>
  ));
  return (
    <MotionConfig
      transition={
        still
          ? { duration: 0 }
          : { type: "spring", visualDuration: 0.55, bounce: 0.18 }
      }
    >
      <header
        className={"navwrap " + (split ? "split" : "")}
        data-split={split}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setOpen(false);
            menu.current?.focus();
          }
        }}
      >
        <NavGooey split={split} still={still} />
        <motion.a layout href="#home" className="navpart brand">
          <img src="/media/logo.webp" alt="" className="brand-logo" /> Xakuraii
          {fireSplit && <Fire still={still} />}
        </motion.a>
        <motion.nav layout className="navpart navlinks" aria-label="Portfolio">
          {links}
          {fireSplit && <Fire still={still} />}
        </motion.nav>
        <motion.a
          layout
          whileHover={
            still
              ? {}
              : {
                  y: -2,
                  transition: { type: "spring", stiffness: 420, damping: 26 },
                }
          }
          href="#contact"
          className="navpart contactpill"
        >
          Contact <ArrowUpRight size={16} />
          {fireSplit && <Fire still={still} />}
        </motion.a>
        <motion.button
          layout
          className="mob-menu"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          ref={menu}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </motion.button>
        {open && (
          <motion.nav
            id="mobile-nav"
            className="mobile-links"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
              still ? { duration: 0 } : { duration: 0.24, ease: "easeOut" }
            }
          >
            {links}
            <a href="#contact" onClick={() => setOpen(false)}>
              Contact
            </a>
          </motion.nav>
        )}
        {!fireSplit && <Fire still={still} />}
      </header>
      <FireButton still={still} split={split} />
      <button ref={themeButton} className="theme-toggle" aria-label={light ? "Switch to dark mode" : "Switch to light mode"} onClick={toggleTheme}>
        {light ? <Moon size={18}/> : <Sun size={18}/>}
      </button>
    </MotionConfig>
  );
}
