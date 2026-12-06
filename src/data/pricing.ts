/**
 * ─── QUICK ESTIMATE PRICES ─────────────────────────────────────────────────
 * Edit the numbers here to match your real prices. Everything is CAD, supplied
 * AND installed, before HST. Each price is a [low, high] range.
 *
 * Starting values are research-based guesses for Ontario in 2026 (Builders Ontario
 * cost guides, Toronto closet and vanity price guides). They are NOT Friend Kitchen
 * Cabinets' own prices until you change them.
 *
 * How the estimate is worked out:
 *   Kitchen  = cabinet run (linear feet of wall, base + uppers) × material rate × door style
 *              + counter (run × 2.1 sq ft per foot) × counter rate
 *              + island (if on): base cabinets × island rate + island top
 *   Vanity   = vanity width (linear feet) × material rate × door style + install + counter top
 *   Closet   = closet floor area (sq ft) × material rate × door style
 *   Organizer (wall units, not in the builder yet) = wall face area (sq ft) × material rate
 * ───────────────────────────────────────────────────────────────────────────
 */
import type { RoomId, StyleId } from "./studio";

export type Range = [number, number];

export const MATERIALS = [
  { id: "melamine", label: "Melamine", note: "Budget-friendly, wipe-clean" },
  { id: "thermofoil", label: "Thermofoil", note: "Smooth wrapped doors" },
  { id: "painted", label: "Painted MDF", note: "Our most popular" },
  { id: "plywood", label: "Plywood box + painted", note: "Stronger boxes, sprayed finish" },
  { id: "solid", label: "Solid wood", note: "Real wood doors and frames" },
] as const;
export type MaterialId = (typeof MATERIALS)[number]["id"];

/** Price per unit of space, by room and material. */
export const RATES: Record<RoomId | "organizer", { unit: string; perUnit: Record<MaterialId, Range> }> = {
  kitchen: {
    unit: "linear ft", // per foot of cabinet wall, base + upper cabinets together
    perUnit: { melamine: [380, 480], thermofoil: [420, 520], painted: [620, 760], plywood: [850, 1100], solid: [950, 1300] },
  },
  vanity: {
    unit: "linear ft", // per foot of vanity width
    perUnit: { melamine: [230, 330], thermofoil: [280, 380], painted: [380, 500], plywood: [600, 760], solid: [900, 1150] },
  },
  closet: {
    unit: "sq ft", // per square foot of closet floor
    perUnit: { melamine: [70, 100], thermofoil: [85, 115], painted: [140, 190], plywood: [190, 250], solid: [280, 380] },
  },
  organizer: {
    unit: "sq ft", // per square foot of wall unit face (width × height)
    perUnit: { melamine: [45, 65], thermofoil: [55, 75], painted: [90, 130], plywood: [120, 160], solid: [170, 230] },
  },
};

/** Door style changes the price a little (raised panels take more work). */
export const STYLE_FACTOR: Record<StyleId, number> = { shaker: 1, slab: 0.95, classic: 1.1 };

/** Countertops per square foot, installed. Keys match the builder's counter choices. */
export const COUNTER_RATES: Record<string, Range> = {
  quartz: [85, 105], // white quartz
  calacatta: [105, 135], // designer quartz, marble look
  granite: [85, 120],
  butcher: [60, 90], // butcher block (guess)
};

export const KITCHEN = {
  counterSqFtPerFoot: 2.1, // 25" deep counter
  island: { feet: 6, baseShare: 0.6, topSqFt: 20 }, // a 6 ft island: base cabinets only (~60% of a full run) + 20 sq ft top
};

export const VANITY = {
  install: [450, 650] as Range, // set the cabinet and top (plumber not included)
  topSqFtPerFoot: 1.85, // 22" deep top
  minTop: [800, 1100] as Range, // stone shops charge a minimum for small tops
};

/** Slider limits and starting value for the size of the space. */
export const SIZE: Record<RoomId, { min: number; max: number; step: number; start: number; unit: string; label: string }> = {
  kitchen: { min: 8, max: 40, step: 1, start: 18, unit: "ft", label: "Length of cabinet walls" },
  vanity: { min: 2, max: 10, step: 0.5, start: 4, unit: "ft", label: "Vanity width" },
  closet: { min: 15, max: 150, step: 5, start: 40, unit: "sq ft", label: "Closet floor area" },
};

export const HST = 0.13;

const round = (n: number) => Math.round(n / 100) * 100;
const add = (a: Range, b: Range): Range => [a[0] + b[0], a[1] + b[1]];
const times = (r: Range, k: number): Range => [r[0] * k, r[1] * k];

export function estimate(room: RoomId, material: MaterialId, size: number, style: StyleId, counter: string, island = true): Range {
  const f = STYLE_FACTOR[style] ?? 1;
  const rate = RATES[room].perUnit[material];
  const top = COUNTER_RATES[counter] ?? COUNTER_RATES.quartz;
  let total: Range;
  if (room === "kitchen") {
    total = add(times(rate, size * f), times(top, size * KITCHEN.counterSqFtPerFoot));
    if (island) total = add(total, add(times(rate, KITCHEN.island.feet * KITCHEN.island.baseShare * f), times(top, KITCHEN.island.topSqFt)));
  } else if (room === "vanity") {
    const t = times(top, size * VANITY.topSqFtPerFoot);
    total = add(add(times(rate, size * f), VANITY.install), [Math.max(t[0], VANITY.minTop[0]), Math.max(t[1], VANITY.minTop[1])]);
  } else {
    total = times(rate, size * f);
  }
  return [round(total[0]), round(total[1])];
}

export const money = (n: number) => `$${n.toLocaleString("en-CA")}`;
