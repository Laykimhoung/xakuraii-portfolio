import { useEffect, useRef } from "react";

export function Fire({ still }: { still: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || still) return;

    let frame = 0;
    let last = -Infinity;
    let width = 1;
    let height = 1;

    // Draw at device resolution so the flame stays crisp when the nav is wide.
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const pixelsW = Math.round(width * dpr);
      const pixelsH = Math.round(height * dpr);
      if (canvas.width !== pixelsW || canvas.height !== pixelsH) {
        canvas.width = pixelsW;
        canvas.height = pixelsH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const rand = (n: number) => {
      const x = Math.sin(n * 127.1) * 43758.5453;
      return x - Math.floor(x);
    };

    // Back to front: the taller ember-red body, then orange, then the hot core.
    const layers = [
      {
        amp: 0.98,
        f1: 0.03,
        f2: 0.067,
        f3: 0.145,
        s1: 1.7,
        s2: 3.1,
        s3: 5.2,
        p: 0.0,
        top: "rgba(190, 8, 0, 0)",
        mid: "rgba(214, 28, 2, .32)",
        base: "rgba(128, 6, 0, .56)",
      },
      {
        amp: 0.72,
        f1: 0.041,
        f2: 0.089,
        f3: 0.19,
        s1: 2.4,
        s2: 3.9,
        s3: 6.3,
        p: 1.7,
        top: "rgba(255, 60, 4, 0)",
        mid: "rgba(255, 92, 10, .36)",
        base: "rgba(224, 46, 4, .58)",
      },
      {
        amp: 0.43,
        f1: 0.058,
        f2: 0.12,
        f3: 0.26,
        s1: 3.3,
        s2: 5.1,
        s3: 8.2,
        p: 4.1,
        top: "rgba(255, 170, 40, 0)",
        mid: "rgba(255, 176, 48, .34)",
        base: "rgba(255, 210, 110, .52)",
      },
    ];

    const paint = (ms: number) => {
      frame = requestAnimationFrame(paint);
      if (
        ms - last < 33 ||
        document.hidden ||
        document.documentElement.dataset.themeTransition === "active"
      )
        return;
      last = ms;
      const t = ms * 0.001;

      ctx.clearRect(0, 0, width, height);

      // Warm bed of light below the flames, so the strip glows instead of sitting flat.
      const bed = ctx.createLinearGradient(0, height, 0, height * 0.18);
      bed.addColorStop(0, "rgba(255, 138, 42, .36)");
      bed.addColorStop(0.45, "rgba(255, 74, 14, .16)");
      bed.addColorStop(1, "rgba(160, 0, 0, 0)");
      ctx.fillStyle = bed;
      ctx.fillRect(0, height * 0.3, width, height * 0.7);

      for (const layer of layers) {
        const gradient = ctx.createLinearGradient(0, height, 0, 0);
        gradient.addColorStop(0, layer.base);
        gradient.addColorStop(0.45, layer.mid);
        gradient.addColorStop(1, layer.top);
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(0, height);
        const step = 3;
        for (let x = 0; x <= width + step; x += step) {
          const u = Math.min(1, x / width);
          // Taper only at the very ends of the strip; the middle stays a wall of fire.
          const edge = Math.pow(Math.sin(Math.PI * u), 0.3);
          const wobble =
            Math.sin(x * layer.f1 + t * layer.s1 + layer.p) * 0.55 +
            Math.sin(x * layer.f2 - t * layer.s2 + layer.p * 1.7) * 0.3 +
            Math.sin(x * layer.f3 + t * layer.s3 + layer.p * 2.4) * 0.15;
          // Narrow peaks with deep valleys read as separate tongues instead of a smooth band.
          const spike = Math.pow(
            0.5 +
              0.5 *
                Math.sin(x * layer.f1 * 2.4 + t * layer.s2 * 1.25 + layer.p),
            5,
          );
          // Occasional taller licks break up the rhythm of the wave.
          const lick = Math.pow(
            Math.max(0, Math.sin(x * 0.019 + t * 0.8 + layer.p)),
            12,
          );
          const flick =
            0.14 +
            0.86 * (0.5 + 0.5 * wobble) * (0.42 + 0.58 * spike) +
            lick * 0.5;
          const tip = Math.min(
            height * 0.97,
            Math.max(0.8, height * layer.amp * flick * edge),
          );
          ctx.lineTo(x, height - tip);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();
      }

      // Rising embers.
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 12; i++) {
        const seed = rand(i + 1);
        const speed = 0.12 + rand(i + 17) * 0.22;
        const life = (t * speed + seed) % 1;
        const x =
          (0.06 + rand(i + 5) * 0.88) * width +
          Math.sin(t * (1.2 + seed) + i * 1.7) * 5;
        const y = height - life * height * 1.15;
        const alpha = Math.sin(Math.PI * life) * (0.3 + rand(i + 9) * 0.45);
        ctx.fillStyle = `rgba(255, ${150 + Math.round(rand(i + 3) * 80)}, 60, ${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, 0.8 + rand(i + 11) * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Hot base line, brightest in the middle.
      const base = ctx.createLinearGradient(0, 0, width, 0);
      base.addColorStop(0, "rgba(255, 120, 30, 0)");
      base.addColorStop(0.18, "rgba(255, 170, 70, .42)");
      base.addColorStop(0.5, "rgba(255, 226, 150, .72)");
      base.addColorStop(0.82, "rgba(255, 170, 70, .42)");
      base.addColorStop(1, "rgba(255, 120, 30, 0)");
      ctx.fillStyle = base;
      ctx.fillRect(0, height - 1.5, width, 1.5);
      ctx.globalCompositeOperation = "source-over";
    };

    paint(performance.now());
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [still]);

  return <canvas ref={ref} className="fire" aria-hidden />;
}
