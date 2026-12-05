import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, projectAlt, projects } from "@/data/projects";
import { categories } from "@/data/services";
import CompareSlider from "@/components/ui/CompareSlider";
import { ChapterHero, Lightbox, NextChapter, Rail, SheetHeading } from "@/components/sheets/kit";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}


export async function generateMetadata(props: PageProps<"/portfolio/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const p = getProject(slug);
  if (!p) return {};
  return {
    title: projectAlt(p),
    description: p.summary,
    alternates: { canonical: `/portfolio/${p.slug}` },
    openGraph: { images: [{ url: p.cover }] },
  };
}

export default async function ProjectPage(props: PageProps<"/portfolio/[slug]">) {
  const { slug } = await props.params;
  const p = getProject(slug);
  if (!p) notFound();
  const label = categories.find((c) => c.id === p.category)?.label;
  const photos = [p.cover, ...(p.gallery ?? [])].map((src, i) => ({ src, alt: `${projectAlt(p)}, photo ${i + 1}` }));
  const related = projects.filter((x) => x.category === p.category && x.slug !== p.slug);
  const others = related.length ? related : projects.filter((x) => x.slug !== p.slug).slice(0, 4);

  return (
    <article>
      <ChapterHero href="/portfolio" eyebrow={`Our work · ${label}`} title={p.title} intro={p.summary} img={p.cover} alt={projectAlt(p)}>
        <Link href="/portfolio" className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-white ring-1 ring-white/40 hover:ring-white">
          <span aria-hidden="true">←</span> All projects
        </Link>
      </ChapterHero>

      <section className="bg-linen py-14 lg:py-20">
        <SheetHeading kicker={`${photos.length} photo${photos.length > 1 ? "s" : ""}`} title="Take a closer look" hint="Tap a photo to go full screen" />
        <div className="mt-6">
          <Lightbox photos={photos} />
        </div>
      </section>

      {p.compare && (
        <section className="bg-white py-14 lg:py-20">
          <SheetHeading kicker="Try it" title={`${p.compare.aLabel} / ${p.compare.bLabel}`} hint="Drag the handle across the photo" />
          <div className="sheet-x mt-6 max-w-md lg:max-w-2xl">
            <CompareSlider before={p.compare.a} after={p.compare.b} beforeLabel={p.compare.aLabel} afterLabel={p.compare.bLabel} label={p.title} />
          </div>
        </section>
      )}

      <section className="bp-grid py-14 text-white lg:py-20">
        <SheetHeading dark kicker={related.length ? `More ${label?.toLowerCase()}` : "More of our work"} title="Keep browsing" hint="Swipe for more" />
        <div className="mt-6">
          <Rail label="More projects" dark>
            {others.map((r) => (
              <Link key={r.slug} href={`/portfolio/${r.slug}`} className="group relative block aspect-[4/5] overflow-hidden rounded-2xl ring-1 ring-blueprint-line/30">
                <Image src={r.cover} alt={projectAlt(r)} fill sizes="(min-width:1024px) 26rem, 80vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-blueprint-900/90 via-transparent to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-5 font-display text-[1.4rem] font-semibold leading-tight">{r.title}</span>
              </Link>
            ))}
          </Rail>
        </div>
        <div className="sheet-x mt-10 max-w-2xl text-center">
          <p className="font-display text-[1.6rem] font-semibold">Want something like this?</p>
          <p className="mt-1 text-white/70">We&apos;ll design it in 3D for your space, free.</p>
          <Link href="/contact#get-quote" className="mt-5 inline-flex min-h-12 items-center rounded-xl bg-brass px-6 font-semibold text-blueprint-900 active:scale-[0.97]">
            Get a free quote
          </Link>
        </div>
      </section>

      <NextChapter from="/portfolio" />
    </article>
  );
}
