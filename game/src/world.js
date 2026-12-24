// Lantern Vale — the land itself: seeded terrain, roads, props and stars.
// The same seed always grows the same vale, so the map always matches.

import { WORLD_W, WORLD_H, LANDMARKS } from './config.js';

export function makeRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const hash2 = (x, y) => {
  let n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};

function smoothNoise(x, y, scale) {
  const xi = Math.floor(x / scale), yi = Math.floor(y / scale);
  const xf = x / scale - xi, yf = y / scale - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi), b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

const dist = (x, y, p) => Math.hypot(x - p.x, y - p.y);

// Tile kinds: deep, water, sand, grass, meadow, forest, rock, snow, road,
// bridge, plaza, dune, marsh.
export function buildWorld() {
  const tiles = [];
  const rng = makeRng(20261224);
  const river = (x) => 74 + Math.sin(x * 0.045) * 10 + Math.sin(x * 0.013) * 6;

  for (let y = 0; y < WORLD_H; y++) {
    const row = [];
    for (let x = 0; x < WORLD_W; x++) {
      const coast = 16 + Math.sin(y * 0.07) * 5 + smoothNoise(x, y, 9) * 6;
      const height =
        smoothNoise(x, y, 22) * 0.62 + smoothNoise(x + 40, y, 9) * 0.38 +
        Math.max(0, (x - 92) / 58) * 0.34 + Math.max(0, (30 - y) / 30) * 0.3;
      let kind;
      if (x < coast - 4) kind = 'deep';
      else if (x < coast) kind = 'water';
      else if (x < coast + 2.2) kind = 'sand';
      else if (Math.abs(y - river(x)) < 2.1 && x > coast + 3) kind = 'water';
      else if (height > 0.98) kind = 'snow';
      else if (height > 0.86) kind = 'rock';
      else if (x > 96 && y > 62 && smoothNoise(x, y, 12) > 0.34) kind = 'dune';
      else if (smoothNoise(x + 90, y + 30, 8) > 0.66) kind = 'forest';
      else if (smoothNoise(x, y + 70, 7) > 0.62) kind = 'meadow';
      else kind = 'grass';
      if (y > WORLD_H - 7 && x > coast) kind = x < coast + 3 ? 'sand' : kind;
      row.push(kind);
    }
    tiles.push(row);
  }

  const set = (x, y, kind) => {
    if (x >= 0 && y >= 0 && x < WORLD_W && y < WORLD_H) tiles[y][x] = kind;
  };
  const disc = (cx, cy, r, kind) => {
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if (Math.hypot(x - cx, y - cy) <= r) set(x, y, kind);
  };

  // Landmark clearings so every named place stands on friendly ground.
  for (const place of LANDMARKS) {
    if (place.id === 'lighthouse') { disc(place.x, place.y, 4.2, 'rock'); disc(place.x, place.y, 2.4, 'plaza'); }
    else if (place.id === 'peak') { disc(place.x, place.y, 7, 'snow'); disc(place.x, place.y, 3, 'plaza'); }
    else if (place.id === 'harbor') { disc(place.x, place.y, 5, 'sand'); disc(place.x, place.y, 3.2, 'plaza'); }
    else if (place.id === 'dunes') disc(place.x, place.y, 6, 'dune');
    else if (place.id === 'falls') { disc(place.x, place.y, 4, 'water'); disc(place.x, place.y - 4, 3, 'rock'); }
    else { disc(place.x, place.y, 4.6, 'grass'); disc(place.x, place.y, 2.6, 'plaza'); }
  }

  // Roads: a dotted route the player can always follow between landmarks.
  const roadBetween = (a, b) => {
    const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 2);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const bend = Math.sin(t * Math.PI) * 3;
      const x = Math.round(a.x + (b.x - a.x) * t + bend * 0.4);
      const y = Math.round(a.y + (b.y - a.y) * t - bend * 0.3);
      const here = tiles[y]?.[x];
      if (here === 'water' || here === 'deep') set(x, y, 'bridge');
      else if (here !== 'plaza') set(x, y, 'road');
    }
  };
  const at = (id) => LANDMARKS.find((p) => p.id === id);
  const routes = [
    ['village', 'windmill'], ['village', 'harbor'], ['harbor', 'lighthouse'],
    ['village', 'forest'], ['forest', 'shrine'], ['shrine', 'peak'],
    ['windmill', 'castle'], ['castle', 'shrine'], ['village', 'falls'],
    ['forest', 'dunes'], ['falls', 'dunes'],
  ];
  for (const [a, b] of routes) roadBetween(at(a), at(b));

  // Props scattered by biome, kept off roads and plazas.
  const props = [];
  for (let y = 2; y < WORLD_H - 2; y++) {
    for (let x = 2; x < WORLD_W - 2; x++) {
      const kind = tiles[y][x];
      const nearPlace = LANDMARKS.some((p) => dist(x, y, p) < 3.4);
      if (nearPlace || kind === 'road' || kind === 'plaza' || kind === 'bridge') continue;
      const roll = rng();
      if (kind === 'forest' && roll < 0.62) props.push({ type: 'pine', x: x + rng() * 0.7, y: y + rng() * 0.7, s: 0.8 + rng() * 0.55 });
      else if (kind === 'grass' && roll < 0.10) props.push({ type: 'tree', x: x + rng() * 0.7, y: y + rng() * 0.7, s: 0.8 + rng() * 0.5 });
      else if (kind === 'meadow' && roll < 0.30) props.push({ type: 'flowers', x: x + rng() * 0.8, y: y + rng() * 0.8, s: 0.7 + rng() * 0.6, hue: Math.floor(rng() * 4) });
      else if ((kind === 'rock' || kind === 'snow') && roll < 0.20) props.push({ type: 'boulder', x: x + rng() * 0.7, y: y + rng() * 0.7, s: 0.7 + rng() * 0.7 });
      else if (kind === 'sand' && roll < 0.08) props.push({ type: 'palm', x: x + rng() * 0.7, y: y + rng() * 0.7, s: 0.9 + rng() * 0.4 });
      else if (kind === 'dune' && roll < 0.06) props.push({ type: 'cactus', x: x + rng() * 0.7, y: y + rng() * 0.7, s: 0.8 + rng() * 0.5 });
      else if (kind === 'grass' && roll > 0.985) props.push({ type: 'mushroom', x: x + 0.4, y: y + 0.4, s: 1 });
    }
  }

  // Houses ring the village and harbor plazas.
  const houses = [];
  const houseRing = (cx, cy, count, palette) => {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + 0.35;
      houses.push({
        x: cx + Math.cos(angle) * 4.6, y: cy + Math.sin(angle) * 3.9,
        roof: palette[i % palette.length], flip: Math.cos(angle) < 0,
      });
    }
  };
  houseRing(at('village').x, at('village').y, 7, ['#e4572e', '#f2a03d', '#c94f6d', '#7bc950']);
  houseRing(at('harbor').x, at('harbor').y, 5, ['#2e86ab', '#e4572e', '#f2a03d']);

  // Collectible stars hide where the view is best.
  const stars = [
    [52, 38], [16, 93], [70, 14], [118, 16], [60, 88], [112, 80],
    [96, 34], [78, 62], [34, 56], [128, 46], [44, 78], [88, 92],
  ].map(([x, y], i) => ({ id: i, x: x + 0.5, y: y + 0.5, taken: false }));

  const braziers = [
    { x: 93.5, y: 36.5, lit: false }, { x: 98.5, y: 36.5, lit: false },
    { x: 96, y: 41.5, lit: false },
  ];

  return { tiles, props, houses, stars, braziers };
}

export const tileAt = (world, x, y) =>
  world.tiles[Math.floor(y)]?.[Math.floor(x)] ?? 'deep';

export function isWalkable(world, x, y, inVehicle) {
  const kind = tileAt(world, x, y);
  if (inVehicle) return kind !== 'rock' && kind !== 'snow';
  return kind !== 'deep' && kind !== 'rock';
}

export function speedFactor(world, x, y, inVehicle) {
  const kind = tileAt(world, x, y);
  if (inVehicle) return kind === 'water' || kind === 'deep' ? 1.15 : 1;
  if (kind === 'water') return 0.45;          // swimming
  if (kind === 'road' || kind === 'bridge' || kind === 'plaza') return 1.18;
  if (kind === 'forest') return 0.82;
  if (kind === 'dune' || kind === 'snow') return 0.78;
  return 1;
}
