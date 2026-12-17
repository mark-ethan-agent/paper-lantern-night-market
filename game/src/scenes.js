// Procedural scene generator: 12 themed places, each built from dozens of
// parameterized props. A level picks a seed, scatters props on depth layers,
// then mutates a chosen few on the right panel to create the differences.
export const PANEL_W = 600, PANEL_H = 540;

export function seededRandom(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

const WORDS = ['TEA', 'NOODLE', 'CAKE', 'BOOKS', 'FISH', 'SILK', 'TOYS', 'CAFE', 'MELON', 'DUMPLING', 'FLOWER', 'HONEY'];

export const THEMES = [
  { name: 'Paper Lantern Night Market', sky: ['#1d2440', '#4a2c50', '#b4522e'], ground: '#2e1f2b', far: 'roofs', props: ['lantern', 'stall', 'sign', 'person', 'lantern', 'umbrella', 'cat', 'lamp'], palette: ['#e2483d', '#f2a03d', '#f7d154', '#e86a92', '#7fc8a9'], night: true },
  { name: 'Harbor at Dawn', sky: ['#f7c873', '#f2e3c6', '#a8d8d8'], ground: '#3d7e8c', far: 'hills', props: ['boat', 'lamp', 'sign', 'person', 'tree', 'cat', 'balloon', 'house'], palette: ['#d96b27', '#2e6f8e', '#f2e3c6', '#c0392b', '#7fc8a9'], water: true },
  { name: 'Mountain Village', sky: ['#a8d8ea', '#e8f4f8', '#fdf6e3'], ground: '#7a9e5f', far: 'peaks', props: ['house', 'tree', 'person', 'sign', 'flower', 'cat', 'lamp', 'umbrella'], palette: ['#b5522e', '#5f7a4e', '#f2d492', '#8e5ea2', '#d96b27'] },
  { name: 'Festival Street', sky: ['#2b2d5c', '#7b3f61', '#e2703a'], ground: '#3a2b3f', far: 'roofs', props: ['lantern', 'balloon', 'stall', 'person', 'sign', 'lamp', 'cat', 'flower'], palette: ['#f7d154', '#e2483d', '#4ecdc4', '#e86a92', '#f2a03d'], night: true },
  { name: 'Old Tea House', sky: ['#f2d8a7', '#f7ead1', '#e8d5b5'], ground: '#8a6a4a', far: 'wall', props: ['sign', 'lantern', 'stall', 'person', 'flower', 'cat', 'lamp', 'tree'], palette: ['#a63d2a', '#5f7a4e', '#d9a441', '#7a4a2e', '#4e7a8a'] },
  { name: 'Botanical Garden', sky: ['#b8e6c8', '#eef9ee', '#fdf6e3'], ground: '#5f9e5f', far: 'hills', props: ['tree', 'flower', 'flower', 'person', 'cat', 'lamp', 'umbrella', 'balloon'], palette: ['#e86a92', '#f7d154', '#e2483d', '#8e5ea2', '#ffffff'] },
  { name: 'Little Train Station', sky: ['#f2b879', '#f7e3c6', '#cfe8ef'], ground: '#8a7a6a', far: 'roofs', props: ['train', 'sign', 'person', 'lamp', 'house', 'cat', 'tree', 'balloon'], palette: ['#c0392b', '#2e6f8e', '#f2d492', '#5f7a4e', '#d96b27'] },
  { name: 'Bakery Lane', sky: ['#f7d9c4', '#fdf0e0', '#f2e3c6'], ground: '#a98a6a', far: 'roofs', props: ['house', 'sign', 'stall', 'person', 'cat', 'flower', 'lamp', 'umbrella'], palette: ['#e8a2b4', '#a63d2a', '#f2d492', '#7fc8a9', '#d96b27'] },
  { name: 'Lighthouse Coast', sky: ['#f28c5a', '#f7c873', '#a8d8d8'], ground: '#2e6f8e', far: 'hills', props: ['lighthouse', 'boat', 'person', 'cat', 'lamp', 'sign', 'tree', 'balloon'], palette: ['#ffffff', '#c0392b', '#f2d492', '#2e6f8e', '#e86a92'], water: true },
  { name: 'Autumn Park', sky: ['#f7c873', '#fbe8c8', '#f2d8a7'], ground: '#b57a3a', far: 'hills', props: ['tree', 'tree', 'person', 'cat', 'lamp', 'flower', 'umbrella', 'balloon'], palette: ['#d96b27', '#c0392b', '#f2a03d', '#a63d2a', '#7a4a2e'] },
  { name: 'Snow Village', sky: ['#2e3a5c', '#5a6a9e', '#c8d8ea'], ground: '#eef4f8', far: 'peaks', props: ['house', 'tree', 'lantern', 'person', 'cat', 'lamp', 'sign', 'balloon'], palette: ['#e2483d', '#f7d154', '#2e6f8e', '#ffffff', '#7fc8a9'], night: true },
  { name: 'Desert Oasis', sky: ['#f28c5a', '#f7c873', '#fdf0d0'], ground: '#e8c88a', far: 'dunes', props: ['tree', 'stall', 'person', 'cat', 'sign', 'umbrella', 'flower', 'lamp'], palette: ['#5f9e5f', '#c0392b', '#f2d492', '#2e8e7a', '#d96b27'], water: true },
];

export const LEVELS = THEMES.map((t, i) => ({
  theme: i, name: t.name, seed: 1000 + i * 777,
  diffs: 5 + Math.round(i * 10 / 11),          // 5 → 15 differences
  time: 150 + i * 15,                            // seconds on the clock
}));

const MUTATIONS = ['remove', 'recolor', 'resize', 'move', 'relabel', 'add'];

// Build one level: returns { theme, left:[props], right:[props], diffs:[{x,y,r,kind,label}] }
export function buildLevel(levelIndex, endlessSeed = 0) {
  const base = LEVELS[levelIndex % LEVELS.length];
  const theme = THEMES[base.theme];
  const seed = endlessSeed || base.seed;
  const rnd = seededRandom(seed);
  const diffCount = endlessSeed ? Math.min(15, 6 + (endlessSeed % 10)) : base.diffs;
  const props = [];

  // Sky ornaments
  for (let i = 0; i < 26; i++) props.push({ type: theme.night ? 'star' : 'cloud', x: rnd() * PANEL_W, y: 14 + rnd() * 150, s: 0.5 + rnd(), color: '#ffffff', layer: 0, phase: rnd() * 6.28 });
  props.push({ type: theme.night ? 'moon' : 'sun', x: 70 + rnd() * 120, y: 62 + rnd() * 40, s: 1, color: '#f7d154', layer: 0, phase: 0 });

  // Mid + foreground props on a jittered grid so nothing overlaps too much
  const cells = [];
  for (let row = 0; row < 4; row++) for (let col = 0; col < 6; col++) cells.push([col, row]);
  for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
  const count = 30 + Math.floor(rnd() * 8);
  for (let i = 0; i < count; i++) {
    const [col, row] = cells[i % cells.length];
    const type = theme.props[Math.floor(rnd() * theme.props.length)];
    const big = ['house', 'stall', 'train', 'lighthouse', 'boat'].includes(type);
    props.push({
      type,
      x: 52 + col * 100 + (rnd() - 0.5) * 44,
      y: 252 + row * 78 + (rnd() - 0.5) * 26,
      s: (big ? 1.05 : 0.8) + row * 0.13 + rnd() * 0.25,
      color: theme.palette[Math.floor(rnd() * theme.palette.length)],
      color2: theme.palette[Math.floor(rnd() * theme.palette.length)],
      word: WORDS[Math.floor(rnd() * WORDS.length)],
      flip: rnd() < 0.5 ? -1 : 1,
      layer: 1 + row, phase: rnd() * 6.28,
    });
  }
  props.sort((a, b) => a.layer - b.layer || a.y - b.y);

  // Choose difference targets: visible foreground props, spread apart
  const candidates = props.filter(p => p.layer >= 1 && p.type !== 'star' && p.type !== 'cloud');
  const targets = [];
  for (const p of candidates) {
    if (targets.length >= diffCount) break;
    if (targets.every(t => Math.hypot(t.x - p.x, t.y - p.y) > 92)) targets.push(p);
  }
  for (const p of candidates) { if (targets.length >= diffCount) break; if (!targets.includes(p)) targets.push(p); }

  const right = props.map(p => ({ ...p }));
  const diffs = [];
  targets.forEach((target, i) => {
    let kind = MUTATIONS[Math.floor(rnd() * MUTATIONS.length)];
    if (kind === 'relabel' && target.type !== 'sign') kind = 'recolor';
    const idx = props.indexOf(target);
    const twin = right[idx];
    const label = { remove: 'missing ' + target.type, recolor: target.type + ' changed colour', resize: target.type + ' changed size', move: target.type + ' moved', relabel: 'sign text changed', add: 'extra ' + target.type }[kind];
    if (kind === 'remove') twin.hidden = true;
    if (kind === 'recolor') twin.color = theme.palette.find(c => c !== target.color) || '#e2483d';
    if (kind === 'resize') twin.s = target.s * (rnd() < 0.5 ? 1.45 : 0.62);
    if (kind === 'move') { twin.x += target.x < PANEL_W / 2 ? 46 : -46; twin.y -= 14; }
    if (kind === 'relabel') twin.word = WORDS.find(w => w !== target.word);
    if (kind === 'add') right.push({ ...target, x: target.x + (target.x < PANEL_W / 2 ? 58 : -58), y: target.y + 6, layer: target.layer });
    const cx = kind === 'move' || kind === 'add' ? (target.x + twin.x) / 2 : target.x;
    diffs.push({ id: i, x: cx, y: target.y - 18 * target.s, r: 52, kind, label });
  });

  return { theme, name: theme.name, left: props, right, diffs, time: base.time };
}
