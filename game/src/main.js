// Paper Lantern: Twelve Places — a spot-the-difference game.
// Twelve procedurally painted places (night market, harbor, snow village…),
// 5→15 differences each, combo scoring, hints, stars and an endless mode.
// Click a difference on either picture; it rings on both.
import { PANEL_W, PANEL_H, LEVELS, THEMES, buildLevel } from './scenes.js';
import { paintScene, shade } from './paint.js';
import { burst, confettiRain, floatText, drawEffects, drawFoundRing } from './effects.js';
import { findChime, missThud, hintBell, clickTick, winArpeggio, setMuted, isMuted, startAmbient } from './audio.js';

const W = 1280, H = 800;
const LEFT = { x: 28, y: 136 }, RIGHT = { x: 652, y: 136 };
const INK = '#26201c', CREAM = '#f7f2e7', VERMILION = '#d96b27', RED = '#e2483d', GOLD = '#f7d154', GREEN = '#2e9e5b';
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const game = {
  screen: 'title', levelIndex: 0, level: null, endless: false, endlessRound: 0,
  found: new Set(), pops: new Map(), score: 0, combo: 0, bestCombo: 0, mistakes: 0,
  hints: 3, hintReadyAt: 0, hintId: null, hintUntil: 0,
  startedAt: 0, elapsed: 0, paused: false, won: false, wonAt: 0, stars: 0,
  shakeUntil: 0, shakeSide: 0, message: '', unlocked: 12, totalScore: 0,
  mouse: { x: -99, y: -99 }, titleLevel: buildLevel(0),
};
let buttons = [];

function announce() {
  status.textContent = game.level
    ? `${game.message} Found ${game.found.size} of ${game.level.diffs.length}, ${game.level.diffs.length - game.found.size} remaining.`
    : game.message;
}
function startLevel(index, endless = false) {
  game.levelIndex = index; game.endless = endless; game.screen = 'play';
  game.level = buildLevel(index, endless ? 5000 + game.endlessRound * 131 + index * 17 : 0);
  game.found = new Set(); game.pops = new Map();
  game.score = 0; game.combo = 0; game.bestCombo = 0; game.mistakes = 0;
  game.hints = 3; game.hintId = null; game.paused = false; game.won = false;
  game.startedAt = performance.now(); game.elapsed = 0;
  game.message = `${game.level.name} — find ${game.level.diffs.length} differences!`;
  announce();
}
function remaining() { return game.level.diffs.length - game.found.size; }
function timeLeft() { return Math.max(0, game.level.time - game.elapsed); }

function onFind(diff, side, now) {
  game.found.add(diff.id); game.pops.set(diff.id, now);
  game.combo++; game.bestCombo = Math.max(game.bestCombo, game.combo);
  const gain = 100 + (game.combo - 1) * 25;
  game.score += gain;
  const ox = (side === 0 ? LEFT.x : RIGHT.x) + diff.x, oy = LEFT.y + diff.y;
  burst(ox, oy); burst((side === 0 ? RIGHT.x : LEFT.x) + diff.x, oy, 14);
  floatText(ox, oy - 46, `+${gain}` + (game.combo > 1 ? `  COMBO x${game.combo}` : ''));
  game.message = `Found: ${diff.label}!`;
  findChime(game.combo);
  if (remaining() === 0) {
    game.won = true; game.wonAt = now;
    const bonus = Math.round(timeLeft()) * 5 + Math.max(0, 300 - game.mistakes * 40) + game.hints * 50;
    game.score += bonus; game.totalScore += game.score;
    game.stars = game.mistakes === 0 && game.hints === 3 ? 3 : game.mistakes <= 3 ? 2 : 1;
    game.message = `Scene complete! Bonus +${bonus}.`;
    winArpeggio(); confettiRain(W);
  }
  announce();
}
function onMiss(x, y, side, now) {
  game.mistakes++; game.combo = 0;
  game.score = Math.max(0, game.score - 30);
  game.shakeUntil = now + 340; game.shakeSide = side;
  floatText(x, y - 18, '−30', '#ff8a7a');
  game.message = 'Not a difference — combo lost.';
  missThud(); announce();
}
function useHint(now) {
  if (!game.level || game.won || game.hints <= 0 || now < game.hintReadyAt) return;
  const left = game.level.diffs.filter(d => !game.found.has(d.id));
  if (!left.length) return;
  const d = left[Math.floor(Math.random() * left.length)];
  game.hints--; game.hintId = d.id; game.hintUntil = now + 2400; game.hintReadyAt = now + 12000;
  game.combo = 0; game.message = 'Hint: look inside the pulsing circle.';
  hintBell(); announce();
}

function panelClick(mx, my, now) {
  for (const [side, origin] of [[0, LEFT], [1, RIGHT]]) {
    const x = mx - origin.x, y = my - origin.y;
    if (x < 0 || y < 0 || x > PANEL_W || y > PANEL_H) continue;
    const hit = game.level.diffs.find(d => !game.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r);
    if (hit) onFind(hit, side, now); else onMiss(mx, my, side, now);
    return;
  }
}
canvas.addEventListener('pointerdown', e => {
  const rect = canvas.getBoundingClientRect();
  const mx = (e.clientX - rect.left) * W / rect.width, my = (e.clientY - rect.top) * H / rect.height;
  startAmbient();
  const now = performance.now();
  const btn = buttons.find(b => mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h);
  if (btn) { clickTick(); btn.action(now); return; }
  if (game.screen === 'play' && !game.paused && !game.won) panelClick(mx, my, now);
});
canvas.addEventListener('pointermove', e => {
  const rect = canvas.getBoundingClientRect();
  game.mouse = { x: (e.clientX - rect.left) * W / rect.width, y: (e.clientY - rect.top) * H / rect.height };
});
addEventListener('keydown', e => {
  const now = performance.now(), k = e.key.toLowerCase();
  if (k === 'h') useHint(now);
  if (k === 'p' && game.screen === 'play') game.paused = !game.paused;
  if (k === 'r' && game.screen === 'play') startLevel(game.levelIndex, game.endless);
  if (k === 'm') setMuted(!isMuted());
  if (k === 'escape') game.screen = 'title';
});

// ---------- drawing helpers ----------
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(str, x, y, size, color = INK, align = 'left', weight = 700, font = 'Georgia, serif') {
  ctx.font = `${weight} ${size}px ${font}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function button(x, y, w, h, label, action, opts = {}) {
  const hover = game.mouse.x >= x && game.mouse.x <= x + w && game.mouse.y >= y && game.mouse.y <= y + h;
  rr(x, y, w, h, h / 2);
  ctx.fillStyle = opts.disabled ? '#b8ab98' : hover ? shade(opts.color || VERMILION, 22) : (opts.color || VERMILION);
  ctx.fill();
  ctx.strokeStyle = 'rgba(38,32,28,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, opts.size || 21, '#fffaf0', 'center', 800, 'Verdana, sans-serif');
  if (!opts.disabled) buttons.push({ x, y, w, h, action });
}
function drawPanel(origin, side, now) {
  let dx = 0;
  if (now < game.shakeUntil && game.shakeSide === side) dx = Math.sin(now / 16) * 7;
  ctx.save();
  rr(origin.x - 6, origin.y - 6, PANEL_W + 12, PANEL_H + 12, 20);
  ctx.fillStyle = '#fffdf6'; ctx.fill();
  ctx.strokeStyle = 'rgba(38,32,28,0.5)'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(origin.x, origin.y, PANEL_W, PANEL_H, 14); ctx.clip();
  ctx.translate(origin.x + dx, origin.y);
  paintScene(ctx, game.level, side === 0 ? 'left' : 'right', now);
  if (game.hintId !== null && now < game.hintUntil) {
    const d = game.level.diffs[game.hintId];
    const pulse = 62 + Math.sin(now / 130) * 13;
    ctx.beginPath(); ctx.arc(d.x, d.y, pulse, 0, 6.29);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 5; ctx.setLineDash([12, 9]); ctx.stroke(); ctx.setLineDash([]);
  }
  for (const id of game.found) {
    const d = game.level.diffs[id];
    // clamp so the ring + check badge never clip at panel edges
    const rx = Math.max(46, Math.min(PANEL_W - 46, d.x));
    const ry = Math.max(46, Math.min(PANEL_H - 46, d.y));
    drawFoundRing(ctx, rx, ry, 40, now - (game.pops.get(id) || 0));
  }
  ctx.restore();
}

function drawPlay(now) {
  // header
  text('🏮 Paper Lantern', 30, 40, 34, INK, 'left', 800);
  text(game.endless ? `Endless · Round ${game.endlessRound + 1} · ${game.level.name}` : `Level ${game.levelIndex + 1} of 12 · ${game.level.name}`, 30, 78, 21, '#6a5a4a');
  // big remaining counter — the heart of the HUD
  rr(470, 10, 340, 82, 20); ctx.fillStyle = INK; ctx.fill();
  text(`${game.found.size} / ${game.level.diffs.length} FOUND`, 640, 36, 30, GOLD, 'center', 800, 'Verdana, sans-serif');
  text(remaining() === 1 ? '1 difference remaining' : `${remaining()} differences remaining`, 640, 68, 20, CREAM, 'center', 700, 'Verdana, sans-serif');
  // found pips — clear of the pill above and the panels below
  for (let i = 0; i < game.level.diffs.length; i++) {
    const px = 640 + (i - (game.level.diffs.length - 1) / 2) * 26;
    ctx.beginPath(); ctx.arc(px, 112, 7.5, 0, 6.29);
    ctx.fillStyle = i < game.found.size ? GREEN : 'rgba(38,32,28,0.18)'; ctx.fill();
    if (i < game.found.size) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px - 3.6, 112); ctx.lineTo(px - 1.2, 115.2); ctx.lineTo(px + 4, 108.8); ctx.stroke(); }
  }
  // score / combo / timer
  text(`Score ${game.score}`, 1250, 36, 27, INK, 'right', 800, 'Verdana, sans-serif');
  if (game.combo > 1) text(`COMBO x${game.combo} 🔥`, 1250, 72, 22, RED, 'right', 800, 'Verdana, sans-serif');
  else text(`Mistakes ${game.mistakes}`, 1250, 72, 19, '#6a5a4a', 'right', 700, 'Verdana, sans-serif');
  const frac = timeLeft() / game.level.time;
  rr(30, 104, 318, 13, 7); ctx.fillStyle = 'rgba(38,32,28,0.15)'; ctx.fill();
  rr(30, 104, Math.max(13, 318 * frac), 13, 7); ctx.fillStyle = frac < 0.18 ? RED : frac < 0.4 ? VERMILION : GREEN; ctx.fill();
  const secs = Math.ceil(timeLeft());
  // timer text sits between bar and pill, fully clear of both
  text(`⏱ ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, 358, 111, 20, frac < 0.18 ? RED : INK, 'left', 800, 'Verdana, sans-serif');

  drawPanel(LEFT, 0, now);
  drawPanel(RIGHT, 1, now);

  // footer controls
  text(game.message, 640, 706, 23, INK, 'center', 700);
  const hintCool = Math.max(0, Math.ceil((game.hintReadyAt - now) / 1000));
  button(300, 732, 190, 50, `💡 Hint ×${game.hints}` + (hintCool ? ` (${hintCool}s)` : ''), n => useHint(n), { color: '#b8860b', disabled: game.hints <= 0 || hintCool > 0 || game.won, size: 20 });
  button(508, 732, 130, 50, game.paused ? '▶ Resume' : '⏸ Pause', () => { game.paused = !game.paused; }, { color: '#5a6a7a', size: 19 });
  button(656, 732, 140, 50, '↻ Restart', () => startLevel(game.levelIndex, game.endless), { color: '#5a6a7a', size: 19 });
  button(814, 732, 130, 50, isMuted() ? '🔇 Sound' : '🔊 Sound', () => setMuted(!isMuted()), { color: '#5a6a7a', size: 19 });
  button(962, 732, 120, 50, '☰ Menu', () => { game.screen = 'title'; }, { color: '#5a6a7a', size: 19 });

  if (game.paused && !game.won) overlay('Paused', 'Take a breath. The lanterns wait.', [['▶ Resume', () => { game.paused = false; }], ['☰ Menu', () => { game.screen = 'title'; }]]);
  if (game.won) {
    const stars = '★'.repeat(game.stars) + '☆'.repeat(3 - game.stars);
    overlay('🎉 Scene Complete!', `${stars}   Score ${game.score} · Best combo x${game.bestCombo} · ${game.mistakes} mistakes`,
      game.endless
        ? [['▶ Next Round', () => { game.endlessRound++; startLevel((game.levelIndex + 1) % 12, true); }], ['☰ Menu', () => { game.screen = 'title'; }]]
        : [['▶ Next Level', () => startLevel(Math.min(11, game.levelIndex + 1))], ['🗺 Level Map', () => { game.screen = 'map'; }], ['☰ Menu', () => { game.screen = 'title'; }]]);
  }
}
function overlay(title, sub, actions) {
  ctx.fillStyle = 'rgba(28,20,16,0.55)'; ctx.fillRect(0, 0, W, H);
  rr(340, 262, 600, 270, 28); ctx.fillStyle = CREAM; ctx.fill();
  ctx.strokeStyle = VERMILION; ctx.lineWidth = 4; ctx.stroke();
  text(title, 640, 330, 46, INK, 'center', 800);
  text(sub, 640, 386, 23, '#6a5a4a', 'center', 700);
  const bw = Math.min(196, (548 - (actions.length - 1) * 16) / actions.length);
  const totalW = bw * actions.length + (actions.length - 1) * 16;
  actions.forEach(([label, action], i) => {
    button(640 - totalW / 2 + i * (bw + 16), 440, bw, 56, label, action, { size: 20 });
  });
}

function drawTitle(now) {
  ctx.save();
  ctx.translate(0, -190); ctx.scale(W / PANEL_W, W / PANEL_W);
  paintScene(ctx, game.titleLevel, 'left', now);
  ctx.restore();
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, 'rgba(24,16,28,0.42)'); grad.addColorStop(0.5, 'rgba(24,16,28,0.08)'); grad.addColorStop(1, 'rgba(24,16,28,0.62)');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  ctx.font = '800 92px Georgia, serif'; ctx.textAlign = 'center';
  ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(38,32,28,0.85)';
  ctx.strokeText('🏮 Paper Lantern', 640, 168);
  ctx.fillStyle = '#fff6e0'; ctx.fillText('🏮 Paper Lantern', 640, 168);
  text('T W E L V E   P L A C E S', 640, 228, 34, GOLD, 'center', 800, 'Verdana, sans-serif');
  text('Spot the difference across 12 hand-painted places — night markets, harbors, snow villages.', 640, 276, 24, '#fff6e0', 'center', 600);
  text('Two pictures. One is lying. Find every change before the clock runs out.', 640, 310, 24, '#fff6e0', 'center', 600);
  button(490, 470, 300, 68, '▶  PLAY', () => startLevel(0), { size: 30 });
  button(330, 562, 290, 58, '🗺  LEVEL MAP', () => { game.screen = 'map'; }, { color: '#5a6a7a', size: 23 });
  button(660, 562, 290, 58, '∞  ENDLESS', () => { game.endlessRound = 0; startLevel(Math.floor(Math.random() * 12), true); }, { color: '#7a4a8a', size: 23 });
  text('12 levels · 5→15 differences · combos · hints · stars · endless mode · H hint · P pause · R restart · M mute', 640, 700, 20, 'rgba(255,246,224,0.9)', 'center', 600, 'Verdana, sans-serif');
  if (game.totalScore) text(`Total score ${game.totalScore}`, 640, 742, 22, GOLD, 'center', 800, 'Verdana, sans-serif');
}

function drawMap(now) {
  text('🗺 Choose a Place', 640, 66, 48, INK, 'center', 800);
  text('Difficulty rises from 5 to 15 differences. Every place is painted fresh from its seed.', 640, 112, 22, '#6a5a4a', 'center', 600);
  LEVELS.forEach((lv, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 70 + col * 300, y = 150 + row * 178, w = 272, h = 152;
    const hover = game.mouse.x >= x && game.mouse.x <= x + w && game.mouse.y >= y && game.mouse.y <= y + h;
    rr(x, y, w, h, 18); ctx.fillStyle = '#fffdf6'; ctx.fill();
    ctx.strokeStyle = hover ? VERMILION : 'rgba(38,32,28,0.3)'; ctx.lineWidth = hover ? 4 : 2; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.roundRect(x + 8, y + 8, w - 16, 84, 12); ctx.clip();
    const ts = (w - 16) / PANEL_W; ctx.translate(x + 8, y + 8 - 104); ctx.scale(ts, ts);
    paintScene(ctx, buildLevel(i), 'left', now);
    ctx.restore();
    text(`${i + 1}. ${THEMES[lv.theme].name}`, x + w / 2, y + 112, 18, INK, 'center', 800);
    text(`${lv.diffs} differences · ${Math.floor(lv.time / 60)}:${String(lv.time % 60).padStart(2, '0')}`, x + w / 2, y + 136, 16, '#6a5a4a', 'center', 700, 'Verdana, sans-serif');
    buttons.push({ x, y, w, h, action: () => startLevel(i) });
  });
  button(540, 706, 200, 54, '← Back', () => { game.screen = 'title'; }, { color: '#5a6a7a', size: 22 });
}

// ---------- staging for screenshots (?shot=play|title|map|win) ----------
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'play') {
  startLevel(3); // Festival Street, 8 differences
  const now = performance.now();
  game.level.diffs.slice(0, 5).forEach((d, i) => { game.found.add(d.id); game.pops.set(d.id, now - 900 - i * 60); });
  game.score = 750; game.combo = 5; game.bestCombo = 5; game.elapsed = 47;
  game.message = 'Found one! 3 to go — keep the combo alive!';
  burst(LEFT.x + game.level.diffs[4].x, LEFT.y + game.level.diffs[4].y, 30);
  floatText(LEFT.x + game.level.diffs[4].x, LEFT.y + game.level.diffs[4].y - 52, '+200  COMBO x5');
} else if (shot === 'map') game.screen = 'map';
else if (shot === 'win') {
  startLevel(0);
  const now = performance.now();
  game.level.diffs.forEach(d => { game.found.add(d.id); game.pops.set(d.id, now - 1200); });
  game.score = 1480; game.bestCombo = 5; game.stars = 3; game.won = true; game.elapsed = 83;
  game.message = 'Scene complete! Bonus +530.';
  confettiRain(W);
} else if (shot === 'harbor') {
  startLevel(8); // Lighthouse Coast
  const now = performance.now();
  game.level.diffs.slice(0, 4).forEach((d, i) => { game.found.add(d.id); game.pops.set(d.id, now - 900 - i * 60); });
  game.score = 550; game.combo = 4; game.elapsed = 62;
  game.message = 'Found: boat changed colour!';
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (game.screen === 'play' && !game.paused && !game.won && !shot) game.elapsed += dt;
  buttons = [];
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#f7f2e7'); bg.addColorStop(1, '#ead9bd');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  if (game.screen === 'title') drawTitle(now);
  else if (game.screen === 'map') drawMap(now);
  else drawPlay(now);
  drawEffects(ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// exposed for automated verification
window.__game = game;
window.__startLevel = startLevel;
