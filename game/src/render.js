// Emberwild rendering: sun-baked amber savanna, teal rivers, parchment maps.
// Everything is drawn with canvas paths — no image files, no network.

import { WORLD, ZONES, ROAD, LANDMARKS, ITEMS } from './data.js';
import { riverCenterX, RIVER_HALF, BRIDGES } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function circle(ctx, x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fillStyle = fill; ctx.fill(); }

export function drawWorld(ctx, st, W, H) {
  const scale = st.scale;
  const camX = st.cam.x, camY = st.cam.y;
  const sx = (x) => (x - camX) * scale + W / 2;
  const sy = (y) => (y - camY) * scale + H / 2;
  const view = { x0: camX - W / 2 / scale - 90, x1: camX + W / 2 / scale + 90, y0: camY - H / 2 / scale - 90, y1: camY + H / 2 / scale + 90 };

  // --- zone grounds with patchwork ---
  for (const z of ZONES) {
    ctx.fillStyle = z.ground;
    ctx.fillRect(sx(z.x), sy(z.y), z.w * scale, z.h * scale);
    ctx.fillStyle = z.ground2;
    const cell = 210;
    for (let gx = Math.floor(z.x / cell); gx * cell < z.x + z.w; gx++) {
      for (let gy = Math.floor(z.y / cell); gy * cell < z.y + z.h; gy++) {
        if ((gx + gy) % 2 === 0) continue;
        const px = Math.max(gx * cell, z.x), py = Math.max(gy * cell, z.y);
        const pw = Math.min(cell, z.x + z.w - px), ph = Math.min(cell, z.y + z.h - py);
        if (px > view.x1 || py > view.y1 || px + pw < view.x0 || py + ph < view.y0) continue;
        ctx.globalAlpha = 0.35;
        ctx.fillRect(sx(px), sy(py), pw * scale, ph * scale);
        ctx.globalAlpha = 1;
      }
    }
  }
  // world edge: parchment border
  ctx.strokeStyle = '#7a4a16'; ctx.lineWidth = 6;
  ctx.strokeRect(sx(0), sy(0), WORLD.w * scale, WORLD.h * scale);

  // --- the teal river ---
  ctx.lineCap = 'round';
  for (const [wdt, col] of [[RIVER_HALF * 2 + 26, '#d9c07a'], [RIVER_HALF * 2, '#17a398'], [RIVER_HALF * 1.15, '#2ec4b6']]) {
    ctx.beginPath();
    for (let y = -40; y <= 1560; y += 40) {
      const px = sx(riverCenterX(y)), py = sy(y);
      if (y === -40) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = col; ctx.lineWidth = wdt * scale; ctx.stroke();
  }
  // river sparkle
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 26; i++) {
    const y = ((i * 173 + st.t * 46) % 1520);
    const x = riverCenterX(y) + Math.sin(i * 7.3) * 44;
    if (x < view.x0 || x > view.x1 || y < view.y0 || y > view.y1) continue;
    ctx.beginPath(); ctx.moveTo(sx(x) - 13 * scale, sy(y)); ctx.lineTo(sx(x) + 13 * scale, sy(y)); ctx.stroke();
  }
  // oasis pool, west of the Crown tower so the tower stands on dry stone
  circle(ctx, sx(2540), sy(2160), 138 * scale, '#d9c07a');
  circle(ctx, sx(2540), sy(2160), 120 * scale, '#17a398');
  circle(ctx, sx(2505), sy(2125), 66 * scale, '#2ec4b6');

  // --- bridges ---
  for (const b of BRIDGES) {
    const cx = riverCenterX(b.y);
    ctx.save(); ctx.translate(sx(cx), sy(b.y));
    ctx.fillStyle = '#8a5a24';
    rr(ctx, -(RIVER_HALF + 70) * scale, -34 * scale, (RIVER_HALF + 70) * 2 * scale, 68 * scale, 8 * scale); ctx.fill();
    ctx.strokeStyle = '#5d3a10'; ctx.lineWidth = 2;
    for (let i = -6; i <= 6; i++) {
      ctx.beginPath(); ctx.moveTo(i * 22 * scale, -34 * scale); ctx.lineTo(i * 22 * scale, 34 * scale); ctx.stroke();
    }
    ctx.fillStyle = '#a06a2c';
    ctx.fillRect(-(RIVER_HALF + 70) * scale, -40 * scale, (RIVER_HALF + 70) * 2 * scale, 9 * scale);
    ctx.fillRect(-(RIVER_HALF + 70) * scale, 31 * scale, (RIVER_HALF + 70) * 2 * scale, 9 * scale);
    ctx.restore();
  }

  // --- the Amber Road (dotted route) ---
  ctx.beginPath();
  ROAD.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(sx(x), sy(y)); else ctx.lineTo(sx(x), sy(y)); });
  ctx.strokeStyle = 'rgba(122,74,22,.85)'; ctx.lineWidth = 15 * scale; ctx.setLineDash([2, 26 * scale]); ctx.stroke();
  ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 8 * scale; ctx.stroke();
  ctx.setLineDash([]);

  // --- huts ---
  for (const h of st.huts) {
    if (h.x < view.x0 || h.x > view.x1 || h.y < view.y0 || h.y > view.y1) continue;
    const x = sx(h.x), y = sy(h.y), s = scale;
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(x, y + 34 * s, 52 * s, 13 * s, 0, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#f3e0b0'; rr(ctx, x - 42 * s, y - 18 * s, 84 * s, 52 * s, 7 * s); ctx.fill();
    ctx.strokeStyle = '#7a4a16'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 54 * s, y - 16 * s); ctx.lineTo(x, y - 62 * s); ctx.lineTo(x + 54 * s, y - 16 * s); ctx.closePath();
    ctx.fillStyle = '#b3541e'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5d3a10'; rr(ctx, x - 11 * s, y + 2 * s, 22 * s, 32 * s, 5 * s); ctx.fill();
    ctx.fillStyle = '#7fe3d0'; rr(ctx, x + 18 * s, y - 4 * s, 15 * s, 15 * s, 3 * s); ctx.fill();
  }

  // --- decor, y-sorted with actors later via two passes ---
  const sorted = st.decor.filter((d) => d.x > view.x0 && d.x < view.x1 && d.y > view.y0 && d.y < view.y1)
    .sort((a, b) => a.y - b.y);
  for (const d of sorted) drawDecor(ctx, d, sx(d.x), sy(d.y), scale, st.t);

  // --- treasure nodes ---
  for (const n of st.nodes) {
    if (n.taken > 0 || n.x < view.x0 || n.x > view.x1 || n.y < view.y0 || n.y > view.y1) continue;
    const it = ITEMS[n.item];
    const bob = Math.sin(st.t * 2.6 + n.phase) * 4 * scale;
    const x = sx(n.x), y = sy(n.y) + bob;
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 30 * scale);
    glow.addColorStop(0, 'rgba(255,240,170,.95)'); glow.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, 30 * scale, 0, 6.283); ctx.fill();
    circle(ctx, x, y, 13 * scale, it.color);
    ctx.strokeStyle = '#7a4a16'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 13 * scale, 0, 6.283); ctx.stroke();
    ctx.font = `${Math.max(11, 17 * scale)}px Georgia`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#4a2703'; ctx.fillText(it.icon, x, y + 1);
  }

  // --- beacons + Crown Beacon tower ---
  for (const b of st.beacons) drawBeacon(ctx, sx(b.x), sy(b.y), scale, b.lit, st.t, b.name);
  drawCrown(ctx, sx(2750), sy(2100), scale, st.crownLit, st.t);

  // --- beasts, folk, player (y order) ---
  const actors = [];
  for (const b of st.beasts) if (!(st.player.riding && b.rideable)) actors.push({ y: b.y, f: () => drawBeast(ctx, b, sx(b.x), sy(b.y), scale, st.t) });
  for (const n of st.npcs) actors.push({ y: n.y, f: () => drawPerson(ctx, sx(n.x), sy(n.y), scale, n.color, n.hat, 0, st.t + n.x, n.name) });
  actors.push({ y: st.player.y, f: () => drawPlayer(ctx, st, sx(st.player.x), sy(st.player.y), scale) });
  actors.sort((a, b) => a.y - b.y).forEach((a) => a.f());

  // --- quest marker ---
  if (st.target) {
    const tx = sx(st.target.x), ty = sy(st.target.y);
    const bounce = Math.abs(Math.sin(st.t * 3.2)) * 14;
    if (tx > -40 && tx < W + 40 && ty > -60 && ty < H + 40) {
      ctx.font = `bold ${Math.max(26, 40 * scale)}px Georgia`; ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd700'; ctx.strokeStyle = '#7a4a16'; ctx.lineWidth = 4;
      ctx.strokeText('✦', tx, ty - 74 * scale - bounce); ctx.fillText('✦', tx, ty - 74 * scale - bounce);
      ctx.strokeStyle = 'rgba(255,215,0,.8)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(tx, ty, (30 + Math.sin(st.t * 3.2) * 6) * scale, 0, 6.283); ctx.stroke();
    } else {
      // edge arrow pointing to the quest
      const cx = W / 2, cy = H / 2;
      const ang = Math.atan2(ty - cy, tx - cx);
      const ex = Math.max(46, Math.min(W - 46, cx + Math.cos(ang) * (W / 2 - 52)));
      const ey = Math.max(120, Math.min(H - 130, cy + Math.sin(ang) * (H / 2 - 70)));
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(ang);
      ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(-14, -15); ctx.lineTo(-6, 0); ctx.lineTo(-14, 15); ctx.closePath();
      ctx.fillStyle = '#ffd700'; ctx.fill(); ctx.strokeStyle = '#7a4a16'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();
      ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff7e0';
      ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.lineWidth = 4;
      const dist = Math.round(Math.hypot(st.target.x - st.player.x, st.target.y - st.player.y) / 10);
      ctx.strokeText(`✦ ${dist}m`, ex, ey + 34); ctx.fillText(`✦ ${dist}m`, ex, ey + 34);
    }
  }

  // --- particles ---
  for (const p of st.particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    circle(ctx, sx(p.x), sy(p.y), p.r * scale, p.color);
    ctx.globalAlpha = 1;
  }

  drawSky(ctx, st, W, H);
}

function drawDecor(ctx, d, x, y, s, t) {
  const u = s * d.s;
  if (d.kind === 'grass') {
    ctx.strokeStyle = d.tone < 0.5 ? '#b3892f' : '#8a9a3a'; ctx.lineWidth = 2.4 * u;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(x + i * 5 * u, y);
      ctx.quadraticCurveTo(x + i * 7 * u, y - 13 * u, x + (i * 9 + Math.sin(t * 1.6 + d.x) * 3) * u, y - 22 * u); ctx.stroke();
    }
  } else if (d.kind === 'reed') {
    ctx.strokeStyle = '#2e7d5b'; ctx.lineWidth = 3 * u;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(x + i * 7 * u, y); ctx.lineTo(x + i * 10 * u, y - 34 * u); ctx.stroke();
      circle(ctx, x + i * 10 * u, y - 37 * u, 4.5 * u, '#8a5a24');
    }
  } else if (d.kind === 'acacia') {
    ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.beginPath(); ctx.ellipse(x + 14 * u, y + 6 * u, 46 * u, 11 * u, 0, 0, 6.283); ctx.fill();
    ctx.strokeStyle = '#5d3a10'; ctx.lineWidth = 7 * u; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 4 * d.flip * u, y - 34 * u, x + 16 * d.flip * u, y - 52 * u); ctx.stroke();
    ctx.lineWidth = 4.5 * u;
    ctx.beginPath(); ctx.moveTo(x + 8 * d.flip * u, y - 40 * u); ctx.lineTo(x - 24 * d.flip * u, y - 58 * u); ctx.stroke();
    for (const [ox, oy, r] of [[-26, -64, 34], [8, -76, 42], [38, -62, 30]]) {
      ctx.beginPath(); ctx.ellipse(x + ox * d.flip * u, y + oy * u, r * u, r * 0.42 * u, 0, 0, 6.283);
      ctx.fillStyle = d.tone < 0.5 ? '#5e8c31' : '#6fa03a'; ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(x + 6 * d.flip * u, y - 82 * u, 34 * u, 13 * u, 0, 0, 6.283);
    ctx.fillStyle = '#84b84a'; ctx.fill();
  } else if (d.kind === 'palm') {
    ctx.strokeStyle = '#7a4a16'; ctx.lineWidth = 6 * u; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 12 * d.flip * u, y - 44 * u, x + 24 * d.flip * u, y - 74 * u); ctx.stroke();
    ctx.strokeStyle = '#2e9e5b'; ctx.lineWidth = 4.5 * u;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.283 + d.tone;
      ctx.beginPath(); ctx.moveTo(x + 24 * d.flip * u, y - 74 * u);
      ctx.quadraticCurveTo(x + (24 * d.flip + Math.cos(a) * 30) * u, y + (-92 + Math.sin(a) * 8) * u,
        x + (24 * d.flip + Math.cos(a) * 48) * u, y + (-66 + Math.sin(a) * 16) * u); ctx.stroke();
    }
    circle(ctx, x + 20 * d.flip * u, y - 68 * u, 5 * u, '#ff9f43');
    circle(ctx, x + 29 * d.flip * u, y - 66 * u, 5 * u, '#ff9f43');
  } else if (d.kind === 'mesaRock') {
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(x + 10 * u, y + 8 * u, 44 * u, 10 * u, 0, 0, 6.283); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 42 * u, y + 6 * u); ctx.lineTo(x - 26 * u, y - 38 * u); ctx.lineTo(x + 14 * u, y - 52 * u);
    ctx.lineTo(x + 40 * u, y - 20 * u); ctx.lineTo(x + 44 * u, y + 6 * u); ctx.closePath();
    ctx.fillStyle = d.tone < 0.5 ? '#b3541e' : '#a34a2a'; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 26 * u, y - 38 * u); ctx.lineTo(x + 14 * u, y - 52 * u); ctx.lineTo(x + 40 * u, y - 20 * u); ctx.lineTo(x + 2 * u, y - 16 * u); ctx.closePath();
    ctx.fillStyle = '#d97b4a'; ctx.fill();
    ctx.strokeStyle = 'rgba(90,40,10,.55)'; ctx.lineWidth = 2.4 * u;
    ctx.beginPath(); ctx.moveTo(x - 34 * u, y - 12 * u); ctx.lineTo(x + 42 * u, y - 8 * u); ctx.stroke();
  } else if (d.kind === 'saltSpire') {
    ctx.beginPath(); ctx.moveTo(x - 15 * u, y); ctx.lineTo(x, y - 52 * u); ctx.lineTo(x + 15 * u, y); ctx.closePath();
    ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = '#c9b98a'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - 52 * u); ctx.lineTo(x + 15 * u, y); ctx.lineTo(x + 2 * u, y); ctx.closePath();
    ctx.fillStyle = '#e8dcc0'; ctx.fill();
  } else {
    ctx.beginPath(); ctx.ellipse(x, y, 13 * u, 8 * u, 0, 0, 6.283);
    ctx.fillStyle = d.tone < 0.5 ? 'rgba(122,74,22,.4)' : 'rgba(255,255,255,.45)'; ctx.fill();
  }
}

function drawBeacon(ctx, x, y, s, lit, t, name) {
  ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(x, y + 8 * s, 30 * s, 8 * s, 0, 0, 6.283); ctx.fill();
  ctx.fillStyle = '#8d6e63'; rr(ctx, x - 17 * s, y - 62 * s, 34 * s, 68 * s, 6 * s); ctx.fill();
  ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = '#5d4037'; rr(ctx, x - 23 * s, y - 74 * s, 46 * s, 14 * s, 5 * s); ctx.fill();
  if (lit) drawFlame(ctx, x, y - 84 * s, s * 1.15, t);
  else circle(ctx, x, y - 84 * s, 8 * s, '#6d4c41');
  ctx.font = `bold ${Math.max(11, 15 * s)}px Georgia`; ctx.textAlign = 'center';
  ctx.fillStyle = '#fff7e0'; ctx.strokeStyle = 'rgba(0,0,0,.65)'; ctx.lineWidth = 4;
  ctx.strokeText(name, x, y + 30 * s); ctx.fillText(name, x, y + 30 * s);
}

function drawCrown(ctx, x, y, s, lit, t) {
  ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(x, y + 16 * s, 74 * s, 16 * s, 0, 0, 6.283); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 46 * s, y + 14 * s); ctx.lineTo(x - 30 * s, y - 128 * s); ctx.lineTo(x + 30 * s, y - 128 * s); ctx.lineTo(x + 46 * s, y + 14 * s); ctx.closePath();
  ctx.fillStyle = '#a1887f'; ctx.fill(); ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(93,64,55,.6)'; ctx.lineWidth = 2.4;
  for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x - (46 - i * 3.4) * s, y + (14 - i * 28) * s); ctx.lineTo(x + (46 - i * 3.4) * s, y + (14 - i * 28) * s); ctx.stroke(); }
  // golden crown rim
  ctx.fillStyle = '#f4b942';
  ctx.beginPath();
  ctx.moveTo(x - 42 * s, y - 128 * s);
  for (let i = 0; i < 5; i++) { ctx.lineTo(x + (-42 + i * 21 + 10) * s, y - 162 * s); ctx.lineTo(x + (-42 + (i + 1) * 21) * s, y - 128 * s); }
  ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#7a4a16'; ctx.lineWidth = 2.4; ctx.stroke();
  if (lit) {
    const glow = ctx.createRadialGradient(x, y - 150 * s, 4, x, y - 150 * s, 170 * s);
    glow.addColorStop(0, 'rgba(255,180,60,.8)'); glow.addColorStop(1, 'rgba(255,180,60,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y - 150 * s, 170 * s, 0, 6.283); ctx.fill();
    drawFlame(ctx, x, y - 146 * s, s * 2.5, t);
  }
  ctx.font = `bold ${Math.max(13, 19 * s)}px Georgia`; ctx.textAlign = 'center';
  ctx.fillStyle = '#fff7e0'; ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.lineWidth = 4.5;
  ctx.strokeText('♛ Crown Beacon', x, y + 44 * s); ctx.fillText('♛ Crown Beacon', x, y + 44 * s);
}

function drawFlame(ctx, x, y, s, t) {
  const flick = Math.sin(t * 11 + x) * 3 * s;
  for (const [r, col, dy] of [[17, '#ff6b35', 0], [11.5, '#ffa62b', -7], [6, '#ffe45e', -13]]) {
    ctx.beginPath();
    ctx.moveTo(x - r * s, y);
    ctx.quadraticCurveTo(x - r * s, y - r * 1.7 * s, x + flick, y - r * 2.9 * s + dy * s);
    ctx.quadraticCurveTo(x + r * s, y - r * 1.7 * s, x + r * s, y);
    ctx.quadraticCurveTo(x, y + r * 0.45 * s, x - r * s, y);
    ctx.fillStyle = col; ctx.fill();
  }
}

export function drawPerson(ctx, x, y, s, robe, hat, walk, t, name) {
  const bob = Math.abs(Math.sin(walk)) * 3.4 * s;
  ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(x, y + 4 * s, 17 * s, 6 * s, 0, 0, 6.283); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 15 * s, y + 2 * s); ctx.quadraticCurveTo(x - 12 * s, y - 34 * s - bob, x, y - 38 * s - bob);
  ctx.quadraticCurveTo(x + 12 * s, y - 34 * s - bob, x + 15 * s, y + 2 * s); ctx.closePath();
  ctx.fillStyle = robe; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffd166'; ctx.fillRect(x - 12 * s, y - 16 * s - bob, 24 * s, 4.5 * s);
  circle(ctx, x, y - 47 * s - bob, 11.5 * s, '#c68642');
  ctx.beginPath(); ctx.ellipse(x, y - 55 * s - bob, 19 * s, 6 * s, 0, 0, 6.283); ctx.fillStyle = hat; ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 1.6; ctx.stroke();
  circle(ctx, x, y - 59 * s - bob, 9 * s, hat);
  if (name) {
    ctx.font = `bold ${Math.max(11.5, 15.5 * s)}px Georgia`; ctx.textAlign = 'center';
    ctx.fillStyle = '#fff7e0'; ctx.strokeStyle = 'rgba(0,0,0,.72)'; ctx.lineWidth = 4;
    ctx.strokeText(name, x, y - 76 * s - bob); ctx.fillText(name, x, y - 76 * s - bob);
  }
}

function drawBeast(ctx, b, x, y, s, t) {
  const trot = Math.sin(t * 7 + b.x) * (b.moving ? 4 : 1) * s;
  ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(x, y + 8 * s, 30 * s, 8 * s, 0, 0, 6.283); ctx.fill();
  const dir = b.dir || 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  ctx.strokeStyle = b.color; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
  for (const lx of [-16, 14]) {
    ctx.beginPath(); ctx.moveTo(lx * s, -8 * s); ctx.lineTo((lx + trot / s) * s, 8 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo((lx + 7) * s, -8 * s); ctx.lineTo((lx + 7 - trot / s) * s, 8 * s); ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(0, -20 * s, 30 * s, 16 * s, 0, 0, 6.283); ctx.fillStyle = b.color; ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 2; ctx.stroke();
  if (b.rideable) { ctx.fillStyle = '#0d6e5f'; rr(ctx, -16 * s, -38 * s, 32 * s, 13 * s, 5 * s); ctx.fill(); ctx.strokeStyle = '#f4b942'; ctx.stroke(); }
  ctx.strokeStyle = b.color; ctx.lineWidth = 11 * s;
  ctx.beginPath(); ctx.moveTo(24 * s, -26 * s); ctx.quadraticCurveTo(38 * s, -42 * s, 44 * s, -50 * s); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(50 * s, -52 * s, 14 * s, 9.5 * s, 0.5, 0, 6.283); ctx.fillStyle = b.color; ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#5d3a10'; ctx.lineWidth = 3.4 * s;
  ctx.beginPath(); ctx.moveTo(40 * s, -60 * s); ctx.lineTo(34 * s, -76 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(47 * s, -62 * s); ctx.lineTo(45 * s, -78 * s); ctx.stroke();
  circle(ctx, 54 * s, -55 * s, 2.8 * s, '#201005');
  ctx.strokeStyle = '#8a5a24'; ctx.lineWidth = 5 * s;
  ctx.beginPath(); ctx.moveTo(-28 * s, -28 * s); ctx.quadraticCurveTo(-42 * s, -16 * s, -38 * s, 0); ctx.stroke();
  ctx.restore();
  ctx.font = `bold ${Math.max(11, 14.5 * s)}px Georgia`; ctx.textAlign = 'center';
  ctx.fillStyle = '#fff7e0'; ctx.strokeStyle = 'rgba(0,0,0,.68)'; ctx.lineWidth = 4;
  ctx.strokeText(b.name, x, y - 88 * s); ctx.fillText(b.name, x, y - 88 * s);
}

function drawPlayer(ctx, st, x, y, s) {
  const p = st.player;
  if (p.riding) {
    const strider = st.beasts.find((b) => b.rideable);
    drawBeast(ctx, { ...strider, dir: p.dir, moving: p.moving, name: '' }, x, y, s * 1.12, st.t);
    drawPerson(ctx, x, y - 34 * s, s * 0.92, '#0d6e5f', '#f4b942', 0, st.t, 'You ✦ on Sunstrider');
  } else {
    drawPerson(ctx, x, y, s * 1.08, '#0d6e5f', '#f4b942', p.walk, st.t, 'You ✦');
  }
  // golden ring so the player is unmistakable at a glance
  ctx.strokeStyle = 'rgba(255,215,0,.9)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(x, y + 6 * s, 26 * s, 10 * s, 0, 0, 6.283); ctx.stroke();
}

function drawSky(ctx, st, W, H) {
  // day cycle tint: st.day 0..1 (0 dawn, .5 noon, .8 dusk, 1 night)
  const d = st.day;
  let tint = null;
  if (d > 0.72 && d <= 0.86) tint = `rgba(255,110,40,${(d - 0.72) / 0.14 * 0.22})`;
  else if (d > 0.86) tint = `rgba(16,20,64,${Math.min(0.42, (d - 0.86) / 0.14 * 0.42)})`;
  else if (d < 0.08) tint = `rgba(255,170,90,${(0.08 - d) / 0.08 * 0.16})`;
  if (tint) { ctx.fillStyle = tint; ctx.fillRect(0, 0, W, H); }
  if (st.weather === 'rain') {
    ctx.strokeStyle = 'rgba(180,230,255,.65)'; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 90; i++) {
      const x = ((i * 137 + st.t * 260) % (W + 60)) - 30;
      const y = ((i * 251 + st.t * 620) % (H + 40)) - 20;
      ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 20);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(40,70,110,.14)'; ctx.fillRect(0, 0, W, H);
  } else if (st.weather === 'breeze') {
    ctx.fillStyle = 'rgba(255,240,190,.85)';
    for (let i = 0; i < 34; i++) {
      const x = ((i * 197 + st.t * 150) % (W + 40)) - 20;
      const y = (i * 113) % H + Math.sin(st.t * 2 + i) * 16;
      ctx.beginPath(); ctx.ellipse(x, y, 5, 2.4, st.t + i, 0, 6.283); ctx.fill();
    }
  }
  const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.42, W / 2, H / 2, Math.max(W, H) * 0.78);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(40,18,0,.34)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
}

// ---------- maps ----------
function paintMapBase(ctx, w, h) {
  const kx = w / WORLD.w, ky = h / WORLD.h;
  for (const z of ZONES) { ctx.fillStyle = z.ground; ctx.fillRect(z.x * kx, z.y * ky, z.w * kx, z.h * ky); }
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let y = 0; y <= 1560; y += 40) { const px = riverCenterX(y) * kx, py = y * ky; if (y === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
  ctx.strokeStyle = '#17a398'; ctx.lineWidth = Math.max(5, RIVER_HALF * 1.5 * kx); ctx.stroke();
  circle(ctx, 2540 * kx, 2160 * ky, 118 * kx, '#17a398');
  ctx.beginPath();
  ROAD.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x * kx, y * ky); else ctx.lineTo(x * kx, y * ky); });
  ctx.strokeStyle = '#7a4a16'; ctx.lineWidth = Math.max(2.4, 13 * kx); ctx.setLineDash([1, Math.max(6, 24 * kx)]); ctx.stroke();
  ctx.setLineDash([]);
  return { kx, ky };
}

export function drawMinimap(ctx, st, w, h) {
  ctx.clearRect(0, 0, w, h);
  const { kx, ky } = paintMapBase(ctx, w, h);
  for (const n of st.npcs) circle(ctx, n.x * kx, n.y * ky, 3.4, '#8a3b08');
  for (const b of st.beacons) circle(ctx, b.x * kx, b.y * ky, 4, b.lit ? '#ff8c42' : '#6d4c41');
  if (st.target) {
    ctx.font = 'bold 19px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffd700'; ctx.strokeStyle = '#7a4a16'; ctx.lineWidth = 3;
    ctx.strokeText('✦', st.target.x * kx, st.target.y * ky); ctx.fillText('✦', st.target.x * kx, st.target.y * ky);
  }
  circle(ctx, st.player.x * kx, st.player.y * ky, 6.5, '#ffffff');
  ctx.strokeStyle = '#0d6e5f'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(st.player.x * kx, st.player.y * ky, 6.5, 0, 6.283); ctx.stroke();
  ctx.font = 'bold 13px Georgia'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#4a2703'; ctx.fillText('N ↑', 6, 16);
}

export function drawBigMap(ctx, st, w, h) {
  ctx.clearRect(0, 0, w, h);
  const { kx, ky } = paintMapBase(ctx, w, h);
  ctx.textAlign = 'center';
  for (const z of ZONES) {
    ctx.font = 'bold 25px Georgia';
    ctx.fillStyle = 'rgba(74,39,3,.88)'; ctx.strokeStyle = 'rgba(247,227,174,.85)'; ctx.lineWidth = 5;
    ctx.strokeText(z.name.toUpperCase(), z.label[0] * kx, z.label[1] * ky);
    ctx.fillText(z.name.toUpperCase(), z.label[0] * kx, z.label[1] * ky);
  }
  for (const l of LANDMARKS) {
    circle(ctx, l.x * kx, l.y * ky, 7, '#4a2703');
    ctx.font = 'bold 19px Georgia'; ctx.fillStyle = '#4a2703';
    ctx.strokeStyle = 'rgba(247,227,174,.9)'; ctx.lineWidth = 4;
    ctx.strokeText(`${l.icon} ${l.name}`, l.x * kx, l.y * ky - 14);
    ctx.fillText(`${l.icon} ${l.name}`, l.x * kx, l.y * ky - 14);
  }
  for (const n of st.npcs) {
    circle(ctx, n.x * kx, n.y * ky, 6, n.color);
    ctx.font = 'bold 16px Georgia'; ctx.fillStyle = '#4a2703';
    ctx.strokeStyle = 'rgba(247,227,174,.9)'; ctx.lineWidth = 4;
    ctx.strokeText(n.name, n.x * kx, n.y * ky + 24); ctx.fillText(n.name, n.x * kx, n.y * ky + 24);
  }
  for (const b of st.beacons) circle(ctx, b.x * kx, b.y * ky, 7, b.lit ? '#ff8c42' : '#6d4c41');
  if (st.target) {
    ctx.font = 'bold 46px Georgia'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffd700'; ctx.strokeStyle = '#7a4a16'; ctx.lineWidth = 5;
    ctx.strokeText('✦', st.target.x * kx, st.target.y * ky); ctx.fillText('✦', st.target.x * kx, st.target.y * ky);
    ctx.textBaseline = 'alphabetic';
  }
  circle(ctx, st.player.x * kx, st.player.y * ky, 11, '#ffffff');
  ctx.strokeStyle = '#0d6e5f'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(st.player.x * kx, st.player.y * ky, 11, 0, 6.283); ctx.stroke();
  ctx.font = 'bold 19px Georgia'; ctx.fillStyle = '#04332c';
  ctx.strokeStyle = 'rgba(247,227,174,.95)'; ctx.lineWidth = 4;
  ctx.strokeText('YOU', st.player.x * kx, st.player.y * ky + 32); ctx.fillText('YOU', st.player.x * kx, st.player.y * ky + 32);
  ctx.strokeStyle = '#7a4a16'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, w - 6, h - 6);
}
