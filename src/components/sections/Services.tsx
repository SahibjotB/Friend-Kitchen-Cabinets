import Link from "next/link";
import Image from "next/image";
import { services } from "@/data/services";
import { projects } from "@/data/projects";
import SectionHeading from "@/components/ui/SectionHeading";

export default function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="bg-white py-16 sm:py-24">
      <div className="container-x">
        <SectionHeading
          id="services-title"
          eyebrow="What we build"
          title="Storage made for the way your family lives"
          intro="Every piece is custom-made for your space, so nothing is wasted and everything has a home."
        />
        <ul className="reveal-group unfold-group mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s) => {
            const img = (projects.find((p) => p.category === s.id && !p.concept) ?? projects.find((p) => p.category === s.id))?.cover;
            return (
              <li key={s.id} className="group flex flex-col overflow-hidden rounded-[var(--radius-card)] bg-linen ring-1 ring-charcoal/5">
                {img && (
                  <div className="relative aspect-[16/9] overflow-hidden sm:aspect-[4/3]">
                    <div className="parallax absolute inset-0">
                      <Image src={img} alt="" fill sizes="(min-width:1024px) 22vw, (min-width:640px) 45vw, 92vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                    </div>
                  </div>
                )}
                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <h3 className="text-[1.4rem] font-semibold">{s.title}</h3>
                  <p className="mt-2 text-graphite">{s.blurb}</p>
                  <ul className="mt-3 hidden space-y-1 text-[0.95rem] text-graphite sm:block">
                    {s.points.map((p) => (
                      <li key={p} className="flex gap-2">
                        <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-oak" />
                        {p}
                      </li>
                    ))}
                  </ul>
                  <Link href={`/portfolio?category=${s.id}`} className="mt-auto inline-flex min-h-11 items-center pt-4 font-semibold text-walnut underline-offset-4 hover:underline">
                    See examples →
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
