"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls, PerformanceMonitor } from "@react-three/drei";
import KitchenScene from "./KitchenScene";
import { hotspots, type HotspotId } from "@/data/hotspots";
import HotspotButton from "./HotspotButton";
import type { Tier } from "@/lib/device";

const TARGET = new THREE.Vector3(-0.55, 1.15, 0.2);

/** Frames the kitchen for the current aspect ratio (portrait phones need a wider view). */
function CameraRig({ drift, poster }: { drift: boolean; poster: boolean }) {
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  const get = useThree((s) => s.get);
  const scroll = useRef(0);
  const base = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    const cam = get().camera as THREE.PerspectiveCamera;
    const aspect = size.width / size.height;
    if (size.width < 640 || aspect < 0.75) {
      cam.fov = 50;
      base.set(1.5, 1.5, 5.8);
    } else if (aspect < 1.45) {
      cam.fov = 44;
      base.set(2.7, 1.65, 5.3);
    } else {
      cam.fov = 38;
      base.set(2.9, 1.8, 5.0);
    }
    cam.position.copy(base);
    cam.lookAt(TARGET);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    invalidate();
  }, [get, size, base, invalidate]);

  useEffect(() => {
    if (poster) return;
    const onScroll = () => {
      scroll.current = Math.min(1, window.scrollY / window.innerHeight);
      invalidate();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [invalidate, poster]);

  useFrame((state) => {
    const cam = state.camera as THREE.PerspectiveCamera;
    const z = 1 + scroll.current * 0.25;
    if (Math.abs(cam.zoom - z) > 0.0005) {
      cam.zoom = z;
      cam.updateProjectionMatrix();
    }
    if (drift) {
      // gentle idle sway around the kitchen, ~±5°
      const t = state.clock.elapsedTime;
      const scene = state.scene.getObjectByName("kitchen");
      if (scene) scene.rotation.y = Math.sin(t * 0.18) * 0.09;
    }
  });
  return null;
}

/** Projects the 3D hotspot anchors to screen space and moves the DOM buttons (no extra React roots). */
function HotspotProjector({ els }: { els: React.RefObject<(HTMLDivElement | null)[]> }) {
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, size, scene }) => {
    const kitchen = scene.getObjectByName("kitchen");
    if (!kitchen) return;
    kitchen.updateWorldMatrix(true, false);
    camera.updateMatrixWorld();
    hotspots.forEach((h, i) => {
      const el = els.current[i];
      if (!el) return;
      v.set(...h.position).applyMatrix4(kitchen.matrixWorld).project(camera);
      const x = (v.x * 0.5 + 0.5) * size.width;
      const y = (-v.y * 0.5 + 0.5) * size.height;
      const visible = v.z < 1 && x > 8 && x < size.width - 8 && y > 8 && y < size.height - 8;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      el.style.visibility = visible ? "visible" : "hidden";
    });
  });
  return null;
}

export default function HeroCanvas({
  tier,
  open,
  active,
  onSelect,
  onReady,
  onFallback,
}: {
  tier: Exclude<Tier, "none">;
  open: Record<HotspotId, boolean>;
  active: HotspotId | null;
  onSelect: (id: HotspotId) => void;
  onReady: () => void;
  onFallback: () => void;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const spotEls = useRef<(HTMLDivElement | null)[]>([]);
  const [inView, setInView] = useState(true);
  const [dpr, setDpr] = useState(tier === "high" ? 1.5 : 1.25);
  const poster = typeof window !== "undefined" && new URLSearchParams(window.location.search).has("poster");
  const high = tier === "high";
  const isWide = false; // island hides the hotspots; kept in KitchenScene for later use

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.01 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Only animate continuously on capable devices while the hero is on screen.
  const frameloop = !inView ? "never" : high && !poster ? "always" : "demand";

  return (
    <div ref={wrap} className="absolute inset-0 touch-pan-y">
      <Canvas
        frameloop={frameloop}
        dpr={[1, dpr]}
        shadows={high}
        camera={{ fov: 40, near: 0.1, far: 40, position: [2.9, 1.8, 5] }}
        gl={{ antialias: high, powerPreference: high ? "high-performance" : "low-power", preserveDrawingBuffer: poster }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
          requestAnimationFrame(() => requestAnimationFrame(onReady));
        }}
        aria-hidden="true"
      >
        <color attach="background" args={["#ece6dc"]} />
        <fog attach="fog" args={["#ece6dc", 9, 16]} />
        <PerformanceMonitor
          onDecline={() => setDpr(1)}
          onIncline={() => setDpr(high ? 2 : 1.5)}
          flipflops={3}
          onFallback={poster ? undefined : onFallback}
        />
        <hemisphereLight args={["#fff8ee", "#b9a68c", 0.9]} />
        <directionalLight
          position={[-4, 4.5, 3.5]}
          intensity={2.2}
          color="#ffe7c7"
          castShadow={high}
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-4}
          shadow-camera-right={4}
          shadow-camera-top={4}
          shadow-camera-bottom={-2}
          shadow-bias={-0.0004}
          shadow-normalBias={0.02}
        />
        <pointLight position={[-0.8, 2.0, 1.3]} intensity={1.2} distance={4} color="#ffd9a0" />
        <Environment resolution={64} frames={1}>
          <Lightformer intensity={2} position={[-5, 2, 2]} scale={[4, 3, 1]} color="#fff3e0" />
          <Lightformer intensity={1} position={[5, 3, 4]} scale={[6, 4, 1]} color="#ffffff" />
          <Lightformer intensity={0.6} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[8, 8, 1]} />
        </Environment>
        <group name="kitchen">
          <KitchenScene open={open} showIsland={isWide} />
        </group>
        <ContactShadows position={[0, 0.002, 0]} opacity={0.45} scale={10} blur={2.4} far={2.5} frames={1} resolution={high ? 512 : 256} />
        <HotspotProjector els={spotEls} />
        <CameraRig drift={high && !poster && !active} poster={poster} />
        {high && !poster && (
          <OrbitControls
            target={TARGET}
            enableZoom={false}
            enablePan={false}
            enableDamping
            minPolarAngle={1.05}
            maxPolarAngle={1.52}
            minAzimuthAngle={0.15}
            maxAzimuthAngle={0.85}
          />
        )}
      </Canvas>
      {hotspots.map((h, i) => (
        <div
          key={h.id}
          ref={(el) => {
            spotEls.current[i] = el;
          }}
          data-spot={h.id}
          className="absolute left-0 top-0 z-10"
          style={{ visibility: "hidden" }}
        >
          <HotspotButton hotspot={h} index={i} active={active === h.id} onSelect={onSelect} />
        </div>
      ))}
    </div>
  );
}
