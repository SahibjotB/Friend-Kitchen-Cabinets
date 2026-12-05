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

/* Story timeline (fractions of the section's scroll). Keep in sync with BuildStory captions. */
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
const OLD: Piece[] = [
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

// New kitchen. `order` (0..1) sets when it lands during the build; `from` is the fly-in offset.
const NEW: Piece[] = [
  // carcasses
  ...[-2.2, -1.6, -1.0, -0.4, 0.2].map((x, i) => ({ s: [0.58, 0.82, 0.58] as V3, p: [x, 0.47, 0.31] as V3, mat: "carcass", order: 0.02 + i * 0.04, from: [0, -1.4, 0] as V3 })),
  { s: [2.98, 0.08, 0.6], p: [-1.0, 0.04, 0.3], mat: "toeKick", order: 0, from: [0, -0.6, 0] },
  // navy drawer fronts (3 per base)
  ...[-2.2, -1.6, -1.0, -0.4, 0.2].flatMap((x, i) =>
    [0.25, 0.53, 0.77].map((y, j) => ({
      s: [0.57, j === 2 ? 0.18 : 0.27, 0.025] as V3,
      p: [x, y, 0.615] as V3,
      mat: "navy",
      order: 0.22 + i * 0.035 + j * 0.012,
      from: [0, 0, 1.1] as V3,
    })),
  ),
  // quartz counter
  { s: [3.1, 0.04, 0.66], p: [-0.95, 0.9, 0.33], mat: "quartz", order: 0.46, from: [0, 1.6, 0] },
  // white uppers to the ceiling
  ...[-2.2, -1.6, -1.0, -0.4, 0.2].map((x, i) => ({ s: [0.58, 1.05, 0.36] as V3, p: [x, 2.05, 0.19] as V3, mat: "white", order: 0.5 + i * 0.035, from: [0, 1.4, 0] as V3 })),
  // range hood
  { s: [0.62, 0.5, 0.42], p: [-1.0, 1.72, 0.25], mat: "white", order: 0.62, from: [0, 1.2, 0] },
  // tall pantry tower (oak)
  { s: [0.9, 2.55, 0.62], p: [0.98, 1.28, 0.32], mat: "oak", order: 0.66, from: [1.4, 0, 0] },
  { s: [0.86, 2.48, 0.02], p: [0.98, 1.28, 0.64], mat: "oakDoor", order: 0.72, from: [0, 0, 1.2] },
  // fridge panel
  { s: [0.9, 2.1, 0.66], p: [1.95, 1.05, 0.34], mat: "steel", order: 0.7, from: [1.6, 0, 0] },
  // island
  { s: [2.0, 0.86, 0.9], p: [-0.7, 0.45, 2.05], mat: "navy", order: 0.76, from: [0, -1.4, 0] },
  { s: [2.25, 0.05, 1.05], p: [-0.7, 0.905, 2.05], mat: "quartz", order: 0.84, from: [0, 1.5, 0] },
  { s: [0.05, 0.9, 1.05], p: [-1.8, 0.45, 2.05], mat: "quartz", order: 0.86, from: [-1.2, 0, 0] },
  // backsplash
  { s: [3.1, 0.6, 0.015], p: [-0.95, 1.21, 0.012], mat: "tile", order: 0.9, from: [0, 0, 0.8] },
];

const PULLS: V3[] = [-2.2, -1.6, -1.0, -0.4, 0.2].flatMap((x) => [0.31, 0.6, 0.81].map((y) => [x, y, 0.635] as V3));
const PENDANTS: V3[] = [[-1.3, 1.95, 2.05], [-0.7, 1.95, 2.05], [-0.1, 1.95, 2.05]];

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
function Story({ progress, portrait }: { progress: ProgressRef; portrait: boolean }) {
  const mats = useMaterials();
  const oldInst = usePieces(OLD, mats);
  const newInst = usePieces(NEW, mats);
  const root = useRef<THREE.Group>(null);
  const eased = useRef(-1);
  const { invalidate, scene, camera } = useThree();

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
      new THREE.EdgesGeometry(new THREE.PlaneGeometry(2.25, 1.05)),
      new THREE.LineDashedMaterial({ color: LINE, dashSize: 0.08, gapSize: 0.06, transparent: true }),
    );
    isl.rotation.x = -Math.PI / 2;
    isl.position.set(-0.7, 0.005, 2.05);
    isl.computeLineDistances();
    return { g, wallMat, floorMat, outline, dim, isl };
  }, [mats]);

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
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 3.2), new THREE.MeshBasicMaterial({ color: "#7fc4ff", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    const g = new THREE.Group();
    g.add(mesh, glow);
    return { g, m, gm: glow.material as THREE.MeshBasicMaterial };
  }, []);

  // pendants + pulls
  const fixtures = useMemo(() => {
    const g = new THREE.Group();
    const glowMat = new THREE.MeshStandardMaterial({ color: "#fff3dc", emissive: "#ffcf8a", emissiveIntensity: 0, transparent: true });
    const shadeMat = mats.brass.clone();
    PENDANTS.forEach((p) => {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.75, 6), shadeMat);
      cord.position.set(p[0], p[1] + 0.4, p[2]);
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.17, 24, 1, true), shadeMat);
      shade.position.set(...p);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), glowMat);
      bulb.position.set(p[0], p[1] - 0.06, p[2]);
      g.add(cord, shade, bulb);
    });
    const pullMat = mats.brass.clone();
    const pullGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.24, 6);
    pullGeo.rotateZ(Math.PI / 2);
    const pulls = new THREE.InstancedMesh(pullGeo, pullMat, PULLS.length);
    const m4 = new THREE.Matrix4();
    PULLS.forEach((p, i) => pulls.setMatrixAt(i, m4.makeTranslation(...p)));
    g.add(pulls);
    return { g, glowMat, shadeMat, pullMat };
  }, [mats]);

  const light = useRef<THREE.PointLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const tmpCol = useMemo(() => new THREE.Color(), []);
  const camPos = useMemo(() => new THREE.Vector3(), []);
  const camTgt = useMemo(() => new THREE.Vector3(), []);
  const tmpV = useMemo(() => new THREE.Vector3(), []);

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
    const target = progress.current ?? 0;
    if (eased.current < 0) eased.current = target;
    eased.current += (target - eased.current) * Math.min(1, dt * 7);
    if (Math.abs(target - eased.current) > 0.0004) invalidate();
    else eased.current = target;
    const P = eased.current;

    // blueprint ↔ finished
    const bp = 1 - smooth(range(P, 0.86, 0.97));
    tmpCol.copy(WARM).lerp(BP, bp);
    (scene.background as THREE.Color).copy(tmpCol);
    if (scene.fog) (scene.fog as THREE.Fog).color.copy(tmpCol);
    (grid.material as THREE.LineBasicMaterial).opacity = 0.5 * bp;
    grid.visible = bp > 0.01;
    if (hemi.current) hemi.current.intensity = 0.7 + 0.9 * (1 - bp);
    if (sun.current) sun.current.intensity = 1.4 + 1.2 * (1 - bp);
    if (light.current) light.current.intensity = 2.2 * (1 - bp);

    // room shell
    const shellSolid = smooth(range(P, 0.14, 0.22)) * (1 - 0.75 * smooth(range(P, 0.44, 0.52))) + 0.75 * smooth(range(P, 0.86, 0.96));
    shell.wallMat.opacity = Math.min(1, shellSolid) * 0.95;
    shell.floorMat.opacity = Math.min(1, shellSolid);
    shell.g.visible = shellSolid > 0.01;
    const outline = (0.35 + 0.65 * smooth(range(P, 0.0, 0.05))) * bp;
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
    scan.m.opacity = scanOn * 0.95;
    scan.gm.opacity = scanOn * 0.18;
    scan.g.position.set(-2.6 + sc * 5.2, 1.35, 0.6);
    scan.g.visible = scanOn > 0.01;

    // new kitchen: lines drafted by the scan, then each piece flies in and lands
    newInst.forEach(({ mesh, mat, line, lmat, piece, i }) => {
      const o = piece.order ?? 0;
      const xNorm = (piece.p[0] + 2.6) / 5.2;
      const draw = range(sc, xNorm - 0.12, xNorm + 0.05);
      lmat.dashSize = draw;
      const start = PHASES.build[0] + o * (PHASES.build[1] - PHASES.build[0] - 0.05);
      const t = range(P, start, start + 0.05);
      const k = easeOutBack(t);
      const f = piece.from ?? [0, 1, 0];
      mesh.position.set(piece.p[0] + f[0] * (1 - k), piece.p[1] + f[1] * (1 - k), piece.p[2] + f[2] * (1 - k));
      mesh.rotation.set((1 - k) * (rand(i, 11) - 0.5) * 0.8, (1 - k) * (rand(i, 12) - 0.5) * 0.8, 0);
      mat.opacity = smooth(range(t, 0, 0.5));
      mesh.visible = mat.opacity > 0.01;
      line.visible = draw > 0 && bp > 0.01;
      lmat.opacity = bp * (1 - 0.65 * mat.opacity);
      // landing flash on the outline
      lmat.color.copy(LINE).lerp(tmpCol.set("#ffffff"), t > 0 && t < 1 ? Math.sin(Math.PI * t) : 0);
    });

    // fixtures arrive last, lights switch on in the reveal
    const fx = smooth(range(P, 0.83, 0.9));
    fixtures.shadeMat.opacity = fx;
    fixtures.pullMat.opacity = smooth(range(P, 0.74, 0.82));
    fixtures.glowMat.opacity = fx;
    fixtures.glowMat.emissiveIntensity = 2.2 * (1 - bp);
    fixtures.g.visible = fx > 0.01 || fixtures.pullMat.opacity > 0.01;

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
    camera.position.copy(camPos);
    camera.lookAt(camTgt);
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
      {newInst.map((o) => (
        <group key={`n${o.i}`}>
          <primitive object={o.mesh} />
          <primitive object={o.line} />
        </group>
      ))}
      <primitive object={dust.pts} />
      <primitive object={scan.g} />
      <primitive object={fixtures.g} />
    </group>
  );
}

export default function BlueprintScene({ progress, high, active }: { progress: ProgressRef; high: boolean; active: boolean }) {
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
        <Story progress={progress} portrait={portrait} />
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
