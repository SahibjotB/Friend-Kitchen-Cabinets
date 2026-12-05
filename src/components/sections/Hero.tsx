"use client";

import dynamic from "next/dynamic";
import { getImageProps } from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { hotspots, type HotspotId } from "@/data/hotspots";
import { company } from "@/data/company";
import { detectTier, type Tier } from "@/lib/device";
import HotspotButton from "@/components/three/HotspotButton";
import { buttonClass } from "@/components/ui/Button";

const HeroCanvas = dynamic(() => import("@/components/three/HeroCanvas"), { ssr: false });

const noopSubscribe = () => () => {};

// Rendered stills of the 3D scene: the fast first paint and the low-power fallback.
const { props: stillMobile } = getImageProps({
  src: "/images/brand/hero-still-mobile.webp",
  alt: "",
  width: 780,
  height: 846,
  sizes: "100vw",
  loading: "eager",
});
const { props: stillDesktop } = getImageProps({
  src: "/images/brand/hero-still-desktop.webp",
  alt: "",
  width: 1400,
  height: 1380,
  sizes: "58vw",
  loading: "eager",
});
const closed: Record<HotspotId, boolean> = { hinges: false, pantry: false, drawers: false, corner: false };

export default function Hero() {
  // Browser-only capability check; the server (and first paint) always uses the still image.
  const tier = useSyncExternalStore(noopSubscribe, detectTier, () => "none" as Tier);
  const [load3d, setLoad3d] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState<HotspotId | null>(null);

  // The still image is always the first paint. 3D loads afterwards:
  //  - desktops: when the browser is idle
  //  - phones/tablets: on the visitor's first touch, scroll or key press, so the page stays fast to load
  useEffect(() => {
    if (tier === "none") return;
    const start = () => setLoad3d(true);
    if (tier === "high") {
      const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 600));
      const id = ric(start);
      return () => (window.cancelIdleCallback ?? window.clearTimeout)(id as number);
    }
    const events = ["pointerdown", "touchstart", "scroll", "keydown"] as const;
    const once = () => {
      events.forEach((e) => window.removeEventListener(e, once));
      start();
    };
    events.forEach((e) => window.addEventListener(e, once, { passive: true }));
    return () => events.forEach((e) => window.removeEventListener(e, once));
  }, [tier]);

  const mobileCard = useRef<HTMLDivElement>(null);
  const select = useCallback((id: HotspotId) => {
    setActive((cur) => (cur === id ? null : id));
    // On phones, bring the detail card (under the scene) into view.
    if (window.innerWidth < 640) {
      setTimeout(() => mobileCard.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 50);
    }
  }, []);
  const open = active ? { ...closed, [active]: true } : closed;
  const current = hotspots.find((h) => h.id === active);
  const show3d = load3d && tier !== "none";

  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden bg-linen">
      <div className="lg:grid lg:min-h-[calc(100svh-4.5rem)] lg:grid-cols-12">
        {/* Copy */}
        <div className="container-x relative z-10 pb-5 pt-6 sm:pb-6 sm:pt-12 lg:col-span-5 lg:flex lg:flex-col lg:justify-center lg:pb-16 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:pr-6">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-walnut">
            Custom cabinetry · GTA
          </p>
          <h1 id="hero-title" className="text-[2.2rem] font-semibold sm:text-5xl lg:text-[3.6rem]">
            {company.tagline}
          </h1>
          <p className="mt-3 max-w-xl text-[1.05rem] text-graphite sm:mt-4 sm:text-xl">
            Custom kitchens, vanities, closets and organizers, designed with you in 3D and built to the inch in our
            Brampton shop.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-7 sm:flex">
            <Link href="#quote" className={buttonClass("primary", "w-full px-3 sm:w-auto sm:px-6")}>
              Free Quote
            </Link>
            <Link href="/portfolio" className={buttonClass("secondary", "w-full px-3 sm:w-auto sm:px-6")}>
              See Our Work
            </Link>
          </div>
          <Link href="/design-ideas" className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-walnut underline-offset-4 hover:underline">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>
            Send a photo, get free design ideas →
          </Link>
          <ul className="mt-7 hidden grid-cols-3 gap-3 text-sm text-graphite sm:grid">
            <li><strong className="block font-display text-xl text-charcoal">3D</strong>design first</li>
            <li><strong className="block font-display text-xl text-charcoal">Free</strong>in-home quote</li>
            <li><strong className="block font-display text-xl text-charcoal">Local</strong>Brampton shop</li>
          </ul>
        </div>

        {/* 3D stage */}
        <div className="relative h-[min(50svh,480px)] min-h-[320px] lg:col-span-7 lg:h-auto">
          <picture>
            <source media="(min-width: 1024px)" srcSet={stillDesktop.srcSet} sizes="58vw" />
            <img
              {...stillMobile}
              alt="Illustration of a custom kitchen with matte gray base cabinets, oak upper cabinets and a tall pantry"
              fetchPriority="high"
              className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${ready ? "opacity-0" : "opacity-100"}`}
            />
          </picture>

          {/* still-image hotspots (used until / unless 3D loads) */}
          {!ready && (
            <div className="absolute inset-0">
              {hotspots.map((h, i) =>
                (["mobile", "desktop"] as const).map((v) => (
                  <div
                    key={h.id + v}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 ${v === "mobile" ? "lg:hidden" : "hidden lg:block"}`}
                    style={{ left: `${h.poster[v][0]}%`, top: `${h.poster[v][1]}%` }}
                  >
                    <HotspotButton hotspot={h} index={i} active={active === h.id} onSelect={select} />
                  </div>
                )),
              )}
            </div>
          )}

          {show3d && (
            <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
              <HeroCanvas
                tier={tier as Exclude<Tier, "none">}
                open={open}
                active={active}
                onSelect={select}
                onReady={() => setReady(true)}
                onFallback={() => {
                  setReady(false);
                  setLoad3d(false);
                }}
              />
            </div>
          )}

          {/* soft fade into the copy column on desktop */}
          <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-24 bg-gradient-to-r from-linen to-transparent lg:block" />

          <p data-hint className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 rounded-full bg-charcoal/70 px-3 py-1 text-xs font-medium text-linen">
            {tier === "high" && ready ? "Drag to look around · tap a number" : "Tap a number to open it"}
          </p>

          {/* Hotspot detail card: overlays the scene on tablets and up */}
          <div aria-live="polite" className="absolute bottom-6 right-6 z-20 hidden w-[22rem] sm:block">
            {current && <HotspotCard hotspot={current} onClose={() => setActive(null)} />}
          </div>
        </div>
        {/* On phones the card sits under the scene so it never covers the open cabinet */}
        <div ref={mobileCard} aria-live="polite" className="container-x scroll-mb-24 pb-2 pt-3 sm:hidden">
          {current && <HotspotCard hotspot={current} onClose={() => setActive(null)} />}
        </div>
      </div>
    </section>
  );
}

function HotspotCard({ hotspot, onClose }: { hotspot: (typeof hotspots)[number]; onClose: () => void }) {
  return (
    <div className="relative rounded-[var(--radius-card)] bg-white/95 p-5 shadow-soft backdrop-blur">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-xl font-semibold">{hotspot.title}</h2>
        <button
          type="button"
          onClick={onClose}
          className="-m-2 grid size-10 shrink-0 place-items-center rounded-full text-graphite hover:bg-linen"
          aria-label="Close"
        >
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </div>
      <p className="mt-2 text-[0.98rem] text-graphite">{hotspot.text}</p>
      <Link href={hotspot.link.href} className="mt-3 inline-flex min-h-11 items-center font-semibold text-walnut underline-offset-4 hover:underline">
        {hotspot.link.label} →
      </Link>
    </div>
  );
}
