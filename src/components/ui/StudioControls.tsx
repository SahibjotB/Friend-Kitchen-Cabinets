"use client";

import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";
import { useEffect, useState } from "react";
import { CABINETS, COUNTERS, HARDWARE, ISLANDS, STYLES, type Finish, type RoomId, type StudioConfig, type TabKey } from "@/data/studio";
import { MATERIALS, RATES, SIZE, estimate, money, type MaterialId } from "@/data/pricing";

export type TabId = TabKey;

export default function StudioControls({
  tab,
  setTab,
  config,
  update,
  surprise,
  quoteThis,
  tabs,
  room,
  onEstimate,
}: {
  tabs: [TabId, string][];
  room: RoomId;
  onEstimate: (text: string | null) => void;
  tab: TabId;
  setTab: (t: TabId) => void;
  config: StudioConfig;
  update: (p: Partial<StudioConfig>) => void;
  surprise: () => void;
  quoteThis: (e?: React.MouseEvent) => void;
}) {
  const finishes: Record<Exclude<TabId, "style" | "estimate">, Finish[]> = { cabinets: CABINETS, island: ISLANDS, counter: COUNTERS, hardware: HARDWARE };
  return (
    <div>
      <div role="tablist" aria-label="Design options" className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5 lg:mx-0 lg:flex-wrap lg:px-0">
        {tabs.map(([id, label]) => ({ id, label })).map((t, i) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            aria-controls="studio-panel"
            onClick={() => setTab(t.id)}
            className={`bp-mono min-h-10 shrink-0 rounded-full border px-3.5 text-[0.68rem] active:scale-95 uppercase transition-colors ${
              tab === t.id ? "border-brass bg-brass text-blueprint-900" : "border-blueprint-line/40 text-blueprint-line hover:border-blueprint-line"
            }`}
          >
            <span className="hidden lg:inline">0{i + 1} </span>
            {t.label}
          </button>
        ))}
      </div>

      <div id="studio-panel" role="tabpanel" key={tab} className="panel-in mt-2.5 min-h-[4.6rem] sm:mt-3 lg:min-h-[5.25rem]">
        {tab === "estimate" ? (
          <EstimatePanel room={room} config={config} onEstimate={onEstimate} />
        ) : tab === "style" ? (
          <div className="grid grid-cols-3 gap-2">
            {STYLES.map((s) => {
              const on = config.style === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => update({ style: s.id })}
                  className={`group flex items-center gap-2 rounded-xl border p-2 text-left transition-all active:scale-95 lg:block ${on ? "border-brass bg-white/10" : "border-blueprint-line/30 hover:border-blueprint-line/70"}`}
                >
                  <DoorIcon kind={s.id} on={on} />
                  <span className="block text-[0.8rem] font-semibold leading-tight lg:mt-1.5 lg:text-[0.85rem]">{s.label}</span>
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

      <div className="mt-2.5 grid grid-cols-[auto_1fr] gap-2 sm:mt-4 sm:flex">
        <button
          type="button"
          onClick={surprise}
          aria-label="Surprise me"
          className="bp-mono inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-blueprint-line/50 px-4 text-[0.72rem] uppercase text-blueprint-line transition-colors hover:border-white hover:text-white active:scale-95"
        >
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3" /></svg>
          <span className="hidden min-[400px]:inline">Surprise me</span>
        </button>
        <Link href="/contact#get-quote" onClick={quoteThis} className={buttonClass("primary", "w-full whitespace-nowrap px-4 sm:w-auto")}>
          Quote this design
        </Link>
      </div>
      <Link href="/design-ideas" className="mt-3 hidden sm:inline-flex min-h-11 items-center gap-2 text-[0.95rem] font-semibold text-brass underline-offset-4 hover:underline">
        Or send a photo of your room for free ideas →
      </Link>
    </div>
  );
}

const sizeStore: Partial<Record<RoomId, number>> = {};
let materialStore: MaterialId = "painted";
let islandStore = true;

function EstimatePanel({ room, config, onEstimate }: { room: RoomId; config: StudioConfig; onEstimate: (text: string | null) => void }) {
  const lim = SIZE[room];
  const [material, setMaterial] = useState<MaterialId>(materialStore);
  const [size, setSize] = useState(sizeStore[room] ?? lim.start);
  const [island, setIsland] = useState(islandStore);
  const [low, high] = estimate(room, material, size, config.style, config.counter, island);
  const rate = RATES[room];
  const [rLow, rHigh] = rate.perUnit[material];
  const mat = MATERIALS.find((m) => m.id === material)!;
  const sizeText = `${size} ${lim.unit}`;
  const what = room === "kitchen" ? `${sizeText} of cabinets${island ? " plus a 6 ft island" : ""}` : room === "vanity" ? `a ${sizeText} vanity` : `a ${sizeText} closet`;

  useEffect(() => {
    materialStore = material;
    sizeStore[room] = size;
    islandStore = island;
    onEstimate(`Quick estimate I saw: ${money(low)} to ${money(high)} + HST for ${what} in ${mat.label}.`);
  }, [material, size, island, room, low, high, what, mat.label, onEstimate]);

  return (
    <div className="space-y-2 sm:space-y-3">
      <div role="radiogroup" aria-label="Material" className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
        {MATERIALS.map((m) => {
          const on = m.id === material;
          return (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={on}
              title={m.note}
              onClick={() => setMaterial(m.id)}
              className={`min-h-9 shrink-0 rounded-lg border px-2.5 text-[0.75rem] font-semibold transition-colors active:scale-95 ${
                on ? "border-brass bg-white/10 text-white" : "border-blueprint-line/30 text-white/70 hover:border-blueprint-line/70"
              }`}
            >
              {m.label}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-3">
        <label className="flex min-w-0 flex-1 items-center gap-2.5">
          <span className="bp-mono shrink-0 text-[0.64rem] uppercase text-blueprint-line">
            <span className="hidden sm:inline">{lim.label} </span>
            <span className="sm:hidden">{room === "closet" ? "Floor" : room === "vanity" ? "Width" : "Walls"} </span>
            <b className="font-semibold text-white">{sizeText}</b>
          </span>
          <input
            type="range"
            min={lim.min}
            max={lim.max}
            step={lim.step}
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            aria-label={lim.label}
            aria-valuetext={sizeText}
            className="h-9 min-w-0 flex-1 accent-[#c9a45c]"
          />
        </label>
        {room === "kitchen" && (
          <button
            type="button"
            aria-pressed={island}
            onClick={() => setIsland((v) => !v)}
            className={`bp-mono min-h-9 shrink-0 rounded-lg border px-2.5 text-[0.64rem] uppercase transition-colors ${
              island ? "border-brass text-brass" : "border-blueprint-line/30 text-white/60"
            }`}
          >
            {island ? "✓ " : "+ "}Island
          </button>
        )}
      </div>

      <div aria-live="polite" className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 rounded-xl border border-dashed border-blueprint-line/40 px-3 py-2">
        <p className="text-[1.05rem] font-semibold leading-tight text-white sm:text-xl">
          {money(low)} – {money(high)} <span className="text-[0.75rem] font-normal text-white/60">+ HST</span>
        </p>
        <p className="text-[0.68rem] leading-snug text-white/60 sm:text-[0.72rem]">
          <span className="bp-mono uppercase text-brass">Estimate only</span> · {mat.label} at {money(rLow)}–{money(rHigh)} per {rate.unit}
          {room !== "closet" ? " + counter" : ""}, installed
        </p>
      </div>
    </div>
  );
}

function DoorIcon({ kind, on }: { kind: string; on: boolean }) {
  const s = on ? "#c9a45c" : "#7fb2e5";
  return (
    <svg viewBox="0 0 40 52" className="h-9 w-auto shrink-0 lg:h-11" fill="none" stroke={s} strokeWidth="1.5" aria-hidden="true">
      <rect x="2" y="2" width="36" height="48" rx="1" />
      {kind !== "slab" && <rect x="8" y="8" width="24" height="36" />}
      {kind === "classic" && <rect x="12" y="12" width="16" height="28" />}
      {kind === "classic" ? <circle cx="32" cy="27" r="1.8" fill={s} /> : <path d="M33 18v14" strokeWidth="2.2" strokeLinecap="round" />}
    </svg>
  );
}

