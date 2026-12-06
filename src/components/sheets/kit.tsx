"use client";

/*
 * Phone-only building blocks. Every page on a phone is a "sheet" you reach from the
 * blueprint drawer: a full-screen hero, then touch toys (swipe rails, flip cards,
 * hotspots, a lightbox), then a big card that leads to the next sheet.
 * Motion is CSS scroll-driven where possible, so it stays smooth on low-end phones.
 */

import Image from "next/image";
import Link from "next/link";
import { Children, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { chapters } from "@/data/chapters";
import { company, fullAddress } from "@/data/company";

export const buzz = (ms = 8) => {
  try {
    navigator.vibrate?.(ms);
  } catch {}
};

const pad = (n: number) => String(n).padStart(2, "0");

/** Full-screen opening photo. It zooms and dims as you scroll past it. */
export function ChapterHero({
  href,
  eyebrow,
  title,
  intro,
  img,
  alt,
  children,
}: {
  href: string;
  eyebrow: string;
  title: string;
  intro: string;
  img: string;
  alt: string;
  children?: ReactNode;
}) {
  const n = chapters.findIndex((c) => c.href === href) + 1;
  return (
    <section className="relative h-[calc(100svh-4rem)] min-h-[32rem] overflow-hidden bg-blueprint-900 text-white md:h-[calc(100svh-4.5rem)]">
      <div className="m-hero-img absolute inset-0">
        <Image src={img} alt={alt} fill preload sizes="100vw" className="object-cover" />
      </div>
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-blueprint-900 via-blueprint-900/60 to-blueprint-900/15" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-3 border border-blueprint-line/35 lg:inset-6" />
      <p className="hero-in bp-mono absolute left-6 top-6 text-[0.62rem] uppercase text-blueprint-line lg:left-12 lg:top-12 lg:text-xs">
        Sheet {pad(n)} / {pad(chapters.length)} · {eyebrow}
      </p>
      <div className="absolute inset-x-0 bottom-0 px-6 pb-28 lg:mx-auto lg:max-w-7xl lg:px-12 lg:pb-20">
        <h1 className="hero-in max-w-4xl text-[2.5rem] font-semibold leading-[1.02] text-white [--d:0.08s] lg:text-[5rem]">{title}</h1>
        <p className="hero-in mt-3 max-w-sm text-[1.05rem] text-white/80 [--d:0.16s] lg:mt-5 lg:max-w-xl lg:text-xl">{intro}</p>
        {children && <div className="hero-in mt-5 [--d:0.24s]">{children}</div>}
        <div aria-hidden="true" className="hero-in mt-7 flex items-center gap-3 [--d:0.32s]">
          <span className="m-scroll-cue relative block h-9 w-5 rounded-full border border-white/50" />
          <span className="bp-mono text-[0.6rem] uppercase text-white/60">Scroll to explore</span>
        </div>
      </div>
    </section>
  );
}

/** Small heading used between the touch sections. */
export function SheetHeading({ kicker, title, hint, dark = false, id }: { kicker: string; title: string; hint?: string; dark?: boolean; id?: string }) {
  return (
    <div className="reveal sheet-x lg:text-center">
      <p className={`bp-mono text-[0.62rem] uppercase lg:text-xs ${dark ? "text-blueprint-line" : "text-walnut"}`}>{kicker}</p>
      <h2 id={id} className={`mt-1.5 text-[1.9rem] font-semibold leading-tight lg:text-[3rem] ${dark ? "text-white" : ""}`}>{title}</h2>
      {hint && (
        <p className={`mt-2 flex items-center gap-2 text-[0.92rem] lg:justify-center lg:text-base ${dark ? "text-white/65" : "text-graphite"}`}>
          <span aria-hidden="true" className="m-hint-hand inline-block">👆</span>
          {hint}
        </p>
      )}
    </div>
  );
}

/** Horizontal swipe rail: cards snap to the centre, grow as they arrive, and the dots follow. */
export function Rail({ label, children, dark = false, wide = false }: { label: string; children: ReactNode; dark?: boolean; wide?: boolean }) {
  const list = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const items = Children.toArray(children);
  const count = items.length;

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    let last = 0;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const idx = Number((e.target as HTMLElement).dataset.idx);
          if (idx !== last) {
            last = idx;
            setAt(idx);
            buzz(4);
          }
        }
      },
      { root: el, threshold: 0.6 },
    );
    el.querySelectorAll(":scope > li").forEach((li) => io.observe(li));
    return () => io.disconnect();
  }, [count]);

  const go = (k: number) => {
    const el = list.current;
    const li = el?.children[k] as HTMLElement | undefined;
    if (!el || !li) return;
    el.scrollTo({ left: li.offsetLeft - (el.clientWidth - li.clientWidth) / 2, behavior: "smooth" });
  };

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label}>
      <ul ref={list} className={`no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain py-3 lg:gap-6 lg:px-[calc(50%-13rem)] ${wide ? "px-[6vw]" : "px-[10vw]"}`}>
        {items.map((c, k) => (
          <li key={k} data-idx={k} aria-label={`${k + 1} of ${count}`} className={`m-slide shrink-0 snap-center lg:w-[26rem] ${wide ? "w-[88vw]" : "w-[80vw]"}`}>
            {c}
          </li>
        ))}
      </ul>
      <div className="mt-3 flex items-center justify-center gap-3">
        <span className={`bp-mono w-12 text-right text-[0.62rem] ${dark ? "text-blueprint-line" : "text-graphite"}`}>
          {pad(at + 1)}/{pad(count)}
        </span>
        <div className="flex items-center gap-1.5">
          {items.map((_, k) => (
            <button
              key={k}
              type="button"
              aria-label={`Show ${k + 1} of ${count}`}
              aria-current={k === at}
              onClick={() => go(k)}
              className="grid h-8 place-items-center"
            >
              <span className={`block h-1.5 rounded-full transition-all duration-300 ${k === at ? "w-6 bg-brass" : `w-1.5 ${dark ? "bg-white/30" : "bg-charcoal/25"}`}`} />
            </button>
          ))}
        </div>
        <span className="w-12">
          <span className="hidden gap-1.5 lg:flex">
            {[-1, 1].map((d) => (
              <button
                key={d}
                type="button"
                aria-label={d < 0 ? "Previous" : "Next"}
                disabled={d < 0 ? at === 0 : at === count - 1}
                onClick={() => go(at + d)}
                className={`grid size-10 shrink-0 place-items-center rounded-full ring-1 transition-[transform,opacity] hover:scale-110 disabled:opacity-30 ${dark ? "text-white ring-white/30" : "text-charcoal ring-charcoal/20"}`}
              >
                <span aria-hidden="true">{d < 0 ? "←" : "→"}</span>
              </button>
            ))}
          </span>
        </span>
      </div>
    </div>
  );
}

/** Tap to flip: photo on the front, details on the back. */
export function FlipCard({ label, front, back, className = "aspect-[3/4]" }: { label: string; front: ReactNode; back: ReactNode; className?: string }) {
  const [flipped, setFlipped] = useState(false);
  const flip = () => {
    setFlipped((v) => !v);
    buzz(10);
  };
  return (
    <div
      className={`flip ${flipped ? "is-flipped" : ""} ${className}`}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("a,button")) return;
        flip();
      }}
    >
      <div className="flip-inner">
        <div className="flip-face overflow-hidden rounded-2xl" inert={flipped}>
          {front}
          <button
            type="button"
            onClick={flip}
            aria-label={`Show details: ${label}`}
            className="bp-mono absolute right-3 top-3 inline-flex min-h-9 items-center gap-1.5 rounded-full bg-blueprint-900/75 px-3 text-[0.6rem] uppercase text-white backdrop-blur"
          >
            <FlipIcon /> Tap to flip
          </button>
        </div>
        <div className="flip-face flip-back overflow-hidden rounded-2xl" inert={!flipped}>
          {back}
          <button
            type="button"
            onClick={flip}
            aria-label={`Show photo: ${label}`}
            className="bp-mono absolute right-3 top-3 inline-flex min-h-9 items-center gap-1.5 rounded-full bg-white/10 px-3 text-[0.6rem] uppercase text-white ring-1 ring-white/25"
          >
            <FlipIcon /> Photo
          </button>
        </div>
      </div>
    </div>
  );
}

function FlipIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4" />
    </svg>
  );
}

export type Spot = { x: number; y: number; label: string; text: string };

/** Photo with pulsing dots: tap each to learn what you're looking at. Counts what you've found. */
export function Hotspots({ src, alt, spots, aspect = "aspect-[3/4]", sizes = "92vw" }: { src: string; alt: string; spots: Spot[]; aspect?: string; sizes?: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const [found, setFound] = useState<number[]>([]);
  const all = found.length === spots.length;
  const pick = (k: number) => {
    setOpen((o) => (o === k ? null : k));
    setFound((f) => {
      if (f.includes(k)) return f;
      const next = [...f, k];
      buzz(next.length === spots.length ? 30 : 8);
      return next;
    });
  };
  const cur = open === null ? null : spots[open];
  return (
    <div className="sheet-x max-w-xl">
      <div className={`relative ${aspect} overflow-hidden rounded-2xl bg-blueprint-900 shadow-[0_30px_60px_-25px_rgb(8_26_46/0.6)]`}>
        <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
        {spots.map((s, k) => (
          <button
            key={s.label}
            type="button"
            aria-label={s.label}
            aria-pressed={open === k}
            onClick={() => pick(k)}
            className="absolute grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center"
            style={{ left: `${s.x}%`, top: `${s.y}%` }}
          >
            {!found.includes(k) && <span aria-hidden="true" className="hotspot-ring absolute inset-2 rounded-full bg-brass/70" />}
            <span
              aria-hidden="true"
              className={`relative grid size-6 place-items-center rounded-full text-[0.65rem] font-bold ring-2 ring-white transition-all duration-300 ${
                open === k ? "scale-125 bg-white text-blueprint-900" : found.includes(k) ? "bg-blueprint-900/80 text-white" : "bg-brass text-blueprint-900"
              }`}
            >
              {k + 1}
            </span>
          </button>
        ))}
        <div className="pointer-events-none absolute inset-x-3 bottom-3">
          <div key={open ?? "hint"} className="m-pop rounded-xl bg-blueprint-900/85 p-3.5 text-white backdrop-blur" aria-live="polite">
            {cur ? (
              <>
                <p className="bp-mono text-[0.6rem] uppercase text-brass">Detail {pad(open! + 1)}</p>
                <p className="mt-0.5 font-semibold">{cur.label}</p>
                <p className="mt-0.5 text-[0.9rem] text-white/75">{cur.text}</p>
              </>
            ) : (
              <p className="text-[0.92rem]">
                {all ? "You found every detail. Nice eye." : "Tap the gold dots to explore the build."}
              </p>
            )}
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <div className="h-1 flex-1 overflow-hidden rounded-full bg-charcoal/10">
          <div className="h-full rounded-full bg-brass transition-[width] duration-500" style={{ width: `${(found.length / spots.length) * 100}%` }} />
        </div>
        <span className="bp-mono text-[0.62rem] uppercase text-graphite">
          {found.length}/{spots.length} found
        </span>
      </div>
    </div>
  );
}

/** Photo grid that opens into a full-screen swipe viewer. */
export function Lightbox({ photos }: { photos: { src: string; alt: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const [at, setAt] = useState(0);
  const strip = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (open === null || !strip.current) return;
    strip.current.scrollLeft = open * strip.current.clientWidth;
    setAt(open);
  }, [open]);

  useEffect(() => {
    if (open === null) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <ul className="reveal-group sheet-x grid grid-flow-dense grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-3">
        {photos.map((p, k) => (
          <li key={p.src} className={k % 5 === 0 ? "col-span-2" : ""}>
            <button
              type="button"
              onClick={() => {
                buzz(8);
                setOpen(k);
              }}
              className={`group relative block w-full overflow-hidden rounded-xl transition-transform active:scale-[0.97] ${k % 5 === 0 ? "aspect-[16/10]" : "aspect-square"}`}
            >
              <Image src={p.src} alt={p.alt} fill sizes={k % 5 === 0 ? "92vw" : "46vw"} className="object-cover" />
              <span aria-hidden="true" className="absolute bottom-2 right-2 grid size-8 place-items-center rounded-full bg-blueprint-900/70 text-white backdrop-blur">
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {open !== null && (
        <div role="dialog" aria-modal="true" aria-label="Photo viewer" className="m-fade fixed inset-0 z-[70] flex flex-col bg-blueprint-900">
          <div className="flex items-center justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
            <span className="bp-mono text-[0.65rem] uppercase text-blueprint-line">
              {pad(at + 1)} / {pad(photos.length)} · Swipe
            </span>
            <button type="button" onClick={() => setOpen(null)} aria-label="Close photo viewer" className="grid size-12 place-items-center text-white">
              <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
          <div
            ref={strip}
            onScroll={(e) => {
              const el = e.currentTarget;
              const k = Math.round(el.scrollLeft / el.clientWidth);
              if (k !== at) {
                setAt(k);
                buzz(4);
              }
            }}
            className="no-scrollbar flex flex-1 snap-x snap-mandatory overflow-x-auto"
          >
            {photos.map((p, k) => (
              <div key={p.src} className="relative h-full w-full shrink-0 snap-center">
                <Image src={p.src} alt={p.alt} fill sizes="100vw" loading={Math.abs(k - at) <= 1 ? "eager" : "lazy"} className="object-contain" />
              </div>
            ))}
          </div>
          <p className="px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 text-center text-[0.95rem] text-white/80">{photos[at]?.alt}</p>
        </div>
      )}
    </>
  );
}

/** The last thing on every sheet: a big card that takes you to the next one. */
export function NextChapter({ from }: { from: string }) {
  const i = chapters.findIndex((c) => c.href === from);
  const next = chapters[(i + 1) % chapters.length];
  const n = (i + 1) % chapters.length;
  return (
    <section aria-label="Next page" className="bg-blueprint-900 pb-28 pt-12 text-white lg:pb-16 lg:pt-20">
      <p className="bp-mono text-center text-[0.62rem] uppercase text-blueprint-line">End of sheet {pad(i + 1)} · Up next</p>
      <Link
        href={next.href}
        onClick={() => buzz(12)}
        className="m-next group relative mx-4 mt-4 block aspect-[4/5] overflow-hidden rounded-[1.75rem] sm:mx-auto sm:max-w-6xl sm:aspect-[21/9] lg:mt-6 ring-1 ring-blueprint-line/30 transition-transform duration-300 active:scale-[0.97]"
      >
        <div className="m-next-img absolute inset-0">
          <Image src={next.img} alt="" fill sizes="92vw" className="object-cover" />
        </div>
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-blueprint-900 via-blueprint-900/40 to-transparent" />
        <span aria-hidden="true" className="pointer-events-none absolute inset-3 rounded-[1.25rem] border border-blueprint-line/40" />
        <span className="absolute inset-x-0 bottom-0 p-6 lg:p-12">
          <span className="bp-mono block text-[0.62rem] uppercase text-brass">
            Sheet {pad(n + 1)} / {pad(chapters.length)}
          </span>
          <span className="mt-1 block font-display text-[2.2rem] font-semibold leading-none lg:text-[4rem]">{next.label}</span>
          <span className="mt-2 block text-white/75">{next.sub}</span>
          <span className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-brass px-5 font-semibold text-blueprint-900">
            Open sheet
            <span aria-hidden="true" className="m-nudge-x inline-block">→</span>
          </span>
        </span>
      </Link>
      <button
        type="button"
        onClick={() => window.dispatchEvent(new Event("fkc:menu"))}
        className="bp-mono mx-auto mt-5 flex min-h-11 items-center gap-2 text-[0.65rem] uppercase text-blueprint-line"
      >
        Or pick any sheet from the menu
      </button>
      <p className="bp-mono mt-8 px-4 text-center text-[0.6rem] uppercase leading-relaxed text-blueprint-line/70">
        {company.name} · {fullAddress} · <a href={company.phoneHref} className="text-blueprint-line">{company.phone}</a>
      </p>
    </section>
  );
}
