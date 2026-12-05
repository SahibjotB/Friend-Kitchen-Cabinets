"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { detectTier, type Tier } from "@/lib/device";
import { buttonClass } from "@/components/ui/Button";
import Logo from "@/components/ui/Logo";
import { company } from "@/data/company";
import StudioControls, { type TabId } from "@/components/ui/StudioControls";
import { CABINETS, COUNTERS, HARDWARE, ISLANDS, ROOMS, ROOM_IDS, STYLES, describe, findFinish, type RoomId, type StudioConfig } from "@/data/studio";

// Fraction of the section's scroll where the story ends and the studio takes over (matches STORY_END in BlueprintScene).
const STORY_END = 0.84;
const STUDIO_AT = STORY_END + 0.03;
const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];

const BlueprintScene = dynamic(() => import("@/components/three/BlueprintScene"), { ssr: false });
const noopSubscribe = () => () => {};

// Start of each chapter as a fraction of the story's scroll (matches PHASES in BlueprintScene).
const AT = [0, 0.14, 0.24, 0.46, 0.58, 0.86];
const TAGS = ["Plan", "Today", "Demolition", "Design", "Build", "Reveal"];
const COPY: Record<RoomId, [string, string][]> = {
  kitchen: [
    ["It starts on paper", "We measure every wall, window and outlet, then draw your room to the millimetre."],
    ["Your kitchen, as it is", "Dated doors, wasted corners and never enough drawers. We've seen it all."],
    ["Out with the old", "Our crew takes the old cabinets out cleanly and protects your floors and walls."],
    ["Drafted in 3D", "Every cabinet is designed in 3D, so you see your new kitchen before we cut a single board."],
    ["Built in our Brampton shop", "Boxes, drawers, doors and counters are made to fit, then installed piece by piece."],
    ["Lights on. Welcome home.", "A kitchen built around the way your family lives."],
  ],
  closet: [
    ["It starts on paper", "We measure the room, the ceiling and every wardrobe you own."],
    ["Your closet, as it is", "Bifold doors, one wire shelf and clothes piled on the floor."],
    ["Out with the old", "The old doors, shelving and dresser come out in an afternoon."],
    ["Drafted in 3D", "Long hang, double hang, drawers and shelves, planned around your clothes."],
    ["Built in our Brampton shop", "Panels, rods and drawers go up piece by piece, then the island lands."],
    ["Lights on. Get dressed.", "A walk-in closet where everything has a place."],
  ],
  vanity: [
    ["It starts on paper", "We measure the walls, plumbing and window so everything lines up."],
    ["Your washroom, as it is", "A dated vanity, a tired mirror and a tub that takes up the room."],
    ["Out with the old", "Vanity, mirror and the old tub come out cleanly."],
    ["Drafted in 3D", "A floating double vanity and linen tower, planned around your plumbing."],
    ["Built in our Brampton shop", "Vanity, counter, sinks and mirrors are installed piece by piece."],
    ["Lights on. Unwind.", "A washroom that feels like a spa every morning."],
  ],
};
const chaptersFor = (room: RoomId) => COPY[room].map(([title, text], i) => ({ at: AT[i], tag: TAGS[i], title, text }));
const chapters = chaptersFor("kitchen");

export default function BuildStory() {
  // Server render assumes 3D (the landing must not jump); no-WebGL devices switch to the static story.
  const tier = useSyncExternalStore(noopSubscribe, detectTier, () => "low" as Tier);
  const section = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [chapter, setChapter] = useState(0);
  const [load, setLoad] = useState(false);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [studio, setStudio] = useState(false);
  const studioRef = useRef(false);
  const [room, setRoom] = useState<RoomId>("kitchen");
  const [config, setConfig] = useState<StudioConfig>(ROOMS.kitchen.defaults);
  const [tab, setTab] = useState<TabId>("style");
  const [flash, setFlash] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const yaw = useRef(0);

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
      const sp = Math.min(1, p / STORY_END);
      if (bar.current) bar.current.style.transform = `scaleX(${sp})`;
      const inStudio = p >= STUDIO_AT;
      if (inStudio !== studioRef.current) {
        studioRef.current = inStudio;
        setStudio(inStudio);
        document.documentElement.dataset.story = inStudio ? "done" : "playing";
      }
      let c = 0;
      AT.forEach((at, i) => sp >= at && (c = i));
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
      delete document.documentElement.dataset.story;
    };
  }, []);

  // In the studio, drag (or swipe sideways) to orbit the kitchen; vertical swipes still scroll.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let startX = 0;
    let startYaw = 0;
    let down = false;
    const onDown = (e: PointerEvent) => {
      if (!studioRef.current || (e.target as HTMLElement).closest("button,a,[role=tablist]")) return;
      down = true;
      startX = e.clientX;
      startYaw = yaw.current;
    };
    const onMove = (e: PointerEvent) => {
      if (down) yaw.current = Math.max(-0.8, Math.min(0.8, startYaw - (e.clientX - startX) * 0.006));
    };
    const onUp = () => (down = false);
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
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

  // This is the landing: the heading paints first, then the 3D loads straight away
  // (shaders are compiled on its first frame and it fades in, so nothing pops mid-scroll).
  useEffect(() => {
    if (tier === "none") return;
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
    const id = ric(() => setLoad(true), { timeout: 900 });
    return () => (window.cancelIdleCallback ?? window.clearTimeout)(id as number);
  }, [tier]);

  const toStudio = () => {
    const el = section.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (el.offsetHeight - window.innerHeight) * (STUDIO_AT + 0.04), behavior: "auto" });
  };
  const update = useCallback((patch: Partial<StudioConfig>) => {
    setConfig((c) => ({ ...c, ...patch }));
    setFlash((n) => n + 1);
  }, []);
  const surprise = () =>
    update({ style: pick(STYLES).id, cabinets: pick(CABINETS).id, island: pick(ISLANDS).id, counter: pick(COUNTERS).id, hardware: pick(HARDWARE).id });
  const quoteThis = () => {
    const text = `My design from the studio: ${describe(config, room)}.`;
    try {
      sessionStorage.setItem("fkc-design", text);
    } catch {}
    window.dispatchEvent(new CustomEvent("fkc:design", { detail: text }));
  };
  const specValue: Record<string, string> = {
    style: STYLES.find((st) => st.id === config.style)!.label,
    cabinets: findFinish(CABINETS, config.cabinets).label,
    island: config.island === "match" ? "Matching" : findFinish(ISLANDS, config.island).label,
    counter: findFinish(COUNTERS, config.counter).label,
    hardware: findFinish(HARDWARE, config.hardware).label,
  };
  const spec: [string, string][] = ROOMS[room].tabs.map(([k, label]) => [label.replace("Door style", "Door"), specValue[k]]);

  // Switching rooms replays the story from the top for that room.
  const switchRoom = (r: RoomId) => {
    if (r === room) return;
    setRoom(r);
    setConfig(ROOMS[r].defaults);
    setTab("style");
    yaw.current = 0;
    const el = section.current;
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: "auto" });
  };

  if (tier === "none") return <StaticStory />;

  const chapters = chaptersFor(room);
  const ch = chapters[chapter];
  const last = chapter === chapters.length - 1;
  const roomDef = ROOMS[room];

  return (
    <section ref={section} id="our-process-3d" aria-label="How we rebuild your kitchen" className="relative h-[640svh] bg-blueprint">
      <div ref={stage} className={`sticky top-0 h-[100svh] touch-pan-y overflow-hidden bp-grid ${studio ? "cursor-grab active:cursor-grabbing" : ""}`}>
        {load && (
          <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}>
            <BlueprintScene room={room} progress={progress} high={tier === "high"} active={near} config={config} yaw={yaw} onReady={() => setReady(true)} />
          </div>
        )}

        {/* drawing-sheet frame */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-3 border border-blueprint-line/30 sm:inset-6" />
        {/* top bar: brand + skip (the site navbar appears once the story ends) */}
        <div inert={last || studio} className={`absolute inset-x-3 top-3 flex items-center justify-between gap-3 px-3 pt-3 transition-opacity duration-500 sm:inset-x-6 sm:top-6 sm:px-5 ${last || studio ? "opacity-0" : ""}`}>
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
        <div inert={studio} className={`pointer-events-none absolute inset-x-3 top-[5rem] flex items-center justify-between gap-3 px-3 transition-opacity duration-500 sm:inset-x-6 sm:top-[6.25rem] sm:px-5 ${studio ? "opacity-0" : ""}`}>
          <RoomSwitch room={room} onPick={switchRoom} />
          <span aria-hidden="true" className="bp-mono shrink-0 text-[0.62rem] uppercase text-blueprint-line sm:text-xs">
            Phase {String(chapter + 1).padStart(2, "0")}/{String(chapters.length).padStart(2, "0")}
          </span>
        </div>

        {/* phase rail (desktop) */}
        <ol aria-hidden="true" className={`pointer-events-none absolute right-10 top-1/2 hidden -translate-y-1/2 space-y-4 transition-opacity duration-500 lg:block ${studio ? "opacity-0" : ""}`}>
          {chapters.map((c, i) => (
            <li key={c.tag} className={`bp-mono flex items-center justify-end gap-3 text-xs uppercase transition-colors duration-500 ${i === chapter ? "text-white" : i < chapter ? "text-blueprint-line" : "text-blueprint-line/40"}`}>
              {c.tag}
              <span className={`block h-px transition-all duration-500 ${i === chapter ? "w-10 bg-brass" : "w-5 bg-current"}`} />
            </li>
          ))}
        </ol>

        {/* caption */}
        <div inert={studio} className={`transition-opacity duration-500 ${studio ? "pointer-events-none opacity-0" : ""} absolute inset-x-0 bottom-0 bg-gradient-to-t from-blueprint-900/90 via-blueprint-900/50 to-transparent px-5 pb-10 pt-20 sm:px-10 sm:pb-14 lg:inset-x-auto lg:left-0 lg:max-w-2xl lg:bg-gradient-to-r lg:from-blueprint-900/80 lg:via-blueprint-900/40 lg:pb-16 lg:pr-24`}>
          {chapter === 0 ? (
            <div className="story-caption max-w-xl">
              <p className="bp-mono text-xs uppercase text-brass">Custom cabinetry · Brampton &amp; the GTA</p>
              <h1 className="mt-2 text-[2.6rem] font-semibold leading-[1.02] text-white sm:text-6xl lg:text-7xl">{company.tagline}</h1>
              <p className="mt-3 max-w-md text-[1.05rem] text-blueprint-line sm:text-lg">
                Scroll to watch us tear out an old {roomDef.noun} and build a new one. Then design your own.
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
                    Make it yours ↓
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

        {/* Studio: the same kitchen, now editable */}
        <div
          inert={!studio}
          aria-hidden={!studio}
          className={`studio-panel absolute inset-x-0 bottom-0 z-10 rounded-t-3xl bg-blueprint-900/88 px-5 pb-[5.25rem] pt-4 text-white shadow-[0_-20px_60px_-20px_rgb(0_0_0/0.5)] backdrop-blur-md md:pb-6 lg:inset-y-0 lg:left-0 lg:right-auto lg:flex lg:w-[calc(max(2rem,(100vw-80rem)/2+2rem)+32rem)] lg:max-w-[50vw] lg:flex-col lg:overflow-y-auto lg:justify-center lg:rounded-none lg:bg-transparent lg:bg-gradient-to-r lg:from-blueprint-900/95 lg:via-blueprint-900/92 lg:via-88% lg:to-blueprint-900/0 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:pr-12 lg:shadow-none lg:backdrop-blur-none ${
            studio ? "is-open" : ""
          }`}
        >
          <div className="mb-3 flex items-center justify-between gap-3 lg:mb-5">
            <p className="bp-mono whitespace-nowrap text-[0.68rem] uppercase text-brass">Design studio</p>
            <RoomSwitch room={room} onPick={switchRoom} compact />
          </div>
          <h2 className="mt-1 text-[1.6rem] font-semibold leading-tight text-white lg:text-5xl">Now make it yours</h2>
          <p className="mb-3 hidden text-white/75 lg:mt-3 lg:mb-6 lg:block lg:text-lg">
            This is the {roomDef.noun} we just built. Change the doors, colours, counter and hardware and watch us rebuild it.
          </p>
          <StudioControls tabs={roomDef.tabs} tab={tab} setTab={setTab} config={config} update={update} surprise={surprise} quoteThis={quoteThis} />
        </div>
        {studio && (
          <>
            <div className="pointer-events-none absolute right-3 top-[4.75rem] flex gap-2 sm:right-6 lg:top-24">
              <span className="bp-mono rounded-md border border-blueprint-line/40 bg-blueprint-900/70 px-2 py-1 text-[0.62rem] uppercase text-blueprint-line backdrop-blur">Drag to look around</span>
              <span key={flash} className="bp-mono hud-ping rounded-md border border-brass/50 bg-blueprint-900/70 px-2 py-1 text-[0.62rem] uppercase text-brass backdrop-blur">
                {flash ? "Rebuilding" : "Rev. 01"}
              </span>
            </div>
            <dl className="bp-mono pointer-events-none absolute bottom-6 right-6 hidden w-64 grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 rounded-md border border-blueprint-line/40 bg-blueprint-900/75 p-3 text-[0.62rem] uppercase text-blueprint-line backdrop-blur lg:grid">
              {spec.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-blueprint-line/70">{k}</dt>
                  <dd key={v} className="spec-in truncate text-white">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="sr-only" aria-live="polite">Current design: {describe(config, room)}.</p>
          </>
        )}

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

/** Kitchen / Closet / Vanity: which room the story builds. */
function RoomSwitch({ room, onPick, compact = false }: { room: RoomId; onPick: (r: RoomId) => void; compact?: boolean }) {
  return (
    <div role="radiogroup" aria-label="Pick a room to build" className="pointer-events-auto flex rounded-full border border-blueprint-line/40 bg-blueprint-900/60 p-1 backdrop-blur">
      {ROOM_IDS.map((r) => {
        const on = r === room;
        return (
          <button
            key={r}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onPick(r)}
            className={`bp-mono rounded-full uppercase transition-colors ${compact ? "min-h-8 px-2.5 text-[0.6rem]" : "min-h-9 px-3 text-[0.66rem] sm:px-4 sm:text-[0.72rem]"} ${
              on ? "bg-brass text-blueprint-900" : "text-blueprint-line hover:text-white"
            }`}
          >
            {ROOMS[r].label}
          </button>
        );
      })}
    </div>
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
