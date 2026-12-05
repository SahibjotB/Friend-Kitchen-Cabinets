"use client";
/* eslint-disable react-hooks/immutability -- three.js objects are created once and mutated every frame by design */

/*
 * Landing-page design studio. A kitchen drafted on the blueprint table:
 *  - on load, every outline is drawn and the pieces fly in and land
 *  - when the visitor picks a new style or finish, a laser scan sweeps the room
 *    and each piece it passes is rebuilt in the new design with a pop
 * Time-based animation; rendering stops when the stage is off screen.
 */
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { makeButcherTexture, makeGraniteTexture, makeMarbleTexture, makeWoodTexture } from "./textures";
import { CABINETS, COUNTERS, HARDWARE, ISLANDS, findFinish, type Finish, type StudioConfig, type StyleId } from "@/data/studio";

type V3 = [number, number, number];
type Cat = "cab" | "island" | "upper" | "counter" | "hw" | null;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const range = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const smooth = (t: number) => t * t * (3 - 2 * t);
const easeOutBack = (t: number) => {
  const c1 = 1.6;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

const BP = new THREE.Color("#0d2742");
const LINE = new THREE.Color("#9cc7f2");
const WHITE = new THREE.Color("#ffffff");

const INTRO = 3.0; // seconds
const SCAN = 1.15; // seconds for one sweep
const POP = 0.55;

/* ── Geometry helpers ───────────────────────────────────────────────────── */
const unitBox = new THREE.BoxGeometry(1, 1, 1);
const unitEdges = (() => {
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
const barGeo = (() => {
  const g = new THREE.CylinderGeometry(0.0075, 0.0075, 1, 8);
  return g;
})();
const postGeo = new THREE.CylinderGeometry(0.005, 0.005, 0.03, 6).rotateX(Math.PI / 2);
const knobGeo = new THREE.SphereGeometry(0.019, 14, 10);

function box(s: V3, p: V3, mat: THREE.Material) {
  const m = new THREE.Mesh(unitBox, mat);
  m.scale.set(...s);
  m.position.set(...p);
  return m;
}

/* ── Layout ─────────────────────────────────────────────────────────────── */
type Pull = { o: "h" | "v"; x: number; y: number; len?: number };
type FrontDef = { w: number; h: number; p: V3; cat: Cat; pull: Pull; order: number; from: V3; ry?: number };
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
  const o = (x: number) => (x + 2.6) / 5.2; // left-to-right order helper

  // base run
  BASE_X.forEach((x, i) => {
    if (x === -1.0) return;
    bodies.push({ s: [0.58, 0.8, 0.58], p: [x, 0.48, 0.31], cat: "cab", order: 0.02 + o(x) * 0.2, from: [0, -1.3, 0] });
    if (i === 1 || i === 3) {
      DRAWERS.forEach(([y, h], j) =>
        fronts.push({ w: 0.57, h, p: [x, y, 0.6], cat: "cab", pull: { o: "h", x: 0, y: j === 2 ? 0 : h / 2 - 0.06 }, order: 0.25 + o(x) * 0.3 + j * 0.02, from: [0, 0, 1.2] }),
      );
    } else {
      const right = i === 0;
      fronts.push({ w: 0.57, h: 0.74, p: [x, 0.48, 0.6], cat: "cab", pull: { o: "v", x: right ? 0.57 / 2 - 0.05 : -0.57 / 2 + 0.05, y: 0.25 }, order: 0.25 + o(x) * 0.3, from: [0, 0, 1.2] });
    }
  });
  bodies.push({ s: [2.98, 0.08, 0.56], p: [-1.0, 0.04, 0.29], cat: null, fixed: "kick", order: 0, from: [0, -0.6, 0] });
  // range
  bodies.push({ s: [0.58, 0.84, 0.6], p: [-1.0, 0.46, 0.31], cat: null, fixed: "steel", order: 0.14, from: [0, -1.3, 0] });
  bodies.push({ s: [0.48, 0.36, 0.012], p: [-1.0, 0.42, 0.617], cat: null, fixed: "glass", order: 0.3, from: [0, 0, 1] });
  // counter + slab backsplash (both follow the counter finish)
  bodies.push({ s: [3.1, 0.04, 0.66], p: [-0.95, 0.9, 0.33], cat: "counter", order: 0.42, from: [0, 1.5, 0] });
  bodies.push({ s: [3.1, 0.58, 0.016], p: [-0.95, 1.21, 0.01], cat: "counter", order: 0.5, from: [0, 0, 0.9] });
  // uppers
  BASE_X.forEach((x) => {
    if (x === -1.0) return;
    bodies.push({ s: [0.58, 0.9, 0.34], p: [x, 1.95, 0.17], cat: "upper", order: 0.46 + o(x) * 0.15, from: [0, 1.3, 0] });
    const right = x < -1;
    fronts.push({ w: 0.57, h: 0.88, p: [x, 1.95, 0.345], cat: "upper", pull: { o: "v", x: right ? 0.57 / 2 - 0.05 : -0.57 / 2 + 0.05, y: -0.88 / 2 + 0.11 }, order: 0.55 + o(x) * 0.2, from: [0, 0, 1] });
  });
  // hood
  bodies.push({ s: [0.62, 0.5, 0.42], p: [-1.0, 1.75, 0.22], cat: "upper", order: 0.58, from: [0, 1.3, 0] });
  // pantry tower
  bodies.push({ s: [0.9, 2.4, 0.62], p: [0.98, 1.22, 0.32], cat: "cab", order: 0.62, from: [1.5, 0, 0] });
  [0.765, 1.195].forEach((x, k) => {
    const px = k === 0 ? 0.43 / 2 - 0.05 : -0.43 / 2 + 0.05;
    fronts.push({ w: 0.42, h: 1.48, p: [x, 0.85, 0.63], cat: "cab", pull: { o: "v", x: px, y: 1.48 / 2 - 0.28, len: 0.3 }, order: 0.7 + k * 0.02, from: [0, 0, 1.2] });
    fronts.push({ w: 0.42, h: 0.74, p: [x, 2.0, 0.63], cat: "cab", pull: { o: "v", x: px, y: -0.74 / 2 + 0.11 }, order: 0.72 + k * 0.02, from: [0, 0, 1.2] });
  });
  // fridge
  bodies.push({ s: [0.9, 2.1, 0.66], p: [1.95, 1.05, 0.34], cat: null, fixed: "steel", order: 0.66, from: [1.6, 0, 0] });
  // island
  bodies.push({ s: [2.0, 0.84, 0.9], p: [-0.7, 0.46, 2.05], cat: "island", order: 0.76, from: [0, -1.4, 0] });
  [-1.37, -0.7, -0.03].forEach((x, k) =>
    fronts.push({ w: 0.64, h: 0.74, p: [x, 0.47, 2.5], cat: "island", pull: { o: "h", x: 0, y: 0.74 / 2 - 0.08, len: 0.3 }, order: 0.8 + k * 0.03, from: [0, 0, 1.2] }),
  );
  bodies.push({ s: [2.25, 0.05, 1.05], p: [-0.7, 0.905, 2.05], cat: "counter", order: 0.88, from: [0, 1.5, 0] });
  bodies.push({ s: [0.05, 0.88, 1.05], p: [-1.8, 0.44, 2.05], cat: "counter", order: 0.9, from: [-1.2, 0, 0] });
  return { fronts, bodies };
}

/* ── Materials ──────────────────────────────────────────────────────────── */
function useLibrary() {
  return useMemo(() => {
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
      wall: new THREE.MeshStandardMaterial({ color: "#e7e2d8", roughness: 0.95 }),
      floor: (() => {
        const t = makeWoodTexture("#d8c7ad", "#b39a78", 256, 512);
        t.repeat.set(5, 3);
        t.rotation = Math.PI / 2;
        return new THREE.MeshStandardMaterial({ map: t, roughness: 0.75 });
      })(),
      bulb: new THREE.MeshStandardMaterial({ color: "#fff3dc", emissive: "#ffcf8a", emissiveIntensity: 1.8 }),
    };
    /** Material key + material for a category under a config. */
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
    return { resolve, fixed };
  }, []);
}

/* ── Items ──────────────────────────────────────────────────────────────── */
type Applied = { mat: string; style: StyleId | ""; hw: string };
type Item = {
  outer: THREE.Group; // positioned; intro fly-in + scale
  inner: THREE.Group; // pop on rebuild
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

function buildFront(d: FrontDef): Pick<Item, "front"> & { inner: THREE.Group } {
  const inner = new THREE.Group();
  const ph = new THREE.MeshStandardMaterial(); // placeholder until first apply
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
  // pulls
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
  k.position.set(d.pull.o === "h" ? d.pull.x : d.pull.x, d.pull.o === "h" ? 0 : d.pull.y > 0 ? d.pull.y - 0.08 : d.pull.y + 0.02, 0.06);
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

/* ── Scene ──────────────────────────────────────────────────────────────── */
function Studio({ config, yaw, onReady }: { config: StudioConfig; yaw: React.RefObject<number>; onReady: () => void }) {
  const lib = useLibrary();
  const { camera, invalidate, size } = useThree();
  const cfg = useRef(config);
  const scanStart = useRef(-10);
  const introStart = useRef(-1);
  const readySent = useRef(false);

  useEffect(() => {
    if (cfg.current !== config) {
      cfg.current = config;
      scanStart.current = performance.now() / 1000;
      invalidate();
    }
  }, [config, invalidate]);

  const items = useMemo<Item[]>(() => {
    const { fronts, bodies } = layout();
    const out: Item[] = [];
    bodies.forEach((d) => {
      const outer = new THREE.Group();
      outer.position.set(...d.p);
      const inner = new THREE.Group();
      const mesh = new THREE.Mesh(unitBox, d.fixed ? lib.fixed[d.fixed] : lib.fixed.upper);
      mesh.scale.set(...d.s);
      inner.add(mesh);
      const { line, lmat } = lineFor(d.s);
      outer.add(inner, line);
      out.push({ outer, inner, line, lmat, base: d.p, from: d.from, order: d.order, x: d.p[0], cat: d.fixed ? null : d.cat, bodyMesh: mesh, applied: { mat: "", style: "", hw: "" }, popAt: -10 });
    });
    fronts.forEach((d) => {
      const outer = new THREE.Group();
      outer.position.set(...d.p);
      const { inner, front } = buildFront(d);
      const { line, lmat } = lineFor([d.w, d.h, 0.03], 0.015);
      outer.add(inner, line);
      out.push({ outer, inner, line, lmat, base: d.p, from: d.from, order: d.order, x: d.p[0] + 0.001, cat: d.cat, front, applied: { mat: "", style: "", hw: "" }, popAt: -10 });
    });
    return out;
  }, [lib]);

  // room shell, grid, pendants, fridge handles, scan beam
  const extras = useMemo(() => {
    const g = new THREE.Group();
    const wall = box([5.4, 2.7, 0.08], [-0.35, 1.35, -0.04], lib.fixed.wall);
    const floor = box([5.4, 0.06, 4.0], [-0.35, -0.03, 1.9], lib.fixed.floor);
    g.add(wall, floor);
    const grid = new THREE.GridHelper(18, 72, LINE, LINE);
    const gm = grid.material as THREE.LineBasicMaterial;
    gm.transparent = true;
    gm.opacity = 0.35;
    gm.depthWrite = false;
    grid.position.set(-0.35, -0.07, 1.9);
    const shellLines = [wall, floor].map((m) => {
      const { line, lmat } = lineFor([m.scale.x, m.scale.y, m.scale.z]);
      line.position.copy(m.position);
      return { line, lmat };
    });
    // pendants (shade + fridge handles follow the hardware finish)
    const hwMeshes: THREE.Mesh[] = [];
    const pend = new THREE.Group();
    [-1.3, -0.7, -0.1].forEach((x) => {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.8, 6), lib.fixed.kick);
      cord.position.set(x, 2.35, 2.05);
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.17, 28, 1, true), lib.fixed.upper);
      shade.position.set(x, 1.95, 2.05);
      (shade.material as THREE.Material).side = THREE.DoubleSide;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), lib.fixed.bulb);
      bulb.position.set(x, 1.9, 2.05);
      hwMeshes.push(shade);
      pend.add(cord, shade, bulb);
    });
    const handles = new THREE.Group();
    [0.65, 1.55].forEach((y) => {
      const hm = new THREE.Mesh(barGeo, lib.fixed.steel);
      hm.scale.y = y > 1 ? 0.7 : 0.5;
      hm.position.set(1.58, y, 0.72);
      hwMeshes.push(hm);
      handles.add(hm);
    });
    // laser
    const beamMat = new THREE.MeshBasicMaterial({ color: "#8fd0ff", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const glowMat = beamMat.clone();
    const beam = new THREE.Group();
    const b1 = new THREE.Mesh(new THREE.PlaneGeometry(0.025, 3.0), beamMat);
    const b2 = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 3.0), glowMat);
    b1.rotation.y = b2.rotation.y = Math.PI / 2;
    const b3 = new THREE.Mesh(new THREE.PlaneGeometry(0.025, 3.2), beamMat);
    const b4 = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 3.2), glowMat);
    b3.position.set(0, 0, 0.05);
    b4.position.set(0, 0, 0.05);
    beam.add(b1, b2, b3, b4);
    beam.position.y = 1.4;
    beam.scale.z = 1;
    // sparks along the beam
    const n = 90;
    const sp = new Float32Array(n * 3);
    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute("position", new THREE.BufferAttribute(sp, 3));
    const sMat = new THREE.PointsMaterial({ color: "#cfeaff", size: 0.035, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    const sparks = new THREE.Points(sGeo, sMat);
    g.add(grid, pend, handles, beam, sparks, ...shellLines.map((s) => s.line));
    return { g, grid, shellLines, pend, handles, hwMeshes, beam, beamMat, glowMat, sparks, sp, sMat, n };
  }, [lib]);

  const center = useMemo(() => new THREE.Vector3(-0.5, 1.0, 1.25), []);
  const off = useMemo(() => new THREE.Vector3(), []);
  const camYaw = useRef(0);
  const tmpC = useMemo(() => new THREE.Color(), []);

  function apply(it: Item, c: StudioConfig, now: number, pop: boolean) {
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
        changed = it.applied.style !== c.style || it.applied.mat !== key || it.applied.hw !== hwKey;
        it.applied = { mat: key, style: c.style, hw: hwKey };
      }
    } else if (it.cat && it.bodyMesh) {
      if (it.applied.mat !== key) {
        it.bodyMesh.material = mat;
        changed = true;
        it.applied = { mat: key, style: "", hw: "" };
      }
    }
    if (changed && pop) it.popAt = now;
  }

  useFrame(() => {
    const now = performance.now() / 1000;
    if (introStart.current < 0) {
      introStart.current = now;
      items.forEach((it) => apply(it, cfg.current, now, false));
    }
    const it = (now - introStart.current) / INTRO;
    const c = cfg.current;
    let busy = it < 1.05;

    // scan
    const su = range(now, scanStart.current, scanStart.current + SCAN);
    const scanning = now - scanStart.current < SCAN + POP;
    if (scanning) busy = true;
    const scanX = -3.3 + smooth(su) * 6.8;
    const beamOn = su > 0 && su < 1 ? Math.sin(Math.PI * su) : 0;
    extras.beam.visible = beamOn > 0.01;
    extras.beam.position.set(scanX, 1.4, 1.3);
    extras.beam.scale.set(1, 1, 1);
    extras.beamMat.opacity = beamOn;
    extras.glowMat.opacity = beamOn * 0.16;
    extras.sMat.opacity = beamOn * 0.9;
    extras.sparks.visible = beamOn > 0.01;
    if (extras.sparks.visible) {
      for (let i = 0; i < extras.n; i++) {
        const r = Math.sin(i * 91.7 + now * 13.1) * 0.5 + 0.5;
        const r2 = Math.sin(i * 37.3 + now * 7.7) * 0.5 + 0.5;
        extras.sp[i * 3] = scanX - r * 0.25;
        extras.sp[i * 3 + 1] = 0.05 + ((i * 0.031 + now * (0.4 + r2)) % 2.6);
        extras.sp[i * 3 + 2] = 0.2 + r2 * 2.6;
      }
      extras.sparks.geometry.attributes.position.needsUpdate = true;
    }
    // hardware on pendants + fridge handles follow the scan too
    const [, hwMat] = lib.resolve("hw", c);
    extras.hwMeshes.forEach((m) => {
      if (m.material !== hwMat && (!scanning || scanX > m.position.x)) m.material = hwMat;
    });

    items.forEach((item) => {
      // rebuild when the scan passes (or straight away if nothing is sweeping)
      if (!scanning || scanX > item.x) apply(item, c, now, scanning);

      // intro: outlines draft, then pieces fly in
      const draw = range(it, item.x * 0.03 + 0.05 + (item.x + 2.6) * 0.04, 0.3 + (item.x + 2.6) * 0.04);
      item.lmat.dashSize = draw;
      const t = range(it, 0.28 + item.order * 0.55, 0.28 + item.order * 0.55 + 0.16);
      const k = easeOutBack(t);
      item.outer.position.set(item.base[0] + item.from[0] * (1 - k), item.base[1] + item.from[1] * (1 - k), item.base[2] + item.from[2] * (1 - k));
      item.inner.visible = t > 0;
      item.inner.scale.setScalar(Math.max(0.001, 0.3 + 0.7 * k));

      // pop
      const p = range(now, item.popAt, item.popAt + POP);
      if (p > 0 && p < 1) {
        const bump = Math.sin(Math.PI * p) * (1 - p);
        if (item.front) item.inner.scale.set(1 + bump * 0.06, 1 + bump * 0.06, Math.max(0.05, easeOutBack(p)));
        else item.inner.scale.setScalar(1 + bump * 0.05);
        item.inner.position.z = item.front ? bump * 0.08 : 0;
      } else if (t >= 1) {
        item.inner.position.z = 0;
      }
      const flash = p > 0 && p < 1 ? 1 - p : 0;
      const introLine = draw > 0 ? 1 - smooth(range(it, 0.75, 1.0)) * 0.85 : 0;
      item.lmat.opacity = Math.max(introLine, flash);
      item.lmat.color.copy(LINE).lerp(WHITE, flash);
      item.line.visible = item.lmat.opacity > 0.01 && draw > 0;
    });
    extras.shellLines.forEach(({ lmat }) => {
      lmat.dashSize = range(it, 0, 0.25);
      lmat.opacity = 0.9 - 0.6 * smooth(range(it, 0.4, 0.9));
    });
    const pendT = range(it, 0.85, 1);
    extras.pend.position.y = (1 - easeOutBack(pendT)) * 1.5;
    extras.pend.visible = pendT > 0;
    extras.handles.visible = it > 0.75;
    lib.fixed.bulb.emissiveIntensity = 1.8 * smooth(range(it, 0.92, 1.05));

    // camera: dolly in on intro, idle sway, drag to orbit
    camYaw.current += ((yaw.current ?? 0) - camYaw.current) * 0.08;
    if (Math.abs((yaw.current ?? 0) - camYaw.current) > 0.001) busy = true;
    const intro = 1 - smooth(Math.min(1, it));
    const sway = Math.sin(now * 0.22) * 0.07;
    const a = camYaw.current + sway + intro * 0.5;
    off.set(3.3, 1.55 + intro * 2.2, 5.3);
    off.applyAxisAngle(THREE.Object3D.DEFAULT_UP, a);
    off.multiplyScalar(Math.min(2.0, Math.max(0.95, 1.5 / (size.width / Math.max(1, size.height)))) * (1 + intro * 0.35));
    camera.position.copy(center).add(off);
    camera.lookAt(center);
    void tmpC;

    if (!readySent.current) {
      readySent.current = true;
      onReady();
    }
    if (busy) invalidate();
  });

  return (
    <group>
      <hemisphereLight args={["#f4f8ff", "#3a4a63", 1.3]} />
      <directionalLight position={[-3, 6, 5]} intensity={2.2} color="#fff2df" />
      <directionalLight position={[4, 3, 6]} intensity={0.8} color="#dfe9ff" />
      <pointLight position={[-0.7, 1.7, 2.1]} distance={5} intensity={2.2} color="#ffcf8a" />
      <primitive object={extras.g} />
      {items.map((it, i) => (
        <primitive key={i} object={it.outer} />
      ))}
    </group>
  );
}

export default function StudioScene({
  config,
  yaw,
  active,
  high,
  onReady,
}: {
  config: StudioConfig;
  yaw: React.RefObject<number>;
  active: boolean;
  high: boolean;
  onReady: () => void;
}) {
  return (
    <Canvas
      frameloop={active ? (high ? "always" : "demand") : "never"}
      dpr={[1, high ? 1.75 : 1.5]}
      camera={{ fov: 42, near: 0.1, far: 60, position: [3, 4, 8] }}
      gl={{ antialias: true, powerPreference: high ? "high-performance" : "default" }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        scene.background = null;
        scene.fog = new THREE.Fog(BP.clone(), 13, 26);
      }}
    >
      <Studio config={config} yaw={yaw} onReady={onReady} />
    </Canvas>
  );
}
