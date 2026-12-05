import { company } from "@/data/company";
import { ChapterHero, NextChapter, Rail, SheetHeading } from "./kit";
import ProcessSteps from "./ProcessSteps";
import Image from "next/image";

const PROMISES = [
  { t: "You see it in 3D first", d: "No guessing. You approve the design on screen before we cut a single panel.", img: "/images/kitchens/gray-granite-kitchen-1.jpg" },
  { t: "Built in Brampton", d: "Made to measure in our own shop, with close attention to every joint, edge and hinge.", img: "/images/organizers/basement-wall-unit.jpg" },
  { t: "Installed by our team", d: "The people who built your cabinets put them in, then leave the room clean.", img: "/images/kitchens/gray-basement-kitchen-1.jpg" },
];

export default function MobileProcess() {
  return (
    <div className="lg:hidden">
      <ChapterHero
        href="/process"
        eyebrow="How it works"
        title="From first visit to final hinge"
        intro="Four simple steps, and the first one is free."
        img="/images/kitchens/gray-granite-kitchen-3.jpg"
        alt="Gray cabinets with lit glass uppers over a granite counter"
      />

      <section className="bg-linen py-14">
        <SheetHeading kicker="Four steps" title="Here's how your project goes" hint="Scroll and the steps stack up. Tap each one to tick it off" />
        <div className="mt-6">
          <ProcessSteps />
        </div>
      </section>

      <section className="bp-grid py-14 text-white">
        <SheetHeading dark kicker="Our promise" title="Why families pick us" hint="Swipe for more" />
        <div className="mt-6">
          <Rail label="Why families pick us" dark>
            {PROMISES.map((p) => (
              <div key={p.t} className="overflow-hidden rounded-2xl bg-blueprint-900 ring-1 ring-blueprint-line/30">
                <div className="relative aspect-[4/3]">
                  <Image src={p.img} alt="" fill sizes="80vw" className="object-cover" />
                </div>
                <div className="p-5">
                  <h3 className="font-sans text-lg font-semibold text-white">{p.t}</h3>
                  <p className="mt-1 text-[0.95rem] text-white/70">{p.d}</p>
                </div>
              </div>
            ))}
          </Rail>
        </div>
      </section>

      <section className="bg-white py-14">
        <SheetHeading kicker="Where we work" title="Anywhere in the GTA" />
        <ul className="m-chips mt-5 flex flex-wrap gap-2 px-5">
          {[...company.serviceArea, "+ the rest of the GTA"].map((c) => (
            <li key={c} className="rounded-full bg-linen px-4 py-2 text-[0.95rem] ring-1 ring-charcoal/10">
              {c}
            </li>
          ))}
        </ul>
      </section>

      <NextChapter from="/process" />
    </div>
  );
}
