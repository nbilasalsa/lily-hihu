import React, { useEffect, useRef, useState } from 'react';
import myUniverseMusic from '../assets/Coldplay X BTS - My Universe.mpeg';

const INTRO_SECONDS = 4.0;
const LOOP_SECONDS = 11.0;
const TAU = Math.PI * 2;
const VIEW_WIDTH = 5.7;
const VIEW_HEIGHT = 9.2;
const CAMERA_DISTANCE = 17.0;
const CAMERA_TILT = 32.0;
const TURN_ANGLE = 23.0;
const CENTER_HEIGHT = -0.20;
const SWAY = 0.05;
const BREATH = 0.22;
const BRIGHTNESS = 1.55;
const CELL_FILL = 0.62;
const OUTLINE = 0.48;
const TRANSLUCENCY = 0.42;
const SUN_SHADOW = 0.30;
const SUN_DRIFT = 0.9;
const DUST_COUNT = 70;
const RAY_LIGHT = 0.30;
const GROW_GLOW = 0.95;

const PAPER_TIMES = [0.00, 0.42];
const LILY_TIMES = [0.14, 0.88];
const SPRAY_TIMES = [0.26, 0.92];
const RIBBON_TIMES = [0.62, 0.97];
const BLOOM_TIMES = [0.52, 1.00];
const ENTRY_DISTANCE = 8.5;
const ENTRY_FLIGHT = 0.52;
const ENTRY_DIP = 0.09;

const LILIES = [
  [0.02, -1.25], [-0.95, -1.10], [0.98, -1.08],
  [-1.72, -0.58], [1.70, -0.55], [-0.62, -0.58], [0.62, -0.54],
  [-1.92, 0.05], [1.88, 0.06], [-1.05, 0.02], [0.00, -0.02], [1.05, 0.04],
  [-1.42, 0.65], [-0.48, 0.62], [0.48, 0.64], [1.42, 0.66],
  [-0.85, 1.18], [0.04, 1.24], [0.90, 1.20],
];

const LILY_HEIGHT = 1.48;
const LILY_WIDTH = 1.42;
const LEAF_COUNT = 24;
const SPRAY_COUNT = 46;
const BLOSSOMS_PER_SPRAY = 10;
const PETAL_COUNT = 160;
const FALLING_PETALS = 28;
const VORTEX_TURNS = 1.6;
const VORTEX_ARMS = 3;
const VORTEX_FLIGHT = 0.52;

const LILY_PINK = [248, 122, 162];
const LILY_DEEP = [202, 34, 92];
const LILY_PALE = [255, 248, 246];
const LILY_BASE = [226, 236, 164];
const STEM_COLOR = [112, 150, 70];
const LEAF_LIGHT = [116, 160, 66];
const LEAF_DARK = [22, 56, 26];
const TWIG_COLOR = [116, 136, 60];
const BLOSSOM_COLORS = [
  [255, 246, 224],
  [255, 246, 224],
  [236, 150, 168],
  [188, 196, 134],
];
const PAPER_LIGHT = [250, 228, 196];
const PAPER_DARK = [150, 108, 76];
const RIBBON_LIGHT = [255, 176, 180];
const RIBBON_DARK = [176, 78, 92];
const SUN_COLOR = [255, 232, 198];
const SHADE_COLOR = [228, 184, 170];
const DUST_COLOR = '#ffce82';
const RAY_COLOR = [255, 176, 104];
const GLOW_COLOR = [255, 214, 140];
const ANTHER_COLOR = [142, 52, 24];
const FILAMENT_COLOR = [242, 246, 208];
const PISTIL_COLOR = [196, 222, 132];

const BUTTERFLY_COLORS = [
  { color: '#f9a8d4', accent: '#ffffff' },
  { color: '#fef08a', accent: '#ffffff' },
  { color: '#f472b6', accent: '#fbcfe8' },
  { color: '#e9d5ff', accent: '#ffffff' },
  { color: '#fda4af', accent: '#fff1f2' },
  { color: '#fbcfe8', accent: '#ffffff' },
];

const EMPTY_M = 0, FLOWER_M = 1, STEM_M = 2, LEAF_M = 3, BLOSSOM_M = 4, PAPER_M = 5, RIBBON_M = 6, PETAL_M = 7;

const TOKENS = [
  [' ', ' ', ' '],
  ['(;)', 'lily()', 'lily{}bloom()'],
  ['|;', 'stem|', 'stem()'],
  [';,', 'leaf;', 'leaf()'],
  ['*', '*o', '@*'],
  [':;', 'wrap=', 'paper[]='],
  ['=-', 'bow()', 'ribbon[]'],
  ['~', 'petal', 'petal'],
];

const KNOT = [0.0, -2.30, 0.0];
const rawKey = [-0.62, 0.55, 0.56];
const keyLen = Math.hypot(rawKey[0], rawKey[1], rawKey[2]);
const KEY_LIGHT = [rawKey[0] / keyLen, rawKey[1] / keyLen, rawKey[2] / keyLen];

const CAPTION_TEXT = '[semangat buat kalian yang mau seminar KP ya!! bantai pak aryandi HIHU]';

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function clamp(x, lo, hi) {
  return x < lo ? lo : x > hi ? hi : x;
}

function smoothstep(lo, hi, x) {
  const t = clamp((x - lo) / (hi - lo), 0, 1);
  return t * t * (3 - 2 * t);
}

function mix3(a, b, t) {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

function norm3(v) {
  const l = Math.hypot(v[0], v[1], v[2]) || 1e-9;
  return [v[0] / l, v[1] / l, v[2] / l];
}

function cross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function flowerFrame(axis, spin) {
  const ref = Math.abs(axis[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0];
  const side = norm3(cross(ref, axis));
  const other = cross(side, axis);
  const c = Math.cos(spin), s = Math.sin(spin);
  return [
    [c * side[0] + s * other[0], c * side[1] + s * other[1], c * side[2] + s * other[2]],
    axis,
    [c * other[0] - s * side[0], c * other[1] - s * side[1], c * other[2] - s * side[2]],
  ];
}

function applyFrame(p, f) {
  return [
    p[0] * f[0][0] + p[1] * f[1][0] + p[2] * f[2][0],
    p[0] * f[0][1] + p[1] * f[1][1] + p[2] * f[2][1],
    p[0] * f[0][2] + p[1] * f[1][2] + p[2] * f[2][2],
  ];
}

function bezier3(p0, p1, p2, p3, n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const it = 1 - t;
    out.push([
      it * it * it * p0[0] + 3 * t * it * it * p1[0] + 3 * t * t * it * p2[0] + t * t * t * p3[0],
      it * it * it * p0[1] + 3 * t * it * it * p1[1] + 3 * t * t * it * p2[1] + t * t * t * p3[1],
      it * it * it * p0[2] + 3 * t * it * it * p1[2] + 3 * t * t * it * p2[2] + t * t * t * p3[2],
    ]);
  }
  return out;
}

function domeHeight(x, z) {
  return 1.92 - 0.21 * x * x - 0.56 * z;
}

function buildBouquet(rng) {
  const pts = [];
  const items = [];

  const addItem = (kind, delay = 0, heading = [0, 1, 0]) => {
    const idx = items.length;
    items.push({ kind, delay, heading: norm3(heading), phase: rng() * TAU });
    return idx;
  };

  const addPt = (itemIdx, offset, local, opened, nrm, color, material, arrive = 0) => {
    const bend = (material === FLOWER_M || material === STEM_M || material === LEAF_M || material === BLOSSOM_M)
      ? Math.pow(clamp(offset[1] / 4.0, 0, 1.3), 2)
      : 0;
    pts.push({
      item: itemIdx,
      ox: offset[0], oy: offset[1], oz: offset[2],
      lx: local[0], ly: local[1], lz: local[2],
      dx: opened ? opened[0] - local[0] : 0,
      dy: opened ? opened[1] - local[1] : 0,
      dz: opened ? opened[2] - local[2] : 0,
      nx: nrm[0], ny: nrm[1], nz: nrm[2],
      r: color[0], g: color[1], b: color[2],
      mat: material,
      arrive,
      bend,
    });
  };

  const paperItem = addItem(PAPER_M, 0);
  for (let layer = 0; layer < 2; layer++) {
    const corners = layer === 0 ? 5 : 7;
    const turn = layer === 0 ? 0.5 : 0.1;
    const aSteps = 180;
    const sSteps = 84;
    for (let ia = 0; ia < aSteps; ia++) {
      const a = -Math.PI + (ia / aSteps) * TAU;
      const side = Math.abs(a) / Math.PI;
      const wedge = Math.abs((((a / TAU) * corners + turn) % 1 + 1) % 1 * 2 - 1);
      const limit = 0.28 + 0.52 * smoothstep(0.0, 0.52, side) + 0.14 * smoothstep(0.5, 1.0, side);
      for (let is = 0; is < sSteps; is++) {
        const s = is / (sSteps - 1);
        if (layer === 1 && side > 0.62 && s < 0.80) continue;
        const q = s * (limit + 0.12 * wedge * smoothstep(0.05, 0.3, side) - 0.05 * layer);
        const fold = Math.sin(a * 9 + 1.4 * layer) + 0.5 * Math.sin(a * 16 + 2.0);
        const lip = smoothstep(0.80, 1.0, s) * (1.0 - smoothstep(0.35, 0.75, side));
        const r = 0.30 + 2.35 * Math.pow(q, 0.80) + 0.10 * layer * smoothstep(0.1, 0.5, q) + 0.14 * lip + 0.055 * fold * smoothstep(0, 0.2, q) * (1 - 0.6 * q);
        const y = 4.9 * q - 0.16 * lip * lip;
        const tone = clamp(0.66 + 0.16 * fold * (1 - 0.6 * q) + 0.10 * s - 0.35 * Math.exp(-Math.pow(q / 0.07, 2)), 0, 1);
        let col = mix3(PAPER_DARK, PAPER_LIGHT, tone);
        col = mix3(col, [255, 244, 216], 0.8 * smoothstep(0.975, 0.99, s));
        addPt(paperItem, [r * Math.sin(a), y, r * Math.cos(a)], [0, 0, 0], null, norm3([Math.sin(a), -0.35, Math.cos(a)]), col, PAPER_M, 0.15 + 0.85 * q);
      }
    }
  }
  for (let ia = 0; ia < 140; ia++) {
    const a = (ia / 140) * TAU;
    if (Math.cos(a) <= -0.55) continue;
    for (let is = 0; is < 52; is++) {
      const s = is / 51;
      const fold = Math.sin(a * 7) + 0.5 * Math.sin(a * 12 + 1.0);
      const r = (0.30 + 0.74 * Math.sin((Math.PI / 2) * Math.pow(s, 0.8))) * (1 + 0.10 * fold * (1 - 0.4 * s));
      const col = mix3(PAPER_DARK, PAPER_LIGHT, clamp(0.56 + 0.25 * fold + 0.15 * s, 0, 1));
      addPt(paperItem, [r * Math.sin(a), -1.75 * s + 0.05 * fold * s, r * Math.cos(a)], [0, 0, 0], null, norm3([Math.sin(a), 0.25, Math.cos(a)]), col, PAPER_M, 0.45 * s);
    }
  }

  const ribbonItem = addItem(RIBBON_M, 0);
  for (let ia = 0; ia < 84; ia++) {
    const a = (ia / 84) * TAU;
    const arr = 0.30 * Math.abs((((a - Math.PI) % TAU + TAU) % TAU) / Math.PI - 1);
    for (let ih = 0; ih < 14; ih++) {
      const h = -1 + (ih / 13) * 2;
      const tone = 0.6 + 0.3 * Math.cos(h * 7);
      addPt(ribbonItem, [0, 0, 0], [0.40 * Math.sin(a), 0.13 * h, 0.40 * Math.cos(a)], null, [Math.sin(a), 0, Math.cos(a)], mix3(RIBBON_DARK, RIBBON_LIGHT, tone), RIBBON_M, arr);
    }
  }
  const front = [0.0, 0.02, 0.46];
  for (const sign of [-1, 1]) {
    const loop = bezier3([0, 0, 0], [sign * 1.25, 0.95, 0.20], [sign * 1.75, -0.70, 0.34], [0, 0, 0.10], 84);
    const tail = bezier3([0, 0, 0.05], [sign * 0.35, -0.50, 0.42], [sign * 0.50, -1.15, 0.75], [sign * 1.05, -2.05, 0.80], 72);
    for (const [path, wBase] of [[loop, 0.15], [tail, 0.16]]) {
      for (let i = 0; i < path.length; i++) {
        const t = i / (path.length - 1);
        const c = path[i];
        const prev = path[Math.max(0, i - 1)];
        const next = path[Math.min(path.length - 1, i + 1)];
        const tang = norm3([next[0] - prev[0], next[1] - prev[1], next[2] - prev[2]]);
        const flat = norm3(cross(tang, [0, 0, 1]));
        const across = norm3([0.8 * flat[0], 0.8 * flat[1], 0.8 * flat[2] + 0.5]);
        const w = wBase * (0.35 + 0.65 * smoothstep(0, 0.2, t));
        for (let iv = -6; iv <= 6; iv++) {
          const v = iv / 6;
          const tone = clamp(0.55 + 0.35 * Math.sin(9 * t + sign) + 0.25 * Math.pow(Math.abs(v), 4), 0, 1);
          const p = [
            front[0] + c[0] + across[0] * w * v,
            front[1] + c[1] + across[1] * w * v,
            front[2] + c[2] + across[2] * w * v,
          ];
          addPt(ribbonItem, [0, 0, 0], p, null, norm3(cross(tang, across)), mix3(RIBBON_DARK, RIBBON_LIGHT, tone), RIBBON_M, 0.32 + 0.68 * t);
        }
      }
    }
  }
  for (let i = 0; i < 240; i++) {
    const b = norm3([rng() * 2 - 1, rng() * 2 - 1, rng() * 2 - 1]);
    addPt(ribbonItem, [0, 0, 0], [front[0] + b[0] * 0.16, front[1] + b[1] * 0.15, front[2] + 0.08 + b[2] * 0.10], null, b, RIBBON_LIGHT, RIBBON_M, 0.28);
  }

  const addStem = (itemIdx, endWorld, radius, color, mat, segs = 30) => {
    const end = [endWorld[0] - KNOT[0], endWorld[1] - KNOT[1], endWorld[2] - KNOT[2]];
    const path = bezier3([0, 0, 0], [end[0] * 0.15, end[1] * 0.35, end[2] * 0.15], [end[0] * 0.75, end[1] * 0.68, end[2] * 0.75], end, segs);
    for (let i = 0; i < path.length; i++) {
      const p = path[i];
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * TAU;
        const n = [Math.cos(a), 0, Math.sin(a)];
        addPt(itemIdx, [p[0] + n[0] * radius, p[1], p[2] + n[2] * radius], [0, 0, 0], null, n, color, mat, 0);
      }
    }
    return path;
  };

  for (let k = 0; k < LILIES.length; k++) {
    const [lx, lz] = LILIES[k];
    const base = [lx, domeHeight(lx, lz), lz];
    const itemIdx = addItem(FLOWER_M, k / (LILIES.length - 1), [base[0] - KNOT[0], base[1] - KNOT[1], base[2] - KNOT[2]]);
    const size = 0.86 + rng() * 0.22;
    const loose = 0.72 + rng() * 0.28;
    const path = addStem(itemIdx, base, 0.052, STEM_COLOR, STEM_M, 28);
    const tip = path[path.length - 1];
    const pre = path[path.length - 5];
    const axis = norm3([tip[0] - pre[0] + (rng() - 0.5) * 0.24, tip[1] - pre[1] + 0.18, tip[2] - pre[2] + 0.28]);
    const frame = flowerFrame(axis, rng() * TAU);

    for (let petal = 0; petal < 6; petal++) {
      const outer = petal % 2 === 0;
      const baseAngle = (TAU * petal) / 6 + (rng() - 0.5) * 0.08;
      const tall = 0.94 + rng() * 0.10;
      const wavePhase = rng() * TAU;

      const sSteps = 22;
      const uSteps = 13;
      for (let is = 0; is < sSteps; is++) {
        const s = is / (sSteps - 1);
        const taper = Math.pow(Math.sin(Math.PI * Math.pow(s, 0.58)), 0.72) * (1 - 0.78 * Math.pow(s, 3.6));
        const halfAngWidth = (outer ? 0.44 : 0.37) * taper;
        for (let iu = 0; iu < uSteps; iu++) {
          const u = -1 + (iu / (uSteps - 1)) * 2;
          const angClosed = baseAngle + u * halfAngWidth * 0.72;
          const angOpen = baseAngle + u * halfAngWidth * 1.05;

          const rClosed = (0.04 + 0.28 * Math.pow(s, 0.85) + 0.12 * Math.pow(s, 2.0)) * LILY_WIDTH;
          const hClosed = LILY_HEIGHT * tall * s * 0.92;

          const flare = Math.pow(s, 1.35) * 0.76 * loose;
          const reflex = Math.pow(Math.max(0, s - 0.52) / 0.48, 2.1) * 0.52 * loose;
          const rOpen = (0.04 + 0.36 * s + flare) * LILY_WIDTH;
          const hOpen = LILY_HEIGHT * tall * (0.86 * s - reflex) + 0.032 * Math.sin(u * 6 + wavePhase) * s;

          const midRib = 0.048 * Math.exp(-Math.pow(u / 0.22, 2)) * Math.sin(Math.PI * s);
          const edgeRuffle = 0.025 * Math.pow(Math.abs(u), 2) * Math.sin(s * 14 + wavePhase);

          const pClosed = applyFrame([
            Math.cos(angClosed) * (rClosed + midRib) * size,
            hClosed * size,
            Math.sin(angClosed) * (rClosed + midRib) * size,
          ], frame);
          const pOpen = applyFrame([
            Math.cos(angOpen) * (rOpen + midRib) * size,
            (hOpen + edgeRuffle) * size,
            Math.sin(angOpen) * (rOpen + midRib) * size,
          ], frame);
          const nrm = norm3(applyFrame([
            Math.cos(angOpen) * (0.45 + 0.35 * s),
            0.82 - 0.55 * Math.pow(s, 2),
            Math.sin(angOpen) * (0.45 + 0.35 * s),
          ], frame));

          let col = mix3(LILY_PALE, LILY_PINK, 0.82 * Math.exp(-Math.pow(u / 0.62, 2)) * smoothstep(0.96, 0.16, s));
          col = mix3(col, LILY_DEEP, 0.78 * Math.exp(-Math.pow(u / 0.24, 2)) * smoothstep(0.84, 0.14, s));
          col = mix3(col, LILY_BASE, 0.94 * smoothstep(0.26, 0.0, s));
          col = mix3(col, LILY_PALE, 0.85 * smoothstep(0.76, 0.98, Math.abs(u)));
          if (Math.abs(u) < 0.34 && s > 0.18 && s < 0.60 && rng() < 0.26) {
            col = mix3(col, [122, 20, 48], 0.85);
          }
          addPt(itemIdx, tip, pClosed, pOpen, nrm, col, FLOWER_M, 0);
        }
      }
    }

    for (let j = 0; j < 7; j++) {
      const isPistil = j === 6;
      const a = (TAU * j) / 6 + 0.2;
      const out = isPistil ? [0, 0, 0] : [Math.cos(a) * 0.16, 0, Math.sin(a) * 0.16];
      const hMax = isPistil ? 0.82 : 0.92;
      for (let i = 0; i < 10; i++) {
        const f = i / 9;
        const arch = Math.pow(f, 1.45) * 1.9;
        const p = applyFrame([
          out[0] * (0.35 + arch) * size,
          (f * hMax - 0.12 * f * f) * size,
          out[2] * (0.35 + arch) * size,
        ], frame);
        const col = isPistil ? PISTIL_COLOR : (f > 0.78 ? ANTHER_COLOR : FILAMENT_COLOR);
        addPt(itemIdx, tip, p, p, axis, col, STEM_M, 0);
        if (!isPistil && f > 0.78) {
          addPt(itemIdx, tip, [p[0] + 0.03 * Math.cos(a), p[1], p[2] + 0.03 * Math.sin(a)], null, axis, ANTHER_COLOR, STEM_M, 0);
        }
      }
    }
  }

  for (let k = 0; k < LEAF_COUNT; k++) {
    const azimuth = TAU * k * 0.618;
    const reach = 0.7 + rng() * 1.05;
    const x = reach * Math.sin(azimuth);
    const z = reach * Math.cos(azimuth) * 0.8;
    const end = [x - KNOT[0], domeHeight(x, z) - rng() * 0.55 - KNOT[1], z - KNOT[2]];
    const itemIdx = addItem(LEAF_M, k / LEAF_COUNT, end);
    const path = bezier3([0, 0, 0], [end[0] * 0.2, end[1] * 0.35, end[2] * 0.2], [end[0] * 0.6, end[1] * 0.75, end[2] * 0.6], end, 28);
    const out = norm3([x, 0.01, z]);
    const side = norm3(cross([0, 1, 0], out));
    for (let i = 0; i < path.length; i++) {
      const t = i / (path.length - 1);
      const w = (0.17 + rng() * 0.08) * Math.pow(Math.sin(Math.PI * Math.pow(t, 1.5)), 0.8);
      for (let iv = -3; iv <= 3; iv++) {
        const v = iv / 3;
        const p = [
          path[i][0] + side[0] * w * v + out[0] * 0.1 * v * v,
          path[i][1] + side[1] * w * v,
          path[i][2] + side[2] * w * v + out[2] * 0.1 * v * v,
        ];
        const tone = clamp(0.20 + 0.60 * t - 0.30 * Math.exp(-Math.pow(v / 0.16, 2)) + 0.12 * Math.cos(v * 16), 0, 1);
        addPt(itemIdx, p, [0, 0, 0], null, out, mix3(LEAF_DARK, LEAF_LIGHT, tone), LEAF_M, 0);
      }
    }
  }

  for (let k = 0; k < SPRAY_COUNT; k++) {
    const azimuth = TAU * k * 0.618;
    const reach = 1.85 * Math.sqrt((k + 0.5) / SPRAY_COUNT);
    let x = reach * Math.sin(azimuth);
    const z = reach * Math.cos(azimuth) * (Math.cos(azimuth) > 0 ? 0.55 : 0.85);
    if (z > 0) x *= 0.82;
    const lift = z < -0.3 ? 0.75 + 0.35 * rng() : 0.42 + 0.30 * rng();
    const endWorld = [x, domeHeight(x, z) + lift, z];
    const itemIdx = addItem(BLOSSOM_M, k / SPRAY_COUNT, [endWorld[0] - KNOT[0], endWorld[1] - KNOT[1], endWorld[2] - KNOT[2]]);
    const path = addStem(itemIdx, endWorld, 0.014, TWIG_COLOR, STEM_M, 16);
    const color = BLOSSOM_COLORS[Math.floor(rng() * BLOSSOM_COLORS.length)];
    for (let j = 0; j < BLOSSOMS_PER_SPRAY; j++) {
      const root = path[Math.floor(path.length * (0.8 + rng() * 0.19))];
      const dir = norm3([rng() - 0.5, rng() * 0.9 + 0.4, rng() - 0.5]);
      const d = 0.16 + rng() * 0.28;
      const tip = [root[0] + dir[0] * d, root[1] + dir[1] * d, root[2] + dir[2] * d];
      for (let b = 0; b < 6; b++) {
        const bn = norm3([rng() * 2 - 1, rng() * 2 - 1, rng() * 2 - 1]);
        const r = 0.032 + rng() * 0.025;
        addPt(itemIdx, [tip[0] + bn[0] * r, tip[1] + bn[1] * r, tip[2] + bn[2] * r], [0, 0, 0], null, bn, color, BLOSSOM_M, 0);
      }
    }
  }

  return { pts, items };
}

function buildPetals(rng) {
  const petals = [];
  for (let i = 0; i < PETAL_COUNT; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    petals.push({
      size: 0.18 + rng() * 0.14,
      angle: rng() * TAU,
      drift: rng() * TAU,
      spin: 2 + Math.floor(rng() * 3),
      launch: rng() * (1 - VORTEX_FLIGHT),
      around: (TAU * (i % VORTEX_ARMS)) / VORTEX_ARMS + (rng() - 0.5) * 0.32,
      spread: 0.92 + rng() * 0.22,
      start: (i * 0.618) % 1,
      home: side * Math.pow(0.2 + rng() * 0.8, 0.6) * VIEW_WIDTH * 0.52,
      depth: i % 4 === 0 ? 2.7 : -3.2,
      color: mix3(LILY_PALE, LILY_PINK, 0.35 + rng() * 0.55),
    });
  }
  return petals;
}

export default function LilyBouquet({ className = '' }) {
  const canvasRef = useRef(null);
  const audioRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [typedText, setTypedText] = useState('');
  const [showCursor, setShowCursor] = useState(false);
  const [showCaption, setShowCaption] = useState(false);

  useEffect(() => {
    const handleScreen = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleScreen);
    return () => window.removeEventListener('resize', handleScreen);
  }, []);

  const handleStart = () => {
    setStarted(true);
    setReplayKey((k) => k + 1);
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = 0;
      audio.volume = 0.6;
      audio.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  useEffect(() => {
    if (!started) return;
    setTypedText('');
    setShowCaption(false);
    setShowCursor(false);
    let idx = 0;
    let intervalId;
    const delayId = setTimeout(() => {
      setShowCaption(true);
      setShowCursor(true);
      intervalId = setInterval(() => {
        idx += 1;
        setTypedText(CAPTION_TEXT.slice(0, idx));
        if (idx >= CAPTION_TEXT.length) {
          clearInterval(intervalId);
        }
      }, 65);
    }, INTRO_SECONDS * 1000);

    return () => {
      clearTimeout(delayId);
      if (intervalId) clearInterval(intervalId);
    };
  }, [replayKey, started]);

  useEffect(() => {
    if (!showCaption) return;
    const blinkId = setInterval(() => {
      setShowCursor((c) => !c);
    }, 530);
    return () => clearInterval(blinkId);
  }, [showCaption]);

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const handleReplay = () => {
    setReplayKey((k) => k + 1);
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = 0;
      audio.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  useEffect(() => {
    if (!started) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width = 0;
    let height = 0;
    let cellW = 4;
    let cellH = 5;
    let cols = 0;
    let rows = 0;
    let cx = 0;
    let cy = 0;
    let focal = 0;
    let fit = 1;
    let zBuf = new Float32Array(0);
    let cBuf = new Float32Array(0);
    let mBuf = new Uint8Array(0);
    let nBuf = new Uint8Array(0);

    const updateSize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      fit = Math.min(width / 620, height / 900);
      const cellBase = Math.max(3.5, 4.6 * fit);
      cellW = Math.max(3, Math.round(cellBase));
      cellH = Math.max(4, Math.round(cellBase * 1.18));
      cols = Math.ceil(width / cellW);
      rows = Math.ceil(height / cellH);
      cx = width >= 768 ? width * 0.42 : width / 2;
      cy = width >= 768 ? height / 2 : height * 0.45;
      focal = Math.min(width / VIEW_WIDTH, height / VIEW_HEIGHT) * CAMERA_DISTANCE * (width >= 768 ? 0.96 : 0.9);
      const total = rows * cols;
      zBuf = new Float32Array(total);
      cBuf = new Float32Array(total * 3);
      mBuf = new Uint8Array(total);
      nBuf = new Uint8Array(total);
    };

    updateSize();
    window.addEventListener('resize', updateSize);

    const rayCanvas = document.createElement('canvas');
    rayCanvas.width = 160;
    rayCanvas.height = 120;
    const rctx = rayCanvas.getContext('2d');
    const rayImg = rctx.createImageData(160, 120);

    const rng = seededRandom(7);
    const { pts, items } = buildBouquet(rng);
    const loosePetals = buildPetals(seededRandom(10));

    const dust = Array.from({ length: DUST_COUNT }, () => ({
      x: rng(),
      y: rng(),
      offset: rng(),
      glow: rng(),
      speed: 1 + Math.floor(rng() * 2),
      char: ['.', '+', '*'][Math.floor(rng() * 3)],
    }));

    const butterflies = Array.from({ length: 18 }, (_, i) => {
      const pal = BUTTERFLY_COLORS[i % BUTTERFLY_COLORS.length];
      const angle = rng() * TAU;
      const speed = 42 + rng() * 48;
      return {
        x: rng() * width,
        y: rng() * height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        baseSpeed: speed,
        wobbleFreq: 1.4 + rng() * 1.8,
        wobbleAmp: 0.4 + rng() * 0.65,
        phase: rng() * TAU,
        color: pal.color,
        accent: pal.accent,
        wingSpeed: 9 + rng() * 5,
        size: 0.68 + rng() * 0.48,
        trail: [],
      };
    });

    const drawButterfly = (x, y, heading, flap, color, accent, s, alpha) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(heading + Math.PI / 2);
      ctx.globalAlpha = alpha;

      const wingScaleX = 0.28 + 0.72 * Math.abs(Math.cos(flap));

      ctx.shadowColor = color;
      ctx.shadowBlur = 12 * s;

      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side * wingScaleX, 1);

        const grad = ctx.createRadialGradient(8 * s, -4 * s, 1, 10 * s, -2 * s, 18 * s);
        grad.addColorStop(0, accent);
        grad.addColorStop(0.55, color);
        grad.addColorStop(1, color + '88');
        ctx.fillStyle = grad;

        ctx.beginPath();
        ctx.moveTo(0, -2 * s);
        ctx.bezierCurveTo(6 * s, -16 * s, 20 * s, -14 * s, 18 * s, -2 * s);
        ctx.bezierCurveTo(16 * s, 4 * s, 6 * s, 5 * s, 0, 2 * s);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(0, 1 * s);
        ctx.bezierCurveTo(10 * s, 3 * s, 14 * s, 11 * s, 9 * s, 15 * s);
        ctx.bezierCurveTo(4 * s, 17 * s, 1 * s, 10 * s, 0, 4 * s);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      }

      ctx.shadowBlur = 4 * s;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(0, 1 * s, 1.3 * s, 6 * s, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = accent;
      ctx.lineWidth = Math.max(0.8, 0.9 * s);
      ctx.beginPath();
      ctx.moveTo(0, -4 * s);
      ctx.quadraticCurveTo(-2.5 * s, -9 * s, -4.5 * s, -11 * s);
      ctx.moveTo(0, -4 * s);
      ctx.quadraticCurveTo(2.5 * s, -9 * s, 4.5 * s, -11 * s);
      ctx.stroke();

      ctx.restore();
    };

    const startTime = performance.now();
    let lastTime = startTime;
    let animId;

    const render = (now) => {
      const seconds = (now - startTime) / 1000;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const phase = (TAU * (seconds - INTRO_SECONDS)) / LOOP_SECONDS;
      const tIntro = Math.min(1, seconds / INTRO_SECONDS);

      const rw = 160, rh = 120;
      const rayGain = RAY_LIGHT * smoothstep(0.15, 0.95, tIntro);
      const data = rayImg.data;
      for (let py = 0; py < rh; py++) {
        const ny = (py / rh) * (height / Math.max(width, 1));
        for (let px = 0; px < rw; px++) {
          const nx = px / rw;
          const ang = Math.atan2(ny + 0.20, nx + 0.25);
          const dist = Math.hypot(nx + 0.25, ny + 0.20);
          const fade = smoothstep(2.0, 0.25, dist);
          const halo = Math.exp(-(Math.pow(nx - 0.5, 2) / 0.16 + Math.pow(ny - 0.5, 2) / 0.30));
          const shafts = 0.5 + 0.28 * Math.sin(ang * 23 + 0.9 * Math.sin(phase)) + 0.22 * Math.sin(ang * 41 - 1.3 * Math.sin(phase + 1.0));
          const beams = Math.pow(clamp(shafts, 0, 1), 2) * fade;
          const g = rayGain * (0.75 * beams + 0.55 * halo);
          const idx = (py * rw + px) * 4;
          data[idx] = Math.min(255, Math.max(5, g * RAY_COLOR[0]));
          data[idx + 1] = Math.min(255, Math.max(5, g * RAY_COLOR[1]));
          data[idx + 2] = Math.min(255, Math.max(5, g * RAY_COLOR[2]));
          data[idx + 3] = 255;
        }
      }
      rctx.putImageData(rayImg, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(rayCanvas, 0, 0, width, height);

      const itemGrow = new Float32Array(items.length);
      const itemBloom = new Float32Array(items.length);
      const itemSway = new Array(items.length);
      const itemEntry = new Array(items.length);

      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        const span = it.kind === PAPER_M ? PAPER_TIMES
          : it.kind === RIBBON_M ? RIBBON_TIMES
          : it.kind === BLOSSOM_M ? SPRAY_TIMES : LILY_TIMES;
        const isPlant = it.kind === FLOWER_M || it.kind === LEAF_M || it.kind === BLOSSOM_M;
        const len = (isPlant ? ENTRY_FLIGHT : 1.0) * (span[1] - span[0]);
        const begin = span[0] + it.delay * (span[1] - span[0] - len);
        const gRaw = clamp((tIntro - begin) / len, 0, 1);
        const glide = isPlant ? Math.pow(1 - gRaw, 2.4) : 0;
        const dip = isPlant ? ENTRY_DIP * Math.pow(Math.sin(Math.PI * clamp((gRaw - 0.62) / 0.38, 0, 1)), 2) : 0;
        itemEntry[i] = [
          it.heading[0] * (ENTRY_DISTANCE * glide - dip) + 0.16 * glide * Math.sin(5 * gRaw + it.phase),
          it.heading[1] * (ENTRY_DISTANCE * glide - dip),
          it.heading[2] * (ENTRY_DISTANCE * glide - dip),
        ];
        itemGrow[i] = isPlant ? (gRaw > 0 ? 1 : 0) : (it.kind === PAPER_M ? smoothstep(0, 1, gRaw) : gRaw);

        const late = BLOOM_TIMES[0] + 0.35 * it.delay * (BLOOM_TIMES[1] - BLOOM_TIMES[0]);
        let b = smoothstep(0, 1, (tIntro - late) / (0.65 * (BLOOM_TIMES[1] - BLOOM_TIMES[0])));
        b *= 1 - BREATH * (0.5 - 0.5 * Math.cos(phase + it.phase * 0.3));
        itemBloom[i] = b;

        const sw = SWAY * (1 - glide);
        itemSway[i] = [sw * Math.sin(2 * phase + it.phase), 0, sw * Math.cos(phase + it.phase)];
      }

      const yaw = ((TURN_ANGLE * Math.PI) / 180) * Math.sin(phase);
      const tilt = (CAMERA_TILT * Math.PI) / 180;
      const cyw = Math.cos(yaw), syw = Math.sin(yaw);
      const ct = Math.cos(tilt), st = Math.sin(tilt);

      zBuf.fill(1e9);
      cBuf.fill(0);
      mBuf.fill(0);
      nBuf.fill(0);

      const shadeAndPlot = (x, y, z, nx, ny, nz, r0, g0, b0, mat, fresh) => {
        const depth = CAMERA_DISTANCE - z;
        if (depth <= 1) return;
        const sc = focal / depth;
        const sx = cx + sc * x;
        const sy = cy - sc * (y - CENTER_HEIGHT);
        const col = Math.floor(sx / cellW);
        const row = Math.floor(sy / cellH);
        if (col < 0 || col >= cols || row < 0 || row >= rows) return;
        const idx = row * cols + col;
        if (depth > zBuf[idx] + 0.045) return;

        const vw = norm3([-x, -y, CAMERA_DISTANCE - z]);
        const facing = nx * vw[0] + ny * vw[1] + nz * vw[2];
        const fnx = facing < 0 ? -nx : nx;
        const fny = facing < 0 ? -ny : ny;
        const fnz = facing < 0 ? -nz : nz;

        const diffuse = Math.max((dot([fnx, fny, fnz], KEY_LIGHT) + 0.3) / 1.3, 0);
        const hv = norm3([KEY_LIGHT[0] + vw[0], KEY_LIGHT[1] + vw[1], KEY_LIGHT[2] + vw[2]]);
        const mirror = Math.max(dot([fnx, fny, fnz], hv), 0);

        const shine = [0, 0.12, 0.08, 0.12, 0.05, 0.08, 0.40, 0.10][mat];
        const amb = [0, 0.56, 0.42, 0.36, 0.66, 0.44, 0.50, 0.62][mat];
        const across = x * 0.8 + y * 0.6 - z * 0.25 + SUN_DRIFT * Math.sin(phase);
        const sun = smoothstep(-0.35, 0.35, Math.sin(across * 1.55 + 0.9) + 0.45);
        const through = (mat === FLOWER_M || mat === PETAL_M || mat === LEAF_M) ? Math.max(-dot([fnx, fny, fnz], KEY_LIGHT), 0) : 0;
        const light = (amb + (1.12 - amb) * diffuse + TRANSLUCENCY * through) * (1 - SUN_SHADOW * (1 - sun));

        const tint = mix3(SHADE_COLOR, SUN_COLOR, sun);
        const spec = 255 * shine * sun * Math.pow(mirror, 20);
        const sr = r0 * light * (tint[0] / 255) + spec + GLOW_COLOR[0] * fresh;
        const sg = g0 * light * (tint[1] / 255) + spec + GLOW_COLOR[1] * fresh;
        const sb = b0 * light * (tint[2] / 255) + spec + GLOW_COLOR[2] * fresh;

        if (depth < zBuf[idx]) {
          zBuf[idx] = depth;
          mBuf[idx] = mat;
        }
        const cnt = nBuf[idx];
        if (cnt === 0) {
          cBuf[idx * 3] = sr;
          cBuf[idx * 3 + 1] = sg;
          cBuf[idx * 3 + 2] = sb;
          nBuf[idx] = 1;
        } else {
          cBuf[idx * 3] = (cBuf[idx * 3] * cnt + sr) / (cnt + 1);
          cBuf[idx * 3 + 1] = (cBuf[idx * 3 + 1] * cnt + sg) / (cnt + 1);
          cBuf[idx * 3 + 2] = (cBuf[idx * 3 + 2] * cnt + sb) / (cnt + 1);
          nBuf[idx] = Math.min(255, cnt + 1);
        }
      };

      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const part = itemGrow[p.item];
        if (tIntro < 1 && (part <= 0 || p.arrive > 1.25 * part)) continue;

        const spread = (tIntro < 1 && p.mat === PAPER_M) ? 0.30 + 0.70 * part : 1;
        const bl = itemBloom[p.item];
        const sw = itemSway[p.item];
        const ent = tIntro < 1 ? itemEntry[p.item] : [0, 0, 0];

        const px0 = KNOT[0] + p.ox * spread + p.lx + p.dx * bl + sw[0] * p.bend + ent[0];
        const py0 = KNOT[1] + p.oy + p.ly + p.dy * bl + sw[1] * p.bend + ent[1];
        const pz0 = KNOT[2] + p.oz * spread + p.lz + p.dz * bl + sw[2] * p.bend + ent[2];

        const x1 = px0 * cyw - pz0 * syw;
        const z1 = px0 * syw + pz0 * cyw;
        const y2 = py0 * ct - z1 * st;
        const z2 = py0 * st + z1 * ct;

        const nx1 = p.nx * cyw - p.nz * syw;
        const nz1 = p.nx * syw + p.nz * cyw;
        const ny2 = p.ny * ct - nz1 * st;
        const nz2 = p.ny * st + nz1 * ct;

        let fresh = 0;
        if (tIntro < 1) {
          const edge = Math.exp(-(1.25 * part - p.arrive) / 0.07) * smoothstep(1.0, 0.8, part);
          const inner = 0.75 * bl * (1 - bl) * (p.mat === FLOWER_M ? 1 : 0);
          fresh = GROW_GLOW * (p.mat === PAPER_M ? edge : inner * smoothstep(1.0, 0.85, tIntro));
        }

        shadeAndPlot(x1, y2, z2, nx1, ny2, nz2, p.r, p.g, p.b, p.mat, fresh);
      }

      const pCount = tIntro < 1 ? PETAL_COUNT : FALLING_PETALS;
      for (let i = 0; i < pCount; i++) {
        const pt = loosePetals[i];
        const fall = (pt.start + phase / TAU) % 1;
        let px = pt.home + 0.40 * Math.sin(phase + pt.drift) + 0.14 * Math.sin(3 * phase + pt.drift);
        let py = 5.7 - 11.6 * fall;
        let pz = pt.depth;
        let sz = pt.size * smoothstep(0, 0.03, fall) * smoothstep(1, 0.97, fall);
        let ang = pt.angle + pt.spin * phase;

        if (tIntro < 1) {
          const pr = clamp((tIntro - pt.launch) / VORTEX_FLIGHT, 0, 1);
          const orbit = pt.around + TAU * VORTEX_TURNS * Math.pow(pr, 0.85);
          const rad = pt.spread * (1.3 + 2.3 * Math.pow(pr, 0.75));
          const h = -5.4 + 11.6 * Math.pow(pr, 1.15);
          const toward = rad * Math.cos(orbit);
          const swx = rad * Math.sin(orbit);
          const swy = h * ct - toward * st;
          const swz = h * st + toward * ct;
          const settle = smoothstep(0.5, 1.0, tIntro) * (i < FALLING_PETALS ? 1 : 0);
          px = swx + (px - swx) * settle;
          py = swy + (py - swy) * settle;
          pz = swz + (pz - swz) * settle;
          sz = sz * settle + pt.size * smoothstep(0, 0.08, pr) * smoothstep(1, 0.94, pr) * (1 - settle);
          ang += 5.0 * pr;
        }

        if (sz < 0.015) continue;
        const fresh = 0.14 * (1 - smoothstep(0.6, 1.0, tIntro));
        const ca = Math.cos(ang), sa = Math.sin(ang);
        for (let rs = -3; rs <= 3; rs++) {
          const sFrac = rs / 3;
          const wScale = Math.cos(sFrac * 1.1);
          for (let ru = -2; ru <= 2; ru++) {
            const uFrac = (ru / 2) * wScale;
            const ox = (uFrac * 0.42 * ca - sFrac * 0.56 * sa) * sz;
            const oy = (uFrac * 0.42 * sa + sFrac * 0.56 * ca) * sz;
            shadeAndPlot(px + ox, py + oy, pz, 0.1, 0.3, 0.95, pt.color[0], pt.color[1], pt.color[2], PETAL_M, fresh);
          }
        }
      }

      ctx.font = `bold ${Math.round(cellH * 1.05)}px Consolas, "Courier New", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const introFade = 0.55 + 0.45 * smoothstep(0.0, 0.7, tIntro);

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const idx = row * cols + col;
          const mat = mBuf[idx];
          if (mat === EMPTY_M) continue;

          const curZ = zBuf[idx];
          let edgeDark = 1.0;
          if (mat !== PETAL_M) {
            let minN = curZ;
            if (row > 0) minN = Math.min(minN, zBuf[idx - cols]);
            if (row < rows - 1) minN = Math.min(minN, zBuf[idx + cols]);
            if (col > 0) minN = Math.min(minN, zBuf[idx - 1]);
            if (col < cols - 1) minN = Math.min(minN, zBuf[idx + 1]);
            edgeDark = 1.0 - OUTLINE * smoothstep(0.06, 0.35, curZ - minN);
          }

          let r = cBuf[idx * 3] * edgeDark * BRIGHTNESS * introFade;
          let g = cBuf[idx * 3 + 1] * edgeDark * BRIGHTNESS * introFade;
          let b = cBuf[idx * 3 + 2] * edgeDark * BRIGHTNESS * introFade;

          const mx = Math.max(r, g, b, 255);
          const norm = 255 / mx;
          r = Math.min(255, Math.round(r * norm));
          g = Math.min(255, Math.round(g * norm));
          b = Math.min(255, Math.round(b * norm));

          const light = r * 0.30 + g * 0.59 + b * 0.11;
          if (light < 6) continue;

          const x = col * cellW;
          const y = row * cellH;

          ctx.fillStyle = `rgba(${r},${g},${b},${CELL_FILL})`;
          ctx.fillRect(x, y, cellW, cellH);

          const tier = (light > 52 ? 1 : 0) + (light > 118 ? 1 : 0);
          const token = TOKENS[mat][tier];
          const ch = token[(col + 5 * row) % token.length];

          ctx.fillStyle = `rgb(${r},${g},${b})`;
          ctx.fillText(ch, x + cellW / 2, y + cellH / 2);
        }
      }

      const turn = phase / TAU;
      for (let i = 0; i < dust.length; i++) {
        const d = dust[i];
        const at = ((d.y - d.speed * turn) % 1 + 1) % 1;
        const px = (d.x + 0.02 * Math.sin(phase + TAU * d.offset)) * width;
        const py = at * height;
        const row = Math.floor(py / cellH);
        const col = Math.floor(px / cellW);
        if (row >= 0 && row < rows && col >= 0 && col < cols && mBuf[row * cols + col] !== EMPTY_M) continue;
        const shine = Math.pow(0.5 + 0.5 * Math.sin(3 * phase + TAU * d.glow), 2) * Math.sin(Math.PI * at) * smoothstep(0.3, 1.0, tIntro);
        ctx.globalAlpha = shine;
        ctx.fillStyle = DUST_COLOR;
        ctx.font = `bold ${Math.max(10, Math.round(16 * fit))}px monospace`;
        ctx.fillText(d.char, px, py);
      }
      ctx.globalAlpha = 1;

      if (seconds > 1.0) {
        const bfFade = Math.min(1, (seconds - 1.0) / 1.4);
        const pad = 40;
        const bfScale = Math.max(0.55, Math.min(1.0, fit));

        for (let bIdx = 0; bIdx < butterflies.length; bIdx++) {
          const b = butterflies[bIdx];
          const turnAngle = Math.sin(seconds * b.wobbleFreq + b.phase) * b.wobbleAmp * dt;
          const curAngle = Math.atan2(b.vy, b.vx) + turnAngle;
          b.vx = Math.cos(curAngle) * b.baseSpeed;
          b.vy = Math.sin(curAngle) * b.baseSpeed;

          b.x += b.vx * dt;
          b.y += b.vy * dt;

          if (b.x < -pad) b.x = width + pad;
          else if (b.x > width + pad) b.x = -pad;
          if (b.y < -pad) b.y = height + pad;
          else if (b.y > height + pad) b.y = -pad;

          const heading = Math.atan2(b.vy, b.vx);

          if (Math.random() < 0.7) {
            b.trail.push({
              x: b.x + (Math.random() - 0.5) * 6 * bfScale,
              y: b.y + (Math.random() - 0.5) * 6 * bfScale,
              life: 1,
              r: (Math.random() * 2 + 0.7) * bfScale,
              color: Math.random() < 0.45 ? '#ffffff' : b.color,
              vx: (Math.random() - 0.5) * 0.4,
              vy: Math.random() * 0.3 + 0.08,
            });
          }

          for (let j = b.trail.length - 1; j >= 0; j--) {
            const p = b.trail[j];
            p.life -= 0.024;
            p.x += p.vx;
            p.y += p.vy;

            if (p.life <= 0) {
              b.trail.splice(j, 1);
              continue;
            }

            ctx.save();
            ctx.globalAlpha = p.life * 0.85 * bfFade;
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 7 * p.life * bfScale;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          const flap = seconds * b.wingSpeed + b.phase;
          drawButterfly(b.x, b.y, heading, flap, b.color, b.accent, b.size * bfScale, bfFade);
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      window.removeEventListener('resize', updateSize);
      cancelAnimationFrame(animId);
    };
  }, [replayKey, started]);

  const captionStyle = isMobile
    ? {
        position: 'fixed',
        bottom: '74px',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '88vw',
        maxWidth: '380px',
        padding: '4px 8px',
        color: '#f5f5f5',
        fontFamily: 'Consolas, "JetBrains Mono", "Courier New", monospace',
        fontSize: '12px',
        lineHeight: 1.55,
        textAlign: 'center',
        letterSpacing: '0.03em',
        textShadow: '0 1px 6px rgba(0, 0, 0, 0.85)',
        zIndex: 10,
      }
    : {
        position: 'fixed',
        top: '50%',
        left: '64%',
        transform: 'translateY(-50%)',
        maxWidth: '340px',
        padding: '4px 8px',
        color: '#f5f5f5',
        fontFamily: 'Consolas, "JetBrains Mono", "Courier New", monospace',
        fontSize: '14px',
        lineHeight: 1.6,
        textAlign: 'left',
        letterSpacing: '0.04em',
        textShadow: '0 1px 6px rgba(0, 0, 0, 0.85)',
        zIndex: 10,
      };

  return (
    <div
      className={className}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: '#050505',
        overflow: 'hidden',
      }}
    >
      <audio ref={audioRef} src={myUniverseMusic} loop preload="auto" />

      {!started && (
        <div
          onClick={handleStart}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 50,
            backgroundColor: '#050505',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            fontFamily: 'Consolas, "JetBrains Mono", "Courier New", monospace',
            color: '#fce7f3',
          }}
        >
          <button
            style={{
              padding: '12px 28px',
              borderRadius: '9999px',
              backgroundColor: 'rgba(24, 24, 27, 0.9)',
              border: '1px solid rgba(244, 114, 182, 0.55)',
              color: '#fce7f3',
              fontSize: '14px',
              letterSpacing: '0.08em',
              cursor: 'pointer',
              boxShadow: '0 0 24px rgba(244, 114, 182, 0.2)',
            }}
          >
            [ tap to open ]
          </button>
        </div>
      )}

      <canvas
        ref={canvasRef}
        style={{ display: 'block', width: '100%', height: '100%' }}
      />
      {showCaption && (
        <div style={captionStyle}>
          {typedText}
          <span style={{ opacity: showCursor ? 1 : 0, marginLeft: '2px' }}>|</span>
        </div>
      )}
      {started && (
        <div
          style={{
            position: 'fixed',
            bottom: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            zIndex: 20,
          }}
        >
          <button
            onClick={handleReplay}
            style={{
              padding: '8px 18px',
              borderRadius: '9999px',
              backgroundColor: 'rgba(24, 24, 27, 0.8)',
              border: '1px solid rgba(244, 114, 182, 0.45)',
              color: '#fce7f3',
              fontSize: '12px',
              fontWeight: 500,
              cursor: 'pointer',
              backdropFilter: 'blur(8px)',
            }}
          >
            ↻ Replay
          </button>
          <button
            onClick={toggleMusic}
            style={{
              padding: '8px 18px',
              borderRadius: '9999px',
              backgroundColor: 'rgba(24, 24, 27, 0.8)',
              border: '1px solid rgba(244, 114, 182, 0.45)',
              color: '#fce7f3',
              fontSize: '12px',
              fontWeight: 500,
              cursor: 'pointer',
              backdropFilter: 'blur(8px)',
            }}
          >
            {isPlaying ? '♫ Pause' : '♫ Play'}
          </button>
        </div>
      )}
    </div>
  );
}