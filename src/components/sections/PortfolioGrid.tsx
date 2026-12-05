"use client";

import { useState, useSyncExternalStore } from "react";
import { projects, type Project } from "@/data/projects";
import { categories, type Category } from "@/data/services";
import ProjectCard from "@/components/ui/ProjectCard";

type Filter = Category | "all";
const noopSubscribe = () => () => {};

export default function PortfolioGrid({ limit, syncUrl = false }: { limit?: number; syncUrl?: boolean }) {
  const [picked, setFilter] = useState<Filter | null>(null);
  // Read ?category= on the portfolio page (client-side so the page stays static).
  const fromUrl = useSyncExternalStore(
    noopSubscribe,
    () => (syncUrl ? new URLSearchParams(window.location.search).get("category") : null),
    () => null,
  );
  const urlFilter = fromUrl && categories.some((x) => x.id === fromUrl) ? (fromUrl as Category) : null;
  const filter: Filter = picked ?? urlFilter ?? "all";

  const choose = (f: Filter) => {
    setFilter(f);
    if (syncUrl) {
      const url = f === "all" ? window.location.pathname : `${window.location.pathname}?category=${f}`;
      window.history.replaceState(null, "", url);
    }
  };

  let list: Project[] = filter === "all" ? projects : projects.filter((p) => p.category === filter);
  if (limit && filter === "all") list = [...list.filter((p) => p.featured), ...list.filter((p) => !p.featured)];
  if (limit) list = list.slice(0, limit);

  const tabs: { id: Filter; label: string }[] = [{ id: "all", label: "All" }, ...categories];

  return (
    <div>
      <div className="-mx-5 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0">
        <div role="group" aria-label="Filter projects" className="flex w-max gap-2">
          {tabs.map((t) => {
            const count = t.id === "all" ? projects.length : projects.filter((p) => p.category === t.id).length;
            const on = filter === t.id;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={on}
                onClick={() => choose(t.id)}
                className={`min-h-11 whitespace-nowrap rounded-full px-5 text-[0.98rem] font-semibold transition-colors ${
                  on ? "bg-charcoal text-linen" : "bg-white text-charcoal ring-1 ring-charcoal/15 hover:ring-charcoal/40"
                }`}
              >
                {t.label} <span className={on ? "text-sage" : "text-graphite"}>({count})</span>
              </button>
            );
          })}
        </div>
      </div>
      <ul className="reveal-group unfold-group mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite">
        {list.map((p) => (
          <li key={p.slug}>
            <ProjectCard project={p} />
          </li>
        ))}
      </ul>
    </div>
  );
}
