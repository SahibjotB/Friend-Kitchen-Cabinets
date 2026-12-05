"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { detectTier, type Tier } from "@/lib/device";
import { buttonClass } from "@/components/ui/Button";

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
  const tier = useSyncExternalStore(noopSubscribe, detectTier, () => "none" as Tier);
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

  // Load the 3D only when the visitor scrolls close to it (keeps the first page load light).
  useEffect(() => {
    const el = section.current;
    if (!el || tier === "none") return;
    const io = new IntersectionObserver(
      ([e]) => {
        setNear(e.isIntersecting);
        if (e.isIntersecting && window.scrollY > 40) setLoad(true);
      },
      { rootMargin: "60% 0px 60% 0px" },
    );
    io.observe(el);
    const onScroll = () => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 1.6 && r.bottom > 0) setLoad(true);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [tier]);

  if (tier === "none") return <StaticStory />;

  const ch = chapters[chapter];
  const last = chapter === chapters.length - 1;

  return (
    <section ref={section} id="our-process-3d" aria-label="How we rebuild your kitchen" className="relative h-[560svh] bg-blueprint">
      <div className="sticky top-0 h-[100svh] overflow-hidden bp-grid">
        {load && <BlueprintScene progress={progress} high={tier === "high"} active={near} />}

        {/* drawing-sheet frame */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-3 border border-blueprint-line/30 sm:inset-6" />
        <div aria-hidden="true" className="pointer-events-none absolute left-3 right-3 top-16 flex items-center justify-between px-3 pt-3 sm:left-6 sm:right-6 sm:top-20 sm:px-5">
          <span className="bp-mono text-[0.65rem] uppercase text-blueprint-line sm:text-xs">Sheet A-02 · Kitchen renovation</span>
          <span className="bp-mono text-[0.65rem] uppercase text-blueprint-line sm:text-xs">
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
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-blueprint-900/90 via-blueprint-900/50 to-transparent px-5 pb-24 pt-20 sm:px-10 sm:pb-14 lg:inset-x-auto lg:left-0 lg:max-w-2xl lg:bg-gradient-to-r lg:from-blueprint-900/80 lg:via-blueprint-900/40 lg:pb-16 lg:pr-24">
          <div key={chapter} className="story-caption max-w-md">
            <p className="bp-mono text-xs uppercase text-brass">
              {String(chapter + 1).padStart(2, "0")} — {ch.tag}
            </p>
            <h2 className="mt-2 text-[2rem] font-semibold leading-[1.05] text-white sm:text-5xl">{ch.title}</h2>
            <p className="mt-3 text-[1.05rem] text-blueprint-line sm:text-lg">{ch.text}</p>
            {last && (
              <div className="mt-6 grid grid-cols-2 gap-3 sm:flex">
                <Link href="/#quote" className={buttonClass("primary", "w-full px-3 sm:w-auto sm:px-6")}>Start My Kitchen</Link>
                <Link href="/design-ideas" className="inline-flex min-h-12 items-center justify-center rounded-xl px-4 font-semibold text-white ring-1 ring-white/40 sm:px-6">
                  Free Design Ideas
                </Link>
              </div>
            )}
          </div>
          <div aria-hidden="true" className="mt-6 h-0.5 w-full max-w-md overflow-hidden bg-white/15">
            <div ref={bar} className="h-full origin-left bg-brass" style={{ transform: "scaleX(0)" }} />
          </div>
        </div>

        {chapter === 0 && (
          <p aria-hidden="true" className="bp-mono pointer-events-none absolute left-1/2 top-[38%] -translate-x-1/2 animate-pulse text-xs uppercase text-blueprint-line">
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
    <section aria-labelledby="story-title" className="bp-grid py-16 text-white sm:py-24">
      <div className="container-x">
        <p className="bp-mono text-xs uppercase text-brass">Sheet A-02 · Kitchen renovation</p>
        <h2 id="story-title" className="mt-2 text-[2rem] font-semibold text-white sm:text-[2.6rem]">From old kitchen to new, step by step</h2>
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
