"use client";

import { useState } from "react";
import { transformations } from "@/data/projects";
import CompareSlider from "@/components/ui/CompareSlider";
import SectionHeading from "@/components/ui/SectionHeading";

export default function BeforeAfter() {
  const [i, setI] = useState(0);
  if (transformations.length === 0) return null;
  const p = transformations[i];
  return (
    <section id="transformations" aria-labelledby="ba-title" className="bg-charcoal py-16 sm:py-24">
      <div className="container-x grid items-center gap-10 lg:grid-cols-[1fr_1.5fr]">
        <div>
          <SectionHeading light id="ba-title" eyebrow="Before & after" title="See the difference custom makes" intro="Drag the handle to compare. Same room, same footprint, far more storage." />
          {transformations.length > 1 && (
            <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Choose a transformation">
              {transformations.map((t, n) => (
                <button
                  key={t.slug}
                  type="button"
                  aria-pressed={n === i}
                  onClick={() => setI(n)}
                  className={`min-h-11 rounded-full px-4 text-[0.95rem] font-semibold ${n === i ? "bg-oak text-white" : "bg-white/10 text-linen hover:bg-white/20"}`}
                >
                  {t.title}
                </button>
              ))}
            </div>
          )}
          <p className="mt-6 text-sage">
            <strong className="text-linen">{p.title}, {p.city}.</strong> {p.summary}
          </p>
        </div>
        <CompareSlider key={p.slug} before={p.beforeAfter!.before} after={p.beforeAfter!.after} label={`${p.title} in ${p.city}`} />
      </div>
    </section>
  );
}
