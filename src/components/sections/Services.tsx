import Link from "next/link";
import Image from "next/image";
import { services, type Category } from "@/data/services";
import { projects } from "@/data/projects";
import SectionHeading from "@/components/ui/SectionHeading";
import ScrollSketch from "@/components/motion/ScrollSketch";
import type { SketchId } from "@/components/motion/sketches";

const SKETCH_FOR: Record<Category, SketchId> = { kitchens: "kitchen", vanities: "vanity", closets: "closet", organizers: "organizer" };

/** What we build: a pencil sketches each room as it scrolls in, then the real photo develops underneath. */
export default function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="relative z-10 -mt-8 overflow-hidden rounded-t-[2rem] bg-linen pb-10 pt-20 shadow-[0_-30px_60px_-20px_rgb(8_26_46/0.6)] sm:pt-28">
      <div className="container-x">
        <div className="grid items-end gap-10 lg:grid-cols-[1fr_1.1fr]">
          <SectionHeading
            id="services-title"
            eyebrow="What we build"
            title="Storage made for the way your family lives"
            intro="Kitchens, vanities, closets and organizers, sketched with you, designed in 3D and built to the inch in our Brampton shop."
          />
          <ScrollSketch sketch="kitchen" start={1} end={0.25} strokeWidth={1.3} className="depth depth-1 hidden aspect-[400/260] text-charcoal/70 lg:block" />
        </div>
        <ul className="mt-16 grid gap-x-5 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s, i) => {
            const img = (projects.find((p) => p.category === s.id && !p.concept) ?? projects.find((p) => p.category === s.id))?.cover;
            return (
              <li key={s.id} className={`depth ${i % 2 ? "depth-3 sm:mt-24" : "depth-1"}`}>
                <Link href={`/portfolio?category=${s.id}`} className="group block">
                  <ScrollSketch
                    sketch={SKETCH_FOR[s.id]}
                    start={0.98}
                    end={0.42}
                    className="sketch-card bp-grid-light aspect-[4/5] overflow-hidden rounded-2xl bg-white shadow-soft ring-1 ring-charcoal/5"
                    svgClassName="sketch-lines px-4 text-charcoal"
                  >
                    {img && (
                      <div className="sketch-photo absolute inset-0">
                        <div className="parallax absolute inset-0">
                          <Image src={img} alt="" fill sizes="(min-width:1024px) 22vw, (min-width:640px) 45vw, 92vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                        </div>
                      </div>
                    )}
                  </ScrollSketch>
                  <h3 className="reveal mt-5 text-[1.45rem] font-semibold">{s.title}</h3>
                  <p className="reveal mt-2 text-graphite">{s.blurb}</p>
                  <span className="mt-3 inline-flex items-center gap-1.5 font-semibold text-walnut">
                    See examples <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      {/* giant outlined words that slide sideways with the scroll */}
      <div aria-hidden="true" className="mt-24 overflow-hidden whitespace-nowrap font-display text-[17vw] font-semibold leading-none">
        <div className="marquee text-outline">Measured · Drafted · Built · Installed ·</div>
        <div className="marquee marquee-rev -mt-[3vw] text-outline">Kitchens · Vanities · Closets · Organizers ·</div>
      </div>
    </section>
  );
}
