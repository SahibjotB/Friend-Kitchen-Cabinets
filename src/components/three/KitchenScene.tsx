"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import type { HotspotId } from "@/data/hotspots";
import { makeWoodTexture } from "./textures";

/*
 * A procedural L-wall kitchen: no model download.
 * Units are metres. Back wall at z = -0.32, left wall at x = -2.72.
 */

const BASE_H = 0.87;
const TOE = 0.1;
const COUNTER_Y = 0.89;
const UP_Y0 = 1.45;
const UP_Y1 = 2.25;

type Mats = ReturnType<typeof useMaterials>;

function useMaterials() {
  return useMemo(() => {
    const oak = makeWoodTexture();
    oak.repeat.set(1, 1);
    const floorTex = makeWoodTexture("#d8c7ad", "#b39a78", 256, 512);
    floorTex.repeat.set(6, 3);
    floorTex.rotation = Math.PI / 2;
    return {
      graphite: new THREE.MeshStandardMaterial({ color: "#555b61", roughness: 0.82 }),
      graphiteDark: new THREE.MeshStandardMaterial({ color: "#3c4146", roughness: 0.9 }),
      oak: new THREE.MeshStandardMaterial({ map: oak, roughness: 0.62, color: "#ffffff" }),
      carcass: new THREE.MeshStandardMaterial({ color: "#efe9df", roughness: 0.7 }),
      counter: new THREE.MeshStandardMaterial({ color: "#f3f1ec", roughness: 0.22 }),
      brass: new THREE.MeshStandardMaterial({ color: "#c9a45c", roughness: 0.3, metalness: 1 }),
      steel: new THREE.MeshStandardMaterial({ color: "#a9adb1", roughness: 0.35, metalness: 0.9 }),
      black: new THREE.MeshStandardMaterial({ color: "#1d1f22", roughness: 0.3 }),
      wall: new THREE.MeshStandardMaterial({ color: "#ece6dc", roughness: 0.95 }),
      splash: new THREE.MeshStandardMaterial({ color: "#cdd2cb", roughness: 0.45 }),
      floor: new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.75 }),
      white: new THREE.MeshStandardMaterial({ color: "#fbfaf7", roughness: 0.4 }),
      window: new THREE.MeshBasicMaterial({ color: "#fff6e6" }),
      plant: new THREE.MeshStandardMaterial({ color: "#6f8a5e", roughness: 0.8 }),
      bulb: new THREE.MeshBasicMaterial({ color: "#ffe2b0" }),
    };
  }, []);
}

/** Smoothly moves a value toward its target; keeps rendering until settled. */
function useOpenAmount(open: boolean, speed = 5) {
  const v = useRef(0);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => invalidate(), [open, invalidate]);
  useFrame((_, dt) => {
    const target = open ? 1 : 0;
    const next = THREE.MathUtils.damp(v.current, target, speed, Math.min(dt, 0.05));
    v.current = Math.abs(next - target) < 0.001 ? target : next;
    if (v.current !== target) invalidate();
  });
  return v;
}

function Box({
  size,
  position,
  material,
  cast = true,
}: {
  size: [number, number, number];
  position: [number, number, number];
  material: THREE.Material;
  cast?: boolean;
}) {
  return (
    <mesh position={position} material={material} castShadow={cast} receiveShadow>
      <boxGeometry args={size} />
    </mesh>
  );
}

function Handle({ position, vertical = false, length = 0.16, m }: { position: [number, number, number]; vertical?: boolean; length?: number; m: Mats }) {
  return (
    <mesh position={position} rotation={vertical ? [0, 0, 0] : [0, 0, Math.PI / 2]} material={m.brass}>
      <cylinderGeometry args={[0.007, 0.007, length, 8]} />
    </mesh>
  );
}

/** Shaker-style door: slab + inset panel. Built facing +z, origin at its centre. */
function Door({ w, h, m, mat }: { w: number; h: number; m: Mats; mat: THREE.Material }) {
  return (
    <group>
      <Box size={[w - 0.006, h - 0.006, 0.02]} position={[0, 0, 0]} material={mat} />
      <Box size={[w - 0.12, h - 0.12, 0.004]} position={[0, 0, 0.011]} material={mat === m.oak ? m.oak : m.graphiteDark} cast={false} />
    </group>
  );
}

function BaseRun({ m, open }: { m: Mats; open: Record<HotspotId, boolean> }) {
  const drawers = useRef<THREE.Group[]>([]);
  const corner = useRef<THREE.Group>(null);
  const cornerShelf = useRef<THREE.Group>(null);
  const dOpen = useOpenAmount(open.drawers);
  const cOpen = useOpenAmount(open.corner, 4);

  useFrame(() => {
    drawers.current.forEach((g, i) => {
      if (g) g.position.z = 0.31 + dOpen.current * (0.42 - i * 0.07);
    });
    if (corner.current) corner.current.rotation.y = -cOpen.current * 1.75;
    if (cornerShelf.current) {
      cornerShelf.current.position.z = -0.02 + cOpen.current * 0.5;
      cornerShelf.current.position.x = cOpen.current * 0.08;
    }
  });

  return (
    <group>
      {/* carcass + toe kick */}
      <Box size={[3.6, BASE_H - TOE, 0.58]} position={[-0.9, TOE + (BASE_H - TOE) / 2, -0.02]} material={m.carcass} />
      <Box size={[3.6, TOE, 0.52]} position={[-0.9, TOE / 2, -0.05]} material={m.black} cast={false} />
      {/* counter */}
      <Box size={[3.64, 0.04, 0.66]} position={[-0.9, COUNTER_Y, 0.0]} material={m.counter} />

      {/* corner unit with swing-out shelves (x = -2.4) */}
      <group position={[-2.1 - 0.003, TOE + (BASE_H - TOE) / 2, 0.3]}>
        <group ref={corner}>
          <group position={[-0.3, 0, 0.01]}>
            <Door w={0.6} h={BASE_H - TOE - 0.02} m={m} mat={m.graphite} />
            <Handle position={[-0.24, 0.25, 0.03]} vertical m={m} />
          </group>
        </group>
      </group>
      <group ref={cornerShelf} position={[-2.4, 0, -0.02]}>
        {[0.3, 0.62].map((y) => (
          <group key={y} position={[0, y, 0]}>
            <mesh material={m.white} castShadow>
              <cylinderGeometry args={[0.25, 0.25, 0.02, 24, 1, false, 0, Math.PI]} />
            </mesh>
            <mesh position={[0, 0.07, 0.1]} material={m.steel}>
              <cylinderGeometry args={[0.08, 0.08, 0.12, 16]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* sink unit doors (x = -1.8) and (x = -1.2) */}
      {[-1.8, -1.2].map((x) => (
        <group key={x} position={[x, TOE + (BASE_H - TOE) / 2, 0.31]}>
          <Door w={0.6} h={BASE_H - TOE - 0.02} m={m} mat={m.graphite} />
          <Handle position={[x === -1.8 ? 0.24 : -0.24, 0.25, 0.02]} vertical m={m} />
        </group>
      ))}

      {/* drawer stack that opens (x = -0.6) */}
      {[0, 1, 2].map((i) => {
        const h = [0.2, 0.26, 0.29][i];
        const y = [0.71, 0.475, 0.2][i] + 0.0;
        return (
          <group key={i} position={[-0.6, y, 0.31]} ref={(g) => { if (g) drawers.current[i] = g; }}>
            <Box size={[0.594, h, 0.02]} position={[0, 0, 0]} material={m.graphite} />
            <Handle position={[0, h / 2 - 0.05, 0.02]} m={m} length={0.3} />
            {/* drawer box + pegboard dividers */}
            <Box size={[0.52, h - 0.06, 0.012]} position={[0, -0.01, -0.5]} material={m.carcass} cast={false} />
            <Box size={[0.012, h - 0.06, 0.5]} position={[-0.26, -0.01, -0.25]} material={m.carcass} cast={false} />
            <Box size={[0.012, h - 0.06, 0.5]} position={[0.26, -0.01, -0.25]} material={m.carcass} cast={false} />
            <Box size={[0.52, 0.012, 0.5]} position={[0, -h / 2 + 0.03, -0.25]} material={m.oak} cast={false} />
            {i > 0 && (
              <>
                <mesh position={[-0.12, -h / 2 + 0.09, -0.2]} material={m.steel}>
                  <cylinderGeometry args={[0.1, 0.09, 0.11, 18]} />
                </mesh>
                <mesh position={[0.14, -h / 2 + 0.07, -0.25]} material={m.white}>
                  <cylinderGeometry args={[0.11, 0.11, 0.06, 18]} />
                </mesh>
              </>
            )}
          </group>
        );
      })}

      {/* range unit (x = 0) and drawers (x = 0.6) */}
      <group position={[0, TOE + (BASE_H - TOE) / 2, 0.31]}>
        <Door w={0.6} h={BASE_H - TOE - 0.02} m={m} mat={m.graphite} />
        <Handle position={[0, 0.28, 0.02]} m={m} length={0.4} />
      </group>
      {[0.71, 0.475, 0.2].map((y, i) => (
        <group key={y} position={[0.6, y, 0.31]}>
          <Box size={[0.594, [0.2, 0.26, 0.29][i], 0.02]} position={[0, 0, 0]} material={m.graphite} />
          <Handle position={[0, [0.2, 0.26, 0.29][i] / 2 - 0.05, 0.02]} m={m} length={0.3} />
        </group>
      ))}

      {/* cooktop + sink + faucet */}
      <Box size={[0.56, 0.008, 0.48]} position={[0, COUNTER_Y + 0.024, 0]} material={m.black} cast={false} />
      <Box size={[0.5, 0.006, 0.4]} position={[-1.5, COUNTER_Y + 0.022, 0.02]} material={m.steel} cast={false} />
      <mesh position={[-1.5, COUNTER_Y + 0.17, -0.22]} material={m.brass}>
        <cylinderGeometry args={[0.014, 0.018, 0.3, 10]} />
      </mesh>
      <mesh position={[-1.5, COUNTER_Y + 0.31, -0.14]} rotation={[Math.PI / 2, 0, 0]} material={m.brass}>
        <cylinderGeometry args={[0.012, 0.012, 0.17, 10]} />
      </mesh>
    </group>
  );
}

function Uppers({ m, open }: { m: Mats; open: boolean }) {
  const door = useRef<THREE.Group>(null);
  const v = useOpenAmount(open, 4);
  useFrame(() => {
    if (door.current) door.current.rotation.y = -v.current * 1.9;
  });
  const h = UP_Y1 - UP_Y0;
  const y = UP_Y0 + h / 2;
  const centres = [-2.4, -1.8, -0.6, 0, 0.6];
  return (
    <group>
      <Box size={[3.6, h, 0.33]} position={[-0.9, y, -0.15]} material={m.carcass} />
      {centres.map((x) => (
        <group key={x} position={[x, y, 0.03]}>
          <Door w={0.6} h={h - 0.01} m={m} mat={m.oak} />
          <Handle position={[x < -1 ? 0.24 : -0.24, -h / 2 + 0.1, 0.02]} vertical m={m} length={0.12} />
        </group>
      ))}
      {/* interior of opening cabinet: shelf, plates, cups, hinge plates */}
      <group position={[-1.2, y, -0.12]}>
        <Box size={[0.56, 0.015, 0.28]} position={[0, 0.02, 0]} material={m.white} cast={false} />
        {[-0.16, -0.12, -0.08].map((x) => (
          <mesh key={x} position={[x + 0.05, -0.21, 0.0]} rotation={[0, 0, Math.PI / 2]} material={m.white}>
            <cylinderGeometry args={[0.12, 0.12, 0.012, 24]} />
          </mesh>
        ))}
        {[0.08, 0.18].map((x) => (
          <mesh key={x} position={[x, 0.08, 0.02]} material={m.white}>
            <cylinderGeometry args={[0.04, 0.035, 0.1, 14]} />
          </mesh>
        ))}
        <Box size={[0.02, 0.06, 0.05]} position={[-0.27, 0.25, 0.1]} material={m.steel} cast={false} />
        <Box size={[0.02, 0.06, 0.05]} position={[-0.27, -0.25, 0.1]} material={m.steel} cast={false} />
      </group>
      {/* the hinged door: pivots on its left edge */}
      <group position={[-1.5, y, 0.03]}>
        <group ref={door}>
          <group position={[0.3, 0, 0]}>
            <Door w={0.6} h={h - 0.01} m={m} mat={m.oak} />
            <Handle position={[0.24, -h / 2 + 0.1, 0.02]} vertical m={m} length={0.12} />
          </group>
        </group>
      </group>
      {/* under-cabinet light strip */}
      <Box size={[3.5, 0.01, 0.03]} position={[-0.9, UP_Y0 - 0.006, 0.0]} material={m.bulb} cast={false} />
    </group>
  );
}

function Pantry({ m, open }: { m: Mats; open: boolean }) {
  const pull = useRef<THREE.Group>(null);
  const v = useOpenAmount(open, 3.5);
  useFrame(() => {
    if (pull.current) pull.current.position.z = v.current * 0.55;
  });
  const H = 2.25;
  return (
    <group position={[1.2, 0, 0]}>
      <Box size={[0.6, H - TOE, 0.6]} position={[0, TOE + (H - TOE) / 2, -0.02]} material={m.carcass} />
      <Box size={[0.56, TOE, 0.52]} position={[0, TOE / 2, -0.05]} material={m.black} cast={false} />
      <group ref={pull}>
        <group position={[0, TOE + (H - TOE) / 2, 0.29]}>
          <Door w={0.6} h={H - TOE - 0.01} m={m} mat={m.oak} />
          <Handle position={[0, 0, 0.03]} vertical m={m} length={0.6} />
        </group>
        {[0.35, 0.75, 1.15, 1.55, 1.92].map((y, i) => (
          <group key={y} position={[0, y, -0.02]}>
            <Box size={[0.012, 0.012, 0.56]} position={[-0.25, 0, 0]} material={m.steel} cast={false} />
            <Box size={[0.012, 0.012, 0.56]} position={[0.25, 0, 0]} material={m.steel} cast={false} />
            <Box size={[0.48, 0.012, 0.56]} position={[0, -0.04, 0]} material={m.white} cast={false} />
            <mesh position={[-0.1, 0.04, i % 2 ? 0.12 : -0.1]} material={i % 2 ? m.plant : m.oak}>
              <cylinderGeometry args={[0.05, 0.05, 0.15, 12]} />
            </mesh>
            <Box size={[0.12, 0.18, 0.08]} position={[0.12, 0.05, 0.05]} material={i % 2 ? m.white : m.splash} cast={false} />
          </group>
        ))}
      </group>
    </group>
  );
}

function Room({ m }: { m: Mats }) {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.5, 0, 2]} material={m.floor} receiveShadow>
        <planeGeometry args={[12, 8]} />
      </mesh>
      <mesh position={[0.5, 1.5, -0.33]} material={m.wall} receiveShadow>
        <planeGeometry args={[12, 3]} />
      </mesh>
      <mesh position={[-2.73, 1.5, 2]} rotation={[0, Math.PI / 2, 0]} material={m.wall} receiveShadow>
        <planeGeometry args={[4.8, 3]} />
      </mesh>
      {/* window on the left wall */}
      <mesh position={[-2.72, 1.55, 1.35]} rotation={[0, Math.PI / 2, 0]} material={m.window}>
        <planeGeometry args={[1.3, 1.25]} />
      </mesh>
      <Box size={[0.05, 0.05, 1.4]} position={[-2.7, 0.92, 1.35]} material={m.oak} />
      {/* backsplash */}
      <Box size={[3.62, UP_Y0 - COUNTER_Y - 0.02, 0.01]} position={[-0.9, (UP_Y0 + COUNTER_Y) / 2, -0.315]} material={m.splash} cast={false} />
      {/* open shelf right of pantry */}
      <Box size={[1.1, 0.04, 0.24]} position={[2.15, 1.25, -0.2]} material={m.oak} />
      <mesh position={[1.85, 1.38, -0.2]} material={m.white} castShadow>
        <cylinderGeometry args={[0.07, 0.06, 0.22, 16]} />
      </mesh>
      <mesh position={[1.85, 1.55, -0.2]} material={m.plant} castShadow>
        <sphereGeometry args={[0.12, 16, 12]} />
      </mesh>
      <Box size={[0.32, 0.22, 0.03]} position={[2.35, 1.38, -0.28]} material={m.graphite} />
    </group>
  );
}

function Pendants({ m }: { m: Mats }) {
  return (
    <group>
      {[-1.3, -0.3].map((x) => (
        <group key={x} position={[x, 0, 1.3]}>
          <mesh position={[0, 2.55, 0]} material={m.black}>
            <cylinderGeometry args={[0.004, 0.004, 0.7, 6]} />
          </mesh>
          <mesh position={[0, 2.15, 0]} material={m.black}>
            <coneGeometry args={[0.14, 0.16, 20, 1, true]} />
          </mesh>
          <mesh position={[0, 2.09, 0]} material={m.bulb}>
            <sphereGeometry args={[0.05, 12, 10]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Island({ m }: { m: Mats }) {
  return (
    <group position={[-0.8, 0, 1.45]}>
      <Box size={[1.5, BASE_H - TOE, 0.7]} position={[0, TOE + (BASE_H - TOE) / 2, 0]} material={m.oak} />
      <Box size={[1.44, TOE, 0.62]} position={[0, TOE / 2, 0]} material={m.black} cast={false} />
      <Box size={[1.62, 0.04, 0.86]} position={[0, COUNTER_Y, 0.06]} material={m.counter} />
      <mesh position={[-0.35, COUNTER_Y + 0.08, 0.05]} material={m.white} castShadow>
        <cylinderGeometry args={[0.13, 0.08, 0.12, 20]} />
      </mesh>
    </group>
  );
}

export type SceneProps = {
  open: Record<HotspotId, boolean>;
  showIsland: boolean;
};

export default function KitchenScene({ open, showIsland }: SceneProps) {
  const m = useMaterials();
  useEffect(() => () => Object.values(m).forEach((mat) => mat.dispose()), [m]);
  return (
    <group>
      <Room m={m} />
      <BaseRun m={m} open={open} />
      <Uppers m={m} open={open.hinges} />
      <Pantry m={m} open={open.pantry} />
      {showIsland && <Island m={m} />}
      {showIsland && <Pendants m={m} />}
    </group>
  );
}
