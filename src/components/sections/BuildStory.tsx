"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { detectTier, type Tier } from "@/lib/device";
import { buttonClass } from "@/components/ui/Button";
import Logo from "@/components/ui/Logo";
import { company } from "@/data/company";

const BlueprintScene = dynamic(() => import("@/components/three/BlueprintScene"), { ssr: false });
const noopSubscribe = () => () => {};

// Start of each chapter as a fraction of the section's scroll (matches PHASES in BlueprintScene).
const chapters = [
  { at: 0, tag: "Plan", title: "It starts on paper", text: "We measure every wall, window and outlet, then draw your room to the millimetre." },
  { at: 0.14, tag: "Today", title: "Your kitchen, as it is", text: "Dated doors, wasted corners and never enough drawers. We've seen it all." },
  { at: 0.24, tag: "Demolition", title: "Out with the old", text: "Our crew takes the old cabinets out cleanly and protects your floors and walls." },
  { at: 0.46, tag: "Design", title: "Drafted in 3D", text: "Every cabinet is designed in 3D, so you see your new kitchen before we cut a single board." },
  { at: 0.58, tag: "Build", title: "Built in our Brampton shop", text: "Boxes, drawers, doors and counters are made to fit, then installed piece by piece." },
  { at: 0.86, tag: "Reveal", title: "Lights on. Welcome home.", text: "A kitchen built around the way your family lives." },
];

export default function BuildStory() {
  // Server render assumes 3D (the landing must not jump); no-WebGL devices switch to the static story.
  const tier = useSyncExternalStore(noopSubscribe, detectTier, () => "low" as Tier);
  const section = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [chapter, setChapter] = useState(0);
  const [load, setLoad] = useState(false);
  const [near, setNear] = useState(false);

  // Track scroll progress through the section (0 at the top, 1 when it ends).
  useEffect(() => {
    let last = -1;
    const update = () => {
      const el = section.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / total));
      progress.current = p;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      let c = 0;
      chapters.forEach((ch, i) => p >= ch.at && (c = i));
      if (c !== last) {
        last = c;
        setChapter(c);
      }
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  // Render only while the story is on screen.
  useEffect(() => {
    const el = section.current;
    if (!el || tier === "none") return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "20% 0px 20% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [tier]);

  // This is the landing: the heading paints first, then the 3D loads
  // (desktops when idle; phones on the first touch or scroll, or after a moment).
  useEffect(() => {
    if (tier === "none") return;
    const start = () => setLoad(true);
    if (tier === "high") {
      const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300));
      const id = ric(start, { timeout: 1200 });
      return () => (window.cancelIdleCallback ?? window.clearTimeout)(id as number);
    }
    const events = ["pointerdown", "touchstart", "scroll", "wheel", "keydown"] as const;
    const once = () => {
      events.forEach((e) => window.removeEventListener(e, once));
      window.clearTimeout(timer);
      start();
    };
    const timer = window.setTimeout(once, 3500);
    events.forEach((e) => window.addEventListener(e, once, { passive: true }));
    return () => {
      window.clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, once));
    };
  }, [tier]);

  const toStudio = () => document.getElementById("studio")?.scrollIntoView({ behavior: "auto", block: "start" });

  if (tier === "none") return <StaticStory />;

  const ch = chapters[chapter];
  const last = chapter === chapters.length - 1;

  return (
    <section ref={section} id="our-process-3d" aria-label="How we rebuild your kitchen" className="relative h-[560svh] bg-blueprint">
      <div className="sticky top-0 h-[100svh] overflow-hidden bp-grid">
        {load && <BlueprintScene progress={progress} high={tier === "high"} active={near} />}

        {/* drawing-sheet frame */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-3 border border-blueprint-line/30 sm:inset-6" />
        {/* top bar: brand + skip (the site navbar appears once the story ends) */}
        <div inert={last} className={`absolute inset-x-3 top-3 flex items-center justify-between gap-3 px-3 pt-3 transition-opacity duration-500 sm:inset-x-6 sm:top-6 sm:px-5 ${last ? "opacity-0" : ""}`}>
          <Link href="/" aria-label={`${company.name} home`}>
            <Logo light />
          </Link>
          <button
            type="button"
            onClick={toStudio}
            className="bp-mono inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-blueprint-line/50 bg-blueprint-900/50 px-4 text-[0.7rem] uppercase text-white backdrop-blur transition-colors hover:border-brass hover:text-brass"
          >
            Skip to builder
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 5l7 7 7-7M5 12l7 7 7-7" /></svg>
          </button>
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-3 top-[5.25rem] flex items-center justify-between px-3 sm:inset-x-6 sm:top-[6.5rem] sm:px-5">
          <span className="bp-mono text-[0.62rem] uppercase text-blueprint-line sm:text-xs">Sheet A-01 · Kitchen renovation</span>
          <span className="bp-mono text-[0.62rem] uppercase text-blueprint-line sm:text-xs">
            Phase {String(chapter + 1).padStart(2, "0")}/{String(chapters.length).padStart(2, "0")}
          </span>
        </div>

        {/* phase rail (desktop) */}
        <ol aria-hidden="true" className="pointer-events-none absolute right-10 top-1/2 hidden -translate-y-1/2 space-y-4 lg:block">
          {chapters.map((c, i) => (
            <li key={c.tag} className={`bp-mono flex items-center justify-end gap-3 text-xs uppercase transition-colors duration-500 ${i === chapter ? "text-white" : i < chapter ? "text-blueprint-line" : "text-blueprint-line/40"}`}>
              {c.tag}
              <span className={`block h-px transition-all duration-500 ${i === chapter ? "w-10 bg-brass" : "w-5 bg-current"}`} />
            </li>
          ))}
        </ol>

        {/* caption */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-blueprint-900/90 via-blueprint-900/50 to-transparent px-5 pb-10 pt-20 sm:px-10 sm:pb-14 lg:inset-x-auto lg:left-0 lg:max-w-2xl lg:bg-gradient-to-r lg:from-blueprint-900/80 lg:via-blueprint-900/40 lg:pb-16 lg:pr-24">
          {chapter === 0 ? (
            <div className="story-caption max-w-xl">
              <p className="bp-mono text-xs uppercase text-brass">Custom cabinetry · Brampton &amp; the GTA</p>
              <h1 className="mt-2 text-[2.6rem] font-semibold leading-[1.02] text-white sm:text-6xl lg:text-7xl">{company.tagline}</h1>
              <p className="mt-3 max-w-md text-[1.05rem] text-blueprint-line sm:text-lg">
                Scroll to watch us tear out an old kitchen and build a new one. Then design your own.
              </p>
            </div>
          ) : (
            <div key={chapter} className="story-caption max-w-md">
              <h1 className="sr-only">{company.tagline}</h1>
              <p className="bp-mono text-xs uppercase text-brass">
                {String(chapter + 1).padStart(2, "0")} — {ch.tag}
              </p>
              <h2 className="mt-2 text-[2rem] font-semibold leading-[1.05] text-white sm:text-5xl">{ch.title}</h2>
              <p className="mt-3 text-[1.05rem] text-blueprint-line sm:text-lg">{ch.text}</p>
              {last && (
                <div className="mt-6 grid grid-cols-[1.4fr_1fr] gap-3 sm:flex">
                  <button type="button" onClick={toStudio} className={buttonClass("primary", "w-full px-3 sm:w-auto sm:px-6")}>
                    Design yours ↓
                  </button>
                  <Link href="/#quote" className="inline-flex min-h-12 items-center justify-center rounded-xl px-4 font-semibold text-white ring-1 ring-white/40 sm:px-6">
                    Free quote
                  </Link>
                </div>
              )}
            </div>
          )}
          <div aria-hidden="true" className="mt-6 h-0.5 w-full max-w-md overflow-hidden bg-white/15">
            <div ref={bar} className="h-full origin-left bg-brass" style={{ transform: "scaleX(0)" }} />
          </div>
        </div>

        {chapter === 0 && (
          <p aria-hidden="true" className="bp-mono pointer-events-none absolute left-1/2 top-[30%] -translate-x-1/2 animate-pulse text-xs uppercase text-blueprint-line">
            Scroll to build ↓
          </p>
        )}
      </div>
      {/* screen-reader version of the story */}
      <ol className="sr-only">
        {chapters.map((c) => (
          <li key={c.tag}>
            {c.title}. {c.text}
          </li>
        ))}
      </ol>
    </section>
  );
}

/** No-3D version (reduced motion, data saver, no WebGL): the same story as a blueprint timeline. */
function StaticStory() {
  return (
    <section aria-labelledby="story-title" className="bp-grid pb-16 pt-24 text-white sm:pb-24 sm:pt-32">
      <div className="container-x">
        <p className="bp-mono text-xs uppercase text-brass">Custom cabinetry · Brampton &amp; the GTA</p>
        <h1 className="mt-2 text-[2.4rem] font-semibold leading-[1.05] text-white sm:text-6xl">{company.tagline}</h1>
        <h2 id="story-title" className="mt-6 text-[1.6rem] font-semibold text-white sm:text-[2.2rem]">From old kitchen to new, step by step</h2>
        <ol className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {chapters.map((c, i) => (
            <li key={c.tag} className="border border-blueprint-line/30 p-5">
              <p className="bp-mono text-xs uppercase text-blueprint-line">{String(i + 1).padStart(2, "0")} — {c.tag}</p>
              <h3 className="mt-2 font-sans text-xl font-semibold text-white">{c.title}</h3>
              <p className="mt-1 text-blueprint-line">{c.text}</p>
            </li>
          ))}
        </ol>
        <div className="relative mt-10 aspect-[16/9] overflow-hidden border border-blueprint-line/30">
          <Image src="/images/kitchens/gray-granite-kitchen-1.jpg" alt="A finished kitchen by Friends Kitchen Cabinets" fill sizes="92vw" className="object-cover" />
        </div>
      </div>
    </section>
  );
}
