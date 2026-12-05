import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, projectAlt, projects } from "@/data/projects";
import { categories } from "@/data/services";
import CompareSlider from "@/components/ui/CompareSlider";
import Button from "@/components/ui/Button";
import ProjectCard from "@/components/ui/ProjectCard";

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
  const images = [p.cover, ...(p.gallery ?? [])];
  const related = projects.filter((x) => x.category === p.category && x.slug !== p.slug).slice(0, 3);

  return (
    <article className="py-10 sm:py-16">
      <div className="container-x">
        <nav aria-label="Breadcrumb" className="text-sm text-graphite">
          <Link href="/portfolio" className="underline-offset-4 hover:underline">Our Work</Link>
          <span aria-hidden="true"> / </span>
          <Link href={`/portfolio?category=${p.category}`} className="underline-offset-4 hover:underline">{label}</Link>
        </nav>
        <h1 className="mt-3 text-[2.2rem] font-semibold sm:text-5xl">{p.title}</h1>
        {p.concept ? (
          <p className="mt-3 inline-block rounded-full bg-charcoal px-3 py-1 text-sm font-semibold text-white">3D design concept</p>
        ) : (
          p.city && <p className="mt-1 text-lg text-graphite">{p.city}, Ontario</p>
        )}
        <p className="mt-4 max-w-2xl text-lg">{p.summary}</p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {images.map((src, i) => (
            <div key={src} className={`relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] ${i === 0 && images.length % 2 === 1 ? "sm:col-span-2 sm:aspect-[16/9]" : ""}`}>
              <div className="parallax absolute inset-0">
                <Image src={src} alt={`${projectAlt(p)}, image ${i + 1}`} fill preload={i === 0} sizes="(min-width:640px) 90vw, 100vw" className="object-cover" />
              </div>
            </div>
          ))}
        </div>

        {p.compare && (
          <section className="mt-12" aria-labelledby="ba">
            <h2 id="ba" className="text-3xl font-semibold">{p.compare.aLabel} / {p.compare.bLabel}</h2>
            <div className="mt-5 max-w-4xl">
              <CompareSlider before={p.compare.a} after={p.compare.b} beforeLabel={p.compare.aLabel} afterLabel={p.compare.bLabel} label={p.title} />
            </div>
          </section>
        )}

        <div className="mt-12 rounded-[var(--radius-card)] bg-charcoal p-6 text-linen sm:flex sm:items-center sm:justify-between sm:p-8">
          <div>
            <h2 className="text-2xl font-semibold text-linen">Want something like this?</h2>
            <p className="mt-1 text-sage">We&apos;ll design it in 3D for your space, free.</p>
          </div>
          <Button href="/#quote" className="mt-5 w-full sm:mt-0 sm:w-auto">Get a Free Quote</Button>
        </div>

        {related.length > 0 && (
          <section className="mt-14" aria-labelledby="more">
            <h2 id="more" className="text-3xl font-semibold">More {label?.toLowerCase()}</h2>
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => <li key={r.slug}><ProjectCard project={r} /></li>)}
            </ul>
          </section>
        )}
      </div>
    </article>
  );
}
