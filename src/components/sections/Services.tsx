import Link from "next/link";
import Image from "next/image";
import { services } from "@/data/services";
import { projects } from "@/data/projects";
import SheetHead, { Ticks } from "@/components/sheet/SheetHead";

export default function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="bp-grid relative py-20 text-white sm:py-28">
      <div className="container-x">
        <SheetHead
          no={1}
          label="What we build"
          id="services-title"
          dim="4 rooms · made to measure"
          title="Every room, built to the inch."
          intro="Kitchens, vanities, closets and organizers, all designed in 3D and made in our Brampton shop."
        />
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {services.map((s, i) => {
            const img = (projects.find((p) => p.category === s.id && !p.concept) ?? projects.find((p) => p.category === s.id))?.cover;
            return (
              <li key={s.id} className="reveal group relative flex flex-col border border-blueprint-line/30 bg-blueprint-900/50 transition-colors hover:border-brass/70">
                <Ticks />
                {img && (
                  <div className="relative aspect-[16/10] overflow-hidden sm:aspect-[4/5]">
                    <Image src={img} alt="" fill sizes="(min-width:1024px) 22vw, (min-width:640px) 45vw, 92vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                    {/* the photo "develops" from a blueprint print to full colour as it scrolls in */}
                    <span aria-hidden="true" className="develop absolute inset-0 bg-blueprint mix-blend-color" />
                    <span aria-hidden="true" className="develop bp-grid absolute inset-0 opacity-40 mix-blend-screen" />
                    <span aria-hidden="true" className="bp-mono absolute left-3 top-3 bg-blueprint-900/80 px-2 py-1 text-[0.6rem] uppercase text-blueprint-line">
                      {String(i + 1).padStart(2, "0")} / {String(services.length).padStart(2, "0")}
                    </span>
                  </div>
                )}
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-[1.45rem] font-semibold text-white">{s.title}</h3>
                  <p className="mt-2 text-blueprint-line">{s.blurb}</p>
                  <ul className="bp-mono mt-4 space-y-1.5 text-[0.68rem] uppercase text-white/75">
                    {s.points.map((p) => (
                      <li key={p} className="flex gap-2">
                        <span aria-hidden="true" className="text-brass">+</span>
                        {p}
                      </li>
                    ))}
                  </ul>
                  <Link href={`/portfolio?category=${s.id}`} className="mt-auto inline-flex min-h-11 items-center gap-2 pt-5 font-semibold text-brass underline-offset-4 hover:underline">
                    See examples <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
