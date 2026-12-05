import Link from "next/link";
import Image from "next/image";
import { services } from "@/data/services";
import SectionHeading from "@/components/ui/SectionHeading";

/** One photo per service, chosen so the home page never shows the same photo twice. */
export const SERVICE_PHOTO: Record<string, string> = {
  kitchens: "/images/kitchens/gray-granite-kitchen-2.jpg",
  vanities: "/images/vanities/navy-double-vanity.jpg",
  closets: "/images/closets/raised-panel-wardrobe.jpg",
  organizers: "/images/organizers/basement-wall-unit.jpg",
};

/** What we build: four photo cards in staggered columns that drift at different speeds as you scroll. */
export default function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="relative z-10 -mt-8 overflow-hidden rounded-t-[2rem] bg-linen pb-24 pt-20 shadow-[0_-30px_60px_-20px_rgb(8_26_46/0.6)] sm:pb-32 sm:pt-28">
      <div className="container-x">
        <SectionHeading
          id="services-title"
          eyebrow="What we build"
          title="Storage made for the way your family lives"
          intro="Kitchens, vanities, closets and organizers, designed in 3D and built to the inch in our Brampton shop."
        />
        <ul className="mt-14 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s, i) => {
            const img = SERVICE_PHOTO[s.id];
            return (
              <li key={s.id} className={`depth ${i % 2 ? "depth-2 sm:mt-16" : "depth-1"}`}>
                <Link href={`/portfolio?category=${s.id}`} className="group block">
                  {img && (
                    <div className="relative aspect-[4/5] overflow-hidden rounded-2xl shadow-soft">
                      <div className="parallax absolute inset-0">
                        <Image src={img} alt="" fill sizes="(min-width:1024px) 22vw, (min-width:640px) 45vw, 92vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                      </div>
                    </div>
                  )}
                  <h3 className="mt-5 text-[1.45rem] font-semibold">{s.title}</h3>
                  <p className="mt-2 text-graphite">{s.blurb}</p>
                  <span className="mt-3 inline-flex items-center gap-1.5 font-semibold text-walnut">
                    See examples <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
