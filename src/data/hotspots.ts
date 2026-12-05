import type { Category } from "./services";

export type HotspotId = "hinges" | "pantry" | "drawers" | "corner";

export type Hotspot = {
  id: HotspotId;
  title: string;
  text: string;
  link: { href: string; label: string };
  category: Category;
  /** 3D anchor (metres) */
  position: [number, number, number];
  /** Where the button sits on the still fallback images (phone / desktop), in % of width/height.
   *  Re-measure if the 3D camera changes (see scripts/README in CLAUDE.md). */
  poster: { mobile: [number, number]; desktop: [number, number] };
};

export const hotspots: Hotspot[] = [
  {
    id: "hinges",
    title: "Soft-close hinges & hardware",
    text: "Every door closes quietly and stays aligned for years. Solid hardware in brass, black or nickel.",
    link: { href: "/portfolio?category=kitchens", label: "See our kitchens" },
    category: "kitchens",
    position: [-1.2, 1.85, 0.1],
    poster: { mobile: [39.3, 37.7], desktop: [40.6, 35.9] },
  },
  {
    id: "pantry",
    title: "Pull-out pantry",
    text: "A full-height pantry that slides out so nothing gets lost at the back. Every shelf within reach.",
    link: { href: "/portfolio?category=organizers", label: "See storage ideas" },
    category: "organizers",
    position: [1.2, 1.35, 0.36],
    poster: { mobile: [85.4, 46.8], desktop: [84, 47.2] },
  },
  {
    id: "drawers",
    title: "Deep drawer organizers",
    text: "Pots, lids and plates stored in deep, full-extension drawers with dividers made for your dishes.",
    link: { href: "/portfolio?category=kitchens", label: "See our kitchens" },
    category: "kitchens",
    position: [-0.6, 0.62, 0.38],
    poster: { mobile: [47.8, 59.9], desktop: [47.2, 61.1] },
  },
  {
    id: "corner",
    title: "Corner storage that works",
    text: "Swing-out corner shelves turn the hardest-to-reach cabinet into usable space. Ideal for smaller kitchens.",
    link: { href: "/portfolio?category=kitchens", label: "See space-saving kitchens" },
    category: "kitchens",
    position: [-2.4, 0.55, 0.38],
    poster: { mobile: [17.8, 59.5], desktop: [20.9, 59.4] },
  },
];
