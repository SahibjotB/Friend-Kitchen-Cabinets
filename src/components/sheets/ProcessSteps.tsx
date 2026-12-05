"use client";

import Link from "next/link";
import { useState } from "react";
import { processSteps } from "@/data/services";
import { buzz } from "./kit";

const ICONS = [
  <path key="0" d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  <path key="1" d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5" />,
  <path key="2" d="M14 4l6 6-9 9H5v-6zM12 6l6 6" />,
  <path key="3" d="M3 10h18v4H3zM11 10v4M7 7v3M17 7v3" />,
];
const CHECK = <path d="M5 12l5 5L20 7" />;

/** The four steps stack on top of each other as you scroll. Tap each to tick it off. */
export default function ProcessSteps() {
  const [done, setDone] = useState<number[]>([]);
  const all = done.length === processSteps.length;
  const tick = (i: number) => {
    setDone((d) => {
      const next = d.includes(i) ? d.filter((x) => x !== i) : [...d, i];
      buzz(next.length === processSteps.length ? 30 : 8);
      return next;
    });
  };
  return (
    <>
      <ol className="m-stack sheet-x max-w-2xl space-y-4">
        {processSteps.map((s, i) => {
          const on = done.includes(i);
          return (
            <li key={s.title} style={{ "--i": i } as React.CSSProperties}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => tick(i)}
                className={`block w-full rounded-2xl p-6 text-left shadow-[0_18px_40px_-20px_rgb(8_26_46/0.55)] transition-[background-color,transform] duration-300 active:scale-[0.98] ${
                  on ? "bg-blueprint-900 text-white" : i % 2 ? "bg-white text-charcoal" : "bg-[#efe9df] text-charcoal"
                }`}
              >
                <span className="flex items-center justify-between">
                  <span className={`font-display text-5xl font-semibold ${on ? "text-brass" : "text-oak-light"}`}>{String(i + 1).padStart(2, "0")}</span>
                  <span className={`grid size-12 place-items-center rounded-full transition-colors duration-300 ${on ? "bg-brass text-blueprint-900" : "bg-blueprint-900/5 text-oak"}`}>
                    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      {on ? CHECK : ICONS[i]}
                    </svg>
                  </span>
                </span>
                <span className="mt-3 block font-sans text-xl font-semibold">
                  <span className="sr-only">Step {i + 1}: </span>
                  {s.title}
                </span>
                <span className={`mt-1.5 block ${on ? "text-white/75" : "text-graphite"}`}>{s.text}</span>
                <span className={`bp-mono mt-4 block text-[0.6rem] uppercase ${on ? "text-brass" : "text-walnut"}`}>{on ? "✓ Got it" : "Tap to tick off"}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <div className="sheet-x mt-6 max-w-2xl" aria-live="polite">
        <div className="flex items-center gap-3">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-charcoal/10">
            <div className="h-full rounded-full bg-brass transition-[width] duration-500" style={{ width: `${(done.length / processSteps.length) * 100}%` }} />
          </div>
          <span className="bp-mono text-[0.62rem] uppercase text-graphite">
            {done.length}/{processSteps.length}
          </span>
        </div>
        {all && (
          <div className="m-pop relative mt-4 overflow-hidden rounded-2xl bg-blueprint-900 p-5 text-white">
            {Array.from({ length: 14 }, (_, i) => {
              const a = (i / 14) * Math.PI * 2;
              return <span key={i} aria-hidden="true" className="m-burst" style={{ "--x": `${Math.cos(a) * 140}px`, "--y": `${Math.sin(a) * 80}px` } as React.CSSProperties} />;
            })}
            <p className="font-display text-[1.5rem] font-semibold">That&apos;s the whole process.</p>
            <p className="mt-1 text-white/75">Step one is free. Book your visit and we&apos;ll measure your space.</p>
            <Link href="/contact#get-quote" className="mt-4 flex min-h-12 items-center justify-center rounded-xl bg-brass font-semibold text-blueprint-900 active:scale-[0.97]">
              Book a free consultation
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
