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

function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

function toTexture(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

/** Calacatta-style marble: warm white with soft grey veins. */
export function makeMarbleTexture(w = 512, h = 256) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  g.fillStyle = "#f6f4f0";
  g.fillRect(0, 0, w, h);
  const rnd = seeded(11);
  for (let i = 0; i < 14; i++) {
    g.strokeStyle = i % 4 === 0 ? "#a59d90" : "#c9c4bb";
    g.globalAlpha = 0.25 + rnd() * 0.5;
    g.lineWidth = 0.6 + rnd() * (i % 4 === 0 ? 3 : 1.4);
    g.beginPath();
    let x = rnd() * w;
    let y = 0;
    g.moveTo(x, y);
    while (y < h) {
      x += (rnd() - 0.4) * 46;
      y += 10 + rnd() * 26;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  g.globalAlpha = 1;
  return toTexture(c);
}

/** Black granite: near-black with fine light and dark speckles. */
export function makeGraniteTexture(size = 256) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  g.fillStyle = "#1d1f22";
  g.fillRect(0, 0, size, size);
  const rnd = seeded(5);
  for (let i = 0; i < 2600; i++) {
    const v = rnd();
    g.fillStyle = v > 0.85 ? "#8a8c90" : v > 0.5 ? "#3a3d41" : "#101113";
    g.globalAlpha = 0.5 + rnd() * 0.5;
    g.fillRect(rnd() * size, rnd() * size, 1 + rnd() * 2, 1 + rnd() * 2);
  }
  g.globalAlpha = 1;
  return toTexture(c);
}

/** Butcher block: alternating oak strips. */
export function makeButcherTexture(w = 512, h = 128) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  const rnd = seeded(3);
  let y = 0;
  while (y < h) {
    const sh = 6 + Math.floor(rnd() * 6);
    const tones = ["#c08a55", "#a8733f", "#b8834c", "#cf9a62"];
    g.fillStyle = tones[Math.floor(rnd() * tones.length)];
    g.fillRect(0, y, w, sh);
    y += sh;
  }
  for (let i = 0; i < 60; i++) {
    g.strokeStyle = "#7a4f28";
    g.globalAlpha = 0.08;
    g.beginPath();
    const yy = rnd() * h;
    g.moveTo(0, yy);
    g.bezierCurveTo(w * 0.3, yy + rnd() * 4, w * 0.6, yy - rnd() * 4, w, yy);
    g.stroke();
  }
  g.globalAlpha = 1;
  return toTexture(c);
}
