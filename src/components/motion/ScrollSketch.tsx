"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { SKETCHES, type SketchId } from "./sketches";

/**
 * A pencil draws a line sketch as the block scrolls up the screen.
 * Progress (0 → 1) is also exposed as the CSS variable --p on the wrapper,
 * so children can react to it (e.g. a photo developing once the sketch is done).
 */
export default function ScrollSketch({
  sketch,
  className = "",
  svgClassName = "",
  start = 0.95,
  end = 0.35,
  strokeWidth = 1.6,
  children,
}: {
  sketch: SketchId;
  className?: string;
  svgClassName?: string;
  /** viewport fractions where the wrapper's top starts / finishes the drawing */
  start?: number;
  end?: number;
  strokeWidth?: number;
  children?: ReactNode;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const paths = useRef<(SVGPathElement | null)[]>([]);
  const pencil = useRef<SVGGElement>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const list = paths.current.filter(Boolean) as SVGPathElement[];
    const lens = list.map((p) => p.getTotalLength());
    const total = lens.reduce((a, b) => a + b, 0);
    list.forEach((p, i) => {
      p.style.strokeDasharray = `${lens[i]} ${lens[i]}`;
      p.style.strokeDashoffset = `${lens[i]}`;
    });
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = -1;
    const draw = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = still ? 1 : Math.min(1, Math.max(0, (vh * start - r.top) / (vh * (start - end))));
      if (Math.abs(p - last) < 0.0005) return;
      last = p;
      el.style.setProperty("--p", p.toFixed(4));
      let left = p * total;
      let tip: DOMPoint | null = null;
      list.forEach((path, i) => {
        const done = Math.min(lens[i], Math.max(0, left));
        path.style.strokeDashoffset = `${lens[i] - done}`;
        if (!tip && left <= lens[i]) tip = path.getPointAtLength(Math.max(0, done));
        left -= lens[i];
      });
      const g = pencil.current;
      if (g) {
        const t = tip as DOMPoint | null;
        if (t && p > 0.001 && p < 0.999) {
          g.setAttribute("transform", `translate(${t.x} ${t.y})`);
          g.style.opacity = "1";
        } else g.style.opacity = "0";
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    let on = false;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !on) {
        on = true;
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        onScroll();
      } else if (!e.isIntersecting && on) {
        on = false;
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
        draw();
      }
    }, { rootMargin: "25% 0px 25% 0px" });
    io.observe(el);
    draw();
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [start, end, sketch]);

  return (
    <div ref={wrap} className={`${/\babsolute\b/.test(className) ? "" : "relative"} ${className}`} style={{ "--p": 0 } as React.CSSProperties}>
      {children}
      <svg viewBox="0 0 400 260" aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full overflow-visible ${svgClassName}`}>
        <g fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
          {SKETCHES[sketch].map((d, i) => (
            <path
              key={i}
              ref={(n) => {
                paths.current[i] = n;
              }}
              d={d}
              style={{ strokeDasharray: 4000, strokeDashoffset: 4000 }}
            />
          ))}
        </g>
        {/* the pencil: tip at (0,0), body angled up and to the right */}
        <g ref={pencil} style={{ opacity: 0, transition: "opacity 0.3s" }}>
          <g transform="rotate(-38) scale(0.62)">
            <polygon points="0,0 16,-5 16,5" fill="#e9d3b0" stroke="#3b3024" strokeWidth="1" />
            <polygon points="0,0 5,-1.6 5,1.6" fill="#2a2a2a" />
            <rect x="16" y="-5" width="54" height="10" fill="#c9a45c" stroke="#7a5232" strokeWidth="1" />
            <line x1="16" y1="0" x2="70" y2="0" stroke="#a9853f" strokeWidth="1" />
            <rect x="70" y="-5.5" width="7" height="11" fill="#b8bcc2" stroke="#6b7076" strokeWidth="1" />
            <rect x="77" y="-5" width="8" height="10" rx="2" fill="#e58a8a" stroke="#9c4f4f" strokeWidth="1" />
          </g>
        </g>
      </svg>
    </div>
  );
}
