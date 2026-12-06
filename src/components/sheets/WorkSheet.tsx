"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { projects, projectAlt } from "@/data/projects";
import { categories, type Category } from "@/data/services";
import CompareSlider from "@/components/ui/CompareSlider";
import { ChapterHero, Lightbox, NextChapter, Rail, SheetHeading, buzz } from "./kit";

const photos = projects.flatMap((p) => [p.cover, ...(p.gallery ?? [])].map((src) => ({ src, alt: projectAlt(p) })));
const unique = photos.filter((p, i) => photos.findIndex((q) => q.src === p.src) === i);

export default function WorkSheet({ reviews }: { reviews?: React.ReactNode }) {
  const [cat, setCat] = useState<Category | "all">("all");
  // "See real examples" on the services sheet links here with ?category=
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("category");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (c && categories.some((x) => x.id === c)) setCat(c as Category);
  }, []);
  const list = cat === "all" ? projects : projects.filter((p) => p.category === cat);
  const wardrobe = projects.find((p) => p.compare);

  return (
    <div>
      <ChapterHero
        href="/portfolio"
        eyebrow="Our work"
        title="Real homes across the GTA"
        intro="Every project here was measured, built and installed by our own team."
        img="/images/kitchens/white-shaker-glass-kitchen-1.jpg"
        alt="White shaker kitchen with glass-front uppers"
      />

      <section className="bg-linen py-14">
        <SheetHeading kicker={`${projects.length} projects`} title="Swipe through the jobs" hint="Tap a room to filter, swipe to browse" />
        <div role="radiogroup" aria-label="Filter by room" className="no-scrollbar sheet-x mt-5 flex gap-2 overflow-x-auto lg:justify-center">
          {[{ id: "all" as const, label: "All" }, ...categories].map((c) => {
            const on = c.id === cat;
            return (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => {
                  setCat(c.id);
                  buzz(6);
                }}
                className={`min-h-10 shrink-0 rounded-full px-4 text-[0.95rem] font-semibold transition-[background-color,color,transform] duration-200 active:scale-95 ${
                  on ? "bg-blueprint-900 text-white" : "bg-white text-charcoal ring-1 ring-charcoal/15"
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
        <div key={cat} className="m-pop mt-4">
          <Rail label="Projects">
            {list.map((p) => (
              <Link key={p.slug} href={`/portfolio/${p.slug}`} className="group relative block aspect-[4/5] overflow-hidden rounded-2xl shadow-[0_24px_50px_-24px_rgb(8_26_46/0.6)] active:scale-[0.98]">
                <Image src={p.cover} alt={projectAlt(p)} fill sizes="80vw" className="object-cover" />
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-blueprint-900/90 via-transparent to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <span className="bp-mono block text-[0.6rem] uppercase text-brass">{categories.find((c) => c.id === p.category)?.label}</span>
                  <span className="mt-1 block font-display text-[1.5rem] font-semibold leading-tight">{p.title}</span>
                  <span className="mt-1 line-clamp-2 block text-[0.9rem] text-white/75">{p.summary}</span>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-[0.9rem] font-semibold text-brass">
                    Open project <span aria-hidden="true">→</span>
                  </span>
                </span>
              </Link>
            ))}
          </Rail>
        </div>
      </section>

      {wardrobe?.compare && (
        <section className="bg-white py-14">
          <SheetHeading kicker="Try it" title="Open the wardrobe doors" hint="Drag the handle across the photo" />
          <div className="sheet-x mt-6 max-w-md lg:max-w-2xl">
            <CompareSlider
              before={wardrobe.compare.a}
              after={wardrobe.compare.b}
              label={wardrobe.title}
              beforeLabel={wardrobe.compare.aLabel}
              afterLabel={wardrobe.compare.bLabel}
            />
          </div>
        </section>
      )}

      <section className="bg-linen py-14">
        <SheetHeading kicker={`${unique.length} photos`} title="The full photo wall" hint="Tap any photo to go full screen" />
        <div className="mt-6">
          <Lightbox photos={unique} />
        </div>
      </section>

      {reviews}

      <NextChapter from="/portfolio" />
    </div>
  );
}
