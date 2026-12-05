import Image from "next/image";
import Link from "next/link";
import { projects } from "@/data/projects";
import { buttonClass } from "@/components/ui/Button";
import RevealText from "@/components/motion/RevealText";

// Layered collage: each photo sits at its own depth and drifts at its own speed.
const LAYOUT = [
  { slug: "gray-kitchen-granite-island", cls: "col-span-2 aspect-[4/3] lg:left-0 lg:top-0 lg:w-[58%] lg:aspect-[4/5]", depth: "depth-1 tilt-l", sizes: "(min-width:1024px) 34vw, 92vw" },
  { slug: "navy-double-vanity", cls: "aspect-[3/4] lg:right-0 lg:top-[6%] lg:w-[38%]", depth: "depth-4 tilt-r", sizes: "(min-width:1024px) 22vw, 46vw" },
  { slug: "built-in-wardrobe", cls: "aspect-[3/4] lg:bottom-[2%] lg:left-[26%] lg:w-[32%] lg:aspect-square", depth: "depth-3 tilt-r", sizes: "(min-width:1024px) 19vw, 46vw" },
  { slug: "white-kitchen-fluted-navy-island", cls: "col-span-2 aspect-[4/3] lg:bottom-[10%] lg:right-[2%] lg:w-[40%]", depth: "depth-2 tilt-l", sizes: "(min-width:1024px) 24vw, 92vw" },
];

export default function Portfolio() {
  const items = LAYOUT.map((l) => ({ ...l, p: projects.find((p) => p.slug === l.slug) })).filter((l) => l.p);
  return (
    <section id="portfolio" aria-labelledby="portfolio-title" className="overflow-hidden bg-blueprint-900 py-24 text-white sm:py-32">
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brass">Our work</p>
          <h2 id="portfolio-title" className="mt-2 text-[2.2rem] font-semibold text-white sm:text-[3rem]">
            <RevealText text="Real homes across the GTA" />
          </h2>
          <p className="reveal mt-4 max-w-md text-lg text-white/70">
            From full kitchen renovations to a single vanity, every project is measured, built and installed by our own team.
          </p>
          <Link href="/portfolio" className={buttonClass("primary", "mt-8 bg-brass text-blueprint-900 hover:bg-[#e2c07a]")}>
            View all projects
          </Link>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:relative lg:col-span-7 lg:block lg:h-[44rem]">
          {items.map(({ p, cls, depth, sizes }) => (
            <li key={p!.slug} className={`depth ${depth} relative lg:absolute ${cls}`}>
              <Link href={`/portfolio/${p!.slug}`} className="wipe group absolute inset-0 overflow-hidden rounded-2xl shadow-[0_30px_60px_-20px_rgb(0_0_0/0.6)] ring-1 ring-white/10">
                <Image src={p!.cover} alt="" fill sizes={sizes} className="object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-4 pb-3 pt-10 text-sm font-semibold text-white">
                  {p!.title}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
