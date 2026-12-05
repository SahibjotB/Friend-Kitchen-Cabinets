import Image from "next/image";
import Link from "next/link";
import { projects } from "@/data/projects";
import { categories } from "@/data/services";
import SheetHead from "@/components/sheet/SheetHead";

/** Our work: the page pins and the projects slide past sideways as you scroll (a swipeable strip where that isn't supported). */
export default function Portfolio() {
  const list = projects.slice(0, 9);
  return (
    <section id="portfolio" aria-labelledby="portfolio-title" className="hscroll bp-grid relative text-white">
      <div className="hscroll-pin py-20 sm:py-24">
        <div className="container-x flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SheetHead no={2} label="Our work" id="portfolio-title" dim="Brampton → the GTA" title="Recent projects, start to finish." />
          <Link href="/portfolio" className="bp-mono inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-full border border-blueprint-line/50 px-5 text-[0.72rem] uppercase text-white transition-colors hover:border-brass hover:text-brass md:self-auto">
            View all projects →
          </Link>
        </div>
        <ul className="hscroll-track no-scrollbar mt-10 flex gap-4 px-5 sm:gap-6 sm:px-8 lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))]">
          {list.map((p, i) => (
            <li key={p.slug} className="w-[78vw] shrink-0 snap-start sm:w-[44vw] lg:w-[30rem]">
              <Link href={`/portfolio/${p.slug}`} className="group block">
                <div className="relative aspect-[4/3] overflow-hidden border border-blueprint-line/30">
                  <Image src={p.cover} alt="" fill sizes="(min-width:1024px) 30rem, (min-width:640px) 44vw, 78vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
                  <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-blueprint-900/70 via-transparent to-transparent" />
                  <span className="bp-mono absolute left-3 top-3 bg-blueprint-900/80 px-2 py-1 text-[0.6rem] uppercase text-blueprint-line">
                    {String(i + 1).padStart(2, "0")} · {categories.find((c) => c.id === p.category)?.label}
                  </span>
                  {p.concept && (
                    <span className="bp-mono absolute right-3 top-3 bg-brass px-2 py-1 text-[0.6rem] uppercase text-blueprint-900">Design concept</span>
                  )}
                </div>
                <h3 className="mt-4 font-sans text-lg font-semibold text-white group-hover:text-brass">{p.title}</h3>
                <p className="mt-1 line-clamp-2 text-[0.95rem] text-blueprint-line">{p.summary}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
