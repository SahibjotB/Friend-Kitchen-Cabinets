"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { company } from "@/data/company";
import { detectTier, type Tier } from "@/lib/device";
import { buttonClass } from "@/components/ui/Button";
import {
  CABINETS,
  COUNTERS,
  DEFAULT_CONFIG,
  HARDWARE,
  ISLANDS,
  STYLES,
  describe,
  findFinish,
  type Finish,
  type StudioConfig,
} from "@/data/studio";

const StudioScene = dynamic(() => import("@/components/three/StudioScene"), { ssr: false });

const noopSubscribe = () => () => {};

type TabId = "style" | "cabinets" | "island" | "counter" | "hardware";
const TABS: { id: TabId; label: string }[] = [
  { id: "style", label: "Door style" },
  { id: "cabinets", label: "Cabinets" },
  { id: "island", label: "Island" },
  { id: "counter", label: "Counter" },
  { id: "hardware", label: "Hardware" },
];

const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];

export default function Hero() {
  const tier = useSyncExternalStore(noopSubscribe, detectTier, () => "none" as Tier);
  const [config, setConfig] = useState<StudioConfig>(DEFAULT_CONFIG);
  const [tab, setTab] = useState<TabId>("style");
  const [load3d, setLoad3d] = useState(false);
  const [ready, setReady] = useState(false);
  const [inView, setInView] = useState(true);
  const [flash, setFlash] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const yaw = useRef(0);

  // Load the 3D studio right after the page settles (the heading paints first).
  useEffect(() => {
    if (tier === "none") return;
    const start = () => setLoad3d(true);
    if (tier === "high") {
      const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300));
      const id = ric(start, { timeout: 1200 });
      return () => (window.cancelIdleCallback ?? window.clearTimeout)(id as number);
    }
    // Phones: build on the first touch, or by itself a moment after the page settles.
    const events = ["pointerdown", "touchstart", "scroll", "keydown"] as const;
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

  // Stop rendering when the stage scrolls away.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "80px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Drag (or swipe sideways) to orbit; vertical swipes still scroll the page.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let startX = 0;
    let startYaw = 0;
    let down = false;
    const onDown = (e: PointerEvent) => {
      down = true;
      startX = e.clientX;
      startYaw = yaw.current;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      yaw.current = Math.max(-0.75, Math.min(0.75, startYaw - (e.clientX - startX) * 0.006));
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

  const update = (patch: Partial<StudioConfig>) => {
    setConfig((c) => ({ ...c, ...patch }));
    setFlash((n) => n + 1);
  };
  const surprise = () =>
    update({
      style: pick(STYLES).id,
      cabinets: pick(CABINETS).id,
      island: pick(ISLANDS).id,
      counter: pick(COUNTERS).id,
      hardware: pick(HARDWARE).id,
    });
  const quoteThis = () => {
    const text = `My design from the studio: ${describe(config)}.`;
    try {
      sessionStorage.setItem("fkc-design", text);
    } catch {}
    window.dispatchEvent(new CustomEvent("fkc:design", { detail: text }));
  };

  const show3d = load3d && tier !== "none";
  const spec: [string, string][] = [
    ["Door", STYLES.find((s) => s.id === config.style)!.label],
    ["Cabinets", findFinish(CABINETS, config.cabinets).label],
    ["Island", config.island === "match" ? "Matching" : findFinish(ISLANDS, config.island).label],
    ["Counter", findFinish(COUNTERS, config.counter).label],
    ["Hardware", findFinish(HARDWARE, config.hardware).label],
  ];

  return (
    <section aria-labelledby="hero-title" className="bp-grid relative overflow-hidden text-white">
      <div className="flex h-[calc(100svh-4rem)] min-h-[620px] flex-col pb-[4.75rem] md:pb-0 lg:grid lg:h-auto lg:min-h-[calc(100svh-4rem)] lg:grid-cols-12">
        {/* Copy + controls */}
        <div className="relative z-10 flex shrink-0 flex-col lg:col-span-5 lg:justify-center lg:py-10 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:pr-4">
          <div className="container-x pb-1 pt-4 sm:pb-3 sm:pt-10 lg:px-0 lg:pt-0">
            <p className="bp-mono hero-in mb-2 text-[0.7rem] uppercase text-blueprint-line" style={{ ["--d" as string]: "0s" }}>
              Sheet A-00 · Design studio · Live
            </p>
            <h1 id="hero-title" className="hero-in text-[1.95rem] font-semibold leading-[1.05] text-white sm:text-5xl lg:text-[3.5rem]" style={{ ["--d" as string]: ".08s" }}>
              {company.tagline}
            </h1>
            <p className="hero-in mt-1.5 max-w-xl text-[0.95rem] text-white/80 sm:mt-4 sm:text-lg" style={{ ["--d" as string]: ".16s" }}>
              <span className="sm:hidden">Pick a style and finishes. Watch us rebuild it in 3D.</span>
              <span className="hidden sm:inline">Design your kitchen right here. Pick a style and finishes and watch us rebuild it in 3D, then we make it for real in our Brampton shop.</span>
            </p>
          </div>

          {/* Desktop: controls live in the copy column */}
          <div className="hidden lg:block">
            <Controls tab={tab} setTab={setTab} config={config} update={update} surprise={surprise} quoteThis={quoteThis} />
          </div>
        </div>

        {/* Stage */}
        <div className="relative min-h-0 flex-1 lg:col-span-7">
          <div
            ref={stage}
            className="relative h-full min-h-[200px] cursor-grab touch-pan-y select-none active:cursor-grabbing lg:h-full"
            aria-label="3D preview of your kitchen design. Drag sideways to look around."
            role="img"
          >
            {/* Line drawing while the 3D loads, and the fallback for low-power devices */}
            <ElevationSketch faded={ready} />
            {show3d && (
              <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
                <StudioScene config={config} yaw={yaw} active={inView} high={tier === "high"} onReady={() => setReady(true)} />
              </div>
            )}

            {/* HUD */}
            <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-3 sm:inset-x-5 sm:top-5">
              <span className="bp-mono rounded-md border border-blueprint-line/40 bg-blueprint-900/60 px-2 py-1 text-[0.62rem] uppercase text-blueprint-line backdrop-blur">
                {ready ? "Drag to look around" : tier === "none" ? "Elevation · front" : "Drafting…"}
              </span>
              <span key={flash} className="bp-mono hud-ping rounded-md border border-brass/50 bg-blueprint-900/60 px-2 py-1 text-[0.62rem] uppercase text-brass backdrop-blur">
                {flash ? "Spec updated · rebuilding" : "Rev. 01"}
              </span>
            </div>

            {/* Title block (spec sheet) */}
            <dl className="bp-mono pointer-events-none absolute bottom-3 right-3 hidden w-64 grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 rounded-md border border-blueprint-line/40 bg-blueprint-900/70 p-3 text-[0.62rem] uppercase text-blueprint-line backdrop-blur sm:grid lg:bottom-6 lg:right-6">
              {spec.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-blueprint-line/70">{k}</dt>
                  <dd key={v} className="spec-in truncate text-white">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-blueprint to-transparent lg:hidden" />
          </div>
        </div>

        {/* Phones / tablets: controls under the stage */}
        <div className="shrink-0 lg:hidden">
          <Controls tab={tab} setTab={setTab} config={config} update={update} surprise={surprise} quoteThis={quoteThis} />
        </div>
      </div>
      <p className="sr-only" aria-live="polite">Current design: {describe(config)}.</p>
    </section>
  );
}

function Controls({
  tab,
  setTab,
  config,
  update,
  surprise,
  quoteThis,
}: {
  tab: TabId;
  setTab: (t: TabId) => void;
  config: StudioConfig;
  update: (p: Partial<StudioConfig>) => void;
  surprise: () => void;
  quoteThis: () => void;
}) {
  const finishes: Record<Exclude<TabId, "style">, Finish[]> = { cabinets: CABINETS, island: ISLANDS, counter: COUNTERS, hardware: HARDWARE };
  return (
    <div className="container-x pb-3 pt-1 sm:pb-6 lg:mt-7 lg:px-0 lg:pb-0">
      <div role="tablist" aria-label="Design options" className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5 lg:mx-0 lg:flex-wrap lg:px-0">
        {TABS.map((t, i) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            aria-controls="studio-panel"
            onClick={() => setTab(t.id)}
            className={`bp-mono min-h-10 shrink-0 rounded-full border px-3.5 text-[0.7rem] uppercase transition-colors ${
              tab === t.id ? "border-brass bg-brass text-blueprint-900" : "border-blueprint-line/40 text-blueprint-line hover:border-blueprint-line"
            }`}
          >
            <span>0{i + 1} </span>
            {t.label}
          </button>
        ))}
      </div>

      <div id="studio-panel" role="tabpanel" key={tab} className="panel-in mt-2.5 min-h-[5.25rem] sm:mt-3">
        {tab === "style" ? (
          <div className="grid grid-cols-3 gap-2">
            {STYLES.map((s) => {
              const on = config.style === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => update({ style: s.id })}
                  className={`group rounded-xl border p-2 text-left transition-all active:scale-95 ${on ? "border-brass bg-white/10" : "border-blueprint-line/30 hover:border-blueprint-line/70"}`}
                >
                  <DoorIcon kind={s.id} on={on} />
                  <span className="mt-1.5 block text-[0.85rem] font-semibold leading-tight">{s.label}</span>
                  <span className="hidden text-[0.72rem] text-white/60 sm:block">{s.note}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="no-scrollbar -mx-5 flex gap-x-1 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:gap-x-2 sm:gap-y-3 sm:px-0">
            {finishes[tab].map((f) => {
              const on = config[tab] === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => update({ [tab]: f.id } as Partial<StudioConfig>)}
                  className="group flex w-[4.3rem] shrink-0 flex-col items-center gap-1.5 text-center active:scale-95"
                >
                  <span
                    className={`block size-11 rounded-full sm:size-12 ring-offset-2 ring-offset-blueprint transition-all ${on ? "scale-110 ring-2 ring-brass" : "ring-1 ring-white/25 group-hover:ring-white/60"}`}
                    style={{ background: f.swatch }}
                  />
                  <span className={`text-[0.7rem] leading-tight ${on ? "text-white" : "text-white/65"}`}>{f.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-3 grid grid-cols-[auto_1fr] gap-2 sm:mt-4 sm:flex">
        <button
          type="button"
          onClick={surprise}
          className="bp-mono inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-blueprint-line/50 px-4 text-[0.72rem] uppercase text-blueprint-line transition-colors hover:border-white hover:text-white active:scale-95"
        >
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3" /></svg>
          Surprise me
        </button>
        <Link href="#quote" onClick={quoteThis} className={buttonClass("primary", "w-full px-4 sm:w-auto")}>
          Quote this design
        </Link>
      </div>
      <Link href="/design-ideas" className="mt-3 hidden sm:inline-flex min-h-11 items-center gap-2 text-[0.95rem] font-semibold text-brass underline-offset-4 hover:underline">
        Or send a photo of your room for free ideas →
      </Link>
    </div>
  );
}

function DoorIcon({ kind, on }: { kind: string; on: boolean }) {
  const s = on ? "#c9a45c" : "#7fb2e5";
  return (
    <svg viewBox="0 0 40 52" className="h-8 w-auto sm:h-11" fill="none" stroke={s} strokeWidth="1.5" aria-hidden="true">
      <rect x="2" y="2" width="36" height="48" rx="1" />
      {kind !== "slab" && <rect x="8" y="8" width="24" height="36" />}
      {kind === "classic" && <rect x="12" y="12" width="16" height="28" />}
      {kind === "classic" ? <circle cx="32" cy="27" r="1.8" fill={s} /> : <path d="M33 18v14" strokeWidth="2.2" strokeLinecap="round" />}
    </svg>
  );
}

/** Kitchen elevation drawn in blueprint lines. Shows while 3D loads and stays as the fallback. */
function ElevationSketch({ faded }: { faded: boolean }) {
  return (
    <svg
      viewBox="0 0 600 360"
      className={`sketch absolute inset-0 m-auto h-[82%] w-[92%] text-blueprint-line transition-opacity duration-700 ${faded ? "opacity-0" : "opacity-100"}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      aria-hidden="true"
    >
      <path d="M20 320H580M40 320V60M40 60H560V320" opacity=".5" />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <rect x={60 + i * 70} y={200} width={66} height={110} />
          {i % 2 ? <path d={`M${66 + i * 70} 236H${120 + i * 70}M${66 + i * 70} 272H${120 + i * 70}`} /> : <rect x={68 + i * 70} y={208} width={50} height={94} />}
          {i !== 2 && <rect x={60 + i * 70} y={80} width={66} height={100} />}
          {i !== 2 && <rect x={68 + i * 70} y={88} width={50} height={84} />}
        </g>
      ))}
      <path d="M52 196H416" strokeWidth="2.4" />
      <path d="M200 90h66l10 50h-86z" />
      <rect x="420" y="70" width="70" height="240" />
      <path d="M455 70v240M420 190h70" />
      <rect x="495" y="110" width="60" height="200" />
      <path d="M60 340h350M60 334v12M410 334v12" opacity=".6" />
      <text x="235" y="355" fill="currentColor" stroke="none" fontSize="11" fontFamily="ui-monospace,monospace">3100</text>
    </svg>
  );
}
