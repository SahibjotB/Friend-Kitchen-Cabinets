/* Options for the landing-page design studio. Colours are what the 3D scene renders. */

export type Finish = {
  id: string;
  label: string;
  swatch: string; // CSS background for the swatch button
  color?: string;
  rough?: number;
  metal?: number;
  tex?: "oak" | "walnut" | "marble" | "granite" | "butcher";
};

export const STYLES = [
  { id: "shaker", label: "Shaker", note: "Recessed panel, timeless" },
  { id: "slab", label: "Modern slab", note: "Flat, clean, handle-forward" },
  { id: "classic", label: "Classic raised", note: "Raised panel with knobs" },
] as const;
export type StyleId = (typeof STYLES)[number]["id"];

export const CABINETS: Finish[] = [
  { id: "navy", label: "Midnight navy", swatch: "#2a3c63", color: "#2a3c63", rough: 0.5 },
  { id: "sage", label: "Sage green", swatch: "#8b9a82", color: "#8b9a82", rough: 0.55 },
  { id: "white", label: "Warm white", swatch: "#f2eee6", color: "#f2eee6", rough: 0.45 },
  { id: "charcoal", label: "Matte charcoal", swatch: "#34383d", color: "#34383d", rough: 0.7 },
  { id: "oak", label: "Natural oak", swatch: "linear-gradient(135deg,#c79a64,#a87745)", tex: "oak", rough: 0.55 },
  { id: "walnut", label: "Walnut", swatch: "linear-gradient(135deg,#6f4a2d,#4b301c)", tex: "walnut", rough: 0.5 },
];

export const ISLANDS: Finish[] = [
  { id: "match", label: "Match cabinets", swatch: "conic-gradient(#2a3c63 0 25%,#8b9a82 0 50%,#f2eee6 0 75%,#c79a64 0)" },
  { id: "oak", label: "Natural oak", swatch: "linear-gradient(135deg,#c79a64,#a87745)", tex: "oak", rough: 0.55 },
  { id: "walnut", label: "Walnut", swatch: "linear-gradient(135deg,#6f4a2d,#4b301c)", tex: "walnut", rough: 0.5 },
  { id: "navy", label: "Midnight navy", swatch: "#2a3c63", color: "#2a3c63", rough: 0.5 },
  { id: "sage", label: "Sage green", swatch: "#8b9a82", color: "#8b9a82", rough: 0.55 },
  { id: "charcoal", label: "Matte charcoal", swatch: "#34383d", color: "#34383d", rough: 0.7 },
  { id: "white", label: "Warm white", swatch: "#f2eee6", color: "#f2eee6", rough: 0.45 },
];

export const COUNTERS: Finish[] = [
  { id: "quartz", label: "White quartz", swatch: "#f4f2ee", color: "#f4f2ee", rough: 0.18 },
  { id: "calacatta", label: "Calacatta", swatch: "linear-gradient(120deg,#f6f4f0 40%,#b9b4ab 45%,#f6f4f0 52%)", tex: "marble", rough: 0.15 },
  { id: "granite", label: "Black granite", swatch: "radial-gradient(#55585c 15%,#1d1f22 16%)", tex: "granite", rough: 0.25 },
  { id: "butcher", label: "Butcher block", swatch: "repeating-linear-gradient(90deg,#c08a55 0 6px,#a8733f 6px 9px)", tex: "butcher", rough: 0.6 },
];

export const HARDWARE: Finish[] = [
  { id: "brass", label: "Brushed brass", swatch: "linear-gradient(135deg,#e2c482,#a9843e)", color: "#c9a45c", rough: 0.3, metal: 1 },
  { id: "black", label: "Matte black", swatch: "#1b1c1e", color: "#1b1c1e", rough: 0.6, metal: 0.4 },
  { id: "chrome", label: "Polished chrome", swatch: "linear-gradient(135deg,#f4f6f8,#9aa1a8)", color: "#d9dde1", rough: 0.12, metal: 1 },
];

export type StudioConfig = { style: StyleId; cabinets: string; island: string; counter: string; hardware: string };

export const DEFAULT_CONFIG: StudioConfig = { style: "shaker", cabinets: "navy", island: "oak", counter: "quartz", hardware: "brass" };

export const findFinish = (list: Finish[], id: string) => list.find((f) => f.id === id) ?? list[0];

export type RoomId = "kitchen" | "closet" | "vanity";
export type TabKey = "style" | "cabinets" | "island" | "counter" | "hardware" | "estimate";

export const ROOMS: Record<RoomId, { label: string; noun: string; tabs: [TabKey, string][]; defaults: StudioConfig }> = {
  kitchen: {
    label: "Kitchen",
    noun: "kitchen",
    tabs: [["style", "Door style"], ["cabinets", "Cabinets"], ["island", "Island"], ["counter", "Counter"], ["hardware", "Hardware"], ["estimate", "Price"]],
    defaults: DEFAULT_CONFIG,
  },
  closet: {
    label: "Closet",
    noun: "closet",
    tabs: [["style", "Door style"], ["cabinets", "Finish"], ["island", "Island"], ["counter", "Island top"], ["hardware", "Hardware"], ["estimate", "Price"]],
    defaults: { style: "slab", cabinets: "white", island: "walnut", counter: "calacatta", hardware: "brass" },
  },
  vanity: {
    label: "Vanity",
    noun: "washroom",
    tabs: [["style", "Door style"], ["cabinets", "Vanity"], ["counter", "Counter"], ["hardware", "Hardware"], ["estimate", "Price"]],
    defaults: { style: "shaker", cabinets: "sage", island: "match", counter: "calacatta", hardware: "brass" },
  },
};
export const ROOM_IDS = Object.keys(ROOMS) as RoomId[];

export function describe(c: StudioConfig, room: RoomId = "kitchen") {
  const style = STYLES.find((s) => s.id === c.style)?.label ?? c.style;
  const cab = findFinish(CABINETS, c.cabinets).label;
  const hw = findFinish(HARDWARE, c.hardware).label;
  const top = findFinish(COUNTERS, c.counter).label;
  if (room === "vanity") return `Washroom vanity: ${style} doors in ${cab}, ${top} counter, ${hw} hardware`;
  const isl = c.island === "match" ? `${cab} (matching)` : findFinish(ISLANDS, c.island).label;
  if (room === "closet") return `Walk-in closet: ${style} doors in ${cab}, ${isl} island with ${top} top, ${hw} hardware`;
  return `Kitchen: ${style} doors in ${cab}, ${isl} island, ${top} counters, ${hw} hardware`;
}
