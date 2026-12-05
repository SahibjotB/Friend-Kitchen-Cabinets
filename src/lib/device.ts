export type Tier = "high" | "low" | "none";

type NavigatorExtras = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
};

/**
 * Decides how much 3D a device should get.
 *  high: desktop/laptop GPUs (shadows, idle drift, drag to orbit)
 *  low:  phones/tablets and mid-range machines (reduced resolution, no shadows, renders on demand)
 *  none: still image fallback (no WebGL, reduced motion, data saver, very low memory/cores)
 */
let cached: Tier | null = null;

/** Cached: safe to call on every render. */
export function detectTier(): Tier {
  if (typeof window === "undefined") return "none";
  if (cached) return cached;
  cached = computeTier();
  return cached;
}

function computeTier(): Tier {
  const nav = navigator as NavigatorExtras;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "none";
  if (nav.connection?.saveData) return "none";
  if (nav.connection?.effectiveType && /2g$/.test(nav.connection.effectiveType)) return "none";
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    if (!gl) return "none";
    (gl as WebGLRenderingContext).getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    return "none";
  }
  const mem = nav.deviceMemory ?? 4;
  const cores = nav.hardwareConcurrency ?? 4;
  if (mem < 2 || cores <= 2) return "none";
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  if (coarse || mem <= 4 || cores <= 4 || window.innerWidth < 768) return "low";
  return "high";
}
