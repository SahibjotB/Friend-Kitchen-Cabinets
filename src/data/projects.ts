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
    slug: "white-shaker-kitchen-island",
    category: "kitchens",
    title: "White Shaker Kitchen With Island",
    summary: "Bright white shaker cabinets with a matching island and plenty of drawer storage.",
    cover: k("white-shaker-kitchen-island"),
    featured: true,
  },
  {
    slug: "navy-and-white-two-tone-kitchen",
    category: "kitchens",
    title: "Navy and White Two-Tone Kitchen",
    summary: "White uppers over deep navy base cabinets. Shown during install, before the counters went on.",
    cover: k("navy-white-two-tone-kitchen"),
    featured: true,
  },
  {
    slug: "white-kitchen-fluted-navy-island",
    category: "kitchens",
    title: "White Kitchen, Fluted Navy Island",
    summary: "Full-height white cabinetry around the range hood, paired with a fluted navy island. Shown mid-install.",
    cover: k("white-kitchen-fluted-navy-island"),
  },
  {
    slug: "modern-flat-panel-kitchen",
    category: "kitchens",
    title: "Modern Flat-Panel Kitchen",
    summary: "Clean slab doors with a contrasting island. Shown during installation.",
    cover: k("modern-flat-panel-kitchen-1"),
    gallery: [k("modern-flat-panel-kitchen-2")],
  },
  {
    slug: "basement-kitchen-quartz-island",
    category: "kitchens",
    title: "Basement Kitchen With Quartz Island",
    summary: "A full second kitchen for a finished basement, with a quartz-topped island.",
    cover: k("basement-kitchen-quartz-island"),
  },
  {
    slug: "navy-double-vanity",
    category: "vanities",
    title: "Navy Double Vanity",
    summary: "A navy flat-panel double vanity with gold pulls and deep drawers. Shown before the top went on.",
    cover: "/images/vanities/navy-double-vanity.jpg",
    featured: true,
  },
  {
    slug: "floating-oak-vanity-concept",
    category: "vanities",
    title: "Floating Oak Vanity",
    summary: "A wall-hung oak vanity with a vessel sink and a matching tall linen cabinet. A 3D design concept of a style we build.",
    cover: "/images/vanities/concept-floating-oak-vanity.jpg",
    concept: true,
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
    slug: "media-wall-unit-concept",
    category: "organizers",
    title: "Living Room Media Wall",
    summary: "Oak display towers with lit shelves, a floating graphite base and bridge cabinets. A 3D design concept of a style we build.",
    cover: "/images/organizers/concept-media-wall.jpg",
    concept: true,
    featured: true,
  },
  {
    slug: "mudroom-lockers-concept",
    category: "organizers",
    title: "Mudroom Lockers",
    summary: "Cubbies with hooks, a bench, shoe shelves and closed storage above. A 3D design concept of a style we build.",
    cover: "/images/organizers/concept-mudroom-lockers.jpg",
    concept: true,
  },
  {
    slug: "home-office-concept",
    category: "organizers",
    title: "Built-In Home Office",
    summary: "A long oak desk between file-drawer pedestals, with floating shelves and wall cabinets. A 3D design concept of a style we build.",
    cover: "/images/organizers/concept-home-office.jpg",
    concept: true,
  },
];

export const featuredProjects = projects.filter((p) => p.featured);
export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
export const projectAlt = (p: Project) => `${p.title}${p.city ? ` in ${p.city}` : ""}${p.concept ? " (3D design concept)" : ""}`;
