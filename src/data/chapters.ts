/** Phone navigation: the site as six "sheets" you move between from the blueprint drawer. */
export const chapters = [
  { href: "/", label: "3D Builder", sub: "Watch a room get built, then design it", img: "/images/kitchens/gray-granite-kitchen-1.jpg" },
  { href: "/services", label: "What We Build", sub: "Kitchens, vanities, closets, organizers", img: "/images/kitchens/gray-granite-kitchen-2.jpg" },
  { href: "/portfolio", label: "Our Work", sub: "Real homes across the GTA", img: "/images/kitchens/white-shaker-glass-kitchen-1.jpg" },
  { href: "/design-ideas", label: "Free Design Ideas", sub: "Send a photo, get ideas back", img: "/images/kitchens/white-shaker-glass-kitchen-2.jpg" },
  { href: "/process", label: "How It Works", sub: "Four steps, first visit to final hinge", img: "/images/kitchens/gray-granite-kitchen-3.jpg" },
  { href: "/contact", label: "Contact", sub: "Call, visit the showroom or get a quote", img: "/images/brand/showroom-storefront.jpg" },
] as const;

export const chapterIndex = (href: string) => chapters.findIndex((c) => c.href === href);
