"use client";
/* eslint-disable react-hooks/immutability -- three.js objects are created once and mutated every frame by design */

/*
 * Scroll-driven "blueprint → demolition → rebuild" story.
 * Everything is a pure function of one number, the scroll progress P (0..1),
 * so scrolling backwards rebuilds/un-builds the room exactly. Renders on demand:
 * a frame is only drawn while the eased progress is still moving.
 */
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { makeWoodTexture } from "./textures";
import { FOOTPRINT, POP, SCAN, WHITE, applyItem, createItems, createLibrary, createPendants, createScanBeam } from "./kitchenModel";
import type { RoomId, StudioConfig } from "@/data/studio";

type V3 = [number, number, number];
export type ProgressRef = React.RefObject<number>;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const range = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const smooth = (t: number) => t * t * (3 - 2 * t);
const easeOutBack = (t: number) => {
  const c1 = 1.4;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const rand = (i: number, salt = 0) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* Story timeline, as fractions of the story part of the scroll. After STORY_END the
 * same kitchen stays on screen and becomes the design studio. Keep in sync with BuildStory. */
export const STORY_END = 0.84;
export const PHASES = {
  plan: [0, 0.14],
  today: [0.14, 0.24],
  demo: [0.24, 0.46],
  design: [0.46, 0.58],
  build: [0.58, 0.86],
  reveal: [0.86, 1],
} as const;

const BP = new THREE.Color("#0d2742");
const WARM = new THREE.Color("#ece6dc");
const LINE = new THREE.Color("#9cc7f2");

/* ── Pieces ──────────────────────────────────────────────────────────────── */
type Piece = { s: V3; p: V3; mat: string; order?: number; from?: V3 };

// Room: 5.2m back wall (x -2.6..2.6) at z=0, left wall at x=-2.6, ceiling 2.7m.
const OLD_KITCHEN: Piece[] = [
  // dated honey-oak bases + laminate top
  ...[-2.15, -1.45, -0.75, -0.05, 0.65].map((x) => ({ s: [0.68, 0.86, 0.6] as V3, p: [x, 0.43, 0.32] as V3, mat: "oldOak" })),
  { s: [3.5, 0.04, 0.64], p: [-0.75, 0.88, 0.33], mat: "laminate" },
  // uppers + soffit
  ...[-2.15, -1.45, -0.75, -0.05, 0.65].map((x) => ({ s: [0.68, 0.72, 0.34] as V3, p: [x, 1.78, 0.18] as V3, mat: "oldOak" })),
  { s: [3.5, 0.4, 0.4], p: [-0.75, 2.36, 0.2], mat: "oldWhite" },
  // old fridge + range
  { s: [0.8, 1.75, 0.7], p: [1.55, 0.875, 0.36], mat: "oldWhite" },
  { s: [0.62, 0.92, 0.62], p: [2.3, 0.46, 0.33], mat: "oldBeige" },
];

// Old reach-in closet: bifold doors, a sagging wire shelf, a tired dresser and a hamper.
const OLD_CLOSET: Piece[] = [
  ...[-1.85, -1.25, -0.65, -0.05].map((x) => ({ s: [0.58, 2.1, 0.035] as V3, p: [x, 1.05, 0.64] as V3, mat: "oldWhite" })),
  { s: [2.5, 0.25, 0.06], p: [-0.95, 2.25, 0.64], mat: "oldBeige" },
  { s: [2.4, 0.03, 0.4], p: [-0.95, 1.75, 0.22], mat: "oldWhite" },
  { s: [2.4, 0.03, 0.03], p: [-0.95, 1.65, 0.3], mat: "laminate" },
  { s: [1.2, 0.9, 0.5], p: [1.35, 0.45, 0.28], mat: "oldOak" },
  { s: [0.55, 0.65, 0.45], p: [-2.0, 0.33, 1.6], mat: "oldBeige" },
];

// Old washroom: honey-oak vanity, laminate top, plain mirror, tub/shower combo and toilet.
const OLD_VANITY: Piece[] = [
  { s: [1.5, 0.84, 0.55], p: [-1.0, 0.42, 0.3], mat: "oldOak" },
  { s: [1.6, 0.04, 0.58], p: [-1.0, 0.86, 0.3], mat: "laminate" },
  { s: [1.4, 0.9, 0.03], p: [-1.0, 1.6, 0.02], mat: "oldWhite" },
  { s: [1.6, 0.55, 0.75], p: [1.65, 0.28, 0.4], mat: "oldBeige" },
  { s: [1.6, 1.6, 0.04], p: [1.65, 1.35, 0.02], mat: "oldWhite" },
  { s: [0.42, 0.75, 0.62], p: [0.3, 0.38, 0.33], mat: "oldWhite" },
];

const OLD_ROOMS: Record<RoomId, Piece[]> = { kitchen: OLD_KITCHEN, closet: OLD_CLOSET, vanity: OLD_VANITY };

/* ── Materials ───────────────────────────────────────────────────────────── */
function useMaterials() {
  return useMemo(() => {
    const oakTex = makeWoodTexture();
    const floorTex = makeWoodTexture("#d8c7ad", "#b39a78", 256, 512);
    floorTex.repeat.set(5, 3);
    floorTex.rotation = Math.PI / 2;
    const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ transparent: true, ...o });
    const base: Record<string, THREE.MeshStandardMaterial> = {
      oldOak: std({ color: "#c79352", roughness: 0.5 }),
      oldWhite: std({ color: "#e9e2cf", roughness: 0.6 }),
      oldBeige: std({ color: "#cdbf9f", roughness: 0.7 }),
      laminate: std({ color: "#b9ad8c", roughness: 0.4 }),
      carcass: std({ color: "#f2efe8", roughness: 0.7 }),
      toeKick: std({ color: "#1b2333", roughness: 0.8 }),
      navy: std({ color: "#2a3c63", roughness: 0.5 }),
      white: std({ color: "#f7f5f0", roughness: 0.45 }),
      quartz: std({ color: "#f4f2ee", roughness: 0.18 }),
      oak: std({ map: oakTex, roughness: 0.55 }),
      oakDoor: std({ map: oakTex, roughness: 0.5 }),
      steel: std({ color: "#cfd3d7", roughness: 0.3, metalness: 0.35 }),
      tile: std({ color: "#e6ebe6", roughness: 0.2 }),
      brass: std({ color: "#c9a45c", roughness: 0.3, metalness: 1 }),
      wall: std({ color: "#dcd8cc", roughness: 0.95 }),
      floor: std({ map: floorTex, roughness: 0.75 }),
    };
    return base;
  }, []);
}

/* ── Building blocks ─────────────────────────────────────────────────────── */
const unitBox = new THREE.BoxGeometry(1, 1, 1);
const unitEdges = (() => {
  const g = new THREE.EdgesGeometry(unitBox);
  // per-segment distances so a dashed material can "draw" every edge from one end
  const pos = g.attributes.position;
  const d = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i += 2) {
    d[i] = 0;
    d[i + 1] = 1;
  }
  g.setAttribute("lineDistance", new THREE.BufferAttribute(d, 1));
  return g;
})();

function makeLineMat() {
  return new THREE.LineDashedMaterial({ color: LINE, transparent: true, dashSize: 0, gapSize: 2, depthWrite: false });
}

type Inst = { mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial; line: THREE.LineSegments; lmat: THREE.LineDashedMaterial; piece: Piece; i: number };

function usePieces(pieces: Piece[], mats: Record<string, THREE.MeshStandardMaterial>) {
  return useMemo<Inst[]>(
    () =>
      pieces.map((piece, i) => {
        const mat = mats[piece.mat].clone();
        const mesh = new THREE.Mesh(unitBox, mat);
        mesh.scale.set(...piece.s);
        mesh.position.set(...piece.p);
        const lmat = makeLineMat();
        const line = new THREE.LineSegments(unitEdges, lmat);
        line.scale.set(...piece.s);
        line.position.set(...piece.p);
        return { mesh, mat, line, lmat, piece, i };
      }),
    [pieces, mats],
  );
}

/* ── The story ───────────────────────────────────────────────────────────── */
/** Fraction of a phone screen covered by the studio options sheet. */
const SHEET = 0.36;

type StoryProps = { progress: ProgressRef; portrait: boolean; config: StudioConfig; yaw: React.RefObject<number>; onReady: () => void; room: RoomId };

function Story({ progress, portrait, config, yaw, onReady, room }: StoryProps) {
  const mats = useMaterials();
  const OLD = OLD_ROOMS[room];
  const oldInst = usePieces(OLD, mats);
  const lib = useMemo(() => createLibrary(), []);
  const items = useMemo(() => createItems(lib, room), [lib, room]);
  const pendants = useMemo(() => createPendants(lib, room), [lib, room]);
  const sweep = useMemo(() => createScanBeam(), []);
  // one tiny mesh per finish, shown only while shaders compile on the first frame
  const warm = useMemo(() => {
    const g = new THREE.Group();
    lib.all().forEach((m, i) => {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.01), m);
      w.position.set(i * 0.02, -5, 0);
      g.add(w);
    });
    g.visible = false;
    return g;
  }, [lib]);
  const warmed = useRef(false);
  const cfg = useRef(config);
  const scanStart = useRef(-10);
  const camYaw = useRef(0);
  const lastShift = useRef(0);
  const root = useRef<THREE.Group>(null);
  const eased = useRef(-1);
  const { invalidate, scene, camera, gl, size } = useThree();

  useEffect(() => {
    if (cfg.current !== config) {
      cfg.current = config;
      scanStart.current = performance.now() / 1000;
      invalidate();
    }
  }, [config, invalidate]);

  // room shell: solid surfaces + blueprint outlines
  const shell = useMemo(() => {
    const g = new THREE.Group();
    const wallMat = mats.wall.clone();
    const floorMat = mats.floor.clone();
    const back = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.7), wallMat);
    back.position.set(0, 1.35, 0);
    const left = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.7), wallMat);
    left.rotation.y = Math.PI / 2;
    left.position.set(-2.6, 1.35, 2);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 4), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 2);
    g.add(back, left, floor);
    // plan outline (thick walls) drawn as lines
    const pts = [
      [-2.75, 0, 4], [-2.75, 0, -0.15], [2.75, 0, -0.15], [2.75, 0, 0.3],
      [2.6, 0, 0.3], [2.6, 0, 0], [-2.6, 0, 0], [-2.6, 0, 4],
    ].map((v) => new THREE.Vector3(...(v as V3)));
    const outline = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: LINE, transparent: true }));
    // dimension line along the back wall
    const dimPts = [[-2.6, 0.01, -0.6], [2.6, 0.01, -0.6], [-2.6, 0.01, -0.45], [-2.6, 0.01, -0.75], [2.6, 0.01, -0.45], [2.6, 0.01, -0.75]].map((v) => new THREE.Vector3(...(v as V3)));
    const dim = new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints([dimPts[0], dimPts[1], dimPts[2], dimPts[3], dimPts[4], dimPts[5]]),
      new THREE.LineBasicMaterial({ color: LINE, transparent: true }),
    );
    // island footprint (dashed rectangle on the floor plan)
    const isl = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.PlaneGeometry(FOOTPRINT[room][2], FOOTPRINT[room][3])),
      new THREE.LineDashedMaterial({ color: LINE, dashSize: 0.08, gapSize: 0.06, transparent: true }),
    );
    isl.rotation.x = -Math.PI / 2;
    isl.position.set(FOOTPRINT[room][0], 0.005, FOOTPRINT[room][1]);
    isl.computeLineDistances();
    return { g, wallMat, floorMat, outline, dim, isl };
  }, [mats, room]);

  // blueprint grid
  const grid = useMemo(() => {
    const gh = new THREE.GridHelper(16, 64, LINE, LINE);
    const m = gh.material as THREE.LineBasicMaterial;
    m.transparent = true;
    m.depthWrite = false;
    gh.position.set(0, -0.002, 2);
    return gh;
  }, []);

  // demolition dust
  const dust = useMemo(() => {
    const n = 420;
    const pos = new Float32Array(n * 3);
    const seed = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      seed[i * 4] = -2.4 + rand(i, 1) * 5.0; // x origin
      seed[i * 4 + 1] = 0.2 + rand(i, 2) * 2.2; // y origin
      seed[i * 4 + 2] = (rand(i, 3) - 0.3) * 2.2; // z speed
      seed[i * 4 + 3] = rand(i, 4); // timing
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color: "#d9cbb4", size: 0.05, transparent: true, depthWrite: false, sizeAttenuation: true });
    return { pts: new THREE.Points(geo, mat), pos, seed, mat, n };
  }, []);

  // laser scan plane for the design phase
  const scan = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({ color: "#7fc4ff", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 3.2), m);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 3.2), new THREE.MeshBasicMaterial({ color: "#7fc4ff", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    const g = new THREE.Group();
    g.add(mesh, glow);
    return { g, m, gm: glow.material as THREE.MeshBasicMaterial };
  }, []);

  const light = useRef<THREE.PointLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const tmpCol = useMemo(() => new THREE.Color(), []);
  const camPos = useMemo(() => new THREE.Vector3(), []);
  const camTgt = useMemo(() => new THREE.Vector3(), []);
  const tmpV = useMemo(() => new THREE.Vector3(), []);
  const bPos = useMemo(() => new THREE.Vector3(), []);
  const bTgt = useMemo(() => new THREE.Vector3(), []);
  const rightV = useMemo(() => new THREE.Vector3(), []);

  // camera keyframes [P, position, target]
  const keys = useMemo(
    () =>
      [
        [0.0, [0.01, 7.4, 1.7], [0, 0, 1.65]],
        [0.12, [0.6, 6.2, 5.6], [0, 0.4, 1.3]],
        [0.22, [3.8, 3.0, 7.2], [-0.4, 1.0, 0.8]],
        [0.38, [-3.4, 2.9, 7.4], [-0.2, 0.9, 1.0]],
        [0.52, [0.6, 5.2, 6.8], [-0.4, 0.7, 1.2]],
        [0.72, [3.8, 2.4, 5.6], [-0.6, 1.0, 0.9]],
        [0.9, [2.9, 1.75, 5.0], [-0.5, 1.15, 0.8]],
        [1.0, [2.4, 1.6, 4.4], [-0.5, 1.2, 0.8]],
      ] as [number, V3, V3][],
    [],
  );

  useEffect(() => {
    // kick the first frame
    invalidate();
  }, [invalidate]);

  useFrame((_, dt) => {
    const now = performance.now() / 1000;
    let busy = false;
    if (!warmed.current) {
      // Compile every shader and upload every texture now, so nothing stalls mid-scroll.
      warmed.current = true;
      warm.visible = true;
      items.forEach((it) => (it.inner.visible = true));
      lib.all().forEach((m) => m.map && gl.initTexture(m.map));
      items.forEach((it) => applyItem(lib, it, cfg.current, now, false));
      // compile off the main thread where the browser supports it, then fade in
      gl.compileAsync(scene, camera)
        .catch(() => {})
        .then(() => {
          onReady();
          invalidate();
        });
      warm.visible = false;
    }
    const target = progress.current ?? 0;
    if (eased.current < 0) eased.current = target;
    eased.current += (target - eased.current) * Math.min(1, dt * 7);
    if (Math.abs(target - eased.current) > 0.0004) busy = true;
    else eased.current = target;
    const E = eased.current;
    const P = Math.min(1, E / STORY_END);

    // blueprint ↔ finished
    const bp = 1 - smooth(range(P, 0.86, 0.97));
    tmpCol.copy(WARM).lerp(BP, bp);
    (scene.background as THREE.Color).copy(tmpCol);
    if (scene.fog) (scene.fog as THREE.Fog).color.copy(tmpCol);
    (grid.material as THREE.LineBasicMaterial).opacity = 0.3 * bp;
    grid.visible = bp > 0.01;
    if (hemi.current) hemi.current.intensity = 0.7 + 0.9 * (1 - bp);
    if (sun.current) sun.current.intensity = 1.4 + 1.2 * (1 - bp);
    if (light.current) light.current.intensity = 2.2 * (1 - bp);

    // room shell
    const shellSolid = smooth(range(P, 0.14, 0.22)) * (1 - smooth(range(P, 0.42, 0.5))) + smooth(range(P, 0.84, 0.95));
    shell.wallMat.opacity = Math.min(1, shellSolid) * 0.95;
    shell.floorMat.opacity = Math.min(1, shellSolid);
    shell.g.visible = shellSolid > 0.01;
    const outline = smooth(range(P, 0.0, 0.05)) * bp;
    (shell.outline.material as THREE.LineBasicMaterial).opacity = outline;
    (shell.dim.material as THREE.LineBasicMaterial).opacity = outline * (1 - smooth(range(P, 0.2, 0.3)) + smooth(range(P, 0.46, 0.55)));
    (shell.isl.material as THREE.LineDashedMaterial).opacity = bp * smooth(range(P, 0.46, 0.56));

    // old kitchen: drawn as lines, appears, then demolished
    oldInst.forEach(({ mesh, mat, line, lmat, piece, i }) => {
      const draw = range(P, 0.0 + i * 0.005, 0.07 + i * 0.005);
      lmat.dashSize = draw;
      const appear = smooth(range(P, 0.14 + i * 0.004, 0.2 + i * 0.004));
      const t0 = PHASES.demo[0] + (i / OLD.length) * 0.1;
      const t = range(P, t0, t0 + 0.13);
      // shake right before it breaks
      const pre = range(P, t0 - 0.025, t0);
      const shake = pre > 0 && t === 0 ? Math.sin(P * 900 + i) * 0.015 * pre : 0;
      const sx = piece.p[0] > -0.75 ? 1 : -1;
      const vx = sx * (0.9 + rand(i, 5) * 1.8);
      const vy = 1.2 + rand(i, 6) * 2.2;
      const vz = 0.3 + rand(i, 7) * 1.1;
      const tt = t * 1.4;
      const y = Math.max(piece.s[1] * 0.3, piece.p[1] + vy * tt - 4.9 * tt * tt);
      mesh.position.set(piece.p[0] + vx * tt + shake, y, piece.p[2] + vz * tt);
      mesh.rotation.set(t * (rand(i, 8) - 0.5) * 7, t * (rand(i, 9) - 0.5) * 5, t * (rand(i, 10) - 0.5) * 7);
      const gone = smooth(range(t, 0.55, 1));
      mat.opacity = appear * (1 - gone);
      mesh.visible = mat.opacity > 0.01;
      const sh = 1 - gone * 0.5;
      mesh.scale.set(piece.s[0] * sh, piece.s[1] * sh, piece.s[2] * sh);
      line.position.copy(mesh.position);
      line.rotation.copy(mesh.rotation);
      line.scale.copy(mesh.scale);
      lmat.opacity = bp * (1 - 0.6 * appear) * (1 - gone);
      line.visible = lmat.opacity > 0.01 && draw > 0;
    });

    // dust burst
    const dustT = range(P, PHASES.demo[0], PHASES.demo[1] + 0.04);
    dust.mat.opacity = Math.sin(Math.PI * dustT) * 0.85;
    dust.pts.visible = dust.mat.opacity > 0.01;
    if (dust.pts.visible) {
      for (let i = 0; i < dust.n; i++) {
        const s = dust.seed;
        const local = clamp01(dustT * 1.6 - s[i * 4 + 3] * 0.6);
        dust.pos[i * 3] = s[i * 4] + (s[i * 4] > -0.75 ? 1 : -1) * local * 1.1;
        dust.pos[i * 3 + 1] = Math.max(0.02, s[i * 4 + 1] + local * 1.4 - local * local * 2.6);
        dust.pos[i * 3 + 2] = 0.4 + s[i * 4 + 2] * local * 1.6;
      }
      dust.pts.geometry.attributes.position.needsUpdate = true;
    }

    // laser scan during design
    const sc = range(P, PHASES.design[0], PHASES.design[1]);
    const scanOn = Math.sin(Math.PI * sc);
    scan.m.opacity = scanOn * 0.8;
    scan.gm.opacity = scanOn * 0.1;
    scan.g.position.set(-2.6 + sc * 5.2, 1.35, 0.6);
    scan.g.visible = scanOn > 0.01;

    // new kitchen: drafted by the scan, flies in piece by piece; later rebuilt by the studio sweep
    const c = cfg.current;
    const su = range(now, scanStart.current, scanStart.current + SCAN);
    const scanning = now - scanStart.current < SCAN + POP;
    if (scanning) busy = true;
    const sweepX = -3.3 + smooth(su) * 6.8;
    sweep.update(sweepX, su > 0 && su < 1 ? Math.sin(Math.PI * su) : 0, now);
    items.forEach((it, i) => {
      if (!scanning || sweepX > it.x) applyItem(lib, it, c, now, scanning);
      const xNorm = (it.base[0] + 2.6) / 5.2;
      const draw = range(sc * 1.2, Math.max(0, xNorm), Math.max(0, xNorm) + 0.2);
      it.lmat.dashSize = draw;
      const start = PHASES.build[0] + it.order * (PHASES.build[1] - PHASES.build[0] - 0.05);
      const t = range(P, start, start + 0.05);
      const k = easeOutBack(t);
      it.outer.position.set(it.from[0] * (1 - k), it.from[1] * (1 - k), it.from[2] * (1 - k));
      it.outer.rotation.set((1 - k) * (rand(i, 11) - 0.5) * 0.8, (1 - k) * (rand(i, 12) - 0.5) * 0.8, 0);
      it.inner.visible = t > 0;
      const p = range(now, it.popAt, it.popAt + POP);
      if (p > 0 && p < 1) {
        busy = true;
        const bump = Math.sin(Math.PI * p) * (1 - p);
        if (it.front) it.inner.scale.set(1 + bump * 0.06, 1 + bump * 0.06, Math.max(0.05, easeOutBack(p)));
        else it.inner.scale.setScalar(1 + bump * 0.05);
        it.inner.position.z = it.front ? bump * 0.08 : 0;
      } else {
        it.inner.scale.setScalar(Math.max(0.001, 0.35 + 0.65 * smooth(range(t, 0, 0.6))));
        it.inner.position.z = 0;
      }
      const flash = p > 0 && p < 1 ? 1 - p : 0;
      const landing = t > 0 && t < 1 ? Math.sin(Math.PI * t) : 0;
      // only the cabinet boxes are drafted (not every door), and each outline fades once its piece lands
      const storyLine = draw > 0 && !it.front ? bp * 0.85 * (1 - smooth(range(t, 0.3, 1))) : 0;
      it.lmat.opacity = Math.max(storyLine, flash);
      it.lmat.color.copy(LINE).lerp(WHITE, Math.max(landing, flash));
      it.line.visible = it.lmat.opacity > 0.01;
    });

    // pendants drop in, then the lights switch on in the reveal
    const fxT = range(P, 0.83, 0.9);
    pendants.g.position.y = (1 - easeOutBack(fxT)) * 1.6;
    pendants.g.visible = fxT > 0;
    const [, hwMat] = lib.resolve("hw", c);
    pendants.shades.forEach((m) => {
      if (m.material !== hwMat && (!scanning || sweepX > m.position.x)) m.material = hwMat;
    });
    lib.fixed.bulb.emissiveIntensity = 2.2 * (1 - bp);

    // camera along the keyframes
    let a = keys[0];
    let b = keys[keys.length - 1];
    for (let j = 0; j < keys.length - 1; j++) {
      if (P >= keys[j][0] && P <= keys[j + 1][0]) {
        a = keys[j];
        b = keys[j + 1];
        break;
      }
    }
    const u = smooth(range(P, a[0], b[0]));
    camPos.set(...a[1]).lerp(tmpV.set(...b[1]), u);
    camTgt.set(...a[2]).lerp(tmpV.set(...b[2]), u);
    if (portrait) {
      // phones: pull back along the view direction so the whole room fits
      camPos.sub(camTgt).multiplyScalar(1.45 + 0.55 * (1 - smooth(range(P, 0.1, 0.22)))).add(camTgt);
    }
    // studio view: the finished kitchen framed beside the controls, drag to orbit
    const B = smooth(range(E, STORY_END, STORY_END + 0.05));
    if (B > 0) {
      const y = yaw.current ?? 0;
      camYaw.current += (y - camYaw.current) * 0.1;
      if (Math.abs(y - camYaw.current) > 0.001) busy = true;
      const aspect = size.width / Math.max(1, size.height);
      const k = Math.min(2.0, Math.max(0.95, 1.5 / aspect));
      bTgt.set(-0.5, 1.0, 1.25);
      tmpV.set(3.3, 1.55, 5.3).applyAxisAngle(THREE.Object3D.DEFAULT_UP, camYaw.current).multiplyScalar(aspect < 0.9 ? k * 0.92 : k);
      if (aspect >= 0.9) {
        // desktops: controls sit on the left, so slide the kitchen right
        rightV.copy(tmpV).cross(THREE.Object3D.DEFAULT_UP).normalize();
        bTgt.addScaledVector(rightV, 1.45 * k);
      }
      bPos.copy(bTgt).add(tmpV);
      camPos.lerp(bPos, B);
      camTgt.lerp(bTgt, B);
    }
    camera.position.copy(camPos);
    camera.lookAt(camTgt);
    // phones: the options sheet covers the bottom of the screen, so shift the picture up
    // (the room is centred in the space above the sheet instead of behind it)
    const shift = size.width / Math.max(1, size.height) < 0.9 ? SHEET * B : 0;
    if (Math.abs(shift - lastShift.current) > 0.0005) {
      lastShift.current = shift;
      const cam = camera as THREE.PerspectiveCamera;
      if (shift > 0) cam.setViewOffset(size.width, size.height * (1 + shift), 0, size.height * shift, size.width, size.height);
      else cam.clearViewOffset();
      cam.updateProjectionMatrix();
    }
    if (busy) invalidate();
  });

  return (
    <group ref={root}>
      <hemisphereLight ref={hemi} args={["#f4f8ff", "#3a4a63", 0.8]} />
      <directionalLight ref={sun} position={[-3, 6, 5]} intensity={1.6} color="#fff2df" />
      <directionalLight position={[4, 3, 6]} intensity={0.6} color="#dfe9ff" />
      <pointLight ref={light} position={[-0.7, 1.7, 2.1]} distance={5} intensity={0} color="#ffcf8a" />
      <primitive object={grid} />
      <primitive object={shell.g} />
      <primitive object={shell.outline} />
      <primitive object={shell.dim} />
      <primitive object={shell.isl} />
      {oldInst.map((o) => (
        <group key={`o${o.i}`}>
          <primitive object={o.mesh} />
          <primitive object={o.line} />
        </group>
      ))}
      {items.map((it, i) => (
        <primitive key={`n${i}`} object={it.root} />
      ))}
      <primitive object={pendants.g} />
      <primitive object={sweep.beam} />
      <primitive object={sweep.sparks} />
      <primitive object={warm} />
      <primitive object={dust.pts} />
      <primitive object={scan.g} />
    </group>
  );
}

export default function BlueprintScene({
  progress,
  high,
  active,
  config,
  yaw,
  onReady,
  room,
}: {
  room: RoomId;
  progress: ProgressRef;
  high: boolean;
  active: boolean;
  config: StudioConfig;
  yaw: React.RefObject<number>;
  onReady: () => void;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const portrait = typeof window !== "undefined" && window.innerWidth / window.innerHeight < 0.8;
  return (
    <div ref={wrap} className="absolute inset-0" aria-hidden="true">
      <Canvas
        frameloop={active ? "demand" : "never"}
        dpr={[1, high ? 1.75 : 1.5]}
        camera={{ fov: portrait ? 52 : 40, near: 0.1, far: 60, position: [0, 9, 1.6] }}
        gl={{ antialias: true, powerPreference: high ? "high-performance" : "default" }}
        onCreated={({ gl, scene }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          scene.background = BP.clone();
          scene.fog = new THREE.Fog(BP.clone(), 12, 26);
        }}
      >
        <ScrollInvalidator />
        <Story key={room} room={room} progress={progress} portrait={portrait} config={config} yaw={yaw} onReady={onReady} />
      </Canvas>
    </div>
  );
}

/** Ask for a frame whenever the page scrolls (the story reads the progress ref). */
function ScrollInvalidator() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const on = () => invalidate();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, [invalidate]);
  return null;
}
