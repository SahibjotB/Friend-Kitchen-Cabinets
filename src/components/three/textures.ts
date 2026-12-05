import * as THREE from "three";

/** Procedural oak grain: no image download, ~1 ms to generate. */
export function makeWoodTexture(base = "#b8875a", dark = "#8e6338", w = 256, h = 512) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  // deterministic pseudo-random so every load looks the same
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 140; i++) {
    const x = rnd() * w;
    const amp = 2 + rnd() * 6;
    const freq = 0.004 + rnd() * 0.01;
    g.strokeStyle = dark;
    g.globalAlpha = 0.04 + rnd() * 0.08;
    g.lineWidth = 0.5 + rnd() * 1.6;
    g.beginPath();
    for (let y = 0; y <= h; y += 8) {
      const xx = x + Math.sin(y * freq + i) * amp;
      if (y === 0) g.moveTo(xx, y);
      else g.lineTo(xx, y);
    }
    g.stroke();
  }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
