/*
 * The new kitchen: built in the landing story, then edited in the design studio.
 * One model, so the visitor edits the exact kitchen they watched being built.
 */
import * as THREE from "three";
import { makeButcherTexture, makeGraniteTexture, makeMarbleTexture, makeWoodTexture } from "./textures";
import { CABINETS, COUNTERS, HARDWARE, ISLANDS, findFinish, type Finish, type StudioConfig, type StyleId } from "@/data/studio";

export type V3 = [number, number, number];
export type Cat = "cab" | "island" | "upper" | "counter" | "hw" | null;

export const LINE = new THREE.Color("#9cc7f2");
export const WHITE = new THREE.Color("#ffffff");
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const range = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const easeOutBack = (t: number) => {
  const c1 = 1.6;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

export const SCAN = 1.15; // seconds for one rebuild sweep
export const POP = 0.55;

/* ── Geometry ───────────────────────────────────────────────────────────── */
export const unitBox = new THREE.BoxGeometry(1, 1, 1);
export const unitEdges = (() => {
  const g = new THREE.EdgesGeometry(unitBox);
  const pos = g.attributes.position;
  const d = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i += 2) {
    d[i] = 0;
    d[i + 1] = 1;
  }
  g.setAttribute("lineDistance", new THREE.BufferAttribute(d, 1));
  return g;
})();
const barGeo = new THREE.CylinderGeometry(0.0075, 0.0075, 1, 8);
const postGeo = new THREE.CylinderGeometry(0.005, 0.005, 0.03, 6).rotateX(Math.PI / 2);
const knobGeo = new THREE.SphereGeometry(0.019, 14, 10);

function box(s: V3, p: V3, mat: THREE.Material) {
  const m = new THREE.Mesh(unitBox, mat);
  m.scale.set(...s);
  m.position.set(...p);
  return m;
}

/* ── Layout (room: back wall x -2.6..2.6 at z=0) ────────────────────────── */
type Pull = { o: "h" | "v"; x: number; y: number; len?: number };
type FrontDef = { w: number; h: number; p: V3; cat: Cat; pull: Pull; order: number; from: V3 };
type BodyDef = { s: V3; p: V3; cat: Cat; fixed?: string; order: number; from: V3 };

const BASE_X = [-2.2, -1.6, -1.0, -0.4, 0.2];
const DRAWERS: [number, number][] = [
  [0.25, 0.3],
  [0.545, 0.27],
  [0.775, 0.17],
];

function layout() {
  const fronts: FrontDef[] = [];
  const bodies: BodyDef[] = [];
  const o = (x: number) => (x + 2.6) / 5.2;

  bodies.push({ s: [2.98, 0.08, 0.56], p: [-1.0, 0.04, 0.29], cat: null, fixed: "kick", order: 0, from: [0, -0.6, 0] });
  BASE_X.forEach((x, i) => {
    if (x === -1.0) return;
    bodies.push({ s: [0.58, 0.8, 0.58], p: [x, 0.48, 0.31], cat: "cab", order: 0.02 + o(x) * 0.18, from: [0, -1.3, 0] });
    if (i === 1 || i === 3) {
      DRAWERS.forEach(([y, h], j) =>
        fronts.push({ w: 0.57, h, p: [x, y, 0.6], cat: "cab", pull: { o: "h", x: 0, y: j === 2 ? 0 : h / 2 - 0.06 }, order: 0.22 + o(x) * 0.2 + j * 0.015, from: [0, 0, 1.1] }),
      );
    } else {
      const right = i === 0;
      fronts.push({ w: 0.57, h: 0.74, p: [x, 0.48, 0.6], cat: "cab", pull: { o: "v", x: right ? 0.57 / 2 - 0.05 : -0.57 / 2 + 0.05, y: 0.25 }, order: 0.22 + o(x) * 0.2, from: [0, 0, 1.1] });
    }
  });
  bodies.push({ s: [0.58, 0.84, 0.6], p: [-1.0, 0.46, 0.31], cat: null, fixed: "steel", order: 0.12, from: [0, -1.3, 0] });
  bodies.push({ s: [0.48, 0.36, 0.012], p: [-1.0, 0.42, 0.617], cat: null, fixed: "glass", order: 0.3, from: [0, 0, 1] });
  bodies.push({ s: [3.1, 0.04, 0.66], p: [-0.95, 0.9, 0.33], cat: "counter", order: 0.44, from: [0, 1.5, 0] });
  BASE_X.forEach((x) => {
    if (x === -1.0) return;
    bodies.push({ s: [0.58, 0.9, 0.34], p: [x, 1.95, 0.17], cat: "upper", order: 0.48 + o(x) * 0.12, from: [0, 1.3, 0] });
    const right = x < -1;
    fronts.push({ w: 0.57, h: 0.88, p: [x, 1.95, 0.345], cat: "upper", pull: { o: "v", x: right ? 0.57 / 2 - 0.05 : -0.57 / 2 + 0.05, y: -0.88 / 2 + 0.11 }, order: 0.55 + o(x) * 0.12, from: [0, 0, 1] });
  });
  bodies.push({ s: [0.62, 0.5, 0.42], p: [-1.0, 1.75, 0.22], cat: "upper", order: 0.6, from: [0, 1.3, 0] });
  bodies.push({ s: [0.9, 2.4, 0.62], p: [0.98, 1.22, 0.32], cat: "cab", order: 0.64, from: [1.5, 0, 0] });
  [0.765, 1.195].forEach((x, k) => {
    const px = k === 0 ? 0.43 / 2 - 0.05 : -0.43 / 2 + 0.05;
    fronts.push({ w: 0.42, h: 1.48, p: [x, 0.85, 0.63], cat: "cab", pull: { o: "v", x: px, y: 1.48 / 2 - 0.28, len: 0.3 }, order: 0.7 + k * 0.02, from: [0, 0, 1.2] });
    fronts.push({ w: 0.42, h: 0.74, p: [x, 2.0, 0.63], cat: "cab", pull: { o: "v", x: px, y: -0.74 / 2 + 0.11 }, order: 0.72 + k * 0.02, from: [0, 0, 1.2] });
  });
  bodies.push({ s: [0.9, 2.1, 0.66], p: [1.95, 1.05, 0.34], cat: null, fixed: "steel", order: 0.68, from: [1.6, 0, 0] });
  bodies.push({ s: [2.0, 0.84, 0.9], p: [-0.7, 0.46, 2.05], cat: "island", order: 0.76, from: [0, -1.4, 0] });
  [-1.37, -0.7, -0.03].forEach((x, k) =>
    fronts.push({ w: 0.64, h: 0.74, p: [x, 0.47, 2.5], cat: "island", pull: { o: "h", x: 0, y: 0.74 / 2 - 0.08, len: 0.3 }, order: 0.8 + k * 0.03, from: [0, 0, 1.2] }),
  );
  bodies.push({ s: [2.25, 0.05, 1.05], p: [-0.7, 0.905, 2.05], cat: "counter", order: 0.88, from: [0, 1.5, 0] });
  bodies.push({ s: [0.05, 0.88, 1.05], p: [-1.8, 0.44, 2.05], cat: "counter", order: 0.9, from: [-1.2, 0, 0] });
  bodies.push({ s: [3.1, 0.58, 0.016], p: [-0.95, 1.21, 0.01], cat: "counter", order: 0.94, from: [0, 0, 0.9] });
  return { fronts, bodies };
}

/* ── Materials ──────────────────────────────────────────────────────────── */
export type Library = ReturnType<typeof createLibrary>;

export function createLibrary() {
  const cache = new Map<string, THREE.MeshStandardMaterial>();
  const textures: Record<string, () => THREE.Texture> = {
    oak: () => makeWoodTexture(),
    walnut: () => makeWoodTexture("#6f4a2d", "#3e2616"),
    marble: () => makeMarbleTexture(),
    granite: () => {
      const t = makeGraniteTexture();
      t.repeat.set(5, 1);
      return t;
    },
    butcher: () => makeButcherTexture(),
  };
  const get = (prefix: string, f: Finish) => {
    const key = prefix + f.id;
    let m = cache.get(key);
    if (!m) {
      m = new THREE.MeshStandardMaterial({
        color: f.tex ? "#ffffff" : f.color,
        map: f.tex ? textures[f.tex]() : null,
        roughness: f.rough ?? 0.5,
        metalness: f.metal ?? 0,
      });
      cache.set(key, m);
    }
    return m;
  };
  const fixed: Record<string, THREE.MeshStandardMaterial> = {
    upper: new THREE.MeshStandardMaterial({ color: "#f4f1ea", roughness: 0.45 }),
    kick: new THREE.MeshStandardMaterial({ color: "#1b2333", roughness: 0.8 }),
    steel: new THREE.MeshStandardMaterial({ color: "#cfd3d7", roughness: 0.3, metalness: 0.4 }),
    glass: new THREE.MeshStandardMaterial({ color: "#14181d", roughness: 0.1, metalness: 0.3 }),
    bulb: new THREE.MeshStandardMaterial({ color: "#fff3dc", emissive: "#ffcf8a", emissiveIntensity: 0 }),
  };
  const resolve = (cat: Cat, c: StudioConfig): [string, THREE.MeshStandardMaterial] => {
    switch (cat) {
      case "cab": {
        const f = findFinish(CABINETS, c.cabinets);
        return ["f" + f.id, get("f", f)];
      }
      case "island": {
        const f = c.island === "match" ? findFinish(CABINETS, c.cabinets) : findFinish(ISLANDS, c.island);
        return ["f" + f.id, get("f", f)];
      }
      case "counter": {
        const f = findFinish(COUNTERS, c.counter);
        return ["c" + f.id, get("c", f)];
      }
      case "hw": {
        const f = findFinish(HARDWARE, c.hardware);
        return ["h" + f.id, get("h", f)];
      }
      default:
        return ["upper", fixed.upper];
    }
  };
  /** Every finish material, so shaders can be compiled up front (no hitch on first use). */
  const all = () => {
    CABINETS.forEach((f) => get("f", f));
    ISLANDS.forEach((f) => f.id !== "match" && get("f", f));
    COUNTERS.forEach((f) => get("c", f));
    HARDWARE.forEach((f) => get("h", f));
    return [...cache.values(), ...Object.values(fixed)];
  };
  return { resolve, fixed, all };
}

/* ── Items ──────────────────────────────────────────────────────────────── */
type Applied = { mat: string; style: StyleId | ""; hw: string };
export type Item = {
  root: THREE.Group; // sits at the piece's final position; holds the drafted outline
  outer: THREE.Group; // flies in relative to root
  inner: THREE.Group;
  line: THREE.LineSegments;
  lmat: THREE.LineDashedMaterial;
  base: V3;
  from: V3;
  order: number;
  x: number;
  cat: Cat;
  front?: { variants: Record<StyleId, THREE.Group>; bar: THREE.Group; knob: THREE.Group };
  bodyMesh?: THREE.Mesh;
  applied: Applied;
  popAt: number;
};

function lineFor(s: V3, z = 0) {
  const lmat = new THREE.LineDashedMaterial({ color: LINE.clone(), transparent: true, dashSize: 0, gapSize: 2, depthWrite: false });
  const line = new THREE.LineSegments(unitEdges, lmat);
  line.scale.set(...s);
  line.position.z = z;
  return { line, lmat };
}

function buildFront(d: FrontDef, ph: THREE.Material) {
  const inner = new THREE.Group();
  const { w, h } = d;
  const st = Math.min(0.065, Math.min(w, h) * 0.22);
  const slab = new THREE.Group();
  slab.add(box([w, h, 0.02], [0, 0, 0.01], ph));
  const frame = (g: THREE.Group) => {
    g.add(box([w - 0.01, h - 0.01, 0.01], [0, 0, 0.005], ph));
    g.add(box([st, h, 0.022], [-w / 2 + st / 2, 0, 0.011], ph), box([st, h, 0.022], [w / 2 - st / 2, 0, 0.011], ph));
    g.add(box([w - 2 * st, st, 0.022], [0, h / 2 - st / 2, 0.011], ph), box([w - 2 * st, st, 0.022], [0, -h / 2 + st / 2, 0.011], ph));
  };
  const shaker = new THREE.Group();
  frame(shaker);
  const classic = new THREE.Group();
  frame(classic);
  const iw = w - 2 * st - 0.025;
  const ih = h - 2 * st - 0.025;
  if (iw > 0.04 && ih > 0.04) {
    classic.add(box([iw, ih, 0.016], [0, 0, 0.012], ph));
    classic.add(box([Math.max(0.02, iw - 0.05), Math.max(0.02, ih - 0.05), 0.03], [0, 0, 0.015], ph));
  }
  const bar = new THREE.Group();
  const len = d.pull.len ?? (d.pull.o === "h" ? Math.min(0.32, w * 0.5) : 0.18);
  const b = new THREE.Mesh(barGeo, ph);
  b.scale.y = len;
  if (d.pull.o === "h") b.rotation.z = Math.PI / 2;
  b.position.set(d.pull.x, d.pull.y, 0.052);
  const off = (len / 2) * 0.82;
  const p1 = new THREE.Mesh(postGeo, ph);
  const p2 = new THREE.Mesh(postGeo, ph);
  if (d.pull.o === "h") {
    p1.position.set(d.pull.x - off, d.pull.y, 0.037);
    p2.position.set(d.pull.x + off, d.pull.y, 0.037);
  } else {
    p1.position.set(d.pull.x, d.pull.y - off, 0.037);
    p2.position.set(d.pull.x, d.pull.y + off, 0.037);
  }
  bar.add(b, p1, p2);
  const knob = new THREE.Group();
  const k = new THREE.Mesh(knobGeo, ph);
  k.position.set(d.pull.x, d.pull.o === "h" ? 0 : d.pull.y > 0 ? d.pull.y - 0.08 : d.pull.y + 0.02, 0.06);
  const kp = new THREE.Mesh(postGeo, ph);
  kp.position.set(k.position.x, k.position.y, 0.04);
  knob.add(k, kp);
  inner.add(slab, shaker, classic, bar, knob);
  return { inner, front: { variants: { slab, shaker, classic }, bar, knob } };
}

function setMat(g: THREE.Object3D, m: THREE.Material) {
  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).material = m;
  });
}

export function createItems(lib: Library): Item[] {
  const { fronts, bodies } = layout();
  const out: Item[] = [];
  bodies.forEach((d) => {
    const root = new THREE.Group();
    root.position.set(...d.p);
    const outer = new THREE.Group();
    const inner = new THREE.Group();
    const mesh = new THREE.Mesh(unitBox, d.fixed ? lib.fixed[d.fixed] : lib.fixed.upper);
    mesh.scale.set(...d.s);
    inner.add(mesh);
    const { line, lmat } = lineFor(d.s);
    outer.add(inner);
    root.add(outer, line);
    out.push({ root, outer, inner, line, lmat, base: d.p, from: d.from, order: d.order, x: d.p[0], cat: d.fixed ? null : d.cat, bodyMesh: mesh, applied: { mat: "", style: "", hw: "" }, popAt: -10 });
  });
  fronts.forEach((d) => {
    const root = new THREE.Group();
    root.position.set(...d.p);
    const outer = new THREE.Group();
    const { inner, front } = buildFront(d, lib.fixed.upper);
    const { line, lmat } = lineFor([d.w, d.h, 0.03], 0.015);
    outer.add(inner);
    root.add(outer, line);
    out.push({ root, outer, inner, line, lmat, base: d.p, from: d.from, order: d.order, x: d.p[0] + 0.001, cat: d.cat, front, applied: { mat: "", style: "", hw: "" }, popAt: -10 });
  });
  return out;
}

/** Apply a design to one piece. Returns true if anything changed. */
export function applyItem(lib: Library, it: Item, c: StudioConfig, now: number, pop: boolean) {
  const [key, mat] = lib.resolve(it.cat, c);
  const [hwKey, hwMat] = lib.resolve("hw", c);
  let changed = false;
  if (it.front) {
    if (it.applied.style !== c.style || it.applied.mat !== key || it.applied.hw !== hwKey) {
      (Object.keys(it.front.variants) as StyleId[]).forEach((s) => (it.front!.variants[s].visible = s === c.style));
      setMat(it.front.variants[c.style], mat);
      it.front.bar.visible = c.style !== "classic";
      it.front.knob.visible = c.style === "classic";
      setMat(it.front.bar, hwMat);
      setMat(it.front.knob, hwMat);
      changed = true;
      it.applied = { mat: key, style: c.style, hw: hwKey };
    }
  } else if (it.cat && it.bodyMesh && it.applied.mat !== key) {
    it.bodyMesh.material = mat;
    changed = true;
    it.applied = { mat: key, style: "", hw: "" };
  }
  if (changed && pop) it.popAt = now;
  return changed;
}

/** Pendants over the island; the shades follow the hardware finish. */
export function createPendants(lib: Library) {
  const g = new THREE.Group();
  const shades: THREE.Mesh[] = [];
  [-1.3, -0.7, -0.1].forEach((x) => {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.8, 6), lib.fixed.kick);
    cord.position.set(x, 2.35, 2.05);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.17, 28, 1, true), lib.fixed.upper);
    shade.position.set(x, 1.95, 2.05);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), lib.fixed.bulb);
    bulb.position.set(x, 1.9, 2.05);
    shades.push(shade);
    g.add(cord, shade, bulb);
  });
  // fridge handles
  [0.65, 1.55].forEach((y) => {
    const hm = new THREE.Mesh(barGeo, lib.fixed.steel);
    hm.scale.y = y > 1 ? 0.7 : 0.5;
    hm.position.set(1.58, y, 0.72);
    shades.push(hm);
    g.add(hm);
  });
  return { g, shades };
}

/** Additive laser beam + sparks used for the rebuild sweep. */
export function createScanBeam() {
  const beamMat = new THREE.MeshBasicMaterial({ color: "#8fd0ff", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const glowMat = beamMat.clone();
  const beam = new THREE.Group();
  const b1 = new THREE.Mesh(new THREE.PlaneGeometry(0.025, 3.0), beamMat);
  const b2 = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 3.0), glowMat);
  b1.rotation.y = b2.rotation.y = Math.PI / 2;
  b1.scale.x = b2.scale.x = 1.6;
  const b3 = new THREE.Mesh(new THREE.PlaneGeometry(0.025, 3.2), beamMat);
  const b4 = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 3.2), glowMat);
  beam.add(b1, b2, b3, b4);
  const n = 90;
  const sp = new Float32Array(n * 3);
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  const sMat = new THREE.PointsMaterial({ color: "#cfeaff", size: 0.035, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const sparks = new THREE.Points(sGeo, sMat);
  const update = (x: number, on: number, now: number) => {
    beam.visible = sparks.visible = on > 0.01;
    beam.position.set(x, 1.4, 1.3);
    beamMat.opacity = on;
    glowMat.opacity = on * 0.16;
    sMat.opacity = on * 0.9;
    if (!sparks.visible) return;
    for (let i = 0; i < n; i++) {
      const r = Math.sin(i * 91.7 + now * 13.1) * 0.5 + 0.5;
      const r2 = Math.sin(i * 37.3 + now * 7.7) * 0.5 + 0.5;
      sp[i * 3] = x - r * 0.25;
      sp[i * 3 + 1] = 0.05 + ((i * 0.031 + now * (0.4 + r2)) % 2.6);
      sp[i * 3 + 2] = 0.2 + r2 * 2.6;
    }
    sGeo.attributes.position.needsUpdate = true;
  };
  return { beam, sparks, update };
}
