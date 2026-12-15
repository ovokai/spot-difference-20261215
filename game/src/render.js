// render.js — everything drawn on screen: the two picture panels, the
// heads-up display (remaining counter, timer bar, score, progress dots),
// found markers, the magnifier lens, and the menu / cleared overlays.

import { SCENES, PANEL_W, PANEL_H, rr, circ, ell, line } from './scenes.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const PANEL_Y = 150;
export const PANEL_X = [36, 664];

export const BUTTONS = [
  { id: 'hint', x: 36, y: 700, w: 168, h: 52, label: 'Hint  (H)' },
  { id: 'restart', x: 220, y: 700, w: 168, h: 52, label: 'Restart  (R)' },
  { id: 'sound', x: 404, y: 700, w: 168, h: 52, label: 'Sound  (M)' },
];

export function sceneButton(i) {
  return { id: 'scene' + i, x: 872 + i * 96, y: 700, w: 84, h: 52, label: String(i + 1) };
}

function text(c, str, x, y, size, fill, align = 'left', weight = 700) {
  c.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillStyle = fill;
  c.fillText(str, x, y);
}

function drawPanel(c, state, side, now) {
  const scene = SCENES[state.scene];
  const px = PANEL_X[side];
  const shake = state.shakeUntil > now ? Math.sin(now / 18) * 5 : 0;
  c.save();
  c.translate(px + shake, PANEL_Y);
  // frame + clipped picture
  rr(c, -5, -5, PANEL_W + 10, PANEL_H + 10, 20, 'rgba(255,255,255,0.14)');
  c.beginPath(); c.roundRect(0, 0, PANEL_W, PANEL_H, 16); c.clip();
  scene.draw(c, side === 1);
  // hint pulse over one unfound difference
  if (state.hint && state.hint.until > now) {
    const d = scene.diffs[state.hint.index];
    const pulse = 1 + Math.sin(now / 130) * 0.16;
    c.beginPath(); c.arc(d.x, d.y, d.r * 1.25 * pulse, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255,210,62,0.95)'; c.lineWidth = 5;
    c.setLineDash([12, 9]); c.stroke(); c.setLineDash([]);
  }
  // found markers: gold ring + check on both pictures
  scene.diffs.forEach((d, i) => {
    if (!state.found.has(i)) return;
    const age = now - (state.foundAt[i] || 0);
    const pop = age < 320 ? 1 + Math.sin((age / 320) * Math.PI) * 0.35 : 1;
    const r = Math.max(24, d.r * 0.78) * pop;
    c.beginPath(); c.arc(d.x, d.y, r, 0, Math.PI * 2);
    c.strokeStyle = '#ffd23e'; c.lineWidth = 6; c.stroke();
    c.beginPath(); c.arc(d.x, d.y, r + 5, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(30,20,50,0.55)'; c.lineWidth = 2.5; c.stroke();
    circ(c, d.x + r * 0.72, d.y - r * 0.72, 15, '#2eb87e');
    line(c, d.x + r * 0.72 - 7, d.y - r * 0.72, d.x + r * 0.72 - 2, d.y - r * 0.72 + 6, '#ffffff', 4);
    line(c, d.x + r * 0.72 - 2, d.y - r * 0.72 + 6, d.x + r * 0.72 + 8, d.y - r * 0.72 - 6, '#ffffff', 4);
  });
  // wrong-click marks fade out
  for (const w of state.wrongMarks) {
    if (w.side !== side || now - w.at > 650) continue;
    const a = 1 - (now - w.at) / 650;
    line(c, w.x - 14, w.y - 14, w.x + 14, w.y + 14, `rgba(255,80,90,${a})`, 6);
    line(c, w.x + 14, w.y - 14, w.x - 14, w.y + 14, `rgba(255,80,90,${a})`, 6);
  }
  // keyboard crosshair, mirrored on the twin
  if (state.mode === 'play' && state.cursorShown) {
    const { x, y } = state.cursor;
    c.beginPath(); c.arc(x, y, 26, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 3; c.stroke();
    line(c, x - 36, y, x - 14, y, '#ffffff', 3); line(c, x + 14, y, x + 36, y, '#ffffff', 3);
    line(c, x, y - 36, x, y - 14, '#ffffff', 3); line(c, x, y + 14, x, y + 36, '#ffffff', 3);
    circ(c, x, y, 3.5, '#ffd23e');
  }
  c.restore();
  // panel caption
  if (side === 0) text(c, 'ORIGINAL', px + 14, PANEL_Y + PANEL_H + 24, 19, '#b8c8ff', 'left', 800);
  else text(c, 'THE TWIN', px + PANEL_W - 14, PANEL_Y + PANEL_H + 24, 19, '#ffb8c8', 'right', 800);
}

function drawMagnifier(c, state) {
  if (state.mode !== 'play' || !state.mouse.inside) return;
  const scene = SCENES[state.scene];
  const { side, x, y } = state.mouse;
  const cx = PANEL_X[side] + x;
  const cy = PANEL_Y + y;
  const R = 62;
  const zoom = 1.9;
  c.save();
  c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.clip();
  c.translate(cx, cy);
  c.scale(zoom, zoom);
  c.translate(-x, -y);
  scene.draw(c, side === 1);
  c.restore();
  c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2);
  c.strokeStyle = '#ffd23e'; c.lineWidth = 5; c.stroke();
  c.beginPath(); c.arc(cx, cy, R + 5, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(20,14,40,0.6)'; c.lineWidth = 3; c.stroke();
  line(c, cx + R * 0.7, cy + R * 0.7, cx + R * 1.18, cy + R * 1.18, '#ffd23e', 12);
  circ(c, cx, cy, 3.5, '#ffd23e');
}

function drawHud(c, state, now) {
  const scene = SCENES[state.scene];
  const total = scene.diffs.length;
  const left = total - state.found.size;
  text(c, 'DOUBLE BLOOM', 36, 42, 40, '#ffffff', 'left', 900);
  text(c, 'spot the difference', 38, 78, 21, '#c8b8ff', 'left', 600);
  text(c, `Scene ${state.scene + 1} of ${SCENES.length} · ${scene.name}`, 38, 112, 24, '#ffe9a3', 'left', 800);
  // the big remaining counter, centre stage
  rr(c, 500, 18, 280, 104, 24, 'rgba(255,210,62,0.16)');
  c.beginPath(); c.roundRect(500, 18, 280, 104, 24);
  c.strokeStyle = '#ffd23e'; c.lineWidth = 3; c.stroke();
  text(c, String(left), 640, 62, 62, '#ffd23e', 'center', 900);
  text(c, left === 1 ? 'DIFFERENCE LEFT' : 'DIFFERENCES LEFT', 640, 104, 19, '#ffffff', 'center', 800);
  // score / hints / mistakes, right side
  text(c, `Score  ${state.score}`, 1244, 40, 30, '#ffffff', 'right', 900);
  text(c, `Hints ${state.hintsLeft}   ·   Misses ${state.misses}`, 1244, 76, 21, '#c8b8ff', 'right', 700);
  if (state.combo >= 2) text(c, `Combo x${state.combo}`, 1060, 106, 22, '#7ee8a2', 'right', 800);
  // progress dots under the title block
  for (let i = 0; i < total; i++) {
    circ(c, 196 + i * 24, 674, 8, state.found.has(i) ? '#2eb87e' : 'rgba(255,255,255,0.22)');
    if (state.found.has(i)) circ(c, 196 + i * 24, 674, 3.5, '#ffffff');
  }
  // timer bar across the top of the panels
  const frac = Math.max(0, state.timeLeft / scene.time);
  rr(c, 36, 132, 1208, 10, 5, 'rgba(255,255,255,0.16)');
  const urgent = state.timeLeft <= 20 && state.mode === 'play';
  rr(c, 36, 132, 1208 * frac, 10, 5, urgent && Math.floor(now / 300) % 2 ? '#ff505a' : '#2eb87e');
  const mm = Math.floor(state.timeLeft / 60);
  const ss = String(Math.floor(state.timeLeft % 60)).padStart(2, '0');
  text(c, `${mm}:${ss}`, 1244, 112, 26, urgent ? '#ff808a' : '#ffffff', 'right', 900);
  // last find / message line
  if (state.message && now < state.messageUntil) {
    text(c, state.message, 760, 676, 23, '#ffe9a3', 'center', 800);
  } else {
    text(c, scene.tag, 760, 676, 21, '#a898d8', 'center', 600);
  }
}

function drawButtons(c, state) {
  const all = [...BUTTONS, ...SCENES.map((_, i) => sceneButton(i))];
  for (const b of all) {
    const active = b.id === 'scene' + state.scene;
    const done = b.id.startsWith('scene') && state.cleared.has(Number(b.id.slice(5)));
    rr(c, b.x, b.y, b.w, b.h, 14, active ? '#ffd23e' : 'rgba(255,255,255,0.10)');
    c.beginPath(); c.roundRect(b.x, b.y, b.w, b.h, 14);
    c.strokeStyle = active ? '#ffd23e' : 'rgba(255,255,255,0.35)'; c.lineWidth = 2; c.stroke();
    let label = b.label;
    if (b.id === 'hint') label = `Hint (${state.hintsLeft})  H`;
    if (b.id === 'sound') label = state.muted ? 'Sound off  M' : 'Sound on  M';
    if (done && !active) label += ' ✓';
    text(c, label, b.x + b.w / 2, b.y + b.h / 2 + 1, 21, active ? '#33265e' : '#ffffff', 'center', 800);
  }
  text(c, 'Click either picture · arrows + Enter · 1-4 scenes', 640, 776, 19, '#8a7ab8', 'center', 600);
}

function drawOverlay(c, state) {
  if (state.mode === 'play') return;
  c.fillStyle = 'rgba(18,12,38,0.72)';
  c.fillRect(0, 0, VIEW_W, VIEW_H);
  rr(c, 340, 196, 600, 408, 28, '#241a4a');
  c.beginPath(); c.roundRect(340, 196, 600, 408, 28);
  c.strokeStyle = '#ffd23e'; c.lineWidth = 3; c.stroke();
  const scene = SCENES[state.scene];
  if (state.mode === 'menu') {
    text(c, 'DOUBLE BLOOM', 640, 268, 54, '#ffffff', 'center', 900);
    text(c, 'spot the difference', 640, 312, 26, '#ffd23e', 'center', 700);
    text(c, 'Two pictures, almost twins. Ten sneaky changes', 640, 366, 23, '#e8e0ff', 'center', 600);
    text(c, 'hide in each scene — find them all before time runs out.', 640, 398, 23, '#e8e0ff', 'center', 600);
    text(c, 'Click either picture · H for a hint · wrong clicks cost 5s', 640, 446, 21, '#b8a8e8', 'center', 600);
    text(c, '4 scenes · harbour, meadow, night market, reef', 640, 478, 21, '#b8a8e8', 'center', 600);
    rr(c, 520, 512, 240, 60, 16, '#ffd23e');
    text(c, '▶  PLAY', 640, 543, 30, '#33265e', 'center', 900);
  } else if (state.mode === 'cleared') {
    text(c, '★ ★ ★', 640, 262, 44, '#ffd23e', 'center', 900);
    text(c, `${scene.name} cleared!`, 640, 322, 40, '#ffffff', 'center', 900);
    text(c, `All ${scene.diffs.length} differences found · ${state.misses} misses`, 640, 372, 24, '#e8e0ff', 'center', 600);
    text(c, `Score ${state.score}`, 640, 414, 30, '#7ee8a2', 'center', 900);
    rr(c, 500, 512, 280, 60, 16, '#ffd23e');
    text(c, state.scene + 1 < SCENES.length ? 'NEXT SCENE  →' : 'PLAY AGAIN', 640, 543, 28, '#33265e', 'center', 900);
  } else if (state.mode === 'timeup') {
    text(c, "TIME'S UP", 640, 282, 50, '#ff808a', 'center', 900);
    const left = scene.diffs.length - state.found.size;
    text(c, `${left} difference${left === 1 ? '' : 's'} still hiding in ${scene.name}.`, 640, 350, 25, '#e8e0ff', 'center', 600);
    text(c, `Score ${state.score}`, 640, 404, 30, '#7ee8a2', 'center', 900);
    rr(c, 500, 512, 280, 60, 16, '#ffd23e');
    text(c, 'TRY AGAIN', 640, 543, 30, '#33265e', 'center', 900);
  }
}

export function drawFrame(c, state, now) {
  const bg = c.createLinearGradient(0, 0, 0, VIEW_H);
  bg.addColorStop(0, '#241a4a');
  bg.addColorStop(1, '#171226');
  c.fillStyle = bg;
  c.fillRect(0, 0, VIEW_W, VIEW_H);
  // soft decorative blooms in the corners
  ell(c, 60, 770, 180, 90, 'rgba(155,110,232,0.16)');
  ell(c, 1240, 30, 200, 100, 'rgba(232,106,94,0.14)');
  drawHud(c, state, now);
  drawPanel(c, state, 0, now);
  drawPanel(c, state, 1, now);
  drawMagnifier(c, state);
  drawButtons(c, state);
  drawOverlay(c, state);
}
