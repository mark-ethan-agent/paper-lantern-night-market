// Paper Lantern Night Market — the illustrated scene, drawn entirely in code.
// One deterministic scene painter serves both panels: the right panel passes a set of
// "variant" difference ids, and each id flips exactly one painted detail (a lantern's
// colour, a sign's character, a cat's tail...). Panel space is 560 x 500.

export const PANEL_W = 560;
export const PANEL_H = 500;

// Every flippable detail: click centre + radius in panel space, and a player-facing name.
export const DIFFERENCES = {
  moon:    { x: 472, y: 68,  r: 40, name: 'the moon' },
  lantern: { x: 66,  y: 128, r: 42, name: 'the big lantern' },
  sign:    { x: 118, y: 212, r: 36, name: 'the tea sign' },
  cat:     { x: 302, y: 350, r: 40, name: 'the cat' },
  fish:    { x: 446, y: 218, r: 42, name: 'the fish sign' },
  steam:   { x: 172, y: 224, r: 34, name: 'the steamer steam' },
  apples:  { x: 428, y: 402, r: 40, name: 'the apple crate' },
  banner:  { x: 284, y: 176, r: 40, name: 'the tall banner' },
  window:  { x: 202, y: 128, r: 34, name: 'the lit window' },
  star:    { x: 362, y: 58,  r: 34, name: 'the bright star' },
  teapot:  { x: 492, y: 338, r: 38, name: 'the teapot' },
  bulb:    { x: 252, y: 92,  r: 34, name: 'a string-light bulb' },
  awning:  { x: 118, y: 258, r: 40, name: 'the awning stripes' },
  flowers: { x: 508, y: 436, r: 36, name: 'the flower pot' },
  puddle:  { x: 332, y: 464, r: 40, name: 'the puddle reflection' },
  flag:    { x: 182, y: 164, r: 34, name: 'a pennant flag' },
};

// Three market nights: palette, layout flavour and which details flip.
export const LEVELS = [
  {
    name: 'Scene 1 · First Lanterns', short: 'First Lanterns',
    diffs: ['moon', 'lantern', 'sign', 'cat', 'fish', 'steam', 'apples', 'banner', 'window', 'star', 'teapot', 'bulb'],
    sky: ['#3a2438', '#6b3348', '#a8543f'], glow: '#ffb35c', roof: '#2c1c26', roof2: '#40262e',
    ground: '#4a2e2a', stall: '#7a4632', awningA: '#d96b27', awningB: '#f7f5f0', mirror: false, seed: 7,
  },
  {
    name: 'Scene 2 · Dawn Market', short: 'Dawn Market',
    diffs: ['lantern', 'sign', 'cat', 'apples', 'banner', 'window', 'awning', 'flowers', 'puddle', 'flag'],
    sky: ['#5a2e3e', '#a85a4a', '#e09a5a'], glow: '#ffd28a', roof: '#3c2430', roof2: '#57333a',
    ground: '#5d3a30', stall: '#8a543a', awningA: '#b83a2e', awningB: '#f3e2c2', mirror: false, seed: 23,
  },
  {
    name: 'Scene 3 · Festival Night', short: 'Festival Night',
    diffs: ['moon', 'lantern', 'sign', 'cat', 'fish', 'steam', 'apples', 'banner', 'window', 'star', 'teapot', 'bulb', 'awning', 'flowers'],
    sky: ['#241a30', '#47264a', '#7a3a52'], glow: '#ff9e5e', roof: '#1e1626', roof2: '#33203a',
    ground: '#3c2830', stall: '#6b3d30', awningA: '#d96b27', awningB: '#ffe9c9', mirror: false, seed: 41,
  },
];

const INK = '#1c1917';
const CREAM = '#f7f5f0';
const VERMILION = '#d96b27';
const GREEN = '#b4ec2e';

// Small deterministic PRNG so decorations are identical on both panels and every run.
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function rrect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function line(ctx, x1, y1, x2, y2, stroke, w = 2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
}
function poly(ctx, pts, fill) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function text(ctx, str, x, y, size, fill, align = 'center', weight = 700) {
  ctx.font = `${weight} ${size}px "Noto Serif CJK SC", "Songti SC", serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = fill; ctx.fillText(str, x, y);
}

// A glowing paper lantern with ribs, caps and a tassel; sway is a gentle pendulum.
function lantern(ctx, x, y, r, body, t, phase) {
  const sway = Math.sin(t * 1.1 + phase) * 0.06;
  ctx.save(); ctx.translate(x, y - r * 1.7); ctx.rotate(sway); ctx.translate(0, r * 1.7);
  const halo = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 2.6);
  halo.addColorStop(0, 'rgba(255,176,92,0.40)'); halo.addColorStop(1, 'rgba(255,176,92,0)');
  circle(ctx, 0, 0, r * 2.6, halo);
  line(ctx, 0, -r * 1.7, 0, -r * 0.92, 'rgba(28,25,23,0.8)', 2);
  ellipse(ctx, 0, 0, r, r * 0.88, body);
  ctx.strokeStyle = 'rgba(120,45,20,0.45)'; ctx.lineWidth = 1.4;
  for (const k of [-0.66, -0.33, 0, 0.33, 0.66]) {
    ctx.beginPath(); ctx.ellipse(0, 0, Math.max(2, r * Math.sqrt(1 - k * k) * 0.98), r * 0.88, 0, 0, Math.PI * 2);
    ctx.save(); ctx.beginPath(); ctx.rect(k * r - r * 0.17, -r, r * 0.34, r * 2); ctx.clip(); ctx.stroke(); ctx.restore();
  }
  ellipse(ctx, 0, -r * 0.86, r * 0.34, r * 0.13, '#8a3b1e');
  ellipse(ctx, 0, r * 0.86, r * 0.34, r * 0.13, '#8a3b1e');
  line(ctx, 0, r * 0.95, 0, r * 1.35, '#c94f2e', 3);
  for (let i = -2; i <= 2; i++) line(ctx, 0, r * 1.35, i * 3, r * 1.62, '#e8a13c', 1.6);
  ctx.restore();
}

// Curling steam: a stack of soft arcs drifting upward.
function steam(ctx, x, y, scale, t, curls, heart) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.strokeStyle = 'rgba(247,245,240,0.75)'; ctx.lineCap = 'round';
  for (let i = 0; i < curls; i++) {
    const lift = ((t * 14 + i * 22) % 66);
    const fade = 1 - lift / 66;
    ctx.globalAlpha = 0.45 + fade * 0.55;
    ctx.lineWidth = 6 - lift * 0.04;
    ctx.beginPath();
    const bx = (i - (curls - 1) / 2) * 15 + Math.sin(t * 1.6 + i * 2.1) * 4;
    ctx.moveTo(bx, -lift * 0.55);
    ctx.bezierCurveTo(bx - 9, -12 - lift * 0.55, bx + 9, -22 - lift * 0.55, bx - 2, -34 - lift * 0.55);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  if (heart) {
    ctx.translate(0, -52 + Math.sin(t * 2) * 2); ctx.fillStyle = '#ff8fa3';
    ctx.beginPath();
    ctx.moveTo(0, 7); ctx.bezierCurveTo(-13, -3, -7, -14, 0, -7);
    ctx.bezierCurveTo(7, -14, 13, -3, 0, 7); ctx.fill();
  }
  ctx.restore();
}

// The market cat, sitting on a crate; variant adds a bow and flips the tail.
function cat(ctx, x, y, bow, t) {
  ctx.save(); ctx.translate(x, y);
  const wag = Math.sin(t * 2.2) * 6;
  ctx.strokeStyle = '#2e2320'; ctx.lineCap = 'round';
  ctx.lineWidth = 9; ctx.beginPath();
  if (bow) { ctx.moveTo(16, 6); ctx.quadraticCurveTo(38, 2, 36, -26 + wag * 0.4); }
  else { ctx.moveTo(16, 8); ctx.quadraticCurveTo(40, 14, 46, 2 + wag * 0.3); }
  ctx.stroke();
  ellipse(ctx, 0, 2, 24, 19, '#3a2c28');            // body
  ellipse(ctx, -4, 8, 15, 11, '#57423a');           // belly light
  circle(ctx, -12, -20, 15, '#3a2c28');             // head
  poly(ctx, [[-25, -28], [-22, -42], [-13, -32]], '#3a2c28');
  poly(ctx, [[-9, -33], [-2, -44], [1, -30]], '#3a2c28');
  poly(ctx, [[-22, -31], [-21, -38], [-16, -32]], '#e8a0a8');
  circle(ctx, -18, -21, 2.4, GREEN); circle(ctx, -7, -21, 2.4, GREEN); // eyes
  ellipse(ctx, -12.5, -15, 2.6, 1.8, '#e8a0a8');    // nose
  ctx.strokeStyle = 'rgba(247,245,240,0.7)'; ctx.lineWidth = 1.2;
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++)
    line(ctx, -12 + s * 6, -16 + i * 3, -12 + s * 20, -18 + i * 4, 'rgba(247,245,240,0.65)', 1.1);
  ellipse(ctx, -16, 19, 9, 4.5, '#2e2320'); ellipse(ctx, 6, 19, 9, 4.5, '#2e2320'); // paws
  if (bow) {
    ctx.fillStyle = '#e84a6f';
    poly(ctx, [[2, -34], [16, -40], [15, -27]], '#e84a6f');
    poly(ctx, [[2, -34], [-9, -42], [-8, -28]], '#f06a8a');
    circle(ctx, 2, -34, 4, '#c93355');
  }
  ctx.restore();
}

// A hanging fish-shaped sign; variant flips which way the fish faces.
function fishSign(ctx, x, y, flipped, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 0.9 + 1) * 0.04);
  line(ctx, 0, -46, 0, -20, 'rgba(28,25,23,0.8)', 2);
  ctx.scale(flipped ? -1 : 1, 1);
  const grad = ctx.createLinearGradient(-40, 0, 40, 0);
  grad.addColorStop(0, '#e8763a'); grad.addColorStop(1, '#f2a541');
  ctx.beginPath();
  ctx.moveTo(-42, 0); ctx.quadraticCurveTo(-14, -26, 22, -16);
  ctx.quadraticCurveTo(44, -8, 44, 0); ctx.quadraticCurveTo(44, 8, 22, 16);
  ctx.quadraticCurveTo(-14, 26, -42, 0); ctx.fillStyle = grad; ctx.fill();
  poly(ctx, [[-40, 0], [-58, -18], [-54, 0], [-58, 18]], '#c94f2e'); // tail
  ctx.strokeStyle = 'rgba(140,50,20,0.55)'; ctx.lineWidth = 2;
  for (const sx of [-18, -2, 14]) { ctx.beginPath(); ctx.arc(sx, 0, 13, -1.1, 1.1); ctx.stroke(); }
  circle(ctx, 30, -4, 4.5, CREAM); circle(ctx, 31, -4, 2.4, INK);
  ctx.beginPath(); ctx.arc(38, 5, 5, 0.3, 2.2); ctx.strokeStyle = '#8a3b1e'; ctx.stroke();
  poly(ctx, [[2, -15], [14, -26], [20, -13]], '#c94f2e'); // fin
  ctx.restore();
}

// Paint one panel. `variant` is the set of difference ids flipped on this panel.
export function drawScene(ctx, ox, oy, level, variant, t) {
  const P = LEVELS[level];
  const has = (id) => variant.has(id);
  ctx.save();
  ctx.translate(ox, oy);
  ctx.beginPath(); ctx.roundRect(0, 0, PANEL_W, PANEL_H, 18); ctx.clip();
  if (P.mirror) { ctx.translate(PANEL_W, 0); ctx.scale(-1, 1); }

  // Sky, stars, moon.
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, P.sky[0]); sky.addColorStop(0.55, P.sky[1]); sky.addColorStop(1, P.sky[2]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  const rand = rng(P.seed);
  for (let i = 0; i < 90; i++) {
    const sx = rand() * PANEL_W, sy = rand() * 240, sr = 0.7 + rand() * 1.7;
    ctx.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t * (0.6 + rand()) + i));
    circle(ctx, sx, sy, sr, '#ffe9c9');
  }
  ctx.globalAlpha = 1;
  if (has('star')) { // one extra bright four-point star
    ctx.save(); ctx.translate(362, 58); ctx.fillStyle = '#fff3c9';
    const R = 17 + Math.sin(t * 3) * 2;
    poly(ctx, [[0, -R], [4, -4], [R, 0], [4, 4], [0, R], [-4, 4], [-R, 0], [-4, -4]], '#fff3c9');
    circle(ctx, 0, 0, 4, '#ffffff'); ctx.restore();
  }
  const moonHalo = ctx.createRadialGradient(472, 68, 10, 472, 68, 90);
  moonHalo.addColorStop(0, 'rgba(255,233,201,0.5)'); moonHalo.addColorStop(1, 'rgba(255,233,201,0)');
  circle(ctx, 472, 68, 90, moonHalo);
  circle(ctx, 472, 68, 30, '#f7e8c3');
  circle(ctx, 460, 58, 5, 'rgba(210,180,130,0.6)'); circle(ctx, 482, 78, 4, 'rgba(210,180,130,0.5)');
  if (!has('moon')) circle(ctx, 488, 58, 26, P.sky[0]); // crescent bite; variant = full moon
  // Drifting clouds.
  ctx.fillStyle = 'rgba(60,32,48,0.55)';
  for (const [cx, cy, s] of [[120, 52, 1], [330, 34, 0.7], [520, 120, 0.8]]) {
    const drift = Math.sin(t * 0.12 + cx) * 8;
    ellipse(ctx, cx + drift, cy, 52 * s, 13 * s, 'rgba(60,32,48,0.55)');
    ellipse(ctx, cx + 30 * s + drift, cy + 6 * s, 38 * s, 10 * s, 'rgba(60,32,48,0.5)');
  }

  // Rooftop silhouettes with tiled ridges and windows.
  const roofs = [[-20, 196, 150, 70], [110, 168, 170, 96], [262, 188, 150, 76], [396, 158, 190, 104]];
  roofs.forEach(([rx, ry, rw, rh], i) => {
    ctx.fillStyle = i % 2 ? P.roof2 : P.roof;
    ctx.fillRect(rx, ry, rw, rh + 60);
    poly(ctx, [[rx - 14, ry + 6], [rx + rw / 2, ry - 34], [rx + rw + 14, ry + 6], [rx + rw - 6, ry + 16], [rx + 6, ry + 16]], i % 2 ? P.roof : P.roof2);
    ctx.strokeStyle = 'rgba(255,200,150,0.16)'; ctx.lineWidth = 2;
    for (let tx = rx + 12; tx < rx + rw - 6; tx += 18) line(ctx, tx, ry + 12, tx - 8, ry - 12, 'rgba(255,200,150,0.13)', 2);
    for (let wy = ry + 30; wy < ry + rh; wy += 34)
      for (let wx = rx + 18; wx < rx + rw - 22; wx += 42) {
        const lit = ((wx * 7 + wy * 13 + i * 31) % 5) < 3;
        rrect(ctx, wx, wy, 17, 22, 2, lit ? 'rgba(255,196,110,0.92)' : 'rgba(30,20,28,0.9)');
        line(ctx, wx + 8.5, wy, wx + 8.5, wy + 22, 'rgba(60,35,25,0.7)', 1.6);
      }
  });
  // The one window that flips lit/dark (drawn over the generic windows).
  rrect(ctx, 193, 116, 18, 24, 2, has('window') ? '#241820' : '#ffd28a');
  ctx.strokeStyle = 'rgba(28,25,23,0.8)'; ctx.lineWidth = 2; ctx.strokeRect(193, 116, 18, 24);
  line(ctx, 202, 116, 202, 140, 'rgba(60,35,25,0.8)', 1.6);

  // String lights: two catenary swags of warm bulbs.
  const swag = (x1, y1, x2, y2, sag, bulbs, skipIndex) => {
    ctx.strokeStyle = 'rgba(28,25,23,0.75)'; ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, px = x1 + (x2 - x1) * u, py = y1 + (y2 - y1) * u + Math.sin(u * Math.PI) * sag;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();
    for (let i = 0; i < bulbs; i++) {
      if (i === skipIndex) continue;
      const u = (i + 0.5) / bulbs;
      const px = x1 + (x2 - x1) * u, py = y1 + (y2 - y1) * u + Math.sin(u * Math.PI) * sag;
      const flicker = 0.85 + 0.15 * Math.sin(t * 2.4 + i * 1.7);
      const g = ctx.createRadialGradient(px, py + 9, 1, px, py + 9, 17);
      g.addColorStop(0, `rgba(255,205,120,${0.55 * flicker})`); g.addColorStop(1, 'rgba(255,205,120,0)');
      circle(ctx, px, py + 9, 17, g);
      line(ctx, px, py, px, py + 5, INK, 2);
      circle(ctx, px, py + 10, 4.6, i % 4 === 3 ? '#ff9e7a' : '#ffd28a');
    }
  };
  swag(-10, 66, 300, 44, 46, 11, has('bulb') ? 5 : -1);
  swag(268, 40, 570, 78, 52, 11, -1);

  // Pennant flags on a line between the stalls.
  ctx.strokeStyle = 'rgba(28,25,23,0.7)'; ctx.lineWidth = 1.8; ctx.beginPath();
  ctx.moveTo(96, 150); ctx.quadraticCurveTo(280, 196, 466, 146); ctx.stroke();
  const flagCols = ['#d96b27', '#f2a541', '#b83a2e', '#f7f5f0', '#e8763a'];
  for (let i = 0; i < 9; i++) {
    const u = (i + 0.5) / 9;
    const px = 96 + (466 - 96) * u;
    const py = 150 + (146 - 150) * u + Math.sin(u * Math.PI) * 34;
    const col = i === 2 && has('flag') ? GREEN : flagCols[i % flagCols.length];
    const wave = Math.sin(t * 2 + i) * 2;
    poly(ctx, [[px - 11, py], [px + 11, py], [px + wave, py + 24]], col);
  }

  // Ground: cobblestones, warm light pools, puddle.
  ctx.fillStyle = P.ground; ctx.fillRect(0, 424, PANEL_W, PANEL_H - 424);
  const grand = rng(P.seed + 5);
  for (let i = 0; i < 130; i++) {
    const gx = grand() * PANEL_W, gy = 430 + grand() * 66;
    ellipse(ctx, gx, gy, 9 + grand() * 15, 3.5 + grand() * 3, `rgba(255,190,140,${0.05 + grand() * 0.09})`);
  }
  for (const [lx, ly] of [[110, 452], [300, 466], [460, 450]]) {
    const g = ctx.createRadialGradient(lx, ly, 4, lx, ly, 120);
    g.addColorStop(0, 'rgba(255,176,92,0.20)'); g.addColorStop(1, 'rgba(255,176,92,0)');
    ellipse(ctx, lx, ly, 120, 30, g);
  }
  ellipse(ctx, 332, 464, 58, 13, 'rgba(70,44,58,0.95)');
  ellipse(ctx, 332, 463, 52, 10.5, 'rgba(120,74,84,0.9)');
  if (has('puddle')) { // moon reflection instead of lantern streaks
    ellipse(ctx, 332, 463, 13, 6, 'rgba(247,232,195,0.95)');
    ellipse(ctx, 318, 466, 16, 2.4, 'rgba(247,232,195,0.5)');
    ellipse(ctx, 348, 460, 14, 2.2, 'rgba(247,232,195,0.45)');
  } else {
    for (let i = 0; i < 5; i++)
      ellipse(ctx, 306 + i * 13, 460 + (i % 3) * 3.4, 5.5, 2, `rgba(255,${150 + i * 14},80,0.85)`);
  }

  // ---- Left stall: tea & steamers ----
  const stall = (x, w) => {
    ctx.fillStyle = P.stall; ctx.fillRect(x, 300, w, 128);
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(x, 300, w, 10);
    for (let px = x + 12; px < x + w; px += 26) line(ctx, px, 310, px, 428, 'rgba(0,0,0,0.18)', 2);
    rrect(ctx, x - 8, 288, w + 16, 16, 4, '#5d3626'); // counter top
    line(ctx, x + 6, 288, x + 6, 238, '#4a2c20', 6);
    line(ctx, x + w - 6, 288, x + w - 6, 238, '#4a2c20', 6);
  };
  stall(28, 196);
  // Awning with scalloped edge; variant swaps the stripe colours.
  const awnA = has('awning') ? '#2e7d6b' : P.awningA;
  const awnB = has('awning') ? '#f7f5f0' : P.awningB;
  for (let i = 0; i < 8; i++) {
    const ax = 16 + i * 27.5;
    ctx.fillStyle = i % 2 ? awnB : awnA;
    ctx.beginPath();
    ctx.moveTo(ax, 238); ctx.lineTo(ax + 27.5, 238); ctx.lineTo(ax + 33, 272);
    ctx.arc(ax + 16.5, 272, 16.5, 0, Math.PI, false);
    ctx.lineTo(ax - 5.5, 272); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,220,170,0.20)'; ctx.fillRect(16, 238, 220, 7);
  // Tea sign board; variant changes the character.
  rrect(ctx, 92, 186, 52, 52, 6, '#f3e2c2');
  ctx.strokeStyle = '#8a3b1e'; ctx.lineWidth = 3; ctx.strokeRect(92, 186, 52, 52);
  text(ctx, has('sign') ? '酒' : '茶', 118, 213, 34, '#8a3b1e');
  line(ctx, 104, 186, 100, 168, INK, 2); line(ctx, 132, 186, 136, 168, INK, 2);
  // Steamer baskets with steam; variant curls into a heart.
  for (let i = 0; i < 3; i++) {
    const by = 282 - i * 17;
    rrect(ctx, 112, by - 15, 72, 16, 7, i % 2 ? '#c98d54' : '#dca968');
    ctx.strokeStyle = 'rgba(120,70,35,0.6)'; ctx.lineWidth = 1.6;
    for (let bx = 122; bx < 180; bx += 12) line(ctx, bx, by - 14, bx, by - 1, 'rgba(120,70,35,0.45)', 1.4);
  }
  ellipse(ctx, 148, 232, 38, 8, '#e8bc7e');
  steam(ctx, 166, 234, 1.15, t, has('steam') ? 2 : 3, has('steam'));
  // Jars, bowls and a hanging menu on the counter.
  for (const [jx, jc] of [[44, '#b83a2e'], [70, '#e8763a'], [196, '#2e7d6b']]) {
    rrect(ctx, jx, 258, 20, 30, 6, jc); ellipse(ctx, jx + 10, 258, 10, 4, '#f3e2c2');
  }
  for (let i = 0; i < 3; i++) { // stacked bowls
    ctx.beginPath(); ctx.arc(206, 282 - i * 9, 13, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.fillStyle = i % 2 ? CREAM : '#7fb3a8'; ctx.fill();
  }
  rrect(ctx, 36, 316, 44, 62, 3, '#f3e2c2');
  text(ctx, '菜单', 58, 332, 15, '#8a3b1e');
  for (let i = 0; i < 4; i++) line(ctx, 44, 348 + i * 8, 72 - (i % 2) * 9, 348 + i * 8, 'rgba(90,50,30,0.65)', 2.4);
  // Vendor silhouette behind the counter.
  circle(ctx, 66, 252, 13, '#4a2c20');
  poly(ctx, [[48, 246], [84, 246], [66, 228]], '#c98d54'); // conical hat
  rrect(ctx, 52, 264, 28, 26, 8, '#7a3a2e');

  // ---- Right stall: fruit, teapot, fish sign ----
  stall(356, 182);
  for (let i = 0; i < 7; i++) {
    const ax = 346 + i * 28;
    ctx.fillStyle = i % 2 ? '#f3e2c2' : '#b83a2e';
    ctx.beginPath();
    ctx.moveTo(ax, 238); ctx.lineTo(ax + 28, 238); ctx.lineTo(ax + 33, 270);
    ctx.arc(ax + 16, 270, 16, 0, Math.PI, false);
    ctx.lineTo(ax - 5, 270); ctx.closePath(); ctx.fill();
  }
  fishSign(ctx, 446, 218, has('fish'), t);
  // Apple crate; variant turns the apples green.
  rrect(ctx, 386, 388, 84, 42, 4, '#8a5a34');
  for (let i = 0; i < 3; i++) line(ctx, 386, 400 + i * 12, 470, 400 + i * 12, 'rgba(60,35,18,0.55)', 2.4);
  const appleCols = has('apples') ? ['#9fd356', '#b4ec2e', '#7fb069'] : ['#d64541', '#e8763a', '#c9332e'];
  const arand = rng(99);
  for (let i = 0; i < 11; i++) {
    const ax = 398 + (i % 6) * 14 + arand() * 4, ay = 388 - Math.floor(i / 6) * 13;
    circle(ctx, ax, ay, 8.5, appleCols[i % 3]);
    ellipse(ctx, ax - 3, ay - 3, 2.6, 1.8, 'rgba(255,255,255,0.55)', -0.6);
    line(ctx, ax, ay - 8, ax + 2, ay - 13, '#5d4020', 1.8);
  }
  // Orange pile + scale.
  for (let i = 0; i < 7; i++) circle(ctx, 372 + (i % 4) * 15, 282 - Math.floor(i / 4) * 13, 8, '#f2994a');
  line(ctx, 516, 288, 516, 252, '#6b4a2e', 3);
  ellipse(ctx, 516, 250, 17, 5, '#c98d54');
  circle(ctx, 510, 242, 6, '#f2994a'); circle(ctx, 522, 242, 6, '#e8763a');
  // Teapot on a little stove; variant changes its colour.
  rrect(ctx, 468, 356, 50, 30, 4, '#4a3430');
  circle(ctx, 493, 371, 9, 'rgba(255,140,60,0.9)'); circle(ctx, 493, 371, 4.5, '#ffd28a');
  ctx.save(); ctx.translate(492, 338);
  const potCol = has('teapot') ? '#2e7d6b' : '#b83a2e';
  ellipse(ctx, 0, 4, 21, 15, potCol);
  poly(ctx, [[16, -2], [34, -12], [19, 6]], potCol);           // spout
  ctx.strokeStyle = potCol; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(-20, 2, 10, Math.PI * 0.5, Math.PI * 1.55); ctx.stroke(); // handle
  ellipse(ctx, 0, -10, 9, 4, '#8a2e24'); circle(ctx, 0, -14, 3.6, '#f2a541');
  ellipse(ctx, -7, 0, 6, 9, 'rgba(255,255,255,0.28)', 0.4);
  ctx.restore();
  steam(ctx, 524, 322, 0.55, t + 2, 2, false);
  // Cups row.
  for (let i = 0; i < 3; i++) rrect(ctx, 452 + i * 17, 274, 13, 12, 3, i % 2 ? CREAM : '#7fb3a8');


  // Stall-front dressing: shelves of jars, hanging price strips, posters.
  for (const fx of [28, 356]) {
    rrect(ctx, fx + 62, 344, 118, 9, 3, '#5d3626');
    for (let i = 0; i < 5; i++) {
      const jx = fx + 70 + i * 23;
      rrect(ctx, jx, 318, 17, 26, 5, ['#b83a2e', '#e8763a', '#2e7d6b', '#f2a541', '#7fb3a8'][i]);
      ellipse(ctx, jx + 8.5, 318, 8.5, 3.4, '#f3e2c2');
      circle(ctx, jx + 8.5, 332, 4.5, 'rgba(247,245,240,0.85)');
    }
    for (let i = 0; i < 4; i++) {
      const sx = fx + 76 + i * 30;
      rrect(ctx, sx, 362, 20, 44, 3, i % 2 ? '#f3e2c2' : '#e8763a');
      text(ctx, ['茶', '灯', '鱼', '果'][i], sx + 10, 384, 16, i % 2 ? '#8a3b1e' : '#fff7ea');
    }
  }
  rrect(ctx, 452, 316, 40, 54, 3, '#f3e2c2');
  text(ctx, '鲜果', 472, 334, 15, '#8a3b1e');
  for (let i = 0; i < 3; i++) line(ctx, 460, 348 + i * 8, 484 - (i % 2) * 8, 348 + i * 8, 'rgba(90,50,30,0.65)', 2.4);

  // ---- Centre: banner pole, cat on crates, lanterns ----
  line(ctx, 284, 428, 284, 128, '#4a2c20', 6);
  circle(ctx, 284, 124, 7, '#f2a541');
  const bannerCol = has('banner') ? '#2e7d6b' : '#b83a2e';
  ctx.save(); ctx.translate(284, 140); ctx.rotate(Math.sin(t * 1.3) * 0.03);
  rrect(ctx, -17, 0, 34, 96, 4, bannerCol);
  ctx.strokeStyle = '#f2a541'; ctx.lineWidth = 2.4; ctx.strokeRect(-17, 0, 34, 96);
  text(ctx, '夜', 0, 26, 24, '#ffe9c9'); text(ctx, '市', 0, 58, 24, '#ffe9c9');
  poly(ctx, [[-17, 96], [0, 112], [17, 96]], bannerCol);
  ctx.restore();
  // Crates the cat sits on, plus a barrel and sacks.
  rrect(ctx, 262, 398, 82, 34, 4, '#8a5a34');
  rrect(ctx, 272, 368, 62, 32, 4, '#a06a3c');
  for (const cx of [262, 272]) for (let i = 0; i < 3; i++)
    line(ctx, cx + 4, 398 + i * 12 - (cx === 272 ? 30 : 0), cx + (cx === 272 ? 58 : 78), 398 + i * 12 - (cx === 272 ? 30 : 0), 'rgba(60,35,18,0.5)', 2.2);
  ctx.save(); ctx.translate(302, 352); ctx.scale(1.3, 1.3); ctx.translate(-302, -352); cat(ctx, 302, 346, has('cat'), t); ctx.restore();
  rrect(ctx, 226, 392, 34, 42, 9, '#7a4a2c');
  ctx.strokeStyle = 'rgba(40,22,12,0.7)'; ctx.lineWidth = 3;
  for (const by of [402, 414, 426]) { ctx.beginPath(); ctx.moveTo(226, by); ctx.lineTo(260, by); ctx.stroke(); }
  ellipse(ctx, 352, 420, 20, 15, '#c9a86a'); ellipse(ctx, 352, 408, 12, 8, '#b8935a'); // grain sack
  // Big lanterns framing the scene; left one flips colour.
  lantern(ctx, 66, 128, 34, has('lantern') ? '#7fb069' : '#e8763a', t, 0);
  text(ctx, '灯', 66, 128, 26, 'rgba(90,30,10,0.75)');
  lantern(ctx, 512, 118, 27, '#d64541', t, 2.1);
  lantern(ctx, 224, 108, 19, '#f2a541', t, 4.0);
  lantern(ctx, 368, 96, 16, '#e8763a', t, 1.2);
  // Small round lanterns along the stall fronts.
  for (const [lx, ly, lc] of [[52, 306, '#f2a541'], [206, 306, '#d64541'], [376, 306, '#e8763a'], [524, 306, '#f2a541']])
    lantern(ctx, lx, ly, 11, lc, t, lx);
  // Flower pot; variant changes blossom colour.
  poly(ctx, [[492, 446], [524, 446], [518, 472], [498, 472]], '#a8543f');
  ctx.strokeStyle = '#4a7a4a'; ctx.lineWidth = 2.6;
  for (const dx of [-12, -4, 4, 12]) { ctx.beginPath(); ctx.moveTo(508, 448); ctx.quadraticCurveTo(508 + dx, 430, 508 + dx * 1.5, 420); ctx.stroke(); }
  const bloom = has('flowers') ? '#f7f5f0' : '#f28bb4';
  for (const [fx, fy] of [[490, 418], [502, 410], [516, 412], [526, 422], [508, 424]]) {
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circle(ctx, fx + Math.cos(a) * 4.5, fy + Math.sin(a) * 4.5, 3.6, bloom);
    }
    circle(ctx, fx, fy, 2.6, '#f2c14e');
  }
  // Fireflies / drifting sparks for depth.
  const frand = rng(P.seed + 11);
  for (let i = 0; i < 26; i++) {
    const fx = frand() * PANEL_W, fy = 200 + frand() * 250;
    const tw = 0.25 + 0.75 * Math.abs(Math.sin(t * 1.4 + i * 2.7));
    ctx.globalAlpha = tw * 0.8;
    circle(ctx, fx + Math.sin(t + i) * 6, fy + Math.cos(t * 0.8 + i) * 4, 1.9, '#ffe9a8');
  }
  ctx.globalAlpha = 1;
  // Warm vignette.
  const vig = ctx.createRadialGradient(280, 240, 190, 280, 250, 430);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(24,10,14,0.38)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.restore();
  // Panel frame (unmirrored).
  ctx.save(); ctx.translate(ox, oy);
  ctx.strokeStyle = 'rgba(28,25,23,0.85)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(0, 0, PANEL_W, PANEL_H, 18); ctx.stroke();
  ctx.restore();
}
