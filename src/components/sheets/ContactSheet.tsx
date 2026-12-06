import Reviews from "./Reviews";
import QuoteForm from "@/components/sections/QuoteForm";
import { company, fullAddress } from "@/data/company";
import { ChapterHero, Hotspots, NextChapter, SheetHeading } from "./kit";

const SHOWROOM_SPOTS = [
  { x: 55, y: 50, label: "Door samples", text: "Shaker, raised-panel, woodgrain and dark slab doors you can touch and compare." },
  { x: 19, y: 79, label: "Hardware board", text: "Handles and pulls in black, brass and stainless, side by side." },
  { x: 70, y: 71, label: "Sample cabinet", text: "Open the soft-close doors and drawers and feel the build quality yourself." },
];

const icon = {
  call: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
  mail: "M3 6h18v12H3zM3 7l9 6 9-6",
  map: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5",
};

export default function ContactSheet() {
  const actions = [
    { href: company.phoneHref, label: "Call", sub: company.phone, d: icon.call },
    { href: `mailto:${company.email}`, label: "Email", sub: "Reply in 1 day", d: icon.mail },
    { href: company.mapsUrl, label: "Visit", sub: "Brampton", d: icon.map, ext: true },
  ];
  return (
    <div>
      <ChapterHero
        href="/contact"
        eyebrow="Contact"
        title="Come see the samples"
        intro="Call, drop by the showroom, or tell us about your space and we'll get back to you within one business day."
        img="/images/brand/showroom-storefront.jpg"
        alt="The Friend Kitchen Cabinets showroom at Unit 13, 266 Rutherford Road South, Brampton"
      >
        <a href="#get-quote" className="inline-flex min-h-12 items-center rounded-xl bg-brass px-6 font-semibold text-blueprint-900 active:scale-[0.97]">
          Get a free quote
        </a>
      </ChapterHero>

      <section className="bg-linen py-12">
        <ul className="sheet-x grid max-w-3xl grid-cols-3 gap-2.5 lg:gap-5">
          {actions.map((a) => (
            <li key={a.label} className="reveal">
              <a
                href={a.href}
                {...(a.ext ? { target: "_blank", rel: "noopener" } : {})}
                className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-2xl lg:aspect-[5/3] lg:hover:-translate-y-1 bg-blueprint-900 text-white shadow-[0_18px_40px_-20px_rgb(8_26_46/0.6)] transition-transform duration-150 active:scale-90"
              >
                <span className="grid size-11 place-items-center rounded-full bg-brass text-blueprint-900">
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={a.d} /></svg>
                </span>
                <span className="font-semibold">{a.label}</span>
                <span className="text-[0.72rem] text-white/60">{a.sub}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="sheet-x mt-4 text-center text-[0.9rem] text-graphite">{fullAddress}</p>
      </section>

      <section className="bg-white py-14">
        <SheetHeading kicker="Inside the showroom" title="Touch it before you choose it" hint="Tap the dots to look around" />
        <div className="mx-auto mt-6 max-w-md lg:max-w-lg">
          <Hotspots src="/images/brand/showroom-inside.jpg" alt="Door samples, a hardware board and a sample cabinet in our Brampton showroom" spots={SHOWROOM_SPOTS} aspect="aspect-[593/730]" />
        </div>
      </section>

      <section id="get-quote" aria-labelledby="m-quote-title" className="bp-grid scroll-mt-16 py-14 text-white">
        <div className="sheet-x max-w-2xl">
          <p className="bp-mono text-[0.62rem] uppercase text-brass">Free quote</p>
          <h2 id="m-quote-title" className="mt-1.5 text-[1.9rem] font-semibold leading-tight text-white">Tell us about your space</h2>
          <p className="mt-2 text-white/70">A few details and, if you like, some photos. No obligation.</p>
        </div>
        <div className="sheet-x mt-6 max-w-2xl">
          <QuoteForm />
        </div>
      </section>

      <Reviews />

      <NextChapter from="/contact" />
    </div>
  );
}
