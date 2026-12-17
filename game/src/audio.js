// WebAudio sound effects and a gentle ambient pad — all synthesized, no files.
let ctx = null, muted = false, ambientNodes = null;
function ensure() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.16, delay = 0, slide = 0) {
  if (muted) return;
  const ac = ensure(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}
export function findChime(combo = 1) { const base = 660 + Math.min(combo, 8) * 60; tone(base, 0.22, 'sine', 0.18); tone(base * 1.5, 0.3, 'sine', 0.14, 0.07); }
export function missThud() { tone(140, 0.22, 'triangle', 0.2, 0, -60); }
export function hintBell() { tone(1180, 0.5, 'sine', 0.12); tone(1770, 0.4, 'sine', 0.07, 0.05); }
export function clickTick() { tone(880, 0.06, 'triangle', 0.08); }
export function winArpeggio() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.42, 'sine', 0.16, i * 0.11)); }
export function setMuted(v) { muted = v; if (muted) stopAmbient(); }
export function isMuted() { return muted; }
export function startAmbient() {
  if (muted || ambientNodes) return;
  const ac = ensure(); if (!ac) return;
  const g = ac.createGain(); g.gain.value = 0.028; g.connect(ac.destination);
  const oscs = [196, 294, 392].map(f => { const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(g); o.start(); return o; });
  const lfo = ac.createOscillator(), lg = ac.createGain();
  lfo.frequency.value = 0.09; lg.gain.value = 0.012; lfo.connect(lg).connect(g.gain); lfo.start();
  ambientNodes = { oscs, lfo, g };
}
export function stopAmbient() {
  if (!ambientNodes) return;
  ambientNodes.oscs.forEach(o => { try { o.stop(); } catch {} });
  try { ambientNodes.lfo.stop(); } catch {}
  ambientNodes = null;
}
