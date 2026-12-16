// Tiny WebAudio synth: soft chimes, a dull thud, a win arpeggio. No audio files.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  const ac = ensure(); if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type; osc.frequency.value = freq;
  amp.gain.setValueAtTime(0, ac.currentTime + at);
  amp.gain.linearRampToValueAtTime(gain, ac.currentTime + at + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(ac.currentTime + at); osc.stop(ac.currentTime + at + dur + 0.05);
}

export function chime() { tone(1318.5, 0, 0.35); tone(1760, 0.07, 0.4); }
export function thud() { tone(140, 0, 0.18, 'triangle', 0.16); tone(92, 0.02, 0.22, 'sine', 0.14); }
export function hintBell() { tone(1046.5, 0, 0.3); tone(1046.5, 0.16, 0.35); }
export function winArpeggio() {
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, i * 0.11, 0.55, 'sine', 0.11));
}
export function clickTick() { tone(880, 0, 0.07, 'triangle', 0.05); }
