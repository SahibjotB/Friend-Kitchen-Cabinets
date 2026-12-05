"use client";

import { useState } from "react";
import { buzz } from "./kit";

type Option = { label: string; note: string; art: React.ReactNode };

const door = (inset: boolean, fill: string, pull: string) => (
  <svg viewBox="0 0 60 80" className="h-24 w-18" aria-hidden="true">
    <rect x="4" y="4" width="52" height="72" rx="2" fill={fill} stroke="rgb(0 0 0 / 0.15)" />
    {inset && <rect x="12" y="12" width="36" height="56" fill="none" stroke="rgb(0 0 0 / 0.18)" strokeWidth="2" />}
    <rect x="45" y="30" width="3" height="20" rx="1.5" fill={pull} />
  </svg>
);
const slab = (a: string, b: string) => (
  <span aria-hidden="true" className="block h-24 w-24 rounded-lg shadow-inner" style={{ background: `linear-gradient(135deg, ${a} 0%, ${b} 45%, ${a} 60%, ${b} 100%)` }} />
);

const ROUNDS: { q: string; a: Option; b: Option }[] = [
  {
    q: "Which doors feel like home?",
    a: { label: "Shaker", note: "Framed, timeless", art: door(true, "#f4f1ea", "#22262a") },
    b: { label: "Slab", note: "Flat, modern", art: door(false, "#f4f1ea", "#22262a") },
  },
  {
    q: "Light and bright, or dark and moody?",
    a: { label: "Light", note: "Whites and soft grays", art: door(true, "#e9e6df", "#22262a") },
    b: { label: "Dark", note: "Navy, charcoal, green", art: door(true, "#1d2f45", "#c9a45c") },
  },
  {
    q: "Pick a counter",
    a: { label: "Marble look", note: "Quiet white veining", art: slab("#f3f1ec", "#d9d4cb") },
    b: { label: "Granite", note: "Bold speckle, hides wear", art: slab("#3a3a3d", "#9a9692") },
  },
  {
    q: "And the hardware?",
    a: { label: "Matte black", note: "Crisp and graphic", art: <span aria-hidden="true" className="block h-3 w-24 rounded-full bg-[#1b1b1b]" /> },
    b: { label: "Brass", note: "Warm and classic", art: <span aria-hidden="true" className="block h-3 w-24 rounded-full bg-gradient-to-r from-[#b48a43] via-[#e7c983] to-[#b48a43]" /> },
  },
];

/** This-or-that: four quick taps build a style the design ideas form can carry. */
export default function StylePicker() {
  const [picks, setPicks] = useState<string[]>([]);
  const round = ROUNDS[picks.length];
  const done = !round;

  const pick = (label: string) => {
    buzz(picks.length === ROUNDS.length - 1 ? 25 : 8);
    setPicks((p) => [...p, label]);
  };

  const send = () => {
    const text = `My design style: ${picks.join(", ")}.`;
    try {
      sessionStorage.setItem("fkc-style", text);
    } catch {}
    window.dispatchEvent(new CustomEvent("fkc:style", { detail: text }));
    document.getElementById("send-photos")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="sheet-x max-w-xl">
      <div className="flex gap-1.5" aria-hidden="true">
        {ROUNDS.map((_, i) => (
          <span key={i} className={`h-1 flex-1 rounded-full transition-colors duration-300 ${i < picks.length ? "bg-brass" : "bg-white/20"}`} />
        ))}
      </div>
      {!done ? (
        <div key={picks.length} className="m-pop mt-5">
          <p className="bp-mono text-[0.62rem] uppercase text-blueprint-line">
            Question {picks.length + 1} of {ROUNDS.length}
          </p>
          <h3 className="mt-1 text-[1.5rem] font-semibold text-white">{round.q}</h3>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[round.a, round.b].map((o) => (
              <button
                key={o.label}
                type="button"
                onClick={() => pick(o.label)}
                className="flex flex-col items-center gap-3 rounded-2xl border border-blueprint-line/35 bg-blueprint-900/60 px-3 pb-4 pt-5 text-white transition-transform duration-150 active:scale-95 active:border-brass"
              >
                <span className="grid h-24 place-items-center">{o.art}</span>
                <span className="font-semibold">{o.label}</span>
                <span className="-mt-2 text-[0.8rem] text-white/60">{o.note}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="m-pop relative mt-5 overflow-hidden rounded-2xl border border-brass/60 bg-blueprint-900/70 p-5 text-white">
          {Array.from({ length: 14 }, (_, i) => {
            const a = (i / 14) * Math.PI * 2;
            return <span key={i} aria-hidden="true" className="m-burst" style={{ "--x": `${Math.cos(a) * 140}px`, "--y": `${Math.sin(a) * 90}px`, animationDelay: `${(i % 3) * 40}ms` } as React.CSSProperties} />;
          })}
          <p className="bp-mono text-[0.62rem] uppercase text-brass">Your style</p>
          <p className="mt-1 font-display text-[1.6rem] font-semibold leading-tight">{picks.join(" · ")}</p>
          <p className="mt-2 text-white/75">Send a photo of your room and we&apos;ll design around this.</p>
          <div className="mt-4 grid grid-cols-[1fr_auto] gap-2">
            <button type="button" onClick={send} className="min-h-12 rounded-xl bg-brass font-semibold text-blueprint-900 active:scale-[0.97]">
              Use this style
            </button>
            <button type="button" onClick={() => setPicks([])} className="min-h-12 rounded-xl px-4 text-white ring-1 ring-white/30 active:scale-[0.97]">
              Redo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
