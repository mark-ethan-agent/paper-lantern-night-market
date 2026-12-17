// Procedural scene generator: 12 themed places, each built from parameterized
// props placed on depth bands with per-theme vocabularies — boats on water,
// people and trees on the ground, signs that never overlap each other.
// A level picks a seed, lays out props, then mutates a chosen few on the
// right panel to create the differences.
export const PANEL_W = 600, PANEL_H = 540;

export function seededRandom(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

// words: the only sign text this place would plausibly show.
// props: weighted vocabulary (repeats = more common).
export const THEMES = [
  { name: 'Paper Lantern Night Market', sky: ['#1d2440', '#4a2c50', '#b4522e'], ground: '#2e1f2b', far: 'roofs', night: true, bunting: true,
    props: ['lantern', 'stall', 'sign', 'person', 'lantern', 'umbrella', 'cat', 'lamp', 'crate'],
    words: ['NOODLE', 'TEA', 'MELON', 'SILK', 'DUMPLING', 'CAKE', 'HONEY', 'TOYS'],
    palette: ['#e2483d', '#f2a03d', '#f7d154', '#e86a92', '#7fc8a9'] },
  { name: 'Harbor at Dawn', sky: ['#f7c873', '#f2e3c6', '#a8d8d8'], ground: '#3d7e8c', far: 'hills', water: true, dock: true,
    props: ['boat', 'boat', 'gull', 'lamp', 'sign', 'person', 'cat', 'crate', 'barrel', 'buoy'],
    words: ['FISH', 'PIER', 'BOATS', 'CRAB', 'NETS', 'CAFE'],
    palette: ['#d96b27', '#2e6f8e', '#f2e3c6', '#c0392b', '#7fc8a9'] },
  { name: 'Mountain Village', sky: ['#a8d8ea', '#e8f4f8', '#fdf6e3'], ground: '#7a9e5f', far: 'peaks',
    props: ['house', 'tree', 'person', 'sign', 'flower', 'cat', 'lamp', 'umbrella', 'bush'],
    words: ['INN', 'TEA', 'BREAD', 'HONEY', 'BOOKS', 'CAFE'],
    palette: ['#b5522e', '#5f7a4e', '#f2d492', '#8e5ea2', '#d96b27'] },
  { name: 'Festival Street', sky: ['#2b2d5c', '#7b3f61', '#e2703a'], ground: '#3a2b3f', far: 'roofs', night: true, bunting: true,
    props: ['lantern', 'balloon', 'stall', 'person', 'sign', 'lamp', 'cat', 'flower', 'lantern'],
    words: ['CANDY', 'CAKE', 'TOYS', 'MUSIC', 'TEA', 'FLOWER'],
    palette: ['#f7d154', '#e2483d', '#4ecdc4', '#e86a92', '#f2a03d'] },
  { name: 'Old Tea House', sky: ['#f2d8a7', '#f7ead1', '#e8d5b5'], ground: '#8a6a4a', far: 'wall',
    props: ['sign', 'lantern', 'stall', 'person', 'flower', 'cat', 'lamp', 'tree', 'crate'],
    words: ['TEA', 'CAKE', 'BOOKS', 'SILK', 'HONEY'],
    palette: ['#a63d2a', '#5f7a4e', '#d9a441', '#7a4a2e', '#4e7a8a'] },
  { name: 'Botanical Garden', sky: ['#b8e6c8', '#eef9ee', '#fdf6e3'], ground: '#5f9e5f', far: 'hills',
    props: ['tree', 'flower', 'flower', 'person', 'cat', 'lamp', 'umbrella', 'balloon', 'bush'],
    words: [],
    palette: ['#e86a92', '#f7d154', '#e2483d', '#8e5ea2', '#ffffff'] },
  { name: 'Little Train Station', sky: ['#f2b879', '#f7e3c6', '#cfe8ef'], ground: '#8a7a6a', far: 'roofs',
    props: ['train', 'sign', 'person', 'lamp', 'house', 'cat', 'tree', 'crate', 'barrel'],
    words: ['TICKET', 'CAFE', 'BOOKS', 'TEA', 'NEWS'],
    palette: ['#c0392b', '#2e6f8e', '#f2d492', '#5f7a4e', '#d96b27'] },
  { name: 'Bakery Lane', sky: ['#f7d9c4', '#fdf0e0', '#f2e3c6'], ground: '#a98a6a', far: 'roofs',
    props: ['house', 'sign', 'stall', 'person', 'cat', 'flower', 'lamp', 'umbrella', 'crate'],
    words: ['BREAD', 'CAKE', 'CAFE', 'HONEY', 'MILK', 'JAM'],
    palette: ['#e8a2b4', '#a63d2a', '#f2d492', '#7fc8a9', '#d96b27'] },
  { name: 'Lighthouse Coast', sky: ['#f28c5a', '#f7c873', '#a8d8d8'], ground: '#2e6f8e', far: 'hills', water: true, dock: true,
    props: ['lighthouse', 'boat', 'boat', 'gull', 'rock', 'lamp', 'person', 'cat', 'sign', 'buoy', 'crate'],
    words: ['COAST', 'FISH', 'PIER', 'LIGHT', 'BOATS', 'CAFE'],
    palette: ['#ffffff', '#c0392b', '#f2d492', '#2e6f8e', '#e86a92'] },
  { name: 'Autumn Park', sky: ['#f7c873', '#fbe8c8', '#f2d8a7'], ground: '#b57a3a', far: 'hills',
    props: ['tree', 'tree', 'person', 'cat', 'lamp', 'flower', 'umbrella', 'balloon', 'bush'],
    words: [],
    palette: ['#d96b27', '#c0392b', '#f2a03d', '#a63d2a', '#7a4a2e'] },
  { name: 'Snow Village', sky: ['#2e3a5c', '#5a6a9e', '#c8d8ea'], ground: '#eef4f8', far: 'peaks', night: true,
    props: ['house', 'tree', 'lantern', 'person', 'cat', 'lamp', 'sign', 'snowman', 'tree'],
    words: ['INN', 'COCOA', 'TEA', 'BOOKS', 'TOYS'],
    palette: ['#e2483d', '#f7d154', '#2e6f8e', '#ffffff', '#7fc8a9'] },
  { name: 'Desert Oasis', sky: ['#f28c5a', '#f7c873', '#fdf0d0'], ground: '#e8c88a', far: 'dunes', pond: true,
    props: ['palm', 'stall', 'person', 'cat', 'sign', 'umbrella', 'flower', 'lamp', 'crate'],
    words: ['WATER', 'DATES', 'TEA', 'MELON', 'SILK'],
    palette: ['#5f9e5f', '#c0392b', '#f2d492', '#2e8e7a', '#d96b27'] },
];

export const LEVELS = THEMES.map((t, i) => ({
  theme: i, name: t.name, seed: 1000 + i * 777,
  diffs: 5 + Math.round(i * 10 / 11),          // 5 → 15 differences
  time: 150 + i * 15,                            // seconds on the clock
}));

const MUTATIONS = ['remove', 'recolor', 'resize', 'move', 'relabel', 'add'];
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// Which depth bands each prop type may occupy. Bands are baselines (feet /
// waterline) from back (0) to front (3); nothing floats mid-air except
// balloons, gulls and lanterns on their strings.
const BANDS = {
  house: [0], lighthouse: [0], train: [0, 1], stall: [0, 1, 2], tree: [0, 1, 2], palm: [0, 1, 2],
  lantern: [0, 1], balloon: [0, 1], gull: [0, 1], umbrella: [1, 2], sign: [1, 2, 3],
  lamp: [1, 2, 3], person: [1, 2, 3], cat: [2, 3], flower: [2, 3], bush: [1, 2, 3],
  crate: [2, 3], barrel: [2, 3], snowman: [1, 2, 3], boat: [0, 1], buoy: [0, 1], rock: [0, 1],
};
const BAND_Y = [306, 372, 436, 494];       // ground baselines, back → front
const BAND_S = [0.72, 0.84, 0.96, 1.08];   // depth scale per band
const WATER_Y = [352, 418, 470, 500];      // water bands 0–1, dock bands 2–3

// Build one level: returns { theme, left:[props], right:[props], diffs:[{x,y,r,kind,label}] }
export function buildLevel(levelIndex, endlessSeed = 0) {
  const base = LEVELS[levelIndex % LEVELS.length];
  const theme = THEMES[base.theme];
  const seed = endlessSeed || base.seed;
  const rnd = seededRandom(seed);
  const diffCount = endlessSeed ? Math.min(15, 6 + (endlessSeed % 10)) : base.diffs;
  const props = [];

  // Sky ornaments
  const skyCount = theme.night ? 30 : 9;
  for (let i = 0; i < skyCount; i++) props.push({ type: theme.night ? 'star' : 'cloud', x: rnd() * PANEL_W, y: 14 + rnd() * 150, s: theme.night ? 0.5 + rnd() : 0.45 + rnd() * 0.5, color: '#ffffff', layer: 0, phase: rnd() * 6.28 });
  props.push({ type: theme.night ? 'moon' : 'sun', x: 70 + rnd() * 120, y: 62 + rnd() * 40, s: 1, color: '#f7d154', layer: 0, phase: 0 });

  // Slot grid: 6 columns × 4 depth bands, one prop per slot, jittered.
  // Per-band quotas keep coverage even across the whole panel.
  const want = Math.min(24, Math.max(20, diffCount + 12));
  const signRects = [];
  const usedWords = new Set();
  let signs = 0, lighthouses = 0, trains = 0;
  const typeCounts = {};
  const typeCap = t => ['lantern', 'balloon', 'tree', 'flower', 'boat', 'gull', 'person'].includes(t) ? 4 : 3;
  // On water, ground props may only stand on the dock (bands 2–3).
  const bandsFor = type => {
    if (!theme.water) return BANDS[type];
    if (['boat', 'buoy', 'rock', 'lighthouse', 'gull'].includes(type)) return BANDS[type].filter(b => b <= 1);
    return BANDS[type].filter(b => b >= 2);
  };
  const place = (type, col, band) => {
    const s = BAND_S[band] * (0.92 + rnd() * 0.16);
    const x = clamp(62 + col * 95 + (rnd() - 0.5) * 30, 52, PANEL_W - 52);
    const yBase = theme.water ? WATER_Y[band] : BAND_Y[band];
    let y = yBase + (rnd() - 0.5) * 14;
    if (type === 'balloon' || type === 'gull') y = 150 + band * 52 + rnd() * 26;   // sky band
    if (type === 'lantern') y = yBase - 66;                                        // hangs above heads
    if (type === 'sign') {
      const rect = { x: x - 44 * s, y: y - 46 * s, w: 88 * s, h: 40 * s };
      if (signRects.some(r => rect.x < r.x + r.w + 14 && rect.x + rect.w + 14 > r.x && rect.y < r.y + r.h + 10 && rect.y + rect.h + 10 > r.y)) return false;
      signRects.push(rect); signs++;
    }
    typeCounts[type] = (typeCounts[type] || 0) + 1;
    if (type === 'lighthouse') lighthouses++;
    if (type === 'train') trains++;
    let word = '';
    if (type === 'sign') {
      const fresh = theme.words.filter(w => !usedWords.has(w));
      const list = fresh.length ? fresh : theme.words;
      word = list[Math.floor(rnd() * list.length)];
      usedWords.add(word);
    }
    let color = theme.palette[Math.floor(rnd() * theme.palette.length)];
    if (type === 'lighthouse') color = '#c0392b';
    if (type === 'house' && color === '#ffffff') color = '#e2483d';
    props.push({
      type, x, y, s, color,
      color2: theme.palette[Math.floor(rnd() * theme.palette.length)],
      word, flip: rnd() < 0.5 ? -1 : 1,
      layer: 1 + band, phase: rnd() * 6.28,
    });
    return true;
  };
  const usedSlots = new Set();
  // Signature prop is guaranteed: a lighthouse coast has a lighthouse.
  if (theme.props.includes('lighthouse')) { place('lighthouse', 0, 0); usedSlots.add('0,0'); }
  if (theme.props.includes('train')) { place('train', 2, 0); usedSlots.add('2,0'); }
  const quotas = [0, 1, 2, 3].map(b => Math.floor(want / 4) + (b < want % 4 ? 1 : 0));
  for (let band = 0; band < 4; band++) {
    const cols = [0, 1, 2, 3, 4, 5];
    for (let i = cols.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [cols[i], cols[j]] = [cols[j], cols[i]]; }
    let placed = props.filter(p => p.layer === 1 + band).length;
    for (const col of cols) {
      if (placed >= quotas[band]) break;
      if (usedSlots.has(col + ',' + band)) continue;
      let type = null;
      for (let tries = 0; tries < 18 && !type; tries++) {
        const cand = theme.props[Math.floor(rnd() * theme.props.length)];
        if (!bandsFor(cand).includes(band)) continue;
        if (cand === 'sign' && (signs >= 3 || !theme.words.length)) continue;
        if (cand === 'lighthouse' && lighthouses >= 1) continue;
        if (cand === 'train' && trains >= 1) continue;
        if ((typeCounts[cand] || 0) >= typeCap(cand)) continue;
        type = cand;
      }
      if (type && place(type, col, band)) placed++;
    }
  }
  props.sort((a, b) => a.layer - b.layer || a.y - b.y);

  // Difference targets: visible props away from panel edges (rings must fit),
  // spread apart so markers don't pile up.
  const minDist = diffCount <= 8 ? 118 : diffCount <= 11 ? 96 : 84;
  const pool = props.filter(p => p.layer >= 1);
  const strict = pool.filter(p => p.x > 66 && p.x < PANEL_W - 66 && p.y > 84 && p.y < PANEL_H - 40);
  for (let i = strict.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [strict[i], strict[j]] = [strict[j], strict[i]]; }
  const targets = [];
  for (const p of strict) {
    if (targets.length >= diffCount) break;
    if (targets.every(t => Math.hypot(t.x - p.x, t.y - p.y) > minDist)) targets.push(p);
  }
  // relax spacing, then edge margin, until the full count is met
  for (const p of strict) { if (targets.length >= diffCount) break; if (!targets.includes(p)) targets.push(p); }
  for (const p of pool) { if (targets.length >= diffCount) break; if (!targets.includes(p)) targets.push(p); }

  const right = props.map(p => ({ ...p }));
  const diffs = [];
  targets.forEach((target, i) => {
    let kind = MUTATIONS[Math.floor(rnd() * MUTATIONS.length)];
    if (kind === 'relabel' && target.type !== 'sign') kind = 'recolor';
    if (kind === 'add' && target.type === 'sign') kind = 'relabel';
    if (kind === 'add' && (target.type === 'lighthouse' || target.type === 'train')) kind = 'recolor';
    const idx = props.indexOf(target);
    const twin = right[idx];
    const label = { remove: 'missing ' + target.type, recolor: target.type + ' changed colour', resize: target.type + ' changed size', move: target.type + ' moved', relabel: 'sign text changed', add: 'extra ' + target.type }[kind];
    if (kind === 'remove') twin.hidden = true;
    if (kind === 'recolor') twin.color = theme.palette.find(c => c !== target.color) || '#e2483d';
    if (kind === 'resize') twin.s = target.s * (rnd() < 0.5 ? 1.45 : 0.62);
    if (kind === 'move') { twin.x = clamp(target.x + (target.x < PANEL_W / 2 ? 44 : -44), 56, PANEL_W - 56); twin.y -= 12; }
    if (kind === 'relabel') { const others = theme.words.filter(w => w !== target.word); twin.word = others[Math.floor(rnd() * others.length)] || target.word; }
    let twinX = twin.x;
    if (kind === 'add') { twinX = clamp(target.x + (target.x < PANEL_W / 2 ? 56 : -56), 56, PANEL_W - 56); right.push({ ...target, x: twinX, y: target.y + 4, layer: target.layer }); }
    const cx = kind === 'move' || kind === 'add' ? (target.x + twinX) / 2 : target.x;
    diffs.push({
      id: i,
      x: clamp(cx, 50, PANEL_W - 50),
      y: clamp(target.y - 20 * target.s, 50, PANEL_H - 50),
      r: 52, kind, label,
    });
  });

  return { theme, name: theme.name, left: props, right, diffs, time: base.time };
}
