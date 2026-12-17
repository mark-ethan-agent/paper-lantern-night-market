// Canvas painters for every prop type plus layered theme backdrops.
// All art is code-drawn vector shapes with gradients, glow and soft shadows.
import { PANEL_W, PANEL_H } from './scenes.js';

const INK = '#26201c';
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function circle(ctx, x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.29); ctx.fillStyle = fill; ctx.fill(); }
function shadow(ctx, x, y, w) { ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.22, 0, 0, 6.29); ctx.fillStyle = 'rgba(20,12,8,0.22)'; ctx.fill(); }
function outline(ctx) { ctx.strokeStyle = 'rgba(38,32,28,0.55)'; ctx.lineWidth = 1.6; ctx.stroke(); }

export function paintBackdrop(ctx, theme, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, theme.sky[0]); sky.addColorStop(0.55, theme.sky[1]); sky.addColorStop(1, theme.sky[2]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  // distant silhouette layer
  ctx.fillStyle = 'rgba(30,26,44,0.35)';
  ctx.beginPath(); ctx.moveTo(0, 300);
  if (theme.far === 'peaks') { for (let x = 0; x <= PANEL_W; x += 60) ctx.lineTo(x + 30, 170 + ((x * 37) % 70)); }
  else if (theme.far === 'dunes') { for (let x = 0; x <= PANEL_W; x += 40) ctx.lineTo(x, 262 + Math.sin(x / 70) * 26); }
  else if (theme.far === 'roofs' || theme.far === 'wall') {
    for (let x = 0; x < PANEL_W; x += 76) { const h = 70 + ((x * 53) % 60); ctx.lineTo(x, 300 - h); ctx.lineTo(x + 38, 300 - h - 26); ctx.lineTo(x + 76, 300 - h); }
  } else { for (let x = 0; x <= PANEL_W; x += 40) ctx.lineTo(x, 274 + Math.sin(x / 90) * 17); }
  ctx.lineTo(PANEL_W, 300); ctx.closePath(); ctx.fill();
  // lit windows on the far layer at night
  if (theme.night) { ctx.fillStyle = 'rgba(247,209,84,0.85)'; for (let i = 0; i < 42; i++) { const x = (i * 137) % PANEL_W, y = 218 + ((i * 71) % 66); if ((i * 29) % 3) ctx.fillRect(x, y, 5, 7); } }
  // festival bunting strung across the top (same on both panels)
  if (theme.bunting) {
    const flagColors = ['#e2483d', '#f7d154', '#4ecdc4', '#e86a92', '#f2a03d'];
    for (const [y0, sag] of [[118, 34], [168, 28]]) {
      ctx.strokeStyle = 'rgba(20,14,20,0.65)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-6, y0);
      ctx.quadraticCurveTo(PANEL_W / 2, y0 + sag * 2, PANEL_W + 6, y0); ctx.stroke();
      for (let i = 0; i < 15; i++) {
        const u = (i + 0.5) / 15, x = -6 + u * (PANEL_W + 12);
        const y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * (y0 + sag * 2) + u * u * y0;
        ctx.beginPath(); ctx.moveTo(x - 11, y); ctx.lineTo(x + 11, y); ctx.lineTo(x, y + 24); ctx.closePath();
        ctx.fillStyle = flagColors[i % flagColors.length]; ctx.fill();
      }
    }
  }
  // ground / water
  const g = ctx.createLinearGradient(0, 292, 0, PANEL_H);
  g.addColorStop(0, theme.ground); g.addColorStop(1, shade(theme.ground, -34));
  ctx.fillStyle = g; ctx.fillRect(0, 292, PANEL_W, PANEL_H - 292);
  if (!theme.water) { // plaza path receding to the horizon
    ctx.beginPath(); ctx.moveTo(252, 292); ctx.lineTo(348, 292); ctx.lineTo(472, PANEL_H); ctx.lineTo(128, PANEL_H); ctx.closePath();
    ctx.fillStyle = theme.night ? 'rgba(255,226,170,0.08)' : 'rgba(255,250,230,0.16)'; ctx.fill();
  }
  if (theme.water) {
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
    for (let i = 0; i < 15; i++) {
      const y = 314 + i * 10, off = Math.sin(t / 700 + i * 1.7) * 14;
      ctx.beginPath(); ctx.moveTo((i * 173 + off) % PANEL_W, y); ctx.lineTo(((i * 173 + off) % PANEL_W) + 44, y); ctx.stroke();
    }
    if (theme.dock) { // wooden pier along the bottom: people/signs stand here
      ctx.fillStyle = '#8a6242'; ctx.fillRect(0, 452, PANEL_W, PANEL_H - 452);
      ctx.fillStyle = '#a9764f'; ctx.fillRect(0, 452, PANEL_W, 10);
      ctx.strokeStyle = 'rgba(70,44,24,0.55)'; ctx.lineWidth = 2;
      for (let x = 0; x <= PANEL_W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 462); ctx.lineTo(x - 14, PANEL_H); ctx.stroke(); }
      for (let y = 486; y < PANEL_H; y += 26) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PANEL_W, y); ctx.stroke(); }
      ctx.fillStyle = '#6a4526';
      for (let x = 34; x < PANEL_W; x += 118) ctx.fillRect(x, 438, 11, 34);
    }
  } else if (theme.pond) {
    ctx.fillStyle = 'rgba(46,142,122,0.85)';
    ctx.beginPath(); ctx.ellipse(PANEL_W / 2, 486, 230, 40, 0, 0, 6.29); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
    for (let i = 0; i < 7; i++) { const y = 466 + i * 8, off = Math.sin(t / 700 + i * 1.7) * 10; ctx.beginPath(); ctx.moveTo(190 + (i * 53 + off) % 180, y); ctx.lineTo(234 + (i * 53 + off) % 180, y); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.ellipse((i * 211) % PANEL_W, 326 + ((i * 97) % 110), 60, 9, 0, 0, 6.29); ctx.fill(); }
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.045)';
    for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.ellipse((i * 211) % PANEL_W, 330 + ((i * 97) % 190), 42, 6, 0, 0, 6.29); ctx.fill(); }
  }
}

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = v => Math.max(0, Math.min(255, v + amt));
  return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`;
}

const painters = {
  star(ctx, p, t) { const tw = 0.55 + 0.45 * Math.sin(t / 480 + p.phase); ctx.globalAlpha = tw; circle(ctx, p.x, p.y, 2.6 * p.s, '#fff8dc'); ctx.globalAlpha = 1; },
  cloud(ctx, p, t) { const x = p.x + Math.sin(t / 4000 + p.phase) * 8; ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (const [dx, dy, r] of [[0, 0, 17], [-16, 4, 12], [16, 4, 13], [2, -8, 13]]) { ctx.beginPath(); ctx.arc(x + dx * p.s, p.y + dy * p.s, r * p.s, 0, 6.29); ctx.fill(); } },
  moon(ctx, p) { circle(ctx, p.x, p.y, 27, '#f7e7b4'); circle(ctx, p.x + 12, p.y - 7, 23, 'rgba(43,45,92,0.88)'); },
  sun(ctx, p, t) { const glow = ctx.createRadialGradient(p.x, p.y, 6, p.x, p.y, 62); glow.addColorStop(0, 'rgba(247,209,84,0.85)'); glow.addColorStop(1, 'rgba(247,209,84,0)'); ctx.fillStyle = glow; ctx.fillRect(p.x - 62, p.y - 62, 124, 124); circle(ctx, p.x, p.y, 25, '#f7d154'); },
  lantern(ctx, p, t) {
    const sway = Math.sin(t / 900 + p.phase) * 4, x = p.x + sway, y = p.y - 34 * p.s;
    ctx.strokeStyle = 'rgba(38,32,28,0.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x, y - 44 * p.s); ctx.lineTo(x, y - 17 * p.s); ctx.stroke();
    const flick = 0.82 + 0.18 * Math.sin(t / 260 + p.phase * 3);
    const glow = ctx.createRadialGradient(x, y, 4, x, y, 52 * p.s);
    glow.addColorStop(0, `rgba(255,190,90,${0.55 * flick})`); glow.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = glow; ctx.fillRect(x - 52 * p.s, y - 52 * p.s, 104 * p.s, 104 * p.s);
    ctx.beginPath(); ctx.ellipse(x, y, 19 * p.s, 23 * p.s, 0, 0, 6.29); ctx.fillStyle = p.color; ctx.fill(); outline(ctx);
    ctx.strokeStyle = 'rgba(120,40,20,0.5)'; ctx.lineWidth = 1.4;
    for (const k of [-0.6, -0.3, 0, 0.3, 0.6]) { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(k) * 19 * p.s + 2, 23 * p.s, 0, 0, 6.29); ctx.stroke(); }
    ctx.fillStyle = '#8a5a2e'; ctx.fillRect(x - 8 * p.s, y - 27 * p.s, 16 * p.s, 6 * p.s); ctx.fillRect(x - 8 * p.s, y + 21 * p.s, 16 * p.s, 6 * p.s);
    ctx.strokeStyle = '#d96b27'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x, y + 27 * p.s); ctx.lineTo(x, y + 42 * p.s); ctx.stroke();
    circle(ctx, x, y, 6 * p.s, 'rgba(255,240,190,0.95)');
  },
  stall(ctx, p) {
    shadow(ctx, p.x, p.y + 30 * p.s, 44 * p.s);
    ctx.fillStyle = '#7a4a2e'; ctx.fillRect(p.x - 38 * p.s, p.y - 6 * p.s, 76 * p.s, 36 * p.s);
    ctx.fillStyle = '#a9764f'; ctx.fillRect(p.x - 42 * p.s, p.y - 14 * p.s, 84 * p.s, 10 * p.s);
    for (let i = 0; i < 5; i++) { circle(ctx, p.x - 28 * p.s + i * 14 * p.s, p.y - 20 * p.s, 7 * p.s, i % 2 ? p.color : p.color2); }
    for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#f7f0e0' : p.color; ctx.beginPath(); ctx.moveTo(p.x - 48 * p.s + i * 16 * p.s, p.y - 34 * p.s); ctx.lineTo(p.x - 40 * p.s + i * 16 * p.s, p.y - 58 * p.s); ctx.lineTo(p.x - 24 * p.s + i * 16 * p.s, p.y - 58 * p.s); ctx.lineTo(p.x - 32 * p.s + i * 16 * p.s, p.y - 34 * p.s); ctx.fill(); }
    ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 3 * p.s;
    ctx.beginPath(); ctx.moveTo(p.x - 40 * p.s, p.y - 34 * p.s); ctx.lineTo(p.x - 40 * p.s, p.y + 28 * p.s); ctx.moveTo(p.x + 40 * p.s, p.y - 34 * p.s); ctx.lineTo(p.x + 40 * p.s, p.y + 28 * p.s); ctx.stroke();
  },
  sign(ctx, p, t) {
    const sway = Math.sin(t / 1100 + p.phase) * 0.05;
    ctx.save(); ctx.translate(p.x, p.y - 52 * p.s); ctx.rotate(sway);
    ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 14 * p.s); ctx.stroke();
    rr(ctx, -40 * p.s, 12 * p.s, 80 * p.s, 34 * p.s, 7 * p.s); ctx.fillStyle = p.color; ctx.fill(); outline(ctx);
    rr(ctx, -35 * p.s, 16 * p.s, 70 * p.s, 26 * p.s, 5 * p.s); ctx.fillStyle = '#fdf6e3'; ctx.fill();
    ctx.fillStyle = INK; ctx.font = `800 ${Math.min(19, 62 / Math.max(3, p.word.length)) * p.s}px Georgia, serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.word, 0, 30 * p.s);
    ctx.restore(); shadow(ctx, p.x, p.y + 26 * p.s, 26 * p.s);
  },
  person(ctx, p, t) {
    const bob = Math.sin(t / 520 + p.phase) * 2.2, y = p.y + bob;
    shadow(ctx, p.x, p.y + 30 * p.s, 17 * p.s);
    ctx.strokeStyle = INK; ctx.lineWidth = 5 * p.s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(p.x, y - 6 * p.s); ctx.lineTo(p.x - 9 * p.s, y + 28 * p.s); ctx.moveTo(p.x, y - 6 * p.s); ctx.lineTo(p.x + 10 * p.s, y + 28 * p.s); ctx.stroke();
    rr(ctx, p.x - 11 * p.s, y - 34 * p.s, 22 * p.s, 32 * p.s, 9 * p.s); ctx.fillStyle = p.color; ctx.fill(); outline(ctx);
    ctx.strokeStyle = p.color; ctx.lineWidth = 5.5 * p.s;
    ctx.beginPath(); ctx.moveTo(p.x - 9 * p.s, y - 28 * p.s); ctx.lineTo(p.x - 19 * p.s, y - 8 * p.s); ctx.moveTo(p.x + 9 * p.s, y - 28 * p.s); ctx.lineTo(p.x + 19 * p.s, y - 12 * p.s); ctx.stroke();
    circle(ctx, p.x, y - 44 * p.s, 10.5 * p.s, '#f2c49b');
    ctx.beginPath(); ctx.arc(p.x, y - 47 * p.s, 10.5 * p.s, Math.PI, 6.29); ctx.fillStyle = p.color2; ctx.fill();
  },
  tree(ctx, p, t) {
    shadow(ctx, p.x, p.y + 30 * p.s, 30 * p.s);
    ctx.fillStyle = '#6a4526'; ctx.fillRect(p.x - 4 * p.s, p.y - 22 * p.s, 8 * p.s, 52 * p.s);
    const sway = Math.sin(t / 1300 + p.phase) * 3;
    for (const [dx, dy, r] of [[0, -58, 30], [-24, -40, 21], [24, -40, 21], [0, -34, 24]]) {
      circle(ctx, p.x + (dx + sway) * p.s, p.y + dy * p.s, r * p.s, shade(p.color.startsWith('#') ? p.color : '#5f9e5f', dx === 0 ? 12 : -8));
    }
    for (let i = 0; i < 6; i++) circle(ctx, p.x + (((i * 37) % 44) - 22 + sway) * p.s, p.y - (38 + (i * 23) % 34) * p.s, 3.4 * p.s, p.color2);
  },
  house(ctx, p) {
    shadow(ctx, p.x, p.y + 32 * p.s, 46 * p.s);
    ctx.fillStyle = '#f2e3c6'; ctx.fillRect(p.x - 36 * p.s, p.y - 34 * p.s, 72 * p.s, 64 * p.s); outline(ctx);
    ctx.beginPath(); ctx.moveTo(p.x - 46 * p.s, p.y - 34 * p.s); ctx.lineTo(p.x, p.y - 70 * p.s); ctx.lineTo(p.x + 46 * p.s, p.y - 34 * p.s); ctx.closePath(); ctx.fillStyle = p.color; ctx.fill(); outline(ctx);
    ctx.fillStyle = '#7a4a2e'; rr(ctx, p.x - 9 * p.s, p.y - 4 * p.s, 18 * p.s, 34 * p.s, 8 * p.s); ctx.fill();
    for (const dx of [-24, 24]) { ctx.fillStyle = '#f7d154'; ctx.fillRect(p.x + (dx - 8) * p.s, p.y - 24 * p.s, 16 * p.s, 16 * p.s); ctx.strokeStyle = '#7a4a2e'; ctx.lineWidth = 2; ctx.strokeRect(p.x + (dx - 8) * p.s, p.y - 24 * p.s, 16 * p.s, 16 * p.s); ctx.beginPath(); ctx.moveTo(p.x + dx * p.s, p.y - 24 * p.s); ctx.lineTo(p.x + dx * p.s, p.y - 8 * p.s); ctx.stroke(); }
  },
  boat(ctx, p, t) {
    const bob = Math.sin(t / 800 + p.phase) * 3.4, y = p.y + bob;
    ctx.beginPath(); ctx.moveTo(p.x - 44 * p.s, y); ctx.lineTo(p.x + 44 * p.s, y); ctx.lineTo(p.x + 30 * p.s, y + 20 * p.s); ctx.lineTo(p.x - 30 * p.s, y + 20 * p.s); ctx.closePath(); ctx.fillStyle = p.color; ctx.fill(); outline(ctx);
    ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 3 * p.s; ctx.beginPath(); ctx.moveTo(p.x, y); ctx.lineTo(p.x, y - 62 * p.s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p.x, y - 62 * p.s); ctx.lineTo(p.x, y - 8 * p.s); ctx.lineTo(p.x + 34 * p.s * p.flip, y - 8 * p.s); ctx.closePath(); ctx.fillStyle = '#fdf6e3'; ctx.fill(); outline(ctx);
    ctx.beginPath(); ctx.moveTo(p.x, y - 62 * p.s); ctx.lineTo(p.x + 17 * p.s * p.flip, y - 54 * p.s); ctx.lineTo(p.x, y - 46 * p.s); ctx.closePath(); ctx.fillStyle = p.color2; ctx.fill();
  },
  cat(ctx, p, t) {
    shadow(ctx, p.x, p.y + 24 * p.s, 20 * p.s);
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 8 * p.s, 17 * p.s, 14 * p.s, 0, 0, 6.29); ctx.fillStyle = p.color; ctx.fill(); outline(ctx);
    circle(ctx, p.x + 12 * p.s * p.flip, p.y - 8 * p.s, 11 * p.s, p.color);
    for (const d of [-7, 7]) { ctx.beginPath(); ctx.moveTo(p.x + (12 * p.flip + d - 4) * p.s, p.y - 15 * p.s); ctx.lineTo(p.x + (12 * p.flip + d) * p.s, p.y - 26 * p.s); ctx.lineTo(p.x + (12 * p.flip + d + 5) * p.s, p.y - 14 * p.s); ctx.fillStyle = p.color; ctx.fill(); }
    ctx.strokeStyle = p.color; ctx.lineWidth = 4.5 * p.s; ctx.lineCap = 'round';
    const wag = Math.sin(t / 420 + p.phase) * 6;
    ctx.beginPath(); ctx.moveTo(p.x - 15 * p.s * p.flip, p.y + 12 * p.s); ctx.quadraticCurveTo(p.x - 28 * p.s * p.flip, p.y - 2 * p.s, p.x - (24 + wag) * p.s * p.flip, p.y - 16 * p.s); ctx.stroke();
    circle(ctx, p.x + (12 * p.flip + 4) * p.s, p.y - 9 * p.s, 1.8 * p.s, INK);
  },
  lamp(ctx, p, t) {
    shadow(ctx, p.x, p.y + 30 * p.s, 14 * p.s);
    ctx.strokeStyle = INK; ctx.lineWidth = 4 * p.s; ctx.beginPath(); ctx.moveTo(p.x, p.y + 30 * p.s); ctx.lineTo(p.x, p.y - 52 * p.s); ctx.stroke();
    const glow = ctx.createRadialGradient(p.x, p.y - 60 * p.s, 3, p.x, p.y - 60 * p.s, 44 * p.s);
    glow.addColorStop(0, 'rgba(255,210,110,0.75)'); glow.addColorStop(1, 'rgba(255,210,110,0)');
    ctx.fillStyle = glow; ctx.fillRect(p.x - 44 * p.s, p.y - 104 * p.s, 88 * p.s, 88 * p.s);
    circle(ctx, p.x, p.y - 60 * p.s, 11 * p.s, '#ffe9a8');
    ctx.beginPath(); ctx.moveTo(p.x - 15 * p.s, p.y - 68 * p.s); ctx.lineTo(p.x, p.y - 82 * p.s); ctx.lineTo(p.x + 15 * p.s, p.y - 68 * p.s); ctx.closePath(); ctx.fillStyle = p.color; ctx.fill();
  },
  umbrella(ctx, p, t) {
    shadow(ctx, p.x, p.y + 30 * p.s, 24 * p.s);
    ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 3.4 * p.s; ctx.beginPath(); ctx.moveTo(p.x, p.y - 30 * p.s); ctx.lineTo(p.x, p.y + 30 * p.s); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo(p.x, p.y - 58 * p.s);
      ctx.arc(p.x, p.y - 30 * p.s, 42 * p.s, Math.PI + i * Math.PI / 6, Math.PI + (i + 1) * Math.PI / 6);
      ctx.closePath(); ctx.fillStyle = i % 2 ? '#fdf6e3' : p.color; ctx.fill(); outline(ctx);
    }
  },
  balloon(ctx, p, t) {
    const sway = Math.sin(t / 1000 + p.phase) * 5, x = p.x + sway, y = p.y - 56 * p.s;
    ctx.strokeStyle = 'rgba(38,32,28,0.7)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(p.x, p.y + 26 * p.s); ctx.quadraticCurveTo(x + 8, y + 34 * p.s, x, y + 22 * p.s); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y, 19 * p.s, 24 * p.s, 0, 0, 6.29); ctx.fillStyle = p.color; ctx.fill(); outline(ctx);
    ctx.beginPath(); ctx.ellipse(x - 7 * p.s, y - 9 * p.s, 5 * p.s, 9 * p.s, -0.5, 0, 6.29); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill();
  },
  flower(ctx, p, t) {
    p = { ...p, s: p.s * 0.82 };
    const sway = Math.sin(t / 900 + p.phase) * 2.4;
    ctx.strokeStyle = '#3f7a3f'; ctx.lineWidth = 3 * p.s; ctx.beginPath(); ctx.moveTo(p.x, p.y + 28 * p.s); ctx.quadraticCurveTo(p.x + sway, p.y, p.x + sway * 1.6, p.y - 22 * p.s); ctx.stroke();
    const cx = p.x + sway * 1.6, cy = p.y - 28 * p.s;
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; circle(ctx, cx + Math.cos(a) * 10 * p.s, cy + Math.sin(a) * 10 * p.s, 8.5 * p.s, p.color); }
    circle(ctx, cx, cy, 6.5 * p.s, '#f7d154');
  },
  train(ctx, p, t) {
    shadow(ctx, p.x, p.y + 32 * p.s, 52 * p.s);
    ctx.strokeStyle = 'rgba(38,32,28,0.75)'; ctx.lineWidth = 3 * p.s;
    ctx.beginPath(); ctx.moveTo(p.x - 62 * p.s, p.y + 27 * p.s); ctx.lineTo(p.x + 62 * p.s, p.y + 27 * p.s); ctx.stroke();
    ctx.lineWidth = 2.4 * p.s;
    for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(p.x - 54 * p.s + i * 18 * p.s, p.y + 24 * p.s); ctx.lineTo(p.x - 54 * p.s + i * 18 * p.s, p.y + 31 * p.s); ctx.stroke(); }
    rr(ctx, p.x - 50 * p.s, p.y - 34 * p.s, 100 * p.s, 46 * p.s, 9 * p.s); ctx.fillStyle = p.color; ctx.fill(); outline(ctx);
    ctx.fillStyle = '#fdf6e3'; ctx.fillRect(p.x - 50 * p.s, p.y - 6 * p.s, 100 * p.s, 8 * p.s);
    for (let i = 0; i < 4; i++) { ctx.fillStyle = '#bfe3ee'; rr(ctx, p.x - 42 * p.s + i * 23 * p.s, p.y - 27 * p.s, 16 * p.s, 15 * p.s, 3 * p.s); ctx.fill(); }
    for (const dx of [-32, 0, 32]) circle(ctx, p.x + dx * p.s, p.y + 18 * p.s, 9 * p.s, INK);
    const puff = (t / 900 + p.phase) % 1;
    ctx.globalAlpha = 0.5 * (1 - puff); circle(ctx, p.x - 42 * p.s, p.y - 48 * p.s - puff * 26 * p.s, (7 + puff * 9) * p.s, '#ffffff'); ctx.globalAlpha = 1;
  },
  lighthouse(ctx, p, t) {
    p = { ...p, s: p.s * 1.32 };
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 38 * p.s, 46 * p.s, 9 * p.s, 0, 0, 6.29); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(p.x - 42 * p.s, p.y + 38 * p.s); ctx.lineTo(p.x - 24 * p.s, p.y + 16 * p.s); ctx.lineTo(p.x + 24 * p.s, p.y + 16 * p.s); ctx.lineTo(p.x + 42 * p.s, p.y + 38 * p.s); ctx.closePath();
    ctx.fillStyle = '#7a7f8a'; ctx.fill(); outline(ctx);
    for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? p.color : '#fdf6e3'; const w = (30 - i * 3.4) * p.s; ctx.fillRect(p.x - w / 2, p.y + 32 * p.s - (i + 1) * 27 * p.s, w, 27 * p.s); }
    ctx.fillStyle = INK; ctx.fillRect(p.x - 11 * p.s, p.y - 92 * p.s, 22 * p.s, 18 * p.s);
    circle(ctx, p.x, p.y - 83 * p.s, 7 * p.s, '#ffe9a8');
    ctx.beginPath(); ctx.moveTo(p.x - 15 * p.s, p.y - 92 * p.s); ctx.lineTo(p.x, p.y - 108 * p.s); ctx.lineTo(p.x + 15 * p.s, p.y - 92 * p.s); ctx.closePath(); ctx.fillStyle = p.color; ctx.fill();
    const beam = Math.sin(t / 1600 + p.phase) * 0.5;
    ctx.save(); ctx.translate(p.x, p.y - 83 * p.s); ctx.rotate(beam);
    const grad = ctx.createLinearGradient(0, 0, 190 * p.s, 0);
    grad.addColorStop(0, 'rgba(255,233,168,0.5)'); grad.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = grad; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(190 * p.s, -26 * p.s); ctx.lineTo(190 * p.s, 26 * p.s); ctx.closePath(); ctx.fill(); ctx.restore();
  },
  gull(ctx, p, t) {
    p = { ...p, s: p.s * 1.45 };
    const flap = Math.sin(t / 300 + p.phase) * 7 * p.s, x = p.x + Math.sin(t / 2600 + p.phase) * 10;
    ctx.strokeStyle = '#fdfdf8'; ctx.lineWidth = 3.2 * p.s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 22 * p.s, p.y - flap); ctx.quadraticCurveTo(x - 8 * p.s, p.y + 5 * p.s, x, p.y);
    ctx.quadraticCurveTo(x + 8 * p.s, p.y + 5 * p.s, x + 22 * p.s, p.y - flap); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, p.y + 3 * p.s, 6.5 * p.s, 3.6 * p.s, 0, 0, 6.29); ctx.fillStyle = '#ffffff'; ctx.fill();
    circle(ctx, x + 9 * p.s * p.flip, p.y, 4.4 * p.s, '#ffffff');
    ctx.beginPath(); ctx.moveTo(x + 13 * p.s * p.flip, p.y); ctx.lineTo(x + 19 * p.s * p.flip, p.y + 2 * p.s); ctx.lineTo(x + 13 * p.s * p.flip, p.y + 3 * p.s); ctx.closePath(); ctx.fillStyle = '#f2a03d'; ctx.fill();
  },
  crate(ctx, p) {
    shadow(ctx, p.x, p.y + 24 * p.s, 26 * p.s);
    ctx.fillStyle = '#a9764f'; ctx.fillRect(p.x - 24 * p.s, p.y - 24 * p.s, 48 * p.s, 48 * p.s); outline(ctx);
    ctx.strokeStyle = '#7a4a2e'; ctx.lineWidth = 3 * p.s;
    ctx.strokeRect(p.x - 24 * p.s, p.y - 24 * p.s, 48 * p.s, 48 * p.s);
    ctx.beginPath(); ctx.moveTo(p.x - 24 * p.s, p.y - 24 * p.s); ctx.lineTo(p.x + 24 * p.s, p.y + 24 * p.s);
    ctx.moveTo(p.x + 24 * p.s, p.y - 24 * p.s); ctx.lineTo(p.x - 24 * p.s, p.y + 24 * p.s); ctx.stroke();
    for (let i = 0; i < 4; i++) circle(ctx, p.x - 15 * p.s + i * 10 * p.s, p.y - 28 * p.s, 6 * p.s, i % 2 ? p.color : p.color2);
  },
  barrel(ctx, p) {
    shadow(ctx, p.x, p.y + 26 * p.s, 22 * p.s);
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 21 * p.s, 27 * p.s, 0, 0, 6.29); ctx.fillStyle = p.color; ctx.fill(); outline(ctx);
    ctx.strokeStyle = 'rgba(70,44,24,0.7)'; ctx.lineWidth = 3.4 * p.s;
    for (const dy of [-16, 0, 16]) { ctx.beginPath(); ctx.ellipse(p.x, p.y + dy * p.s, (dy === 0 ? 21 : 18) * p.s, 5 * p.s, 0, 0, Math.PI); ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(p.x, p.y - 25 * p.s, 15 * p.s, 4.6 * p.s, 0, 0, 6.29); ctx.fillStyle = shade(p.color.startsWith('#') ? p.color : '#a9764f', 26); ctx.fill();
  },
  buoy(ctx, p, t) {
    const bob = Math.sin(t / 700 + p.phase) * 3, y = p.y + bob;
    ctx.beginPath(); ctx.ellipse(p.x, y + 16 * p.s, 26 * p.s, 6 * p.s, 0, 0, 6.29); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(p.x - 15 * p.s, y + 14 * p.s); ctx.lineTo(p.x - 7 * p.s, y - 16 * p.s); ctx.lineTo(p.x + 7 * p.s, y - 16 * p.s); ctx.lineTo(p.x + 15 * p.s, y + 14 * p.s); ctx.closePath();
    ctx.fillStyle = p.color; ctx.fill(); outline(ctx);
    ctx.fillStyle = '#fdf6e3'; ctx.fillRect(p.x - 11 * p.s, y - 4 * p.s, 22 * p.s, 8 * p.s);
    circle(ctx, p.x, y - 21 * p.s, 5.4 * p.s, '#f7d154');
  },
  rock(ctx, p, t) {
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 16 * p.s, 38 * p.s, 8 * p.s, 0, 0, 6.29); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(p.x - 36 * p.s, p.y + 16 * p.s); ctx.lineTo(p.x - 22 * p.s, p.y - 16 * p.s); ctx.lineTo(p.x - 2 * p.s, p.y - 26 * p.s);
    ctx.lineTo(p.x + 20 * p.s, p.y - 12 * p.s); ctx.lineTo(p.x + 36 * p.s, p.y + 16 * p.s); ctx.closePath();
    ctx.fillStyle = '#7a7f8a'; ctx.fill(); outline(ctx);
    ctx.beginPath(); ctx.moveTo(p.x - 2 * p.s, p.y - 26 * p.s); ctx.lineTo(p.x + 8 * p.s, p.y + 16 * p.s); ctx.lineTo(p.x - 14 * p.s, p.y + 16 * p.s); ctx.closePath();
    ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fill();
  },
  bush(ctx, p, t) {
    shadow(ctx, p.x, p.y + 22 * p.s, 30 * p.s);
    const sway = Math.sin(t / 1400 + p.phase) * 1.6;
    for (const [dx, dy, r] of [[-20, 2, 17], [0, -10, 21], [20, 2, 17], [0, 8, 19]])
      circle(ctx, p.x + (dx + sway) * p.s, p.y + dy * p.s, r * p.s, shade(p.color.startsWith('#') ? p.color : '#5f9e5f', dx === 0 ? 10 : -10));
    for (let i = 0; i < 7; i++) circle(ctx, p.x + (((i * 31) % 46) - 23) * p.s, p.y - ((i * 17) % 24) * p.s, 3.6 * p.s, p.color2);
  },
  palm(ctx, p, t) {
    shadow(ctx, p.x, p.y + 28 * p.s, 26 * p.s);
    ctx.strokeStyle = '#8a6242'; ctx.lineWidth = 7 * p.s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(p.x, p.y + 28 * p.s); ctx.quadraticCurveTo(p.x + 8 * p.s * p.flip, p.y - 30 * p.s, p.x + 20 * p.s * p.flip, p.y - 66 * p.s); ctx.stroke();
    const tx = p.x + 20 * p.s * p.flip, ty = p.y - 66 * p.s, sway = Math.sin(t / 1200 + p.phase) * 3;
    ctx.strokeStyle = '#3f8a4f'; ctx.lineWidth = 5 * p.s;
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.08 + i * 0.17);
      ctx.beginPath(); ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(tx + Math.cos(a) * 30 * p.s, ty - Math.sin(a) * 30 * p.s - 8 * p.s, tx + Math.cos(a) * 48 * p.s + sway, ty - Math.sin(a) * 22 * p.s + 14 * p.s);
      ctx.stroke();
    }
    circle(ctx, tx - 6 * p.s, ty + 5 * p.s, 5.4 * p.s, '#7a4a2e');
    circle(ctx, tx + 6 * p.s, ty + 6 * p.s, 5.4 * p.s, '#7a4a2e');
  },
  snowman(ctx, p) {
    shadow(ctx, p.x, p.y + 26 * p.s, 24 * p.s);
    circle(ctx, p.x, p.y + 10 * p.s, 19 * p.s, '#ffffff');
    circle(ctx, p.x, p.y - 18 * p.s, 13.5 * p.s, '#ffffff');
    ctx.strokeStyle = '#8a6242'; ctx.lineWidth = 3.4 * p.s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(p.x - 14 * p.s, p.y - 6 * p.s); ctx.lineTo(p.x - 30 * p.s, p.y - 22 * p.s);
    ctx.moveTo(p.x + 14 * p.s, p.y - 6 * p.s); ctx.lineTo(p.x + 30 * p.s, p.y - 18 * p.s); ctx.stroke();
    ctx.fillStyle = p.color; ctx.fillRect(p.x - 12 * p.s, p.y - 10 * p.s, 24 * p.s, 7 * p.s);
    ctx.fillRect(p.x + 5 * p.s, p.y - 4 * p.s, 7 * p.s, 16 * p.s);
    circle(ctx, p.x - 4.4 * p.s, p.y - 21 * p.s, 1.8 * p.s, INK);
    circle(ctx, p.x + 4.4 * p.s, p.y - 21 * p.s, 1.8 * p.s, INK);
    ctx.beginPath(); ctx.moveTo(p.x, p.y - 17 * p.s); ctx.lineTo(p.x + 13 * p.s * p.flip, p.y - 15 * p.s); ctx.lineTo(p.x, p.y - 13.6 * p.s); ctx.closePath(); ctx.fillStyle = '#d96b27'; ctx.fill();
    circle(ctx, p.x, p.y + 4 * p.s, 2.2 * p.s, INK); circle(ctx, p.x, p.y + 13 * p.s, 2.2 * p.s, INK);
  },
};

export function paintProp(ctx, prop, t) {
  if (prop.hidden) return;
  const fn = painters[prop.type];
  if (!fn) return;
  // depth: back bands sit slightly paler so foreground pops
  const alpha = prop.layer <= 1 ? 0.88 : prop.layer === 2 ? 0.95 : 1;
  if (alpha < 1) { ctx.save(); ctx.globalAlpha = alpha; fn(ctx, prop, t); ctx.restore(); }
  else fn(ctx, prop, t);
}

export function paintScene(ctx, level, side, t) {
  paintBackdrop(ctx, level.theme, t);
  for (const prop of side === 'left' ? level.left : level.right) paintProp(ctx, prop, t);
  // soft vignette for depth
  const v = ctx.createRadialGradient(PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.42, PANEL_W / 2, PANEL_H / 2, PANEL_W * 0.72);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(20,10,20,0.20)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}
