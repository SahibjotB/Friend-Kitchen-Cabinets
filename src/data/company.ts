/**
 * Single source of truth for business details.
 * Social links: leave as null until the accounts exist; icons hide automatically.
 */
export const company = {
  name: "Friends Kitchen Cabinets",
  shortName: "Friends Cabinets",
  tagline: "Your Dream Home Awaits",
  subTagline: "Add fashion and function to your home!",
  url: "https://www.friendskitchencabinets.com",
  phone: "289-505-2828",
  phoneHref: "tel:+12895052828",
  email: "friendcabinets@gmail.com",
  address: {
    street: "266 Rutherford Road South, Unit #13",
    city: "Brampton",
    region: "ON",
    postalCode: "L6W 3X3",
    country: "CA",
  },
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=266+Rutherford+Road+South+Unit+13+Brampton+ON+L6W+3X3",
  serviceArea: [
    "Brampton",
    "Mississauga",
    "Toronto",
    "Vaughan",
    "Caledon",
    "Oakville",
    "Milton",
    "Georgetown",
  ],
  hours: null as string | null, // e.g. "Mon–Sat, 9 am – 6 pm"
  social: {
    instagram: null as string | null,
    facebook: null as string | null,
  },
} as const;

export const fullAddress = `${company.address.street}, ${company.address.city}, ${company.address.region} ${company.address.postalCode}`;

/** Pre-filled email for customers who'd rather send room photos by email. */
export const designIdeasMailto = `mailto:${company.email}?subject=${encodeURIComponent(
  "Free design ideas - photos of my room",
)}&body=${encodeURIComponent(
  "Hi Friends Kitchen Cabinets,\n\nI've attached photos of my room. Please send me some design ideas.\n\nRoom (kitchen, washroom, closet, other):\nStyles I like:\nCity:\nPhone (optional):\n\nThanks!",
)}`;
