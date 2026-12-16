// Paper Lantern Night Market （纸灯夜市） — a spot-the-difference game.
// Two panels show the same code-painted market; the right panel flips a dozen details.
// Click a difference on either panel to ring it on both. HUD, buttons and overlays are
// painted on the same canvas so every screenshot reads at a glance.
import { PANEL_W, PANEL_H, DIFFERENCES, LEVELS, drawScene } from './scene.js';
import { chime, thud, hintBell, winArpeggio, clickTick, setMuted, isMuted } from './audio.js';

const W = 1280, H = 800;
const LEFT = { x: 36, y: 196 }, RIGHT = { x: 684, y: 196 };
const INK = '#1c1917', CREAM = '#f7f5f0', VERMILION = '#d96b27', GREEN = '#b4ec2e';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const state = {
  level: 0, found: new Set(), score: 0, mistakes: 0, hintsLeft: 3,
  startedAt: performance.now(), elapsed: 0, won: false, wonAt: 0,
  shakeUntil: 0, shakePanel: 0, hintId: null, hintUntil: 0,
  pops: new Map(), // diff id -> time found, for the ring pop animation
  message: 'Click a difference on either picture.',
  unlocked: 1,
};
const buttons = []; // {x,y,w,h,label,action,active}

function diffPos(id) {
  const d = DIFFERENCES[id];
  const x = LEVELS[state.level].mirror ? PANEL_W - d.x : d.x;
  return { x, y: d.y, r: d.r };
}
function total() { return LEVELS[state.level].diffs.length; }
function remaining() { return total() - state.found.size; }

function startLevel(level) {
  state.level = level;
  state.found = new Set(); state.pops = new Map();
  state.mistakes = 0; state.hintsLeft = 3; state.won = false;
  state.startedAt = performance.now(); state.elapsed = 0;
  state.hintId = null;
  state.message = `${LEVELS[level].name} — find ${total()} differences.`;
  announce();
}
function announce() {
  status.textContent = `${state.message} Found ${state.found.size} of ${total()}, ${remaining()} remaining.`;
}

function find(id, now) {
  state.found.add(id);
  state.pops.set(id, now);
  state.score += 100;
  state.message = `Found ${DIFFERENCES[id].name}!`;
  chime();
  if (remaining() === 0) {
    state.won = true; state.wonAt = now;
    const bonus = Math.max(0, 600 - Math.floor(state.elapsed) * 2 - state.mistakes * 25);
    state.score += bonus;
    state.unlocked = Math.max(state.unlocked, Math.min(3, state.level + 2));
    state.message = `Scene complete! Time bonus +${bonus}.`;
    winArpeggio();
  }
  announce();
}

function miss(panel, now) {
  state.mistakes += 1;
  state.score = Math.max(0, state.score - 25);
  state.shakeUntil = now + 0.35; state.shakePanel = panel;
  state.message = 'Not there — minus 25.';
  thud(); announce();
}

function useHint(now) {
  if (state.won || state.hintsLeft <= 0) return;
  const left = LEVELS[state.level].diffs.filter((id) => !state.found.has(id));
  if (!left.length) return;
  state.hintId = left[Math.floor(Math.random() * left.length)];
  state.hintUntil = now + 2.4;
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 40);
  state.message = `Hint: look for ${DIFFERENCES[state.hintId].name}.`;
  hintBell(); announce();
}

canvas.addEventListener('pointerdown', (ev) => {
  const rect = canvas.getBoundingClientRect();
  const mx = (ev.clientX - rect.left) * (W / rect.width);
  const my = (ev.clientY - rect.top) * (H / rect.height);
  const now = performance.now() / 1000;
  for (const b of buttons) {
    if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) { clickTick(); b.action(now); return; }
  }
  if (state.won) return;
  for (const [panel, origin] of [[0, LEFT], [1, RIGHT]]) {
    const px = mx - origin.x, py = my - origin.y;
    if (px < 0 || py < 0 || px > PANEL_W || py > PANEL_H) continue;
    let best = null, bestDist = Infinity;
    for (const id of LEVELS[state.level].diffs) {
      if (state.found.has(id)) continue;
      const p = diffPos(id);
      const dist = Math.hypot(px - p.x, py - p.y);
      if (dist <= p.r && dist < bestDist) { best = id; bestDist = dist; }
    }
    if (best) find(best, now); else miss(panel, now);
    return;
  }
});

addEventListener('keydown', (ev) => {
  const now = performance.now() / 1000;
  if (ev.key === 'h' || ev.key === 'H') useHint(now);
  if (ev.key === 'r' || ev.key === 'R') startLevel(state.level);
  if (ev.key === 'm' || ev.key === 'M') setMuted(!isMuted());
});

// ---- painting helpers ----
function rrect(x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function label(str, x, y, size, fill, align = 'center', weight = 700, font = 'Georgia, "Noto Serif CJK SC", serif') {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = fill; ctx.fillText(str, x, y);
}
function pill(x, y, w, h, fill) {
  rrect(x, y, w, h, h / 2, fill);
  ctx.strokeStyle = 'rgba(28,25,23,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.stroke();
}
function button(x, y, w, h, text, action, opts = {}) {
  const active = opts.active;
  pill(x, y, w, h, active ? VERMILION : opts.fill || '#fffdf7');
  label(text, x + w / 2, y + h / 2 + 1, opts.size || 19, active ? '#fff7ea' : INK, 'center', 700,
    'system-ui, "Noto Sans CJK SC", sans-serif');
  if (!opts.disabled) buttons.push({ x, y, w, h, action });
  if (opts.disabled) { ctx.globalAlpha = 0.45; pill(x, y, w, h, '#e4ddd3'); ctx.globalAlpha = 1; }
}

function drawBackground(t) {
  ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(217,107,39,0.13)'; ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y <= H; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(217,107,39,0.28)';
  for (let x = 0; x <= W; x += 160) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  // A few drifting paper scraps in the margins.
  ctx.fillStyle = 'rgba(217,107,39,0.20)';
  for (let i = 0; i < 14; i++) {
    const x = (i * 173 + Math.sin(t * 0.5 + i) * 10) % W;
    const y = 24 + ((i * 97 + t * (6 + i)) % (H - 40));
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.4 + i);
    ctx.fillRect(-5, -3, 10, 6); ctx.restore();
  }
}

function drawHeader(now) {
  // Title block with a little lantern mark.
  ctx.save(); ctx.translate(64, 62);
  const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 52);
  g.addColorStop(0, 'rgba(255,176,92,0.55)'); g.addColorStop(1, 'rgba(255,176,92,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 0, 27, 23, 0, 0, Math.PI * 2); ctx.fillStyle = VERMILION; ctx.fill();
  ctx.strokeStyle = 'rgba(120,45,20,0.5)'; ctx.lineWidth = 1.6;
  for (const k of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.ellipse(k * 27, 0, 12, 23, 0, 0, Math.PI * 2); ctx.stroke(); }
  label('灯', 0, 1, 22, '#ffe9c9');
  ctx.restore();
  label('Paper Lantern Night Market', 108, 50, 34, INK, 'left', 800);
  label('纸灯夜市 · spot the difference', 110, 90, 21, '#8a5a3a', 'left', 600);

  // Counter pill — the number the whole game hangs on.
  pill(648, 30, 300, 58, INK);
  label(`Found ${state.found.size} / ${total()}`, 798, 52, 27, '#ffe9c9', 'center', 800,
    'system-ui, sans-serif');
  label(`${remaining()} remaining`, 798, 76, 16, GREEN, 'center', 700, 'system-ui, sans-serif');
  // Progress dots.
  for (let i = 0; i < total(); i++) {
    ctx.beginPath(); ctx.arc(668 + i * (260 / Math.max(1, total() - 1)), 104, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = i < state.found.size ? VERMILION : '#e4ddd3'; ctx.fill();
    ctx.strokeStyle = 'rgba(28,25,23,0.4)'; ctx.lineWidth = 1.2; ctx.stroke();
  }
  const mm = String(Math.floor(state.elapsed / 60)).padStart(2, '0');
  const ss = String(Math.floor(state.elapsed % 60)).padStart(2, '0');
  pill(968, 30, 128, 58, '#fffdf7');
  label(`${mm}:${ss}`, 1032, 52, 27, INK, 'center', 800, 'system-ui, sans-serif');
  label('time', 1032, 76, 14, '#8a5a3a', 'center', 600, 'system-ui, sans-serif');
  pill(1112, 30, 132, 58, '#fffdf7');
  label(String(state.score), 1178, 52, 27, VERMILION, 'center', 800, 'system-ui, sans-serif');
  label('score', 1178, 76, 14, '#8a5a3a', 'center', 600, 'system-ui, sans-serif');

  // Level tabs + controls row.
  LEVELS.forEach((lv, i) => {
    const locked = i + 1 > state.unlocked;
    button(36 + i * 232, 128, 218, 46, `${i + 1}. ${lv.short}${locked ? ' 🔒' : ''}`,
      () => startLevel(i), { active: i === state.level, disabled: locked, size: 18 });
  });
  button(764, 128, 150, 46, `💡 Hint ×${state.hintsLeft}`, (now2) => useHint(now2),
    { disabled: state.hintsLeft <= 0 || state.won, size: 18 });
  button(928, 128, 150, 46, '↻ Restart', () => startLevel(state.level), { size: 18 });
  button(1092, 128, 152, 46, isMuted() ? '🔇 Sound off' : '🔊 Sound on',
    () => setMuted(!isMuted()), { size: 18 });
}

function drawMarkers(origin, now) {
  for (const id of state.found) {
    const p = diffPos(id);
    const age = now - (state.pops.get(id) ?? now - 1);
    const pop = reduced ? 1 : 1 + Math.max(0, 0.55 - age) * 0.9 * Math.exp(-age * 3);
    const r = (p.r - 6) * pop;
    ctx.save(); ctx.translate(origin.x + p.x, origin.y + p.y);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = GREEN; ctx.lineWidth = 7; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r + 6, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(180,236,46,0.45)'; ctx.lineWidth = 3; ctx.stroke();
    // Little check badge.
    ctx.beginPath(); ctx.arc(r * 0.72, -r * 0.72, 11, 0, Math.PI * 2);
    ctx.fillStyle = GREEN; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(r * 0.72 - 5, -r * 0.72); ctx.lineTo(r * 0.72 - 1.5, -r * 0.72 + 4);
    ctx.lineTo(r * 0.72 + 5.5, -r * 0.72 - 4.5); ctx.stroke();
    ctx.restore();
  }
  if (state.hintId && now < state.hintUntil && !state.found.has(state.hintId)) {
    const p = diffPos(state.hintId);
    const pulse = 1 + Math.sin(now * 9) * 0.16;
    for (const o of [LEFT, RIGHT]) {
      ctx.beginPath(); ctx.arc(o.x + p.x, o.y + p.y, p.r * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = VERMILION; ctx.lineWidth = 5;
      ctx.setLineDash([12, 9]); ctx.lineDashOffset = -now * 40; ctx.stroke(); ctx.setLineDash([]);
    }
  }
}

function drawWin(now) {
  if (!state.won) return;
  const age = now - state.wonAt;
  ctx.fillStyle = 'rgba(28,25,23,0.45)'; ctx.fillRect(0, 0, W, H);
  // Confetti lanterns rising over both panels.
  for (let i = 0; i < 42; i++) {
    const seed = i * 137.5;
    const x = (seed % W) + Math.sin(now * 1.3 + i) * 16;
    const y = H - ((age * (46 + (i % 5) * 13) + seed) % (H + 80)) + 30;
    const r = 11 + (i % 4) * 4;
    const cols = ['#e8763a', '#f2a541', '#d64541', '#f7f5f0', GREEN];
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(now * 2 + i) * 0.25);
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 2.4);
    g.addColorStop(0, 'rgba(255,190,110,0.55)'); g.addColorStop(1, 'rgba(255,190,110,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.85, 0, 0, Math.PI * 2);
    ctx.fillStyle = cols[i % cols.length]; ctx.fill();
    ctx.restore();
  }
  const bw = 560, bh = 238, bx = (W - bw) / 2, by = 268;
  rrect(bx, by, bw, bh, 24, CREAM);
  ctx.strokeStyle = VERMILION; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 24); ctx.stroke();
  label('🏮 Scene Complete! 🏮', W / 2, by + 52, 40, INK, 'center', 800);
  label(`All ${total()} differences found in ${Math.floor(state.elapsed)}s · ${state.mistakes} misses`,
    W / 2, by + 98, 21, '#6b4a2e', 'center', 600, 'system-ui, sans-serif');
  label(`Score ${state.score}`, W / 2, by + 136, 30, VERMILION, 'center', 800, 'system-ui, sans-serif');
  const next = state.level + 1;
  if (next < LEVELS.length)
    button(W / 2 - 252, by + 164, 240, 52, `Next: ${LEVELS[next].short} →`, () => startLevel(next),
      { active: true, size: 19 });
  button(W / 2 + 12, by + 164, 240, 52, '↻ Play again', () => startLevel(state.level), { size: 19 });
}

function frame() {
  const now = performance.now() / 1000;
  const t = reduced ? 2.5 : now;
  if (!state.won) state.elapsed = (performance.now() - state.startedAt) / 1000;
  buttons.length = 0;
  drawBackground(t);
  drawHeader(now);
  const shake = (panel) => (!reduced && now < state.shakeUntil && state.shakePanel === panel)
    ? Math.sin(now * 70) * 7 * (state.shakeUntil - now) : 0;
  drawScene(ctx, LEFT.x + shake(0), LEFT.y, state.level, new Set(), t);
  drawScene(ctx, RIGHT.x + shake(1), RIGHT.y, state.level, new Set(LEVELS[state.level].diffs), t);
  drawMarkers(LEFT, now); drawMarkers(RIGHT, now);
  label(state.message, W / 2, 736, 22, INK, 'center', 700, 'system-ui, "Noto Sans CJK SC", sans-serif');
  label('Click a difference on either picture · H = hint · R = restart · M = mute',
    W / 2, 768, 16, '#8a5a3a', 'center', 500, 'system-ui, sans-serif');
  drawWin(now);
  requestAnimationFrame(frame);
}

// Screenshot staging: ?shot=start|play|level2|win freezes a representative real state.
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'play' || shot === 'win' || shot === 'level2') {
  if (shot === 'level2') { state.unlocked = 3; startLevel(1); }
  const diffs = LEVELS[state.level].diffs;
  const preFound = shot === 'win' ? diffs : diffs.slice(0, shot === 'level2' ? 4 : 5);
  const now = performance.now() / 1000;
  for (const id of preFound) { state.found.add(id); state.pops.set(id, now - 2); }
  state.score = preFound.length * 100;
  state.startedAt = performance.now() - 83000;
  state.message = shot === 'win' ? 'Scene complete!' : `Found ${DIFFERENCES[preFound[preFound.length - 1]].name}!`;
  if (shot === 'win') { state.won = true; state.wonAt = now - 1.6; state.elapsed = 83; state.score += 434; }
  announce();
}
requestAnimationFrame(frame);
