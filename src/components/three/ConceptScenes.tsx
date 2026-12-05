"use client";

/*
 * Procedural 3D "design concept" scenes used to render portfolio images for
 * categories that don't have real project photos yet. Rendered to JPG via
 * /concept-render?scene=... (development only). Not shipped to visitors as 3D.
 */
import { useMemo } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { makeWoodTexture } from "./textures";

type V3 = [number, number, number];

function useMats() {
  return useMemo(() => {
    const oak = makeWoodTexture();
    const floor = makeWoodTexture("#d8c7ad", "#b39a78", 256, 512);
    floor.repeat.set(6, 3);
    floor.rotation = Math.PI / 2;
    const m = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
    return {
      oak: m({ map: oak, roughness: 0.6 }),
      graphite: m({ color: "#555b61", roughness: 0.8 }),
      navy: m({ color: "#26324a", roughness: 0.7 }),
      white: m({ color: "#f7f5f0", roughness: 0.5 }),
      quartz: m({ color: "#f3f1ec", roughness: 0.2 }),
      wall: m({ color: "#ece6dc", roughness: 0.95 }),
      sage: m({ color: "#c3cbc1", roughness: 0.5 }),
      floor: m({ map: floor, roughness: 0.75 }),
      brass: m({ color: "#c9a45c", roughness: 0.3, metalness: 1 }),
      black: m({ color: "#1d1f22", roughness: 0.35 }),
      glow: new THREE.MeshBasicMaterial({ color: "#ffe9c4" }),
      screen: m({ color: "#0d0f12", roughness: 0.15 }),
      book1: m({ color: "#8a5a3c", roughness: 0.8 }),
      book2: m({ color: "#7f8f7a", roughness: 0.8 }),
      book3: m({ color: "#c8b79a", roughness: 0.8 }),
      plant: m({ color: "#6f8a5e", roughness: 0.8 }),
      fabric: m({ color: "#b9ae9c", roughness: 1 }),
      mirror: m({ color: "#dfe6ea", roughness: 0.05, metalness: 0.9 }),
    };
  }, []);
}
type M = ReturnType<typeof useMats>;

const B = ({ s, p, m, r }: { s: V3; p: V3; m: THREE.Material; r?: V3 }) => (
  <mesh position={p} rotation={r} material={m} castShadow receiveShadow>
    <boxGeometry args={s} />
  </mesh>
);
const Cyl = ({ a, p, m, r }: { a: [number, number, number, number?]; p: V3; m: THREE.Material; r?: V3 }) => (
  <mesh position={p} rotation={r} material={m} castShadow>
    <cylinderGeometry args={[a[0], a[1], a[2], a[3] ?? 20]} />
  </mesh>
);
const Pull = ({ p, m, len = 0.16, vertical = false }: { p: V3; m: M; len?: number; vertical?: boolean }) => (
  <Cyl a={[0.007, 0.007, len, 8]} p={p} m={m.brass} r={vertical ? [0, 0, 0] : [0, 0, Math.PI / 2]} />
);

function Room({ m, wall = "wall" }: { m: M; wall?: "wall" | "sage" }) {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]} material={m.floor} receiveShadow>
        <planeGeometry args={[12, 8]} />
      </mesh>
      <mesh position={[0, 1.6, -0.01]} material={m[wall]} receiveShadow>
        <planeGeometry args={[12, 3.2]} />
      </mesh>
    </group>
  );
}

/** Living-room media wall: oak towers with lit shelves, floating graphite base, bridge cabinets. */
function WallUnit({ m }: { m: M }) {
  const books = (x: number, y: number) =>
    [0, 1, 2, 3, 4].map((i) => (
      <B key={i} s={[0.035, 0.22 + (i % 3) * 0.03, 0.2]} p={[x + i * 0.045, y + 0.12, 0.2]} m={[m.book1, m.book2, m.book3][i % 3]} />
    ));
  return (
    <group>
      <Room m={m} />
      {/* towers */}
      {[-1.5, 1.5].map((x) => (
        <group key={x}>
          {/* open oak shell: sides, back, top, lit shelves */}
          <B s={[0.03, 2.4, 0.4]} p={[x - 0.335, 1.2, 0.2]} m={m.oak} />
          <B s={[0.03, 2.4, 0.4]} p={[x + 0.335, 1.2, 0.2]} m={m.oak} />
          <B s={[0.7, 2.4, 0.02]} p={[x, 1.2, 0.01]} m={m.oak} />
          <B s={[0.7, 0.03, 0.4]} p={[x, 2.385, 0.2]} m={m.oak} />
          {[0.72, 1.17, 1.62, 2.07].map((y) => (
            <group key={y}>
              <B s={[0.64, 0.025, 0.38]} p={[x, y, 0.2]} m={m.oak} />
              <B s={[0.6, 0.008, 0.01]} p={[x, y - 0.017, 0.37]} m={m.glow} />
            </group>
          ))}
          <B s={[0.68, 0.7, 0.02]} p={[x, 0.36, 0.41]} m={m.graphite} />
          <Pull p={[x, 0.62, 0.43]} m={m} len={0.3} />
          {books(x - 0.25, 1.17)}
          <Cyl a={[0.07, 0.05, 0.2]} p={[x + 0.12, 0.835, 0.22]} m={m.white} />
          <mesh position={[x - 0.1, 1.72, 0.22]} material={m.plant} castShadow>
            <sphereGeometry args={[0.1, 16, 12]} />
          </mesh>
        </group>
      ))}
      {/* floating base */}
      <B s={[2.3, 0.45, 0.45]} p={[0, 0.48, 0.23]} m={m.graphite} />
      {[-0.77, 0, 0.77].map((x) => (
        <group key={x}>
          <B s={[0.74, 0.43, 0.02]} p={[x, 0.48, 0.465]} m={m.graphite} />
          <Pull p={[x, 0.62, 0.48]} m={m} len={0.28} />
        </group>
      ))}
      {/* tv + backing */}
      <B s={[2.3, 1.2, 0.04]} p={[0, 1.45, 0.02]} m={m.oak} />
      <B s={[1.5, 0.85, 0.04]} p={[0, 1.4, 0.07]} m={m.screen} />
      {/* bridge */}
      <B s={[2.3, 0.4, 0.4]} p={[0, 2.2, 0.2]} m={m.graphite} />
      {[-0.58, 0, 0.58].map((x) => (
        <B key={x} s={[0.005, 0.38, 0.01]} p={[x, 2.2, 0.405]} m={m.black} />
      ))}
      <B s={[2.2, 0.01, 0.02]} p={[0, 1.99, 0.38]} m={m.glow} />
    </group>
  );
}

/** Mudroom lockers: oak cubbies, bench, hooks, shoe shelf, upper doors. */
function Mudroom({ m }: { m: M }) {
  const xs = [-1.05, -0.35, 0.35, 1.05];
  return (
    <group>
      <Room m={m} wall="sage" />
      <B s={[2.9, 2.4, 0.05]} p={[0, 1.2, 0.03]} m={m.white} />
      {/* dividers */}
      {[-1.4, -0.7, 0, 0.7, 1.4].map((x) => (
        <B key={x} s={[0.04, 2.4, 0.45]} p={[x, 1.2, 0.24]} m={m.oak} />
      ))}
      {/* bench + cushions */}
      <B s={[2.84, 0.05, 0.45]} p={[0, 0.47, 0.24]} m={m.oak} />
      {xs.map((x) => (
        <group key={x}>
          <B s={[0.62, 0.06, 0.4]} p={[x, 0.525, 0.25]} m={m.fabric} />
          {/* shoe shelf */}
          <B s={[0.66, 0.03, 0.42]} p={[x, 0.18, 0.24]} m={m.oak} />
          <B s={[0.1, 0.08, 0.26]} p={[x - 0.12, 0.24, 0.24]} m={m.black} />
          <B s={[0.1, 0.08, 0.26]} p={[x + 0.05, 0.24, 0.24]} m={m.book1} />
          {/* hooks */}
          {[-0.15, 0.15].map((dx) => (
            <Cyl key={dx} a={[0.012, 0.012, 0.08, 8]} p={[x + dx, 1.45, 0.1]} r={[Math.PI / 2, 0, 0]} m={m.brass} />
          ))}
          {/* upper door */}
          <B s={[0.66, 0.5, 0.02]} p={[x, 2.1, 0.46]} m={m.navy} />
          <Pull p={[x, 1.9, 0.48]} m={m} len={0.2} />
          <B s={[0.66, 0.03, 0.42]} p={[x, 1.83, 0.24]} m={m.oak} />
          {/* basket */}
          <B s={[0.45, 0.22, 0.3]} p={[x, 1.96, 0.25]} m={m.fabric} />
        </group>
      ))}
      {/* coat + bag */}
      <B s={[0.3, 0.55, 0.1]} p={[-1.2, 1.15, 0.16]} m={m.navy} />
      <B s={[0.26, 0.32, 0.12]} p={[0.5, 1.2, 0.17]} m={m.book1} />
    </group>
  );
}

/** Home office: graphite base cabinets, oak desktop, open shelves, monitor. */
function Office({ m }: { m: M }) {
  return (
    <group>
      <Room m={m} />
      {/* file drawers left + right */}
      {[-1.15, 1.15].map((x) => (
        <group key={x}>
          <B s={[0.6, 0.72, 0.6]} p={[x, 0.36, 0.3]} m={m.graphite} />
          {[0.56, 0.24].map((y, i) => (
            <group key={y}>
              <B s={[0.58, i ? 0.4 : 0.26, 0.02]} p={[x, y, 0.61]} m={m.graphite} />
              <Pull p={[x, y + (i ? 0.14 : 0.08), 0.63]} m={m} len={0.26} />
            </group>
          ))}
        </group>
      ))}
      {/* desktop */}
      <B s={[2.95, 0.04, 0.65]} p={[0, 0.76, 0.33]} m={m.oak} />
      {/* uppers: open shelves with lights */}
      {[1.35, 1.75].map((y) => (
        <group key={y}>
          <B s={[2.9, 0.035, 0.3]} p={[0, y, 0.15]} m={m.oak} />
          <B s={[2.8, 0.008, 0.02]} p={[0, y - 0.02, 0.28]} m={m.glow} />
        </group>
      ))}
      {[-1.2, -1.1, -1.0, 0.9, 1.0].map((x, i) => (
        <B key={x} s={[0.05, 0.25, 0.2]} p={[x, 1.49, 0.12]} m={[m.book1, m.book2, m.book3][i % 3]} />
      ))}
      <Cyl a={[0.06, 0.05, 0.18]} p={[0.3, 1.86, 0.12]} m={m.white} />
      <mesh position={[-0.5, 1.88, 0.12]} material={m.plant} castShadow>
        <sphereGeometry args={[0.1, 16, 12]} />
      </mesh>
      {/* closed upper cabinets */}
      <B s={[2.9, 0.42, 0.35]} p={[0, 2.25, 0.18]} m={m.graphite} />
      {[-0.97, 0, 0.97].map((x) => (
        <B key={x} s={[0.005, 0.4, 0.01]} p={[x, 2.25, 0.36]} m={m.black} />
      ))}
      {/* monitor, keyboard, lamp, chair */}
      <B s={[0.7, 0.4, 0.03]} p={[0, 1.08, 0.12]} m={m.screen} />
      <B s={[0.04, 0.2, 0.04]} p={[0, 0.88, 0.14]} m={m.black} />
      <B s={[0.4, 0.015, 0.13]} p={[0, 0.785, 0.4]} m={m.white} />
      <Cyl a={[0.08, 0.06, 0.04]} p={[0.8, 0.8, 0.25]} m={m.brass} />
      <Cyl a={[0.008, 0.008, 0.3]} p={[0.8, 0.95, 0.25]} m={m.brass} />
      <Cyl a={[0.06, 0.1, 0.1]} p={[0.8, 1.12, 0.25]} m={m.white} />
      <group position={[0.1, 0, 1.05]}>
        <B s={[0.5, 0.06, 0.48]} p={[0, 0.48, 0]} m={m.fabric} />
        <B s={[0.48, 0.5, 0.05]} p={[0, 0.78, 0.23]} m={m.fabric} />
        <Cyl a={[0.025, 0.025, 0.42]} p={[0, 0.25, 0]} m={m.black} />
        <Cyl a={[0.25, 0.25, 0.02]} p={[0, 0.03, 0]} m={m.black} />
      </group>
    </group>
  );
}

/** Floating oak vanity with vessel sink, round mirror and sage tile wall. */
function Vanity({ m }: { m: M }) {
  return (
    <group>
      <Room m={m} wall="sage" />
      <B s={[1.4, 0.5, 0.5]} p={[0, 0.6, 0.26]} m={m.oak} />
      {[0.72, 0.48].map((y) => (
        <group key={y}>
          <B s={[1.36, 0.22, 0.02]} p={[0, y, 0.52]} m={m.oak} />
          <Pull p={[0, y + 0.06, 0.54]} m={m} len={0.5} />
        </group>
      ))}
      <B s={[1.44, 0.03, 0.52]} p={[0, 0.865, 0.26]} m={m.quartz} />
      <Cyl a={[0.2, 0.15, 0.13, 32]} p={[0, 0.945, 0.28]} m={m.white} />
      <Cyl a={[0.012, 0.012, 0.3]} p={[0, 1.03, 0.05]} m={m.brass} />
      <Cyl a={[0.01, 0.01, 0.16]} p={[0, 1.17, 0.12]} r={[Math.PI / 2, 0, 0]} m={m.brass} />
      {/* round mirror */}
      <mesh position={[0, 1.65, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={m.brass}>
        <cylinderGeometry args={[0.42, 0.42, 0.02, 48]} />
      </mesh>
      <mesh position={[0, 1.65, 0.035]} rotation={[Math.PI / 2, 0, 0]} material={m.mirror}>
        <cylinderGeometry args={[0.4, 0.4, 0.01, 48]} />
      </mesh>
      {/* sconces */}
      {[-0.6, 0.6].map((x) => (
        <group key={x}>
          <Cyl a={[0.05, 0.05, 0.2]} p={[x, 1.7, 0.08]} m={m.glow} />
          <Cyl a={[0.055, 0.055, 0.02]} p={[x, 1.81, 0.08]} m={m.brass} />
        </group>
      ))}
      {/* towel + plant + tall linen cabinet */}
      <B s={[0.3, 0.05, 0.2]} p={[0.45, 0.905, 0.3]} m={m.white} />
      <mesh position={[-0.5, 0.97, 0.2]} material={m.plant} castShadow>
        <sphereGeometry args={[0.08, 16, 12]} />
      </mesh>
      <B s={[0.45, 1.9, 0.4]} p={[1.2, 1.25, 0.21]} m={m.oak} />
      <B s={[0.005, 1.86, 0.01]} p={[1.2, 1.25, 0.415]} m={m.black} />
      <Pull p={[1.03, 1.25, 0.42]} m={m} len={0.3} vertical />
    </group>
  );
}

const scenes = {
  "wall-unit": { C: WallUnit, cam: [2.2, 1.5, 4.6] as V3, target: [0, 1.2, 0.2] as V3 },
  mudroom: { C: Mudroom, cam: [1.9, 1.5, 4.0] as V3, target: [0, 1.1, 0.2] as V3 },
  office: { C: Office, cam: [-1.9, 1.5, 4.0] as V3, target: [0, 1.15, 0.3] as V3 },
  vanity: { C: Vanity, cam: [1.7, 1.45, 3.9] as V3, target: [0.4, 1.1, 0.2] as V3 },
};
export type SceneName = keyof typeof scenes;

function SceneBody({ name }: { name: SceneName }) {
  const m = useMats();
  const S = scenes[name];
  return <S.C m={m} />;
}

export default function ConceptScene({ name }: { name: SceneName }) {
  const s = scenes[name];
  return (
    <Canvas
      shadows
      dpr={1}
      gl={{ antialias: true, preserveDrawingBuffer: true }}
      camera={{ fov: 42, position: s.cam }}
      onCreated={({ gl, camera }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        camera.lookAt(...s.target);
      }}
    >
      <color attach="background" args={["#ece6dc"]} />
      <hemisphereLight args={["#fff8ee", "#b9a68c", 0.9]} />
      <directionalLight position={[-3, 4.5, 4]} intensity={2.1} color="#ffe7c7" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-camera-far={20} />
      <Environment resolution={128} frames={1}>
        <Lightformer intensity={2} position={[-5, 2, 3]} scale={[4, 3, 1]} color="#fff3e0" />
        <Lightformer intensity={1} position={[5, 3, 4]} scale={[6, 4, 1]} />
      </Environment>
      <SceneBody name={name} />
      <ContactShadows position={[0, 0.002, 0]} opacity={0.5} scale={8} blur={2.2} far={2} frames={1} resolution={1024} />
    </Canvas>
  );
}
