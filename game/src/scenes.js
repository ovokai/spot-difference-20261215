// scenes.js — the four hand-drawn picture pairs of Double Bloom.
// Every scene is drawn in a 580x500 panel. draw(c, alt) paints the left
// picture when alt is false and the right picture when alt is true; the
// alt branch changes exactly the spots listed in that scene's diffs, so
// the artwork and the answer key can never drift apart.

export const PANEL_W = 580;
export const PANEL_H = 500;

// ---- tiny drawing helpers -------------------------------------------------
export function circ(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
export function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
export function rr(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
export function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}
export function line(c, x1, y1, x2, y2, stroke, w = 2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
export function grad(c, y0, y1, stops) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}
// Deterministic scatter so both panels (and every reload) match exactly.
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function cloud(c, x, y, s, fill) {
  ell(c, x, y, 46 * s, 17 * s, fill);
  ell(c, x - 30 * s, y + 5 * s, 30 * s, 13 * s, fill);
  ell(c, x + 32 * s, y + 5 * s, 32 * s, 14 * s, fill);
  ell(c, x + 4 * s, y - 12 * s, 28 * s, 15 * s, fill);
}
function bird(c, x, y, s, stroke) {
  c.beginPath();
  c.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
  c.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
  c.strokeStyle = stroke; c.lineWidth = 2.4 * s; c.lineCap = 'round'; c.stroke();
}
function pine(c, x, y, s, dark, light) {
  rr(c, x - 3 * s, y - 14 * s, 6 * s, 16 * s, 2, '#5b3a29');
  poly(c, [[x - 24 * s, y - 10 * s], [x + 24 * s, y - 10 * s], [x, y - 52 * s]], dark);
  poly(c, [[x - 18 * s, y - 34 * s], [x + 18 * s, y - 34 * s], [x, y - 72 * s]], light);
  poly(c, [[x - 12 * s, y - 56 * s], [x + 12 * s, y - 56 * s], [x, y - 88 * s]], dark);
}

// ---- scene 1: Harbor at Dusk ----------------------------------------------
function drawHarbor(c, alt) {
  c.fillStyle = grad(c, 0, 340, [[0, '#35306e'], [0.45, '#9c4a72'], [0.78, '#e86a5e'], [1, '#f7b267']]);
  c.fillRect(0, 0, PANEL_W, 345);
  // early stars
  const star = rng(11);
  for (let i = 0; i < 42; i++) circ(c, star() * 580, star() * 130, 1.4, 'rgba(255,240,210,0.8)');
  // sun (difference: smaller and paler on the right)
  circ(c, 452, 128, alt ? 30 : 44, alt ? '#ffd9a0' : '#ffb35c');
  circ(c, 452, 128, alt ? 42 : 58, 'rgba(255,170,90,0.18)');
  cloud(c, 112, 78, 1, 'rgba(255,205,190,0.85)');
  cloud(c, 298, 52, 0.8, 'rgba(255,190,180,0.8)');
  if (alt) cloud(c, 372, 96, 0.62, 'rgba(255,205,190,0.85)'); // extra cloud
  cloud(c, 520, 210, 0.7, 'rgba(250,180,170,0.75)');
  bird(c, 180, 150, 1, '#2c2757'); bird(c, 238, 118, 0.8, '#2c2757');
  if (!alt) bird(c, 205, 182, 0.9, '#2c2757'); // missing bird
  bird(c, 372, 168, 0.75, '#2c2757'); bird(c, 120, 205, 0.7, '#2c2757');
  // headlands
  poly(c, [[0, 345], [0, 255], [90, 205], [185, 262], [250, 345]], '#4a3a6e');
  poly(c, [[580, 345], [580, 240], [492, 196], [420, 268], [375, 345]], '#413263');
  // lighthouse (difference: middle stripe turns teal)
  poly(c, [[58, 345], [70, 205], [104, 205], [116, 345]], '#f4ead8');
  c.save(); c.beginPath();
  c.moveTo(58, 345); c.lineTo(70, 205); c.lineTo(104, 205); c.lineTo(116, 345); c.closePath(); c.clip();
  c.fillStyle = '#d64550'; c.fillRect(52, 218, 72, 26);
  c.fillStyle = alt ? '#1f9e93' : '#d64550'; c.fillRect(52, 262, 72, 28);
  c.fillStyle = '#d64550'; c.fillRect(52, 308, 72, 26);
  c.restore();
  rr(c, 66, 178, 42, 28, 4, '#2c2757');
  circ(c, 87, 192, 9, '#ffe9a3');
  poly(c, [[60, 180], [114, 180], [87, 156]], '#2c2757');
  ell(c, 87, 192, 70, 16, 'rgba(255,233,163,0.20)');
  // harbour houses
  const houses = [
    [150, 292, 54, 52, '#f2c894', '#8c4a5e'], [208, 282, 58, 62, '#e8a87c', '#6e3a5e'],
    [270, 296, 50, 48, '#f4d8a8', '#a34a4a'], [324, 286, 56, 58, '#df9a7e', '#5e3a6e'],
  ];
  houses.forEach(([x, y, w, h, wall, roof], i) => {
    rr(c, x, y, w, h, 3, wall);
    const roofCol = alt && i === 2 ? '#1f9e93' : roof; // roof colour difference
    poly(c, [[x - 6, y + 2], [x + w + 6, y + 2], [x + w / 2, y - 26]], roofCol);
    for (let wy = 0; wy < 2; wy++) for (let wx = 0; wx < 2; wx++) {
      const lit = !(alt && i === 0 && wx === 0 && wy === 0); // one window goes dark
      rr(c, x + 9 + wx * (w - 26), y + 12 + wy * 22, 11, 14, 2, lit ? '#ffe9a3' : '#4a3a5e');
    }
  });
  // water
  c.fillStyle = grad(c, 345, 500, [[0, '#7a4a72'], [0.25, '#3a4a7e'], [1, '#1d2a52']]);
  c.fillRect(0, 345, PANEL_W, 155);
  const spark = rng(23);
  for (let i = 0; i < 90; i++) {
    const x = spark() * 580, y = 352 + spark() * 140, w = 8 + spark() * 26;
    line(c, x, y, x + w, y, spark() > 0.6 ? 'rgba(255,190,130,0.55)' : 'rgba(160,200,255,0.35)', 2);
  }
  // big boat (difference: sail gains coral stripes)
  line(c, 330, 300, 330, 408, '#3a2a3e', 5);
  poly(c, [[336, 306], [336, 398], [398, 398]], '#f7ecd8');
  if (alt) {
    c.save(); c.beginPath();
    c.moveTo(336, 306); c.lineTo(336, 398); c.lineTo(398, 398); c.closePath(); c.clip();
    c.fillStyle = '#e86a5e';
    c.fillRect(330, 330, 80, 13); c.fillRect(330, 362, 80, 13);
    c.restore();
  }
  poly(c, [[324, 316], [324, 398], [278, 398]], '#e8d8bc');
  poly(c, [[272, 404], [404, 404], [382, 438], [294, 438]], '#8c4a3a');
  rr(c, 272, 398, 132, 9, 3, '#5e3226');
  circ(c, 312, 420, 6, '#ffe9a3'); circ(c, 340, 420, 6, '#ffe9a3'); circ(c, 368, 420, 6, '#ffe9a3');
  // small boat (difference: flag colour)
  line(c, 150, 392, 150, 452, '#3a2a3e', 4);
  poly(c, [[155, 398], [155, 446], [192, 446]], '#f2e2c4');
  poly(c, [[150, 392], [150, 406], [172, 399]], alt ? '#ffd23e' : '#d64550');
  poly(c, [[112, 452], [198, 452], [182, 476], [128, 476]], '#2e6e7e');
  // buoy (difference: white band vanishes)
  poly(c, [[486, 468], [514, 468], [506, 424], [494, 424]], '#d64550');
  if (!alt) rr(c, 490, 440, 20, 10, 2, '#f4ead8');
  circ(c, 500, 418, 7, '#ffe9a3');
  ell(c, 500, 472, 30, 6, 'rgba(255,255,255,0.25)');
  // dock lantern (difference: glow turns green)
  line(c, 540, 345, 540, 428, '#2c2757', 6);
  rr(c, 524, 318, 32, 34, 6, '#2c2757');
  circ(c, 540, 335, 11, alt ? '#7ee8a2' : '#ffd23e');
  ell(c, 540, 335, 34, 30, alt ? 'rgba(126,232,162,0.22)' : 'rgba(255,210,62,0.22)');
  rr(c, 0, 428, 96, 12, 3, '#5e4232');
  for (let i = 0; i < 4; i++) line(c, 14 + i * 24, 440, 14 + i * 24, 478, '#4a3428', 7);
  rr(c, 18, 398, 30, 30, 3, '#a9713f'); rr(c, 50, 408, 26, 22, 3, '#8c5a30');
  line(c, 18, 413, 48, 413, '#7a4c26', 3); line(c, 33, 398, 33, 428, '#7a4c26', 3);
}

// ---- scene 2: Alpine Meadow -----------------------------------------------
function drawAlpine(c, alt) {
  c.fillStyle = grad(c, 0, 300, [[0, '#7ec8e8'], [0.7, '#cdeef5'], [1, '#eaf7ee']]);
  c.fillRect(0, 0, PANEL_W, 500);
  circ(c, 86, 76, 34, '#ffd23e'); circ(c, 86, 76, 48, 'rgba(255,210,62,0.25)');
  cloud(c, 250, 64, 0.95, 'rgba(255,255,255,0.95)');
  cloud(c, 470, 110, 0.75, 'rgba(255,255,255,0.9)');
  bird(c, 360, 90, 0.8, '#3a5e7e'); bird(c, 405, 122, 0.65, '#3a5e7e');
  // peaks (difference: right peak loses half its snowcap)
  poly(c, [[-20, 300], [130, 92], [280, 300]], '#6e8eb8');
  poly(c, [[96, 140], [130, 92], [166, 142], [146, 128], [130, 146], [114, 126]], '#ffffff');
  poly(c, [[210, 300], [392, 70], [574, 300]], '#5e7ea8');
  if (alt) poly(c, [[392, 70], [428, 116], [406, 104], [392, 120], [380, 102]], '#ffffff');
  else poly(c, [[348, 128], [392, 70], [438, 130], [414, 112], [392, 136], [370, 110]], '#ffffff');
  poly(c, [[400, 300], [520, 150], [620, 300]], '#7ea0c4');
  poly(c, [[492, 188], [520, 150], [548, 190], [532, 178], [520, 192], [506, 176]], '#ffffff');
  // meadow
  c.fillStyle = grad(c, 285, 500, [[0, '#8fd07a'], [1, '#4e9e52']]);
  c.beginPath(); c.moveTo(0, 300);
  c.quadraticCurveTo(200, 262, 400, 292); c.quadraticCurveTo(520, 306, 580, 296);
  c.lineTo(580, 500); c.lineTo(0, 500); c.closePath(); c.fill();
  // river with stepping stones (difference: one stone extra)
  c.beginPath(); c.moveTo(452, 500); c.quadraticCurveTo(420, 420, 478, 368);
  c.quadraticCurveTo(520, 330, 512, 296); c.lineTo(548, 296);
  c.quadraticCurveTo(552, 340, 512, 384); c.quadraticCurveTo(466, 432, 500, 500);
  c.closePath(); c.fillStyle = '#6ec6e8'; c.fill();
  ell(c, 492, 452, 17, 8, '#9aa8b4'); ell(c, 472, 408, 14, 7, '#8a98a6');
  if (alt) ell(c, 502, 372, 13, 7, '#9aa8b4');
  // pines (difference: one pine by the cabin is missing)
  pine(c, 36, 348, 1.15, '#2e6e4e', '#3e8e62'); pine(c, 84, 330, 0.9, '#2e6e4e', '#3e8e62');
  if (!alt) pine(c, 392, 338, 1.0, '#2e6e4e', '#3e8e62');
  pine(c, 438, 322, 0.8, '#2e6e4e', '#3e8e62'); pine(c, 556, 344, 1.05, '#2e6e4e', '#3e8e62');
  pine(c, 300, 318, 0.7, '#357a56', '#45a06e');
  // cabin (differences: smoke, window shape, door wreath)
  rr(c, 150, 330, 150, 96, 5, '#a9713f');
  for (let i = 0; i < 5; i++) line(c, 152, 348 + i * 18, 298, 348 + i * 18, '#8c5a30', 3);
  poly(c, [[132, 334], [318, 334], [225, 268]], '#7a3a3a');
  poly(c, [[150, 322], [300, 322], [225, 268]], '#8c4545');
  rr(c, 262, 272, 22, 40, 3, '#8a8a92');
  if (!alt) { // chimney smoke puffs
    ell(c, 278, 252, 13, 10, 'rgba(255,255,255,0.9)');
    ell(c, 292, 232, 17, 12, 'rgba(255,255,255,0.8)');
    ell(c, 310, 210, 21, 14, 'rgba(255,255,255,0.65)');
  }
  rr(c, 206, 366, 40, 60, 16, '#5e3a26');
  circ(c, 238, 398, 4, '#ffd23e');
  if (!alt) { // wreath on the door
    c.beginPath(); c.arc(226, 386, 11, 0, Math.PI * 2);
    c.strokeStyle = '#2e7e4e'; c.lineWidth = 6; c.stroke();
    circ(c, 218, 378, 3, '#d64550'); circ(c, 234, 378, 3, '#d64550'); circ(c, 226, 396, 3, '#d64550');
  }
  if (alt) { circ(c, 178, 362, 15, '#ffe9a3'); circ(c, 178, 362, 15, null); }
  else rr(c, 163, 348, 30, 30, 4, '#ffe9a3');
  line(c, 178, 348, 178, 378, '#8c5a30', 3); line(c, 163, 363, 193, 363, '#8c5a30', 3);
  rr(c, 258, 348, 30, 30, 4, '#ffe9a3');
  line(c, 273, 348, 273, 378, '#8c5a30', 3); line(c, 258, 363, 288, 363, '#8c5a30', 3);
  // fence (difference: a missing plank)
  for (let i = 0; i < 7; i++) {
    if (alt && i === 4) continue;
    rr(c, 28 + i * 26, 428 - (i % 2) * 3, 9, 42, 3, '#c49a68');
  }
  line(c, 24, 442, 196, 438, '#a97e4e', 6); line(c, 24, 458, 196, 454, '#a97e4e', 6);
  // sheep (difference: one gains a black patch)
  const sheep = (x, y, patch) => {
    ell(c, x, y, 30, 20, '#ffffff'); ell(c, x - 18, y - 10, 17, 13, '#ffffff');
    ell(c, x + 16, y - 11, 16, 12, '#ffffff');
    if (patch) ell(c, x + 6, y + 2, 11, 9, '#3a3a44');
    ell(c, x + 34, y - 4, 10, 8, '#4a423e');
    circ(c, x + 37, y - 6, 2.2, '#ffffff');
    line(c, x - 14, y + 16, x - 14, y + 30, '#4a423e', 5);
    line(c, x + 14, y + 16, x + 14, y + 30, '#4a423e', 5);
  };
  sheep(96, 472, false); sheep(348, 452, alt); sheep(428, 478, false);
  // hot-air balloon (difference: middle stripe colour)
  ell(c, 492, 92, 40, 48, '#e86a5e');
  c.save(); c.beginPath(); c.ellipse(492, 92, 40, 48, 0, 0, Math.PI * 2); c.clip();
  c.fillStyle = '#ffd23e'; c.fillRect(470, 40, 14, 110); c.fillRect(500, 40, 14, 110);
  c.fillStyle = alt ? '#3e8ee8' : '#f4ead8'; c.fillRect(484, 40, 16, 110);
  c.restore();
  line(c, 468, 128, 480, 152, '#5e4232', 2.5); line(c, 516, 128, 504, 152, '#5e4232', 2.5);
  rr(c, 478, 152, 28, 20, 3, '#a9713f');
  // flowers (difference: the big cluster by the path turns violet)
  const fl = rng(37);
  const cols = ['#ffd23e', '#ffffff', '#f28bb4', '#ff8a5e'];
  for (let i = 0; i < 110; i++) {
    const x = fl() * 580, y = 360 + fl() * 132;
    if (x > 140 && x < 315 && y < 432) continue;
    circ(c, x, y, 3, cols[Math.floor(fl() * 4)]);
  }
  const cluster = rng(41);
  for (let i = 0; i < 16; i++) {
    circ(c, 238 + cluster() * 64, 452 + cluster() * 30, 4.5, alt ? '#9b6ee8' : '#f28bb4');
  }
}

// ---- scene 3: Night Market Observatory ------------------------------------
function drawMarket(c, alt) {
  c.fillStyle = grad(c, 0, 500, [[0, '#141433'], [0.55, '#232355'], [1, '#33265e']]);
  c.fillRect(0, 0, PANEL_W, 500);
  const st = rng(53);
  for (let i = 0; i < 130; i++) circ(c, st() * 580, st() * 300, st() * 1.7 + 0.5, 'rgba(255,246,220,0.9)');
  // moon (difference: crescent becomes full)
  circ(c, 496, 78, 34, '#f7ecd0');
  if (!alt) circ(c, 478, 66, 30, '#1a1a40');
  circ(c, 496, 78, 48, 'rgba(247,236,208,0.14)');
  // rooftops silhouette
  poly(c, [[0, 500], [0, 300], [70, 262], [150, 300], [150, 500]], '#1d1d42');
  poly(c, [[400, 500], [400, 292], [492, 250], [580, 296], [580, 500]], '#1d1d42');
  // observatory dome + telescope (difference: telescope angle)
  rr(c, 36, 300, 128, 130, 6, '#3a3a6e');
  c.beginPath(); c.arc(100, 302, 66, Math.PI, 0); c.fillStyle = '#8a93b8'; c.fill();
  c.beginPath(); c.arc(100, 302, 66, Math.PI * 1.12, Math.PI * 1.55);
  c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 5; c.stroke();
  rr(c, 88, 232, 24, 26, 4, '#141433');
  c.save(); c.translate(100, 246); c.rotate(alt ? -0.18 : -0.62);
  rr(c, -6, -8, 74, 16, 7, '#c8cede'); rr(c, 58, -11, 16, 22, 5, '#e86a5e');
  c.restore();
  // clock tower (difference: the time)
  rr(c, 448, 210, 62, 220, 5, '#45457e');
  poly(c, [[440, 214], [518, 214], [479, 158]], '#2c2c5e');
  circ(c, 479, 172, 5, '#ffd23e');
  circ(c, 479, 252, 24, '#f7ecd0');
  line(c, 479, 252, 479, 236, '#2c2c5e', 4);
  if (alt) line(c, 479, 252, 493, 260, '#2c2c5e', 4);
  else line(c, 479, 252, 466, 242, '#2c2c5e', 4);
  circ(c, 479, 252, 3.5, '#2c2c5e');
  rr(c, 466, 310, 26, 40, 12, '#ffe9a3'); rr(c, 466, 372, 26, 40, 12, '#ffe9a3');
  // lit windows on the silhouettes (difference: one extra lit)
  const win = (x, y, lit) => rr(c, x, y, 16, 22, 3, lit ? '#ffd98a' : '#2c2c58');
  win(28, 336, true); win(66, 336, false); win(104, 336, true);
  win(28, 384, false); win(104, 384, true);
  win(420, 330, true); win(534, 330, false); win(534, 384, true);
  win(420, 384, alt); // extra lit window
  // string lights (difference: one bulb turns blue)
  const bulbs = ['#ffd23e', '#ff8a5e', '#7ee8a2', '#f28bb4'];
  for (let s = 0; s < 2; s++) {
    const y0 = 268 + s * 52;
    c.beginPath(); c.moveTo(150, y0);
    c.quadraticCurveTo(300, y0 + 58, 448, y0 - 6);
    c.strokeStyle = 'rgba(20,16,40,0.9)'; c.lineWidth = 2.5; c.stroke();
    for (let i = 0; i < 11; i++) {
      const t = (i + 0.5) / 11;
      const x = (1 - t) * (1 - t) * 150 + 2 * (1 - t) * t * 300 + t * t * 448;
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + 58) + t * t * (y0 - 6);
      let col = bulbs[(i + s) % 4];
      if (alt && s === 0 && i === 5) col = '#4ec8ff';
      line(c, x, y, x, y + 8, '#14102c', 2);
      circ(c, x, y + 15, 7, col);
      circ(c, x, y + 15, 13, 'rgba(255,220,140,0.16)');
    }
  }
  // market stalls (difference: awning stripes swap)
  const stall = (x, main, stripe, goods) => {
    rr(c, x, 408, 118, 66, 4, '#5e4232');
    for (let i = 0; i < 6; i++) {
      poly(c, [[x - 8 + i * 22, 410], [x + 14 + i * 22, 410], [x + 8 + i * 22, 376], [x - 2 + i * 22, 376]],
        i % 2 ? stripe : main);
    }
    for (let i = 0; i < 5; i++) circ(c, x + 16 + i * 22, 432, 9, goods[i % goods.length]);
    for (let i = 0; i < 4; i++) circ(c, x + 27 + i * 22, 418, 8, goods[(i + 2) % goods.length]);
    rr(c, x + 6, 446, 106, 8, 3, '#7a5638');
  };
  stall(176, '#d64550', alt ? '#3e8ee8' : '#f4ead8', ['#ff8a5e', '#ffd23e', '#e86a5e']);
  stall(316, '#1f9e93', '#f4ead8', alt ? ['#ffd23e', '#ff8a5e', '#e86a5e'] : ['#9b6ee8', '#7ee8a2', '#4ec8ff']);
  // banner flags (difference: one flag missing)
  line(c, 170, 196, 430, 182, 'rgba(20,16,40,0.9)', 2.5);
  const flagCols = ['#e86a5e', '#ffd23e', '#7ee8a2', '#4ec8ff', '#f28bb4', '#ff8a5e', '#ffd23e'];
  for (let i = 0; i < 7; i++) {
    if (alt && i === 3) continue;
    const x = 192 + i * 36, y = 195 - i * 1.8;
    poly(c, [[x, y], [x + 24, y - 1], [x + 12, y + 26]], flagCols[i]);
  }
  // cat on the stall roof (difference: cat vanishes)
  if (!alt) {
    ell(c, 392, 366, 21, 12, '#4a3678');
    circ(c, 411, 357, 11, '#4a3678');
    poly(c, [[403, 350], [406, 338], [412, 349]], '#4a3678');
    poly(c, [[413, 349], [418, 338], [421, 350]], '#4a3678');
    c.beginPath(); c.arc(368, 356, 13, Math.PI * 0.9, Math.PI * 1.9);
    c.strokeStyle = '#4a3678'; c.lineWidth = 6; c.stroke();
    circ(c, 408, 356, 2, '#ffd23e'); circ(c, 415, 356, 2, '#ffd23e');
  }
  // lanterns on posts + cobbles
  for (const x of [140, 458]) {
    line(c, x, 500, x, 402, '#14102c', 7);
    rr(c, x - 13, 368, 26, 36, 9, alt && x === 140 ? '#4ec8ff' : '#ff9a3e');
    line(c, x - 13, 380, x + 13, 380, '#d64550', 3);
    line(c, x - 13, 392, x + 13, 392, '#d64550', 3);
    ell(c, x, 386, 30, 28, 'rgba(255,154,62,0.20)');
  }
  const cob = rng(59);
  for (let i = 0; i < 46; i++) ell(c, cob() * 580, 478 + cob() * 20, 16, 5, 'rgba(140,140,200,0.28)');
}

// ---- scene 4: Coral Reef ---------------------------------------------------
function drawReef(c, alt) {
  c.fillStyle = grad(c, 0, 500, [[0, '#3ec6d8'], [0.5, '#1e8eb8'], [1, '#145e8e']]);
  c.fillRect(0, 0, PANEL_W, 500);
  // light rays
  c.fillStyle = 'rgba(255,255,230,0.13)';
  for (const [x, w] of [[70, 46], [210, 64], [380, 40], [500, 56]]) {
    poly(c, [[x, 0], [x + w, 0], [x + w + 90, 500], [x + 60, 500]], 'rgba(255,255,230,0.12)');
  }
  // distant rocks
  poly(c, [[0, 500], [0, 330], [80, 290], [150, 360], [170, 500]], '#1a6e96');
  poly(c, [[580, 500], [580, 310], [500, 272], [438, 352], [428, 500]], '#1a6e96');
  // sand
  c.fillStyle = grad(c, 420, 500, [[0, '#f2ddae'], [1, '#dfc084']]);
  c.beginPath(); c.moveTo(0, 448);
  c.quadraticCurveTo(200, 420, 380, 442); c.quadraticCurveTo(500, 454, 580, 444);
  c.lineTo(580, 500); c.lineTo(0, 500); c.closePath(); c.fill();
  // seaweed (difference: the tall frond is shorter)
  const weed = (x, h, col) => {
    c.beginPath(); c.moveTo(x, 470);
    c.quadraticCurveTo(x - 16, 470 - h * 0.5, x + 4, 470 - h);
    c.quadraticCurveTo(x + 20, 470 - h * 0.5, x + 14, 470);
    c.closePath(); c.fillStyle = col; c.fill();
  };
  weed(48, 150, '#1f9e6e'); weed(84, 108, '#2eb87e'); weed(512, 132, '#1f9e6e');
  weed(186, alt ? 74 : 128, '#2eb87e'); weed(540, 96, '#35c98a');
  // corals (difference: branch coral turns violet)
  const branch = (x, y, s, col) => {
    c.strokeStyle = col; c.lineCap = 'round';
    const limb = (x1, y1, x2, y2, w) => { line(c, x1, y1, x2, y2, col, w); circ(c, x2, y2, w * 0.62, col); };
    limb(x, y, x, y - 44 * s, 13 * s);
    limb(x, y - 30 * s, x - 30 * s, y - 62 * s, 10 * s);
    limb(x, y - 36 * s, x + 32 * s, y - 70 * s, 10 * s);
    limb(x - 30 * s, y - 62 * s, x - 44 * s, y - 92 * s, 7 * s);
    limb(x + 32 * s, y - 70 * s, x + 30 * s, y - 100 * s, 7 * s);
    limb(x, y - 44 * s, x - 6 * s, y - 84 * s, 8 * s);
  };
  branch(120, 472, 1, alt ? '#9b6ee8' : '#ff7e6e');
  branch(478, 476, 0.85, '#ff9a5e');
  // anemone + brain coral
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI - Math.PI;
    line(c, 252 + Math.cos(a) * 22, 462 + Math.sin(a) * 8,
      252 + Math.cos(a) * 34, 448 + Math.sin(a) * 16, '#f28bb4', 6);
  }
  ell(c, 252, 466, 30, 14, '#d65e96');
  ell(c, 356, 468, 36, 20, '#e8a87c');
  c.beginPath(); c.arc(344, 464, 14, 0, Math.PI * 2);
  c.strokeStyle = '#c47e52'; c.lineWidth = 3; c.stroke();
  c.beginPath(); c.arc(366, 470, 11, 0, Math.PI * 2); c.stroke();
  // turtle (difference: shell spots)
  ell(c, 300, 196, 74, 48, '#3e9e6e');
  ell(c, 300, 190, 58, 38, '#57b87e');
  const spots = [[272, 176], [308, 168], [332, 192], [284, 204], [318, 214]];
  spots.forEach(([x, y], i) => { if (!(alt && i === 2)) ell(c, x, y, 13, 10, '#2e7e52'); });
  circ(c, 386, 186, 20, '#57b87e'); circ(c, 392, 180, 3.4, '#14342a');
  ell(c, 396, 196, 8, 4, '#2e7e52');
  ell(c, 244, 238, 26, 12, '#3e9e6e', 0.6); ell(c, 352, 240, 26, 12, '#3e9e6e', -0.6);
  ell(c, 230, 168, 22, 10, '#3e9e6e', -0.7);
  // fish school (difference: lead fish colour)
  const fish = (x, y, s, col, flip = 1) => {
    ell(c, x, y, 22 * s, 11 * s, col);
    poly(c, [[x - flip * 20 * s, y], [x - flip * 36 * s, y - 12 * s], [x - flip * 36 * s, y + 12 * s]], col);
    circ(c, x + flip * 12 * s, y - 3 * s, 2.6 * s, '#14342a');
    line(c, x + flip * 2 * s, y - 9 * s, x + flip * 2 * s, y + 9 * s, 'rgba(255,255,255,0.65)', 4 * s);
  };
  fish(118, 120, 1, alt ? '#9b6ee8' : '#ffd23e');
  fish(72, 156, 0.8, '#ffd23e'); fish(160, 158, 0.75, '#ff9a3e');
  fish(96, 196, 0.65, '#ff9a3e'); fish(478, 140, 0.9, '#4ec8ff', -1);
  fish(522, 178, 0.7, '#4ec8ff', -1); fish(448, 104, 0.6, '#7ee8ff', -1);
  fish(170, 286, 0.8, '#f28bb4'); fish(428, 296, 0.75, '#f28bb4', -1);
  // jellyfish (difference: one tentacle shorter — drawn as a missing curl)
  c.beginPath(); c.arc(508, 70, 30, Math.PI, 0); c.fillStyle = 'rgba(242,139,180,0.85)'; c.fill();
  ell(c, 508, 70, 30, 9, 'rgba(242,139,180,0.85)');
  circ(c, 496, 52, 6, 'rgba(255,255,255,0.55)');
  for (let i = 0; i < 5; i++) {
    if (alt && i === 2) continue;
    const x = 486 + i * 11;
    c.beginPath(); c.moveTo(x, 76);
    c.quadraticCurveTo(x - 8, 104, x + 2, 128);
    c.strokeStyle = 'rgba(242,139,180,0.8)'; c.lineWidth = 4; c.stroke();
  }
  // treasure chest (difference: the big ruby is gone)
  rr(c, 282, 402, 96, 54, 6, '#8c5a30');
  c.beginPath(); c.arc(330, 404, 48, Math.PI, 0); c.fillStyle = '#a9713f'; c.fill();
  rr(c, 282, 398, 96, 10, 4, '#5e3a1e');
  rr(c, 320, 378, 20, 78, 4, '#5e3a1e');
  circ(c, 330, 416, 9, '#ffd23e'); circ(c, 330, 416, 4, '#8c5a30');
  circ(c, 300, 392, 8, '#ffd23e'); circ(c, 356, 390, 8, '#ffd23e'); circ(c, 330, 384, 8, '#ffd23e');
  if (!alt) poly(c, [[330, 356], [342, 372], [330, 388], [318, 372]], '#e83e6e');
  // starfish (difference: an extra one)
  const starfish = (x, y, s, col) => {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? 9 * s : 20 * s;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath(); c.fillStyle = col; c.fill();
    circ(c, x, y, 3.4 * s, 'rgba(255,255,255,0.7)');
  };
  starfish(66, 462, 1, '#ff8a5e'); starfish(438, 466, 0.85, '#f2b84e');
  if (alt) starfish(210, 474, 0.8, '#ff8a5e');
  // shell with pearl (difference: pearl missing)
  c.beginPath(); c.arc(150, 452, 24, Math.PI * 0.95, Math.PI * 2.05);
  c.fillStyle = '#f2c8d8'; c.fill();
  for (let i = 0; i < 5; i++) {
    const a = Math.PI + (i / 4) * Math.PI;
    line(c, 150, 452, 150 + Math.cos(a) * 24, 452 + Math.sin(a) * 24, '#d89ab4', 3);
  }
  if (!alt) { circ(c, 150, 446, 9, '#ffffff'); circ(c, 147, 443, 3, '#ffe9f2'); }
  // anchor
  c.strokeStyle = '#4a5568'; c.lineWidth = 8; c.lineCap = 'round';
  line(c, 408, 356, 408, 430, '#4a5568', 8);
  line(c, 380, 376, 436, 376, '#4a5568', 7);
  c.beginPath(); c.arc(408, 418, 30, Math.PI * 0.15, Math.PI * 0.85); c.stroke();
  if (!alt) { c.beginPath(); c.moveTo(408, 340); c.quadraticCurveTo(452, 300, 470, 252);
    c.strokeStyle = '#c49a68'; c.lineWidth = 5; c.stroke(); }
  circ(c, 408, 348, 10, null);
  c.beginPath(); c.arc(408, 348, 10, 0, Math.PI * 2);
  c.strokeStyle = '#4a5568'; c.lineWidth = 6; c.stroke();
  // bubbles (difference: the big bubble by the turtle)
  const bub = (x, y, r) => {
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 2; c.stroke();
    circ(c, x - r * 0.35, y - r * 0.35, r * 0.22, 'rgba(255,255,255,0.8)');
  };
  bub(420, 150, 8); bub(438, 118, 6); bub(428, 84, 10);
  if (!alt) bub(356, 128, 13);
  bub(120, 250, 7); bub(104, 216, 5); bub(240, 96, 7); bub(262, 64, 5);
}

export const SCENES = [
  {
    name: 'Harbor at Dusk', tag: 'Lanterns, sails and one sleepy lighthouse',
    time: 150, draw: drawHarbor,
    diffs: [
      { x: 452, y: 128, r: 52, label: 'the sun shrank' },
      { x: 372, y: 96, r: 44, label: 'an extra cloud drifted in' },
      { x: 205, y: 182, r: 34, label: 'a bird flew away' },
      { x: 87, y: 276, r: 38, label: 'the lighthouse stripe turned teal' },
      { x: 295, y: 282, r: 40, label: 'a roof changed colour' },
      { x: 168, y: 311, r: 32, label: 'a window went dark' },
      { x: 358, y: 358, r: 48, label: 'the sail gained stripes' },
      { x: 161, y: 399, r: 32, label: 'the little flag turned gold' },
      { x: 500, y: 445, r: 36, label: 'the buoy lost its white band' },
      { x: 540, y: 335, r: 38, label: 'the lantern glows green' },
    ],
  },
  {
    name: 'Alpine Meadow', tag: 'Sheep, smoke and a wandering balloon',
    time: 150, draw: drawAlpine,
    diffs: [
      { x: 392, y: 98, r: 48, label: 'the snowcap melted back' },
      { x: 492, y: 92, r: 52, label: 'the balloon stripe turned blue' },
      { x: 292, y: 232, r: 46, label: 'the chimney smoke vanished' },
      { x: 178, y: 362, r: 36, label: 'a window turned round' },
      { x: 226, y: 386, r: 34, label: 'the door wreath is gone' },
      { x: 392, y: 300, r: 52, label: 'a pine tree disappeared' },
      { x: 502, y: 372, r: 34, label: 'an extra stepping stone' },
      { x: 132, y: 446, r: 36, label: 'a fence plank is missing' },
      { x: 354, y: 454, r: 42, label: 'a sheep gained a patch' },
      { x: 270, y: 466, r: 44, label: 'the flower patch turned violet' },
    ],
  },
  {
    name: 'Night Market Observatory', tag: 'String lights, stalls and a stargazing cat',
    time: 165, draw: drawMarket,
    diffs: [
      { x: 496, y: 78, r: 50, label: 'the moon became full' },
      { x: 128, y: 228, r: 52, label: 'the telescope swung up' },
      { x: 479, y: 252, r: 40, label: 'the clock tells another time' },
      { x: 428, y: 395, r: 34, label: 'another window lit up' },
      { x: 300, y: 306, r: 38, label: 'one bulb turned blue' },
      { x: 300, y: 192, r: 38, label: 'a banner flag is missing' },
      { x: 235, y: 394, r: 52, label: 'the awning stripes swapped' },
      { x: 396, y: 362, r: 44, label: 'the cat slipped away' },
      { x: 140, y: 386, r: 36, label: 'the left lantern turned blue' },
      { x: 375, y: 432, r: 44, label: 'the right stall restocked' },
    ],
  },
  {
    name: 'Coral Reef', tag: 'A turtle, a ruby and a school of fish',
    time: 165, draw: drawReef,
    diffs: [
      { x: 118, y: 120, r: 44, label: 'the lead fish turned violet' },
      { x: 508, y: 96, r: 52, label: 'the jellyfish lost a tentacle' },
      { x: 332, y: 192, r: 44, label: 'a turtle spot faded' },
      { x: 356, y: 128, r: 34, label: 'the big bubble popped' },
      { x: 120, y: 408, r: 60, label: 'the coral turned violet' },
      { x: 196, y: 400, r: 52, label: 'the seaweed was trimmed' },
      { x: 330, y: 372, r: 44, label: 'the ruby is missing' },
      { x: 210, y: 474, r: 38, label: 'an extra starfish appeared' },
      { x: 150, y: 446, r: 38, label: 'the pearl rolled away' },
      { x: 448, y: 292, r: 52, label: 'the anchor rope is gone' },
    ],
  },
];
