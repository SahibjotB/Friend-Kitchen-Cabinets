import Image from "next/image";
import Link from "next/link";
import { services } from "@/data/services";
import { SERVICE_PHOTO } from "@/components/sections/Services";
import { ChapterHero, FlipCard, Hotspots, NextChapter, Rail, SheetHeading } from "./kit";

const KITCHEN_SPOTS = [
  { x: 31, y: 31, label: "Decorative glass uppers", text: "Arched glass-front doors that show off dishes and break up a long wall of white." },
  { x: 54, y: 33, label: "Chimney hood surround", text: "Uppers stepped around a stainless hood, with the backsplash running clean behind it." },
  { x: 64, y: 54, label: "Oven and drawer bank", text: "Wall oven framed in cabinetry, next to deep soft-close drawers for pots and pans." },
  { x: 83, y: 49, label: "Undermount sink run", text: "Corner sink with a long counter run, so prep space is never in short supply." },
  { x: 34, y: 70, label: "Marble-look island", text: "A wide island top for homework, baking and the whole family at breakfast." },
];

const EXTRAS = ["Wall units", "Bar cabinets", "Office cabinets", "Store cabinets", "Pantries", "Laundry rooms", "Media walls", "Garage storage"];

export default function MobileServices() {
  return (
    <div className="lg:hidden">
      <ChapterHero
        href="/services"
        eyebrow="What we build"
        title="Storage made for the way you live"
        intro="Kitchens, vanities, closets and organizers, designed in 3D and built to the inch in our Brampton shop."
        img="/images/kitchens/gray-granite-kitchen-2.jpg"
        alt="Gray kitchen with lit glass uppers and granite counters"
      />

      <section className="bg-linen py-14">
        <SheetHeading kicker="Four rooms" title="Pick a room to see how we build it" hint="Swipe across, then tap a card to flip it" />
        <div className="mt-6">
          <Rail label="What we build">
            {services.map((s, i) => (
              <FlipCard
                key={s.id}
                label={s.title}
                front={
                  <>
                    <Image src={SERVICE_PHOTO[s.id]} alt="" fill sizes="80vw" className="object-cover" />
                    <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-blueprint-900/90 via-blueprint-900/10 to-transparent" />
                    <span className="absolute inset-x-0 bottom-0 p-5 text-white">
                      <span className="bp-mono block text-[0.6rem] uppercase text-brass">Room {String(i + 1).padStart(2, "0")}</span>
                      <span className="mt-1 block font-display text-[1.7rem] font-semibold leading-tight">{s.title}</span>
                    </span>
                  </>
                }
                back={
                  <div className="bp-grid flex h-full flex-col p-6 text-white">
                    <span className="bp-mono text-[0.6rem] uppercase text-brass">Spec sheet</span>
                    <h3 className="mt-2 text-[1.6rem] font-semibold leading-tight text-white">{s.title}</h3>
                    <p className="mt-3 text-white/80">{s.blurb}</p>
                    <ul className="mt-4 space-y-2">
                      {s.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2.5 text-[0.95rem]">
                          <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rotate-45 bg-brass" />
                          {pt}
                        </li>
                      ))}
                    </ul>
                    <Link
                      href={`/portfolio?category=${s.id}`}
                      className="mt-auto inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brass font-semibold text-blueprint-900 active:scale-[0.97]"
                    >
                      See real examples →
                    </Link>
                  </div>
                }
              />
            ))}
          </Rail>
        </div>
      </section>

      <section className="bg-white py-14">
        <SheetHeading kicker="Look closer" title="Every detail, built to the inch" hint="Find all five details in this kitchen" />
        <div className="mt-6">
          <Hotspots
            src="/images/kitchens/white-shaker-glass-kitchen-2.jpg"
            alt="White shaker kitchen with decorative glass uppers and a marble-look island"
            spots={KITCHEN_SPOTS}
          />
        </div>
      </section>

      <section className="bp-grid py-14 text-white">
        <SheetHeading dark kicker="Also from our shop" title="If it needs cabinets, we build it" />
        <ul className="m-chips mt-6 flex flex-wrap gap-2 px-5">
          {EXTRAS.map((e) => (
            <li key={e} className="rounded-full border border-blueprint-line/40 bg-blueprint-900/60 px-4 py-2 text-[0.95rem]">
              {e}
            </li>
          ))}
        </ul>
      </section>

      <NextChapter from="/services" />
    </div>
  );
}
