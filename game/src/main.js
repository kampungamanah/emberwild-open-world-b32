// Emberwild — an original open-world crossing. Six zones, fourteen chained
// quests, twelve folk and beasts, seven treasure kinds, one cold Crown Beacon.

import { WORLD, ZONES, NPCS, BEASTS, BEACONS, QUESTS, ITEMS, DIFFS, zoneAt } from './data.js';
import { buildWorld, inRiver } from './world.js';
import { drawWorld, drawMinimap, drawBigMap } from './render.js';

const $ = (id) => document.getElementById(id);
const canvas = $('game'), ctx = canvas.getContext('2d');
const mini = $('mini'), miniCtx = mini.getContext('2d');
const bigmap = $('bigmap'), bigCtx = bigmap.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const world = buildWorld();
const st = {
  mode: 'title', t: 0, day: 0.18, weather: 'clear', weatherTimer: 40,
  diff: 0, quest: 0, baseline: 0, score: 0, bag: {}, bagTotal: 0,
  stamina: 100, crownLit: false, sound: true, startedAt: 0, elapsed: 0,
  player: { x: 420, y: 1660, dir: 1, walk: 0, moving: false, riding: false },
  cam: { x: 420, y: 1620 }, scale: 0.9,
  npcs: NPCS.map((n) => ({ ...n })),
  beasts: BEASTS.map((b) => ({ ...b, dir: 1, moving: false, tx: b.x, ty: b.y, wait: Math.random() * 3 })),
  beacons: BEACONS.map((b) => ({ ...b, lit: false })),
  nodes: world.nodes, decor: world.decor, huts: world.huts, solids: world.solids,
  particles: [], target: null, zoneId: 'savanna', dialogNpc: null, dialogStep: 0,
  toastUntil: 0, zoneUntil: 0, tiredWarned: false,
};
for (const k of Object.keys(ITEMS)) st.bag[k] = 0;

let W = 0, H = 0;
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  st.scale = Math.max(0.52, Math.min(1.05, Math.min(W, H) / 760));
}
window.addEventListener('resize', resize);
resize();

// ---------- sound (tiny WebAudio chimes, no files) ----------
let audio = null;
function tone(freq, dur = 0.14, type = 'sine', gain = 0.07, when = 0) {
  if (!st.sound) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, audio.currentTime + when);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + when + dur);
    o.connect(g).connect(audio.destination);
    o.start(audio.currentTime + when); o.stop(audio.currentTime + when + dur + 0.02);
  } catch (e) { /* sound is optional */ }
}
const sfx = {
  collect: () => { tone(880, 0.12); tone(1318, 0.16, 'sine', 0.06, 0.07); },
  quest: () => { tone(659, 0.16); tone(880, 0.16, 'sine', 0.07, 0.12); tone(1174, 0.3, 'sine', 0.07, 0.24); },
  talk: () => tone(520, 0.1, 'triangle', 0.05),
  fire: () => { tone(196, 0.4, 'sawtooth', 0.035); tone(392, 0.35, 'triangle', 0.06, 0.08); },
  ride: () => { tone(392, 0.12, 'triangle'); tone(587, 0.18, 'triangle', 0.06, 0.09); },
};

// ---------- persistence: save + best progress ----------
function saveGame() {
  try {
    localStorage.setItem('emberwild-save', JSON.stringify({
      quest: st.quest, bag: st.bag, score: st.score, diff: st.diff,
      x: st.player.x, y: st.player.y, crownLit: st.crownLit,
      lit: st.beacons.filter((b) => b.lit).map((b) => b.id),
    }));
    const best = JSON.parse(localStorage.getItem('emberwild-best') || '{"quests":0,"score":0}');
    if (st.quest > best.quests || st.score > best.score) {
      localStorage.setItem('emberwild-best', JSON.stringify({
        quests: Math.max(best.quests, st.quest), score: Math.max(best.score, st.score),
      }));
    }
  } catch (e) { /* storage may be unavailable */ }
}
function readBest() {
  try { return JSON.parse(localStorage.getItem('emberwild-best') || 'null'); } catch (e) { return null; }
}
function readSave() {
  try { return JSON.parse(localStorage.getItem('emberwild-save') || 'null'); } catch (e) { return null; }
}

// ---------- quest engine ----------
function questDef() { return QUESTS[Math.min(st.quest, QUESTS.length - 1)]; }
function questTarget() {
  if (st.quest >= QUESTS.length) return null;
  const q = questDef();
  if (q.kind === 'talk') { const n = st.npcs.find((v) => v.id === q.npc); return { x: n.x, y: n.y }; }
  if (q.kind === 'collect') {
    let best = null, bd = 1e18;
    for (const n of st.nodes) {
      if (n.item !== q.item || n.taken > 0) continue;
      const d = (n.x - st.player.x) ** 2 + (n.y - st.player.y) ** 2;
      if (d < bd) { bd = d; best = n; }
    }
    return best ? { x: best.x, y: best.y } : null;
  }
  if (q.kind === 'visit') return q.zone === 'river' ? { x: 900, y: 560 } : { x: 2050, y: 430 };
  if (q.kind === 'ride') { const b = st.beasts.find((v) => v.rideable); return { x: b.x, y: b.y }; }
  if (q.kind === 'beacons') {
    const unlit = st.beacons.filter((b) => !b.lit)
      .sort((a, b) => Math.hypot(a.x - st.player.x, a.y - st.player.y) - Math.hypot(b.x - st.player.x, b.y - st.player.y));
    return unlit[0] ? { x: unlit[0].x, y: unlit[0].y } : null;
  }
  if (q.kind === 'crown') return { x: 2750, y: 2100 };
  return null;
}
function questProgress() {
  const q = questDef();
  if (q.kind === 'collect') return Math.min(q.n, (st.bag[q.item] || 0) - st.baseline);
  if (q.kind === 'beacons') return Math.min(q.n, st.beacons.filter((b) => b.lit).length);
  return 0;
}
function refreshQuestCard() {
  const done = st.quest >= QUESTS.length;
  $('questTag').textContent = done ? '✦ CROSSING COMPLETE ✦' : `QUEST ${st.quest + 1} / ${QUESTS.length} · ${DIFFS[st.diff].name.toUpperCase()}`;
  $('questTitle').textContent = done ? 'The Crown Burns Again' : questDef().title;
  const q = questDef();
  let extra = '';
  if (!done && (q.kind === 'collect' || q.kind === 'beacons')) extra = `  (${questProgress()} / ${q.n})`;
  $('questText').textContent = done ? 'Free-roam all six zones, gather every treasure, ride anywhere.' : q.text + extra;
  const frac = done ? 1 : (q.n ? questProgress() / q.n : st.quest / QUESTS.length);
  $('questBar').style.width = `${Math.round(frac * 100)}%`;
  st.target = questTarget();
}
function advanceQuest() {
  const finished = questDef();
  st.score += 150 * DIFFS[st.diff].scoreMul;
  st.quest++;
  if (st.quest < QUESTS.length) {
    const q = questDef();
    st.baseline = q.kind === 'collect' ? (st.bag[q.item] || 0) : 0;
    toast(`✓ Quest complete: ${finished.title} — next: ${q.title}`);
  }
  sfx.quest();
  burst(st.player.x, st.player.y - 40, '#ffd700', 26);
  refreshQuestCard();
  saveGame();
}
function checkQuest() {
  if (st.quest >= QUESTS.length || st.mode !== 'play') return;
  const q = questDef();
  if (q.kind === 'collect' && questProgress() >= q.n) advanceQuest();
  else if (q.kind === 'visit' && zoneAt(st.player.x, st.player.y).id === q.zone) advanceQuest();
  else if (q.kind === 'beacons' && questProgress() >= q.n) advanceQuest();
}

// ---------- feedback ----------
function toast(msg, secs = 3.4) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  st.toastUntil = st.t + secs;
  $('status').textContent = msg;
}
function burst(x, y, color, n = 16) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283, sp = 40 + Math.random() * 130;
    st.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, r: 3 + Math.random() * 5, color, life: 1 });
  }
}
function showZone(name) {
  $('zoneName').textContent = name;
  $('zoneBanner').classList.remove('hidden');
  st.zoneUntil = st.t + 2.6;
}

// ---------- dialogue ----------
function openDialog(npc) {
  st.mode = 'dialog';
  st.dialogNpc = npc; st.dialogStep = 0;
  const q = questDef();
  const isQuestTalk = st.quest < QUESTS.length && q.kind === 'talk' && q.npc === npc.id;
  st.dialogLines = isQuestTalk ? npc.lines : [npc.after];
  $('dialogName').textContent = npc.name;
  $('dialogRole').textContent = npc.role;
  $('dialogText').textContent = st.dialogLines[0];
  $('btnDialogNext').textContent = st.dialogLines.length > 1 ? 'Continue ▸' : 'Farewell ✦';
  $('dialog').classList.remove('hidden');
  sfx.talk();
}
function nextDialog() {
  st.dialogStep++;
  if (st.dialogStep < st.dialogLines.length) {
    $('dialogText').textContent = st.dialogLines[st.dialogStep];
    if (st.dialogStep === st.dialogLines.length - 1) $('btnDialogNext').textContent = 'Farewell ✦';
    sfx.talk();
    return;
  }
  const npc = st.dialogNpc;
  $('dialog').classList.add('hidden');
  st.mode = 'play';
  st.dialogNpc = null;
  const q = questDef();
  if (st.quest < QUESTS.length && q.kind === 'talk' && q.npc === npc.id) advanceQuest();
  else { st.score += 10 * DIFFS[st.diff].scoreMul; refreshQuestCard(); }
}

// ---------- interaction ----------
function nearestInteract() {
  const p = st.player;
  let best = null;
  const consider = (kind, obj, x, y, label) => {
    const d = Math.hypot(x - p.x, y - p.y);
    if (d < 105 && (!best || d < best.d)) best = { kind, obj, d, label };
  };
  for (const n of st.npcs) consider('npc', n, n.x, n.y, `💬 Talk to ${n.name.split(' ').pop()}`);
  for (const b of st.beacons) if (!b.lit) consider('beacon', b, b.x, b.y, `🔥 Light ${b.name}`);
  consider('crown', null, 2750, 2100, '♛ Light the Crown Beacon');
  const strider = st.beasts.find((b) => b.rideable);
  if (!p.riding) consider('mount', strider, strider.x, strider.y, '🐎 Mount Sunstrider');
  return best;
}
function interact() {
  if (st.mode === 'dialog') { nextDialog(); return; }
  if (st.mode !== 'play') return;
  const near = nearestInteract();
  if (!near) { toast('Nothing to use here — follow the ✦ marker.'); return; }
  if (near.kind === 'npc') openDialog(near.obj);
  else if (near.kind === 'beacon') {
    near.obj.lit = true;
    st.score += 100 * DIFFS[st.diff].scoreMul;
    sfx.fire(); burst(near.obj.x, near.obj.y - 80, '#ffa62b', 30);
    toast(`🔥 ${near.obj.name} lit! (${st.beacons.filter((b) => b.lit).length} / ${st.beacons.length} beacons)`);
    refreshQuestCard(); checkQuest(); saveGame();
  } else if (near.kind === 'mount') toggleRide();
  else if (near.kind === 'crown') lightCrown();
}
function lightCrown() {
  if (st.crownLit) { toast('♛ The Crown already burns. The whole Emberwild can see it.'); return; }
  if (!(st.quest === QUESTS.length - 1 && questDef().kind === 'crown')) {
    toast('♛ The Crown is cold. Oracle Sef and three ember shards come first.');
    return;
  }
  st.crownLit = true;
  sfx.fire(); setTimeout(() => sfx.quest(), 350);
  burst(2750, 1950, '#ffd700', 60); burst(2750, 1950, '#ff6b35', 40);
  advanceQuest();
  winGame();
}
function toggleRide() {
  const p = st.player;
  const strider = st.beasts.find((b) => b.rideable);
  if (p.riding) {
    p.riding = false;
    strider.x = p.x - 70 * p.dir; strider.y = p.y + 16;
    toast('You hop down. The Sunstrider waits nearby.');
    sfx.ride();
    return;
  }
  if (Math.hypot(strider.x - p.x, strider.y - p.y) > 150) {
    toast('🐎 Your Sunstrider is trotting to you — wait a breath, then ride.');
    return;
  }
  p.riding = true;
  sfx.ride();
  toast('🐎 Riding! Much faster — rivers still slow you, bridges help.');
  if (st.quest < QUESTS.length && questDef().kind === 'ride') advanceQuest();
}
function winGame() {
  st.mode = 'end';
  const mins = Math.max(1, Math.round(st.elapsed / 60));
  $('endText').textContent =
    `You crossed all six zones, helped the folk of the Amber Roads, and relit the Crown Beacon ` +
    `on ${DIFFS[st.diff].name} in about ${mins} minute${mins > 1 ? 's' : ''}. Ember Village will see the flame tonight.`;
  $('endCounts').innerHTML =
    `<span><b>${QUESTS.length} / ${QUESTS.length}</b> quests</span><span><b>${st.bagTotal}</b> treasures</span>` +
    `<span><b>${st.score}</b> points</span><span><b>${st.beacons.filter((b) => b.lit).length} / ${st.beacons.length}</b> beacons</span>`;
  $('endVeil').classList.remove('hidden');
  saveGame();
}

// ---------- flow ----------
function resetRun(diff) {
  st.diff = diff; st.quest = 0; st.baseline = 0; st.score = 0; st.bagTotal = 0;
  for (const k of Object.keys(ITEMS)) st.bag[k] = 0;
  st.stamina = 100; st.crownLit = false; st.day = 0.18; st.weather = 'clear'; st.weatherTimer = 40;
  st.elapsed = 0; st.tiredWarned = false;
  st.player = { x: 420, y: 1660, dir: 1, walk: 0, moving: false, riding: false };
  st.beacons.forEach((b) => { b.lit = false; });
  st.nodes.forEach((n) => { n.taken = 0; });
  st.beasts.forEach((b, i) => { const src = BEASTS[i]; b.x = src.x; b.y = src.y; b.tx = src.x; b.ty = src.y; });
  st.zoneId = 'savanna';
  refreshQuestCard();
}
function showPlayUI(on) {
  for (const id of ['hud', 'stick', 'actions']) $(id).classList.toggle('hidden', !on);
}
function startGame(diff, fromSave) {
  resetRun(diff);
  if (fromSave) {
    st.quest = fromSave.quest; st.bag = { ...st.bag, ...fromSave.bag };
    st.bagTotal = Object.values(st.bag).reduce((a, b) => a + b, 0);
    st.score = fromSave.score; st.crownLit = !!fromSave.crownLit;
    st.player.x = fromSave.x; st.player.y = fromSave.y;
    for (const b of st.beacons) b.lit = (fromSave.lit || []).includes(b.id);
    const q = questDef();
    st.baseline = q.kind === 'collect' ? (st.bag[q.item] || 0) : 0;
    st.zoneId = zoneAt(st.player.x, st.player.y).id;
  }
  st.cam.x = st.player.x; st.cam.y = st.player.y;
  $('titleVeil').classList.add('hidden');
  $('pauseVeil').classList.add('hidden');
  $('endVeil').classList.add('hidden');
  $('mapVeil').classList.add('hidden');
  $('dialog').classList.add('hidden');
  showPlayUI(true);
  st.mode = 'play';
  refreshQuestCard();
  showZone(zoneAt(st.player.x, st.player.y).name);
  toast(fromSave ? 'Welcome back to the Amber Roads ✦' : '✦ Quest 1: speak with Elder Mara, just north of you.');
  tone(659, 0.18); tone(880, 0.24, 'sine', 0.06, 0.12);
}
function toTitle() {
  st.mode = 'title';
  showPlayUI(false);
  $('pauseVeil').classList.add('hidden');
  $('endVeil').classList.add('hidden');
  $('mapVeil').classList.add('hidden');
  $('dialog').classList.add('hidden');
  $('titleVeil').classList.remove('hidden');
  refreshTitle();
}
function refreshTitle() {
  const best = readBest();
  $('bestLine').textContent = best && best.quests > 0
    ? `★ Best crossing so far: ${best.quests} / ${QUESTS.length} quests · ${best.score} pts`
    : '★ First crossing? Wanderer is a kind sun to start under.';
  const save = readSave();
  $('btnContinue').classList.toggle('hidden', !(save && save.quest > 0 && save.quest < QUESTS.length));
  if (save && save.quest > 0) $('btnContinue').textContent = `Continue saved crossing — quest ${save.quest + 1} / ${QUESTS.length}`;
}
function openMap() {
  if (st.mode !== 'play') return;
  st.mode = 'map';
  $('mapVeil').classList.remove('hidden');
  drawBigMap(bigCtx, st, bigmap.width, bigmap.height);
  tone(740, 0.1, 'triangle', 0.045);
}
function closeMap() { $('mapVeil').classList.add('hidden'); if (st.mode === 'map') st.mode = 'play'; }
function pauseGame() {
  if (st.mode !== 'play') return;
  st.mode = 'pause';
  $('pauseStats').textContent =
    `${DIFFS[st.diff].name} · Quest ${Math.min(st.quest + 1, QUESTS.length)} / ${QUESTS.length} · ` +
    `${st.bagTotal} treasures · ${st.score} pts · ${zoneAt(st.player.x, st.player.y).name}`;
  $('pauseVeil').classList.remove('hidden');
}
function resumeGame() { $('pauseVeil').classList.add('hidden'); if (st.mode === 'pause') st.mode = 'play'; }

// ---------- input ----------
const keys = new Set();
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  keys.add(k);
  if (e.repeat) return;
  if (k === 'e' || k === ' ') interact();
  else if (k === 'r') { if (st.mode === 'play') toggleRide(); }
  else if (k === 'm') { if (st.mode === 'play') openMap(); else if (st.mode === 'map') closeMap(); }
  else if (k === 'p' || k === 'escape') {
    if (st.mode === 'play') pauseGame();
    else if (st.mode === 'pause') resumeGame();
    else if (st.mode === 'map') closeMap();
  } else if (k === 'enter') {
    if (st.mode === 'title') startGame(st.diff);
    else if (st.mode === 'dialog') nextDialog();
  }
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
window.addEventListener('blur', () => keys.clear());

const stickVec = { x: 0, y: 0 };
(function wireStick() {
  const stick = $('stick'), knob = $('knob');
  let active = null;
  const setKnob = (dx, dy) => { knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`; };
  stick.addEventListener('pointerdown', (e) => { active = e.pointerId; stick.setPointerCapture(active); move(e); });
  stick.addEventListener('pointermove', (e) => { if (e.pointerId === active) move(e); });
  const end = (e) => { if (e.pointerId === active) { active = null; stickVec.x = 0; stickVec.y = 0; setKnob(0, 0); } };
  stick.addEventListener('pointerup', end);
  stick.addEventListener('pointercancel', end);
  function move(e) {
    const r = stick.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const len = Math.hypot(dx, dy), max = r.width / 2 - 8;
    if (len > max) { dx = dx / len * max; dy = dy / len * max; }
    setKnob(dx, dy);
    stickVec.x = dx / max; stickVec.y = dy / max;
    if (Math.hypot(stickVec.x, stickVec.y) < 0.14) { stickVec.x = 0; stickVec.y = 0; }
  }
})();

$('diffRow').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-diff]');
  if (!btn) return;
  st.diff = Number(btn.dataset.diff);
  for (const b of $('diffRow').querySelectorAll('button')) b.classList.toggle('sel', b === btn);
  toast(`${DIFFS[st.diff].name} — ${DIFFS[st.diff].blurb}.`, 2);
  tone(587, 0.1, 'triangle', 0.05);
});
$('btnStart').addEventListener('click', () => startGame(st.diff));
$('btnContinue').addEventListener('click', () => { const s = readSave(); if (s) startGame(s.diff ?? 0, s); });
$('btnInteract').addEventListener('click', interact);
$('btnRide').addEventListener('click', () => { if (st.mode === 'play') toggleRide(); });
$('btnMap').addEventListener('click', () => { if (st.mode === 'play') openMap(); });
$('btnCloseMap').addEventListener('click', closeMap);
$('btnPause').addEventListener('click', pauseGame);
$('btnResume').addEventListener('click', resumeGame);
$('btnRestart').addEventListener('click', () => startGame(st.diff));
$('btnToTitle').addEventListener('click', toTitle);
$('btnDialogNext').addEventListener('click', nextDialog);
$('btnKeepExploring').addEventListener('click', () => { $('endVeil').classList.add('hidden'); st.mode = 'play'; toast('✦ Free-roam: every zone, every treasure, your road now.'); });
$('btnPlayAgain').addEventListener('click', () => startGame(st.diff));
$('btnSound').addEventListener('click', () => {
  st.sound = !st.sound;
  $('btnSound').textContent = st.sound ? '🔊 Sound' : '🔇 Muted';
  if (st.sound) tone(880, 0.12);
});

// ---------- simulation ----------
function clockLabel() {
  const d = st.day;
  if (d < 0.1) return '🌅 Dawn';
  if (d < 0.42) return '☀ Morning';
  if (d < 0.62) return '☀ Midday';
  if (d < 0.8) return '🌇 Afternoon';
  if (d < 0.9) return '🌆 Dusk';
  return '🌙 Night';
}
function update(dt) {
  st.t += dt;
  if (st.toastUntil && st.t > st.toastUntil) { $('toast').classList.add('hidden'); st.toastUntil = 0; }
  if (st.zoneUntil && st.t > st.zoneUntil) { $('zoneBanner').classList.add('hidden'); st.zoneUntil = 0; }
  for (const p of st.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 130 * dt; p.life -= dt * 0.9; }
  st.particles = st.particles.filter((p) => p.life > 0);
  if (st.mode !== 'play') return;
  st.elapsed += dt;

  // day + weather
  st.day = (st.day + dt / 260) % 1;
  st.weatherTimer -= dt;
  if (st.weatherTimer <= 0) {
    st.weatherTimer = 42;
    st.weather = st.weather === 'clear' ? 'breeze' : st.weather === 'breeze' ? 'rain' : 'clear';
    if (st.weather === 'rain') toast('🌧 Rain over the Emberwild — the road is slick, the river sings.', 2.6);
    else if (st.weather === 'breeze') toast('🍃 A warm breeze carries acacia seeds.', 2.2);
  }

  // movement
  let mx = stickVec.x, my = stickVec.y;
  if (keys.has('a') || keys.has('arrowleft')) mx -= 1;
  if (keys.has('d') || keys.has('arrowright')) mx += 1;
  if (keys.has('w') || keys.has('arrowup')) my -= 1;
  if (keys.has('s') || keys.has('arrowdown')) my += 1;
  const len = Math.hypot(mx, my);
  const p = st.player;
  p.moving = len > 0.05;
  if (p.moving) {
    mx /= Math.max(1, len); my /= Math.max(1, len);
    const sprint = (keys.has('shift')) && st.stamina > 1;
    let speed = p.riding ? 470 : 272;
    if (sprint) speed *= 1.42;
    if (inRiver(p.x, p.y)) speed *= 0.45;
    if (st.weather === 'rain') speed *= 0.92;
    if (st.stamina <= 0) speed *= 0.55;
    const nx = Math.max(36, Math.min(WORLD.w - 36, p.x + mx * speed * dt));
    const ny = Math.max(46, Math.min(WORLD.h - 30, p.y + my * speed * dt));
    const blocked = (x, y) => st.solids.some((s) => Math.hypot(x - s.x, y - s.y) < s.r + 14);
    if (!blocked(nx, p.y)) p.x = nx;
    if (!blocked(p.x, ny)) p.y = ny;
    if (Math.abs(mx) > 0.08) p.dir = mx > 0 ? 1 : -1;
    p.walk += dt * (p.riding ? 13 : 10.5);
    if (sprint && !p.riding) st.stamina = Math.max(0, st.stamina - 13 * dt);
  }

  // heat + recovery
  const midday = st.day > 0.34 && st.day < 0.78;
  if (midday && !p.riding && zoneAt(p.x, p.y).id !== 'oasis') {
    st.stamina = Math.max(0, st.stamina - DIFFS[st.diff].heat * dt);
  } else if (!p.moving || p.riding || inRiver(p.x, p.y)) {
    st.stamina = Math.min(100, st.stamina + 7 * dt);
  }
  if (st.stamina <= 1 && !st.tiredWarned) {
    st.tiredWarned = true;
    toast('🥵 Heat-tired! Rest, ride, wade the river, or eat sunfruit.', 3);
  }
  if (st.stamina > 35) st.tiredWarned = false;

  // zone banner
  const z = zoneAt(p.x, p.y);
  if (z.id !== st.zoneId) { st.zoneId = z.id; showZone(z.name); tone(494, 0.16, 'triangle', 0.045); }

  // beasts wander; the sunstrider follows when unridden
  for (const b of st.beasts) {
    if (b.rideable) {
      if (p.riding) { b.x = p.x; b.y = p.y; b.dir = p.dir; b.moving = p.moving; continue; }
      const d = Math.hypot(p.x - b.x, p.y - b.y);
      if (d > 105) {
        const sp = Math.min(430, 190 + d * 0.35) * dt;
        b.x += (p.x - b.x) / d * sp; b.y += (p.y - b.y) / d * sp;
        b.dir = p.x >= b.x ? 1 : -1; b.moving = true;
      } else b.moving = false;
      continue;
    }
    b.wait -= dt;
    const d = Math.hypot(b.tx - b.x, b.ty - b.y);
    if (d < 24 || b.wait <= 0) {
      b.tx = Math.max(70, Math.min(WORLD.w - 70, b.x + (Math.random() - 0.5) * 640));
      b.ty = Math.max(80, Math.min(WORLD.h - 70, b.y + (Math.random() - 0.5) * 520));
      b.wait = 4 + Math.random() * 5;
    } else {
      const sp = b.speed * DIFFS[st.diff].beast * dt;
      b.x += (b.tx - b.x) / d * sp; b.y += (b.ty - b.y) / d * sp;
      b.dir = b.tx >= b.x ? 1 : -1; b.moving = true;
    }
  }

  // treasure nodes: walk over to gather, they regrow
  for (const n of st.nodes) {
    if (n.taken > 0) { n.taken -= dt; continue; }
    if (Math.hypot(n.x - p.x, n.y - p.y) < 46) {
      n.taken = 55;
      st.bag[n.item]++; st.bagTotal++;
      st.score += 25 * DIFFS[st.diff].scoreMul;
      if (n.item === 'sunfruit') st.stamina = Math.min(100, st.stamina + 20);
      sfx.collect(); burst(n.x, n.y - 14, ITEMS[n.item].color, 14);
      toast(`${ITEMS[n.item].icon} ${ITEMS[n.item].name} gathered — ${st.bag[n.item]} in your bag (${st.bagTotal} treasures)`, 2.2);
      refreshQuestCard(); checkQuest(); saveGame();
    }
  }

  checkQuest();
  st.target = questTarget();

  // camera follows, clamped to the world
  const vw = W / st.scale, vh = H / st.scale;
  const clampCam = (v, view, total) => {
    const lo = view / 2 - 36, hi = total - view / 2 + 36;
    return lo > hi ? total / 2 : Math.max(lo, Math.min(hi, v));
  };
  st.cam.x += (clampCam(p.x, vw, WORLD.w) - st.cam.x) * Math.min(1, dt * 6);
  st.cam.y += (clampCam(p.y, vh, WORLD.h) - st.cam.y) * Math.min(1, dt * 6);
}

function refreshHud() {
  $('clock').textContent = clockLabel();
  $('weather').textContent = st.weather === 'rain' ? '🌧 Rain' : st.weather === 'breeze' ? '🍃 Breeze' : 'Clear';
  $('score').textContent = st.score;
  $('bag').textContent = st.bagTotal;
  $('stamina').style.width = `${Math.round(st.stamina)}%`;
  if (st.mode === 'play') {
    const near = nearestInteract();
    $('btnInteract').textContent = near ? near.label : '✦ Talk / Use';
    $('btnRide').textContent = st.player.riding ? '🐎 Dismount' : '🐎 Ride';
  }
  drawMinimap(miniCtx, st, mini.width, mini.height);
}

// ---------- screenshot staging (real renders of this same game) ----------
function stageShot(name) {
  startGame(0);
  const p = st.player;
  if (name === 'cover') {
    st.quest = 2; st.baseline = 0;
    st.bag.sunfruit = 3; st.bagTotal = 3; st.score = 525;
    p.x = 648; p.y = 1345; p.riding = true; p.dir = 1;
    st.day = 0.3; st.weather = 'breeze';
    toast('✦ Quest 3: follow the Amber Road north into the Teal Riverlands.', 30);
  } else if (name === 'map') {
    st.quest = 6; st.bag.sunfruit = 3; st.bag.pearl = 2; st.bagTotal = 5; st.score = 1175;
    p.x = 1650; p.y = 900; p.riding = true;
    openMap();
  } else if (name === 'quest') {
    p.x = 470; p.y = 1635;
    openDialog(st.npcs[0]);
  } else if (name === 'collect') {
    st.quest = 12; st.baseline = 0;
    st.bag = { sunfruit: 4, pearl: 2, resin: 2, flint: 3, salt: 2, ember: 1, seed: 1 };
    st.bagTotal = 15; st.score = 2875;
    st.beacons[0].lit = true; st.beacons[1].lit = true;
    p.x = 2560; p.y = 2035; p.dir = 1;
    st.day = 0.8; st.weather = 'clear';
    toast('🔥 Ember Shard gathered — 1 in your bag (15 treasures)', 30);
  }
  st.cam.x = p.x; st.cam.y = p.y;
  st.zoneId = zoneAt(p.x, p.y).id;
  $('zoneBanner').classList.add('hidden');
  refreshQuestCard();
  if (name === 'map') drawBigMap(bigCtx, st, bigmap.width, bigmap.height);
}

refreshTitle();
refreshQuestCard();
if (shot) stageShot(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  drawWorld(ctx, st, W, H);
  if (st.mode !== 'title') refreshHud();
  if (shot) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__emberwild = {
  state: st, startGame, interact, toggleRide, openMap, closeMap, pauseGame, resumeGame,
  counts: { zones: ZONES.length, quests: QUESTS.length, folkAndBeasts: NPCS.length + BEASTS.length, treasures: Object.keys(ITEMS).length },
};
