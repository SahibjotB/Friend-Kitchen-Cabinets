import type { Category } from "./services";

/**
 * ─── HOW TO ADD YOUR PHOTOS ───────────────────────────────────────────────
 * 1. Copy a photo into its folder, e.g. public/images/kitchens/brampton-shaker-01.jpg
 * 2. Point `cover` (and optionally `gallery`) at it: "/images/kitchens/brampton-shaker-01.jpg"
 * 3. Save. The portfolio, filters and project pages update by themselves.
 *
 * `city` is optional: only fill it in when you know where the job was.
 * `concept: true` marks a 3D design concept (not a finished job). It gets a
 * "Design concept" badge. Replace concepts with real photos as jobs finish.
 * `compare` shows a drag slider (e.g. before/after, or doors closed/open).
 * `featured: true` puts the project on the home page.
 * Photos: JPG, landscape 4:3, about 1600–2400px on the long side.
 * ──────────────────────────────────────────────────────────────────────────
 */
export type Project = {
  slug: string;
  category: Category;
  title: string;
  city?: string;
  summary: string;
  cover: string;
  gallery?: string[];
  compare?: { a: string; b: string; aLabel: string; bLabel: string };
  concept?: boolean;
  featured?: boolean;
};

const k = (n: string) => `/images/kitchens/${n}.jpg`;

export const projects: Project[] = [
  {
    slug: "white-shaker-kitchen-glass-uppers",
    category: "kitchens",
    title: "White Shaker Kitchen, Glass Uppers",
    summary:
      "A bright white shaker U-kitchen with decorative glass-front uppers, a stainless chimney hood, full-height pantry and a marble-look quartz island.",
    cover: k("white-shaker-glass-kitchen-1"),
    gallery: [k("white-shaker-glass-kitchen-2")],
    featured: true,
  },
  {
    slug: "gray-kitchen-granite-island",
    category: "kitchens",
    title: "Gray Kitchen With Granite Island",
    summary:
      "Gray shaker cabinets with granite counters, an island with an undermount sink, a chimney hood and lit glass-front uppers with a built-in microwave nook.",
    cover: k("gray-granite-kitchen-1"),
    gallery: [k("gray-granite-kitchen-2"), k("gray-granite-kitchen-3")],
    featured: true,
  },
  {
    slug: "gray-basement-kitchen",
    category: "kitchens",
    title: "Gray Basement Kitchen",
    summary:
      "A full second kitchen for a finished basement: gray shaker doors, white quartz, a microwave shelf and an L-shaped run that wraps the room.",
    cover: k("gray-basement-kitchen-1"),
    gallery: [k("gray-basement-kitchen-2"), k("gray-basement-kitchen-3")],
    featured: true,
  },
  {
    slug: "white-raised-panel-kitchen",
    category: "kitchens",
    title: "White Raised-Panel Kitchen",
    summary: "Classic white raised-panel cabinets with an open shelf, a bank of drawers and room for a full-size fridge.",
    cover: k("white-raised-panel-kitchen-1"),
    gallery: [k("white-raised-panel-kitchen-2")],
  },
  {
    slug: "vessel-sink-vanity",
    category: "vanities",
    title: "Vessel Sink Vanity",
    summary: "A textured light-gray vanity with a black quartz top, a marble-look vessel sink and soft-close drawers.",
    cover: "/images/vanities/black-quartz-vessel-vanity.jpg",
    featured: true,
  },
  {
    slug: "navy-double-vanity",
    category: "vanities",
    title: "Navy Double Vanity",
    summary: "A navy flat-panel double vanity with gold pulls and deep drawers. Shown before the top went on.",
    cover: "/images/vanities/navy-double-vanity.jpg",
  },
  {
    slug: "built-in-wardrobe",
    category: "closets",
    title: "Built-In Wardrobe",
    summary: "Floor-to-ceiling built-in wardrobe with hanging space, shelves and drawers behind full-height doors.",
    cover: "/images/closets/built-in-wardrobe-open.jpg",
    gallery: ["/images/closets/built-in-wardrobe-closed.jpg"],
    compare: {
      a: "/images/closets/built-in-wardrobe-closed.jpg",
      b: "/images/closets/built-in-wardrobe-open.jpg",
      aLabel: "Doors closed",
      bLabel: "Doors open",
    },
    featured: true,
  },
  {
    slug: "white-walk-in-closet",
    category: "closets",
    title: "White Walk-In Closet",
    summary:
      "A U-shaped walk-in closet with double and long hanging rods, a tall wall of adjustable shoe shelves, a drawer tower with a cabinet above and a full-length mirror by the door.",
    cover: "/images/closets/white-walk-in-closet-2.jpg",
    gallery: ["/images/closets/white-walk-in-closet-1.jpg", "/images/closets/white-walk-in-closet-panorama.jpg"],
    featured: true,
  },
  {
    slug: "mirror-door-wardrobe",
    category: "closets",
    title: "Built-In Wardrobe With Mirror Door",
    summary:
      "A white shaker reach-in wardrobe with a full-length mirror door, hanging rods, adjustable shelves and two pull-out drawers inside.",
    cover: "/images/closets/mirror-door-wardrobe-open.jpg",
    gallery: ["/images/closets/mirror-door-wardrobe-closed.jpg"],
    compare: {
      a: "/images/closets/mirror-door-wardrobe-closed.jpg",
      b: "/images/closets/mirror-door-wardrobe-open.jpg",
      aLabel: "Doors closed",
      bLabel: "Doors open",
    },
  },
  {
    slug: "raised-panel-wardrobe-wall",
    category: "closets",
    title: "Raised-Panel Wardrobe Wall",
    summary: "A full wall of white raised-panel wardrobes with a centre drawer stack, built to fill the room edge to edge.",
    cover: "/images/closets/raised-panel-wardrobe.jpg",
  },
  {
    slug: "basement-wall-unit",
    category: "organizers",
    title: "Basement Storage Wall",
    summary: "Floor-to-ceiling storage built around a basement window, with tall pantry doors and a drawer stack underneath.",
    cover: "/images/organizers/basement-wall-unit.jpg",
    featured: true,
  },
  {
    slug: "garage-storage-wall",
    category: "organizers",
    title: "Garage Storage Wall",
    summary: "A run of tall white cabinets and wide drawers that turns a garage wall into closed, dust-free storage.",
    cover: "/images/organizers/garage-storage-wall.jpg",
  },
];

export const featuredProjects = projects.filter((p) => p.featured);
export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
export const projectAlt = (p: Project) => `${p.title}${p.city ? ` in ${p.city}` : ""}${p.concept ? " (3D design concept)" : ""}`;
