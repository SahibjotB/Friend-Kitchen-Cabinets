# Friend Kitchen Cabinets website

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · React Three Fiber.

## Run it
```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Add your photos
1. Put photos in `public/images/kitchens`, `vanities`, `closets`, `organizers` or `before-after` (JPG, 2400px on the long side).
2. Edit `src/data/projects.ts`: point `cover`, `gallery` or `compare` at the new files (`concept: true` marks 3D design concepts).
3. That's it: the portfolio, filters, project pages and before/after slider update by themselves.

Business details (phone, email, address, service area, social links, hours) live in `src/data/company.ts`.

## 3D hero
- Built in code (`src/components/three/`), no model downloads. Hotspots are in `src/data/hotspots.ts`.
- Phones see a fast still image first; the 3D loads on the first tap or scroll. Desktops load it when idle.
  Devices with no WebGL, reduced motion, data saver or very low memory keep the still image with working hotspots.
- If you change the camera or scene, re-render the stills (`public/images/brand/hero-still-*.webp`) from `/?poster=1`
  and update the `poster` hotspot positions.

## Quote form email
Set these in Vercel → Project → Settings → Environment Variables (see `.env.example`):
- `RESEND_API_KEY` from resend.com
- `QUOTE_FROM_EMAIL` an address on a domain verified in Resend (e.g. quotes@friendskitchencabinets.com)
- `QUOTE_TO_EMAIL` defaults to friendcabinets@gmail.com. While Resend is in test mode (no verified domain) it must be the Resend account owner's address, so it is temporarily set to that in Vercel.

Without them the form still works for visitors, but requests are only written to the server log.

## Deploy
Import this repo at vercel.com/new, then add the domains in Project → Settings → Domains:
www.friendskitchencabinets.com as primary (for now), and friendskitchencabinets.com, friendskitchencabinets.ca,
friendkitchencabinets.com, friendkitchencabinets.ca set to redirect to it.
