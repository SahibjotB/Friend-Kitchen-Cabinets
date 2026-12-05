# Friends Kitchen Cabinets — Company Profile

Reference this file for every build and future project for this business.
Fields marked TODO are not confirmed yet.

## Business
- **Name:** Friends Kitchen Cabinets (confirmed for the new site; the old site and domain use "Friend")
- **Domains (GoDaddy):** main address www.friendskitchencabinets.com (proposed). friendskitchencabinets.ca, friendkitchencabinets.ca (old site) and friendkitchencabinets.com redirect to it (308). All four are owned; auto-renew is off (they end May 11 to Jun 29, 2027) and must be turned back on.
- **Shop / showroom:** 266 Rutherford Road South, Unit #13, Brampton, ON L6W 3X3
- **Service area:** Greater Toronto Area (GTA), Ontario, Canada. Suggested city list for SEO copy: Brampton, Mississauga, Toronto, Vaughan, Caledon, Oakville, Milton (TODO: confirm)
- **Phone:** 289-505-2828
- **Email:** friendcabinets@gmail.com
- **Instagram:** TODO (account not created yet; hide the icon until a link exists)
- **Facebook:** TODO (account not created yet; hide the icon until a link exists)
- **Hours:** TODO

## Services
Primary (site navigation and portfolio filters):
1. Custom kitchen cabinets
2. Washroom vanities
3. Closets and closet organizers
4. Custom home organizers

Also offered (from current site): wall units, bar cabinets, office cabinets, store cabinets.

## Selling points
- Innovative 3D designs before anything is built
- Close attention to detail; high craftsmanship
- Fully custom, made for the client's space
- Practical, space-saving storage

## Audience
Middle-class families in the GTA who want practical, space-saving, modern renovations at a fair price.

## Voice
Warm, plain-spoken, trustworthy. Short sentences. Talk about the family's space and daily routine, not jargon.
Existing taglines: "Your Dream Home Awaits" · "Add fashion and function to your home!"

## Brand style
Clean and modern; warm wood tones with matte grays; sage accent carried over from the old site (#CDD2CB).

| Token | Hex | Use |
| --- | --- | --- |
| charcoal | #22262A | text, dark sections, footer |
| graphite | #4A5056 | secondary text, matte cabinet gray |
| sage | #CDD2CB | legacy brand tint, section backgrounds |
| linen | #F6F3EE | page background |
| oak | #946538 | buttons and links (AA contrast with white text) |
| oak-light | #B8875A | decorative wood accent, logo |
| walnut | #7A5232 | CTA hover, headings accent |
| brass | #C9A45C | hotspots, small highlights only |

Fonts: "Fraunces" (headings) + "Inter" (body/UI), both via next/font/google.

## Tech
- Next.js (App Router) + TypeScript + Tailwind CSS + React Three Fiber / drei
- Hosting: Vercel; DNS stays at GoDaddy (A record for apex + CNAME for www, values from Vercel at go-live)
- Project data lives in `src/data/projects.ts`; photos in `public/images/{kitchens,vanities,closets,organizers,before-after}`
- Always check Context7 for current library syntax before writing code.

## Working in this repo
@AGENTS.md

- `npm run dev` to develop, `npm run build` to check a production build.
- Add or replace photos: put files in `public/images/<category>/` and edit `src/data/projects.ts`. Nothing else needs to change.
- Contact details live only in `src/data/company.ts`.
- Organizer and floating-vanity images are 3D design concepts (`concept: true` in projects.ts, badged on the site). Re-render with `npm run dev` then open `/concept-render?scene=wall-unit|mudroom|office|vanity` (dev only). Replace them with real job photos when available.
- `/design-ideas` is the "send photos, get free design ideas" offer. The form posts to `/api/quote` with `requestType=design-ideas`.
- The quote form emails through Resend when `RESEND_API_KEY` and `QUOTE_TO_EMAIL` are set (see `.env.example`).
- Keep the 3D scene procedural and light: no external HDRs or large textures. Test on a phone-sized viewport.
