// Juice: particle bursts, floating score text, found rings, confetti.
const particles = [], floaters = [];
const COLORS = ['#f7d154', '#e2483d', '#7fc8a9', '#e86a92', '#ffffff'];

export function burst(x, y, n = 26) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28, sp = 0.6 + Math.random() * 2.6;
    particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.4, life: 1, decay: 0.014 + Math.random() * 0.02, r: 2 + Math.random() * 3.6, color: COLORS[i % COLORS.length] });
  }
}
export function confettiRain(w) {
  for (let i = 0; i < 130; i++) particles.push({ x: Math.random() * w, y: -20 - Math.random() * 220, vx: (Math.random() - 0.5) * 1.2, vy: 1.6 + Math.random() * 2.2, life: 1, decay: 0.0035, r: 3 + Math.random() * 4, color: COLORS[i % COLORS.length], rect: true, rot: Math.random() * 6.28 });
}
export function floatText(x, y, text, color = '#f7d154') { floaters.push({ x: Math.max(155, Math.min(1125, x)), y, text, color, life: 1 }); }

export function drawEffects(ctx) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx; p.y += p.vy; p.vy += p.rect ? 0.012 : 0.055; p.life -= p.decay;
    if (p.life <= 0) { particles.splice(i, 1); continue; }
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    if (p.rect) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot + p.y / 40); ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); ctx.restore(); }
    else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.29); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
  for (let i = floaters.length - 1; i >= 0; i--) {
    const f = floaters[i];
    f.y -= 0.85; f.life -= 0.016;
    if (f.life <= 0) { floaters.splice(i, 1); continue; }
    ctx.globalAlpha = Math.min(1, f.life * 1.6);
    ctx.font = '800 27px Georgia, serif'; ctx.textAlign = 'center';
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(38,32,28,0.85)';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

// Satisfying found marker: vermilion ring with white halo and a pop scale.
export function drawFoundRing(ctx, x, y, r, age) {
  const pop = age < 260 ? 1 + Math.sin(age / 260 * Math.PI) * 0.38 : 1;
  const rad = r * pop;
  ctx.beginPath(); ctx.arc(x, y, rad + 3.5, 0, 6.29);
  ctx.strokeStyle = 'rgba(255,252,244,0.95)'; ctx.lineWidth = 7; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, rad, 0, 6.29);
  ctx.strokeStyle = '#e2483d'; ctx.lineWidth = 4.6; ctx.stroke();
  ctx.beginPath(); ctx.arc(x + rad * 0.72, y - rad * 0.72, 11, 0, 6.29);
  ctx.fillStyle = '#2e9e5b'; ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + rad * 0.72 - 5, y - rad * 0.72); ctx.lineTo(x + rad * 0.72 - 1.4, y - rad * 0.72 + 4); ctx.lineTo(x + rad * 0.72 + 5.4, y - rad * 0.72 - 4); ctx.stroke();
}
