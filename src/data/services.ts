export type Category = "kitchens" | "vanities" | "closets" | "organizers";

export const categories: { id: Category; label: string }[] = [
  { id: "kitchens", label: "Kitchens" },
  { id: "vanities", label: "Vanities" },
  { id: "closets", label: "Closets" },
  { id: "organizers", label: "Organizers" },
];

export const services: {
  id: Category;
  title: string;
  blurb: string;
  points: string[];
}[] = [
  {
    id: "kitchens",
    title: "Custom Kitchen Cabinets",
    blurb:
      "Cabinets built to the inch for your kitchen, so every corner works as hard as you do.",
    points: ["Shaker, slab and modern doors", "Pull-out pantries and corner units", "Soft-close hardware"],
  },
  {
    id: "vanities",
    title: "Washroom Vanities",
    blurb:
      "Moisture-ready vanities with smart drawers that keep the counter clear every morning.",
    points: ["Single and double sinks", "Floating or floor-standing", "Matching linen towers"],
  },
  {
    id: "closets",
    title: "Closets",
    blurb:
      "Walk-ins and reach-ins planned around what you actually own, not a standard kit.",
    points: ["Double-hang and long-hang", "Shoe and accessory drawers", "Built-in lighting options"],
  },
  {
    id: "organizers",
    title: "Home Organizers",
    blurb:
      "Wall units, mudroom lockers, office and bar cabinets that give everything a place.",
    points: ["Wall units and media centres", "Office and bar cabinets", "Pantry and laundry storage"],
  },
];

export const processSteps = [
  {
    title: "Free consultation",
    text: "We visit your home anywhere in the GTA, measure the space and listen to how your family uses it.",
  },
  {
    title: "3D design",
    text: "You see your new room in 3D before anything is built, and we adjust it until it feels right.",
  },
  {
    title: "Built in our Brampton shop",
    text: "Your cabinets are made to measure with close attention to every joint, edge and hinge.",
  },
  {
    title: "Clean installation",
    text: "Our team installs, levels and adjusts everything, then leaves your home clean.",
  },
];

/** One photo per service, chosen so the home page never shows the same photo twice. */
export const SERVICE_PHOTO: Record<string, string> = {
  kitchens: "/images/kitchens/gray-granite-kitchen-2.jpg",
  vanities: "/images/vanities/navy-double-vanity.jpg",
  closets: "/images/closets/raised-panel-wardrobe.jpg",
  organizers: "/images/organizers/basement-wall-unit.jpg",
};
