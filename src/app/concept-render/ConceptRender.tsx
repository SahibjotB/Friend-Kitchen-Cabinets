"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import type { SceneName } from "@/components/three/ConceptScenes";

const ConceptScene = dynamic(() => import("@/components/three/ConceptScenes"), { ssr: false });
const sub = () => () => {};

export default function ConceptRender() {
  const name = useSyncExternalStore(sub, () => new URLSearchParams(location.search).get("scene") ?? "wall-unit", () => null);
  if (!name) return null;
  return (
    <div id="concept" className="fixed inset-0 z-[200] bg-linen">
      <ConceptScene name={name as SceneName} />
    </div>
  );
}
