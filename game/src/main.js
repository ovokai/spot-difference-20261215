// main.js — Double Bloom game state and input.
// Click either picture (or steer the crosshair with arrows/WASD and press
// Enter) to mark a difference. Finds score and build a combo; wrong
// clicks cost five seconds; hints pulse a dashed ring for a small fee.

import { SCENES, PANEL_W, PANEL_H } from './scenes.js';
import { drawFrame, VIEW_W, VIEW_H, PANEL_X, PANEL_Y, BUTTONS, sceneButton } from './render.js';
import { playFind, playWrong, playHint, playClear, playTick, setMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const state = {
  mode: 'menu', // menu | play | cleared | timeup
  scene: 0,
  found: new Set(),
  foundAt: {},
  cleared: new Set(),
  score: 0,
  sceneStartScore: 0,
  combo: 0,
  misses: 0,
  hintsLeft: 3,
  timeLeft: SCENES[0].time,
  hint: null,
  wrongMarks: [],
  shakeUntil: 0,
  message: '',
  messageUntil: 0,
  cursor: { x: PANEL_W / 2, y: PANEL_H / 2 },
  cursorShown: false,
  mouse: { inside: false, side: 0, x: 0, y: 0 },
  muted: false,
  paused: false,
  lastTickSecond: -1,
};

function announce(msg) { status.textContent = msg; }

function say(msg, now, holdMs = 2600) {
  state.message = msg;
  state.messageUntil = now + holdMs;
  announce(msg);
}

function startScene(index, now) {
  state.scene = ((index % SCENES.length) + SCENES.length) % SCENES.length;
  state.found = new Set();
  state.foundAt = {};
  state.combo = 0;
  state.misses = 0;
  state.hintsLeft = 3;
  state.timeLeft = SCENES[state.scene].time;
  state.hint = null;
  state.wrongMarks = [];
  state.sceneStartScore = state.score;
  state.mode = 'play';
  state.paused = false;
  state.lastTickSecond = -1;
  say(`${SCENES[state.scene].name} — find ${SCENES[state.scene].diffs.length} differences!`, now);
}

function guess(x, y, side, now) {
  if (state.mode !== 'play' || state.paused) return;
  const diffs = SCENES[state.scene].diffs;
  let best = -1;
  let bestDist = Infinity;
  diffs.forEach((d, i) => {
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0 && state.found.has(best)) {
    say('Already found that one.', now, 1400);
    return;
  }
  if (best < 0) {
    state.misses++;
    state.combo = 0;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.wrongMarks.push({ x, y, side, at: now });
    state.shakeUntil = now + 260;
    playWrong();
    say('Not there — minus 5 seconds.', now, 1600);
    return;
  }
  state.found.add(best);
  state.foundAt[best] = now;
  state.combo++;
  const points = 100 + (state.combo - 1) * 25;
  state.score += points;
  if (state.hint && state.hint.index === best) state.hint = null;
  playFind(state.combo);
  const left = diffs.length - state.found.size;
  const label = diffs[best].label;
  say(`Found: ${label}! +${points}${left ? ` · ${left} to go` : ''}`, now);
  if (left === 0) {
    const bonus = Math.round(state.timeLeft) * 5;
    state.score += bonus;
    state.cleared.add(state.scene);
    state.mode = 'cleared';
    playClear();
    announce(`Scene cleared. Time bonus ${bonus}. Score ${state.score}.`);
  }
}

function useHint(now) {
  if (state.mode !== 'play' || state.paused) return;
  const diffs = SCENES[state.scene].diffs;
  const unfound = diffs.map((_, i) => i).filter((i) => !state.found.has(i));
  if (!unfound.length) return;
  if (state.hintsLeft <= 0) { say('No hints left in this scene.', now, 1600); return; }
  state.hintsLeft--;
  state.score = Math.max(state.sceneStartScore, state.score - 50);
  const index = unfound[Math.floor(Math.random() * unfound.length)];
  state.hint = { index, until: now + 2800 };
  playHint();
  say('The dashed ring is hiding something…', now, 2000);
}

function primaryAction(now) {
  if (state.mode === 'menu') startScene(state.scene, now);
  else if (state.mode === 'cleared') {
    if (state.scene + 1 < SCENES.length) startScene(state.scene + 1, now);
    else { state.score = 0; state.cleared.clear(); startScene(0, now); }
  } else if (state.mode === 'timeup') {
    state.score = state.sceneStartScore;
    startScene(state.scene, now);
  }
}

function pressButton(id, now) {
  if (id === 'hint') useHint(now);
  else if (id === 'restart') { state.score = state.sceneStartScore; startScene(state.scene, now); }
  else if (id === 'sound') {
    state.muted = !state.muted;
    setMuted(state.muted);
    say(state.muted ? 'Sound off.' : 'Sound on.', now, 1200);
  } else if (id.startsWith('scene')) {
    startScene(Number(id.slice(5)), now);
  }
}

// ---- pointer input ---------------------------------------------------------
let viewScale = 1;
let viewOffX = 0;
let viewOffY = 0;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  viewScale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
  viewOffX = (canvas.width - VIEW_W * viewScale) / 2;
  viewOffY = (canvas.height - VIEW_H * viewScale) / 2;
}
window.addEventListener('resize', resize);
resize();

function toView(event) {
  const rect = canvas.getBoundingClientRect();
  const cx = (event.clientX - rect.left) * (canvas.width / rect.width);
  const cy = (event.clientY - rect.top) * (canvas.height / rect.height);
  return { x: (cx - viewOffX) / viewScale, y: (cy - viewOffY) / viewScale };
}

function panelAt(v) {
  for (let side = 0; side < 2; side++) {
    const x = v.x - PANEL_X[side];
    const y = v.y - PANEL_Y;
    if (x >= 0 && x <= PANEL_W && y >= 0 && y <= PANEL_H) return { side, x, y };
  }
  return null;
}

canvas.addEventListener('pointermove', (event) => {
  const v = toView(event);
  const hit = panelAt(v);
  state.mouse = hit ? { inside: true, ...hit } : { inside: false, side: 0, x: 0, y: 0 };
});
canvas.addEventListener('pointerleave', () => { state.mouse.inside = false; });

canvas.addEventListener('pointerdown', (event) => {
  const now = performance.now();
  const v = toView(event);
  if (state.mode !== 'play') {
    if (v.x >= 480 && v.x <= 800 && v.y >= 500 && v.y <= 590) primaryAction(now);
    return;
  }
  const buttons = [...BUTTONS, ...SCENES.map((_, i) => sceneButton(i))];
  for (const b of buttons) {
    if (v.x >= b.x && v.x <= b.x + b.w && v.y >= b.y && v.y <= b.y + b.h) {
      pressButton(b.id, now);
      return;
    }
  }
  const hit = panelAt(v);
  if (hit) {
    state.cursor = { x: hit.x, y: hit.y };
    guess(hit.x, hit.y, hit.side, now);
  }
});

// ---- keyboard input --------------------------------------------------------
window.addEventListener('keydown', (event) => {
  const now = performance.now();
  const key = event.key.toLowerCase();
  const step = event.shiftKey ? 40 : 16;
  const moves = {
    arrowleft: [-step, 0], a: [-step, 0],
    arrowright: [step, 0], d: [step, 0],
    arrowup: [0, -step], w: [0, -step],
    arrowdown: [0, step], s: [0, step],
  };
  if (moves[key]) {
    event.preventDefault();
    state.cursorShown = true;
    state.cursor.x = Math.min(PANEL_W - 8, Math.max(8, state.cursor.x + moves[key][0]));
    state.cursor.y = Math.min(PANEL_H - 8, Math.max(8, state.cursor.y + moves[key][1]));
  } else if (key === 'enter' || key === ' ') {
    event.preventDefault();
    if (state.mode !== 'play') primaryAction(now);
    else { state.cursorShown = true; guess(state.cursor.x, state.cursor.y, 0, now); }
  } else if (key === 'h') useHint(now);
  else if (key === 'r') pressButton('restart', now);
  else if (key === 'm') pressButton('sound', now);
  else if (key === 'p' || key === 'escape') {
    if (state.mode === 'play') {
      state.paused = !state.paused;
      say(state.paused ? 'Paused — press P to resume.' : 'Go!', now, 60000);
      if (!state.paused) state.messageUntil = now + 900;
    }
  } else if (key >= '1' && key <= '4') startScene(Number(key) - 1, now);
  else if (key === 'n' && state.mode === 'cleared') primaryAction(now);
});

// ---- screenshot presets: genuine mid-game states for the entry photos -----
function applyShotPreset(name) {
  const now = performance.now();
  const presets = {
    cover: { scene: 0, found: [3, 6, 8, 9], score: 475, misses: 1, hints: 3, time: 104, combo: 3,
      message: 'Found: the sail gained stripes! +150 · 6 to go' },
    meadow: { scene: 1, found: [1, 4, 8], score: 350, misses: 0, hints: 2, time: 121, combo: 2,
      message: 'Found: a sheep gained a patch! +125 · 7 to go',
      mouse: { inside: true, side: 1, x: 270, y: 452 } },
    market: { scene: 2, found: [0, 2, 6, 7, 9], score: 650, misses: 2, hints: 2, time: 88, combo: 4,
      message: 'The dashed ring is hiding something…', hintIndex: 4,
      cursor: { x: 300, y: 306 }, cursorShown: true },
    reef: { scene: 3, found: [0, 1, 2, 4, 6, 7], score: 825, misses: 1, hints: 1, time: 63, combo: 5,
      message: 'Found: the ruby is missing! +200 · 4 to go' },
  };
  const p = presets[name];
  if (!p) return;
  startScene(p.scene, now);
  state.found = new Set(p.found);
  for (const i of p.found) state.foundAt[i] = now - 4000;
  state.score = p.score;
  state.sceneStartScore = 0;
  state.misses = p.misses;
  state.hintsLeft = p.hints;
  state.timeLeft = p.time;
  state.combo = p.combo;
  if (p.mouse) state.mouse = p.mouse;
  if (p.cursor) state.cursor = p.cursor;
  state.cursorShown = Boolean(p.cursorShown);
  if (p.hintIndex !== undefined) state.hint = { index: p.hintIndex, until: now + 60000 };
  say(p.message, now, 60000);
}
applyShotPreset(new URLSearchParams(location.search).get('shot'));

// ---- main loop -------------------------------------------------------------
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.mode === 'play' && !state.paused) {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole <= 5 && whole >= 1 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      playTick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.mode = 'timeup';
      playWrong();
      announce("Time's up.");
    }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#171226';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(viewScale, 0, 0, viewScale, viewOffX, viewOffY);
  drawFrame(ctx, state, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
