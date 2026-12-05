import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/data/projects";
import { categories } from "@/data/services";

export default function ProjectCard({ project }: { project: Project }) {
  const label = categories.find((c) => c.id === project.category)?.label;
  return (
    <Link href={`/portfolio/${project.slug}`} className="group block overflow-hidden rounded-[var(--radius-card)] bg-white shadow-soft">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src={project.cover}
          alt={`${project.title} in ${project.city}`}
          fill
          sizes="(min-width:1024px) 30vw, (min-width:640px) 45vw, 92vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-charcoal">{label}</span>
      </div>
      <div className="p-4">
        <h3 className="font-sans text-lg font-semibold">{project.title}</h3>
        <p className="text-sm text-graphite">{project.city}</p>
      </div>
    </Link>
  );
}
