import type { Category } from "./services";

/**
 * ─── HOW TO ADD YOUR PHOTOS ───────────────────────────────────────────────
 * 1. Copy a photo into its folder, e.g. public/images/kitchens/brampton-shaker-01.jpg
 * 2. Point `cover` (and optionally `gallery`) at it: "/images/kitchens/brampton-shaker-01.jpg"
 * 3. Save. The portfolio, filters, project pages and the 3D hero frames update by themselves.
 *
 * Before/after: put both photos in public/images/before-after/ and fill `beforeAfter`.
 * Any project with `beforeAfter` appears in the transformation slider.
 * `featured: true` puts the project on the home page and in the 3D hero frames.
 * Photos: JPG, 2400px on the long side, landscape 4:3 works best.
 * ──────────────────────────────────────────────────────────────────────────
 */
export type Project = {
  slug: string;
  category: Category;
  title: string;
  city: string;
  summary: string;
  cover: string;
  gallery?: string[];
  beforeAfter?: { before: string; after: string };
  featured?: boolean;
};

const ph = (name: string) => `/images/placeholders/${name}.jpg`;

export const projects: Project[] = [
  {
    slug: "brampton-two-tone-kitchen",
    category: "kitchens",
    title: "Two-Tone Family Kitchen",
    city: "Brampton",
    summary: "Matte gray base cabinets, warm oak uppers and a pull-out pantry for a busy family of five.",
    cover: ph("kitchen-01"),
    gallery: [ph("kitchen-01b")],
    beforeAfter: { before: ph("before-01"), after: ph("after-01") },
    featured: true,
  },
  {
    slug: "mississauga-white-shaker",
    category: "kitchens",
    title: "White Shaker Kitchen",
    city: "Mississauga",
    summary: "Classic shaker doors with soft-close drawers and a full-height pantry wall.",
    cover: ph("kitchen-02"),
    featured: true,
  },
  {
    slug: "vaughan-island-kitchen",
    category: "kitchens",
    title: "Kitchen With Storage Island",
    city: "Vaughan",
    summary: "A working island with deep pot drawers on one side and seating on the other.",
    cover: ph("kitchen-03"),
    featured: true,
  },
  {
    slug: "toronto-condo-kitchen",
    category: "kitchens",
    title: "Space-Saving Condo Kitchen",
    city: "Toronto",
    summary: "Ceiling-height uppers and a blind-corner pull-out to fit more into a small footprint.",
    cover: ph("kitchen-04"),
  },
  {
    slug: "brampton-double-vanity",
    category: "vanities",
    title: "Double Sink Vanity",
    city: "Brampton",
    summary: "A 72-inch double vanity with split drawers so two people can get ready at once.",
    cover: ph("vanity-01"),
    beforeAfter: { before: ph("before-02"), after: ph("after-02") },
    featured: true,
  },
  {
    slug: "caledon-floating-vanity",
    category: "vanities",
    title: "Floating Oak Vanity",
    city: "Caledon",
    summary: "A wall-hung vanity that makes a small washroom feel larger and is easy to clean under.",
    cover: ph("vanity-02"),
  },
  {
    slug: "oakville-powder-room",
    category: "vanities",
    title: "Powder Room Vanity",
    city: "Oakville",
    summary: "A compact vanity with a hidden pull-out for cleaning supplies.",
    cover: ph("vanity-03"),
  },
  {
    slug: "brampton-walk-in-closet",
    category: "closets",
    title: "Walk-In Closet",
    city: "Brampton",
    summary: "His-and-hers hanging, a shoe wall and an island with jewellery drawers.",
    cover: ph("closet-01"),
    featured: true,
  },
  {
    slug: "milton-reach-in-closet",
    category: "closets",
    title: "Reach-In Closet Makeover",
    city: "Milton",
    summary: "Double-hang rods and adjustable shelves doubled the usable space.",
    cover: ph("closet-02"),
  },
  {
    slug: "kids-room-closet",
    category: "closets",
    title: "Kids' Closet That Grows",
    city: "Mississauga",
    summary: "Adjustable rods and bins that move up as the kids get taller.",
    cover: ph("closet-03"),
  },
  {
    slug: "brampton-wall-unit",
    category: "organizers",
    title: "Living Room Wall Unit",
    city: "Brampton",
    summary: "A media wall with closed storage below and lit display shelves above.",
    cover: ph("organizer-01"),
    featured: true,
  },
  {
    slug: "home-office-cabinets",
    category: "organizers",
    title: "Home Office Cabinets",
    city: "Vaughan",
    summary: "A built-in desk with file drawers and cable management.",
    cover: ph("organizer-02"),
  },
  {
    slug: "mudroom-lockers",
    category: "organizers",
    title: "Mudroom Lockers",
    city: "Georgetown",
    summary: "Cubbies, hooks and a bench so boots and backpacks stop landing on the floor.",
    cover: ph("organizer-03"),
  },
];

export const featuredProjects = projects.filter((p) => p.featured);
export const transformations = projects.filter((p) => p.beforeAfter);
export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
