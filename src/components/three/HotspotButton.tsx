"use client";

import type { Hotspot } from "@/data/hotspots";

export default function HotspotButton({
  hotspot,
  index,
  active,
  onSelect,
}: {
  hotspot: Hotspot;
  index: number;
  active: boolean;
  onSelect: (id: Hotspot["id"]) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(hotspot.id)}
      aria-pressed={active}
      aria-label={`${index + 1}. ${hotspot.title}`}
      className="group relative grid size-11 place-items-center rounded-full"
    >
      {!active && <span className="hotspot-ring absolute inset-1 rounded-full bg-brass/70" aria-hidden="true" />}
      <span
        className={`relative grid size-8 place-items-center rounded-full text-sm font-bold shadow-soft ring-2 ring-white transition-transform group-hover:scale-110 ${
          active ? "bg-charcoal text-white" : "bg-brass text-charcoal"
        }`}
      >
        {index + 1}
      </span>
    </button>
  );
}
