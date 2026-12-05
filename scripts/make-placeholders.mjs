// Generates labelled placeholder JPGs (1600x1200) until real photos are added.
// Run: npm run placeholders
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const out = "public/images/placeholders";
mkdirSync(out, { recursive: true });

const tones = {
  kitchen: ["#B8875A", "#7A5232", "Kitchen"],
  vanity: ["#9FA8A0", "#4A5056", "Vanity"],
  closet: ["#C9B49A", "#7A5232", "Closet"],
  organizer: ["#8C8F86", "#22262A", "Organizer"],
  before: ["#A7A39C", "#5E5A55", "Before"],
  after: ["#B8875A", "#4A5056", "After"],
};

// Simple cabinet line drawing so placeholders read as "cabinetry" at a glance.
const cabinets = (stroke) => `
  <g fill="none" stroke="${stroke}" stroke-opacity="0.35" stroke-width="6">
    <rect x="240" y="260" width="1120" height="260" rx="10"/>
    <line x1="520" y1="260" x2="520" y2="520"/><line x1="800" y1="260" x2="800" y2="520"/><line x1="1080" y1="260" x2="1080" y2="520"/>
    <rect x="240" y="640" width="1120" height="330" rx="10"/>
    <line x1="520" y1="640" x2="520" y2="970"/><line x1="800" y1="640" x2="800" y2="970"/><line x1="1080" y1="640" x2="1080" y2="970"/>
    <line x1="800" y1="750" x2="1360" y2="750"/><line x1="800" y1="860" x2="1360" y2="860"/>
    <line x1="200" y1="610" x2="1400" y2="610" stroke-width="14"/>
  </g>`;

const make = async (file, kind, label) => {
  const [a, b, word] = tones[kind];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
    <rect width="1600" height="1200" fill="url(#g)"/>
    ${cabinets("#F6F3EE")}
    <rect x="440" y="1040" width="720" height="110" rx="55" fill="#22262A" fill-opacity="0.55"/>
    <text x="800" y="1092" font-family="DejaVu Sans, Arial, sans-serif" font-size="40" font-weight="700" fill="#F6F3EE" text-anchor="middle">${word} · ${label}</text>
    <text x="800" y="1130" font-family="DejaVu Sans, Arial, sans-serif" font-size="26" fill="#F6F3EE" fill-opacity="0.85" text-anchor="middle">Placeholder: replace with your photo</text>
  </svg>`;
  await sharp(Buffer.from(svg)).jpeg({ quality: 78, mozjpeg: true }).toFile(`${out}/${file}.jpg`);
};

const jobs = [
  ["kitchen-01", "kitchen", "kitchen-01"], ["kitchen-01b", "kitchen", "kitchen-01b"],
  ["kitchen-02", "kitchen", "kitchen-02"], ["kitchen-03", "kitchen", "kitchen-03"], ["kitchen-04", "kitchen", "kitchen-04"],
  ["vanity-01", "vanity", "vanity-01"], ["vanity-02", "vanity", "vanity-02"], ["vanity-03", "vanity", "vanity-03"],
  ["closet-01", "closet", "closet-01"], ["closet-02", "closet", "closet-02"], ["closet-03", "closet", "closet-03"],
  ["organizer-01", "organizer", "organizer-01"], ["organizer-02", "organizer", "organizer-02"], ["organizer-03", "organizer", "organizer-03"],
  ["before-01", "before", "before-01"], ["after-01", "after", "after-01"],
  ["before-02", "before", "before-02"], ["after-02", "after", "after-02"],
];
await Promise.all(jobs.map(([f, k, l]) => make(f, k, l)));

// Social share image 1200x630
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="#22262A"/>
  <rect x="0" y="0" width="14" height="630" fill="#B8875A"/>
  <text x="80" y="250" font-family="DejaVu Serif, Georgia, serif" font-size="76" font-weight="700" fill="#F6F3EE">Friends Kitchen Cabinets</text>
  <text x="80" y="330" font-family="DejaVu Sans, Arial, sans-serif" font-size="36" fill="#CDD2CB">Custom kitchens, vanities, closets and organizers</text>
  <text x="80" y="390" font-family="DejaVu Sans, Arial, sans-serif" font-size="36" fill="#CDD2CB">Designed in 3D · Built in Brampton · Serving the GTA</text>
  <text x="80" y="520" font-family="DejaVu Sans, Arial, sans-serif" font-size="34" font-weight="700" fill="#C9A45C">289-505-2828</text>
</svg>`;
await sharp(Buffer.from(og)).jpeg({ quality: 85 }).toFile("public/images/brand/og-image.jpg");
console.log("placeholders written");
