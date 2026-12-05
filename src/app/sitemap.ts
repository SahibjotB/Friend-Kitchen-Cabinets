import type { MetadataRoute } from "next";
import { company } from "@/data/company";
import { projects } from "@/data/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = company.url;
  return [
    { url: base, priority: 1 },
    { url: `${base}/services`, priority: 0.8 },
    { url: `${base}/portfolio`, priority: 0.8 },
    { url: `${base}/process`, priority: 0.6 },
    { url: `${base}/design-ideas`, priority: 0.9 },
    { url: `${base}/contact`, priority: 0.8 },
    ...projects.map((p) => ({ url: `${base}/portfolio/${p.slug}`, priority: 0.6 })),
  ];
}
