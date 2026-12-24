// Emberwild world building: seeded decoration, the teal river with its
// bridges, treasure nodes for all seven kinds, and village/oasis dressing.

import { WORLD, ZONES, zoneAt } from './data.js';

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

// The river: a teal band winding down the west, crossed by two bridges.
export function riverCenterX(y) { return 820 + Math.sin(y / 420) * 190 + Math.sin(y / 173) * 60; }
export const RIVER_HALF = 78;
export const BRIDGES = [ { y: 1150, half: 64 }, { y: 560, half: 64 } ];
export function inRiver(x, y) {
  if (y > 1500) return false;
  if (Math.abs(x - riverCenterX(y)) > RIVER_HALF) return false;
  return !BRIDGES.some((b) => Math.abs(y - b.y) < b.half);
}
export function onBridge(x, y) {
  return BRIDGES.some((b) => Math.abs(y - b.y) < b.half) && Math.abs(x - riverCenterX(y)) < RIVER_HALF + 90;
}

const NODE_SPOTS = {
  sunfruit: [[300,1900],[620,1980],[180,1350],[980,1700],[520,1180],[1080,2050],[260,2200],[860,1320]],
  pearl:    [[700,380],[960,700],[640,900],[1010,300],[760,1240],[880,150]],
  resin:    [[1400,1400],[1750,1750],[1300,1980],[1950,1500],[1600,1250],[1850,2050]],
  flint:    [[1900,300],[2250,650],[2600,350],[1750,850],[2850,800],[2400,950]],
  salt:     [[2350,1350],[2700,1500],[2950,1300],[2500,1720],[3000,1680]],
  ember:    [[2450,1980],[2900,1950],[3050,2200],[2550,2250],[2980,2050]],
  seed:     [[1500,1650],[480,1450],[2200,520],[2650,1350],[900,480]],
};

export function buildWorld() {
  const rand = rng(20261224);
  const decor = [];
  for (let i = 0; i < 900; i++) {
    const x = 40 + rand() * (WORLD.w - 80);
    const y = 40 + rand() * (WORLD.h - 80);
    if (inRiver(x, y)) continue;
    const z = zoneAt(x, y).id;
    let kind = 'grass';
    if (z === 'savanna' || z === 'grove') kind = rand() < 0.34 ? 'acacia' : 'grass';
    else if (z === 'river' || z === 'oasis') kind = rand() < 0.3 ? 'palm' : 'reed';
    else if (z === 'mesa') kind = rand() < 0.42 ? 'mesaRock' : 'pebble';
    else if (z === 'salt') kind = rand() < 0.3 ? 'saltSpire' : 'pebble';
    decor.push({ kind, x, y, s: 0.7 + rand() * 0.8, flip: rand() < 0.5 ? -1 : 1, tone: rand() });
  }
  // Solid obstacles: big trees and mesa rocks block walking (not riding fast, still block).
  const solids = decor.filter((d) => (d.kind === 'acacia' || d.kind === 'mesaRock') && d.s > 1.05)
    .map((d) => ({ x: d.x, y: d.y, r: 20 * d.s }));

  const nodes = [];
  for (const [item, spots] of Object.entries(NODE_SPOTS)) {
    for (const [x, y] of spots) nodes.push({ item, x, y, taken: 0, phase: rand() * 6.28 });
  }

  const huts = [
    { x: 340, y: 1520 }, { x: 540, y: 1500 }, { x: 380, y: 1740 }, { x: 580, y: 1760 }, { x: 460, y: 1400 },
    { x: 2520, y: 2050 }, { x: 2920, y: 2120 },
  ];
  return { decor, solids, nodes, huts };
}

export function zoneRects() { return ZONES; }
