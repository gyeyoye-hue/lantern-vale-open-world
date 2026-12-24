// Lantern Vale — game state, input, quests and the main loop.
// An original open-world adventure: kindle six landmarks across one vale.

import { TILE, WORLD_W, WORLD_H, LANDMARKS, NPCS, QUESTS, landmarkById } from './config.js';
import { buildWorld, tileAt } from './world.js';
import { createPlayer, createVehicle, updatePlayer, nearestOf } from './player.js';
import {
  drawTerrain, drawProp, drawHouse, drawLandmark, drawPerson, drawVehicle,
  drawStar, drawBrazier, drawRoute, drawSkyTint, drawClouds, drawBirds,
} from './render.js';
import { drawHud, drawMinimap, drawBigMap, drawDialogue, drawTitle, drawVictory } from './ui.js';
import { startMusic, chime, fanfare, splash } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const view = { w: 1280, h: 800 };

function resize() {
  const scale = Math.min(window.innerWidth / view.w, window.innerHeight / view.h);
  canvas.width = view.w;
  canvas.height = view.h;
  canvas.style.width = `${Math.floor(view.w * scale)}px`;
  canvas.style.height = `${Math.floor(view.h * scale)}px`;
}
window.addEventListener('resize', resize);
resize();

const world = buildWorld();
const player = createPlayer();
const vehicle = createVehicle();
const npcs = NPCS.map((npc) => ({ ...npc, moving: false, facing: 1, homeX: npc.x, homeY: npc.y }));

const state = {
  mode: 'title', // title | play | victory
  time: 0,
  dayPhase: 0.16, // morning
  questIndex: 0,
  kindled: new Set(),
  mapOpen: false,
  dialogue: null,
  toast: '',
  toastAge: 99,
  prompt: '',
  discovered: new Set(['village']),
  shrineRewarded: false,
  cam: { x: 0, y: 0 },
};

const currentQuest = () => QUESTS[state.questIndex] ?? null;
const currentTarget = () => {
  const quest = currentQuest();
  return quest ? landmarkById(quest.target) : null;
};

function toast(message) {
  state.toast = message;
  state.toastAge = 0;
}

// Photo spots: ?start=windmill&time=dusk&map=1&play=1 frames a scene.
// They are also handy for returning to a favourite view.
function applyPhotoSpot() {
  const params = new URLSearchParams(location.search);
  const start = params.get('start');
  if (start && landmarkById(start)) {
    const place = landmarkById(start);
    player.x = place.x + 2.9;
    player.y = place.y + 4.8;
    vehicle.x = player.x - 4.6;
    vehicle.y = player.y + 1.8;
    const questAt = QUESTS.findIndex((q) => q.target === start);
    if (questAt > 0 && start !== 'village') {
      state.questIndex = questAt;
      for (let i = 0; i < questAt; i++) state.kindled.add(QUESTS[i].target);
    }
  }
  const times = { dawn: 0.02, morning: 0.16, noon: 0.25, dusk: 0.5, night: 0.72 };
  if (times[params.get('time')] !== undefined) state.dayPhase = times[params.get('time')];
  if (params.get('map') === '1') state.mapOpen = true;
  if (params.get('ride') === '1') {
    player.inVehicle = true;
    vehicle.x = player.x;
    vehicle.y = player.y;
  }
  if (params.get('talk')) {
    const npc = npcs.find((n) => n.name.toLowerCase().includes(params.get('talk').toLowerCase()));
    if (npc) {
      player.x = npc.x - 1.6;
      player.y = npc.y + 1.2;
      state.dialogue = { npc, line: 0 };
    }
  }
  if (params.get('play') === '1') state.mode = 'play';
}
applyPhotoSpot();

const input = { up: false, down: false, left: false, right: false, sprint: false };
const keyMap = {
  KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down',
  KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
  ShiftLeft: 'sprint', ShiftRight: 'sprint',
};

window.addEventListener('keydown', (event) => {
  if (keyMap[event.code]) {
    input[keyMap[event.code]] = true;
    event.preventDefault();
  }
  if (event.repeat) return;
  startMusic();
  if (state.mode === 'title' && (event.code === 'Enter' || event.code === 'Space')) {
    state.mode = 'play';
    toast('Mira: “Kindle Windmill Hill first — follow the red route!”');
    return;
  }
  if (state.mode === 'victory' && event.code === 'Enter') {
    state.mode = 'play';
    return;
  }
  if (event.code === 'KeyM') state.mapOpen = !state.mapOpen;
  if (event.code === 'Escape') { state.mapOpen = false; state.dialogue = null; }
  if (event.code === 'KeyF') toggleVehicle();
  if (event.code === 'KeyE' || event.code === 'Space') interact();
});
window.addEventListener('keyup', (event) => {
  if (keyMap[event.code]) input[keyMap[event.code]] = false;
});
canvas.addEventListener('pointerdown', () => {
  startMusic();
  if (state.mode === 'title') {
    state.mode = 'play';
    toast('Mira: “Kindle Windmill Hill first — follow the red route!”');
  } else if (state.mode === 'victory') state.mode = 'play';
});

function toggleVehicle() {
  if (state.mode !== 'play') return;
  if (player.inVehicle) {
    player.inVehicle = false;
    player.x += 1.4;
    toast('You hop off the glider-cart.');
  } else if (Math.hypot(vehicle.x - player.x, vehicle.y - player.y) < 3) {
    player.inVehicle = true;
    player.x = vehicle.x;
    player.y = vehicle.y;
    chime();
    toast('Aboard! The glider-cart rolls roads and sails the bay.');
  }
}

function interact() {
  if (state.mode !== 'play') return;
  if (state.dialogue) {
    state.dialogue.line++;
    if (state.dialogue.line >= state.dialogue.npc.lines.length) state.dialogue = null;
    return;
  }
  const brazier = nearestOf(player, world.braziers.filter((b) => !b.lit), 2.2);
  if (brazier) {
    brazier.lit = true;
    chime();
    const lit = world.braziers.filter((b) => b.lit).length;
    toast(`Brazier lit — ${lit} of 3 flames`);
    if (lit === 3 && !state.shrineRewarded) {
      state.shrineRewarded = true;
      player.maxHearts = Math.min(8, player.maxHearts + 1);
      player.hearts = player.maxHearts;
      fanfare();
      toast('The shrine grants you a heart! ♥');
    }
    return;
  }
  const npc = nearestOf(player, npcs, 2.6);
  if (npc) {
    state.dialogue = { npc, line: 0 };
    return;
  }
  const target = currentTarget();
  if (target && Math.hypot(target.x - player.x, target.y - player.y) < 4.2) {
    kindleCurrent(target);
  }
}

function kindleCurrent(target) {
  const quest = currentQuest();
  if (target.id !== 'village') state.kindled.add(target.id);
  fanfare();
  toast(quest.done);
  state.questIndex++;
  if (state.questIndex >= QUESTS.length) {
    state.mode = 'victory';
  }
}

function update(dt) {
  state.time += dt;
  state.toastAge += dt;
  state.dayPhase = (state.dayPhase + dt / 240) % 1; // a four-minute day

  if (state.mode === 'play' && !state.mapOpen && !state.dialogue) {
    const wasSwimming = player.swimming;
    updatePlayer(player, vehicle, world, input, dt);
    if (player.swimming && !wasSwimming) splash();
  }

  // NPCs amble around their home spot and face the traveller up close.
  for (const npc of npcs) {
    const wander = Math.sin(state.time * 0.24 + npc.homeX) * 1.1;
    npc.x = npc.homeX + wander;
    npc.moving = Math.abs(Math.cos(state.time * 0.24 + npc.homeX)) > 0.55;
    const near = Math.hypot(npc.x - player.x, npc.y - player.y) < 4;
    npc.facing = near ? Math.sign(player.x - npc.x) || 1 : Math.sign(Math.cos(state.time * 0.24 + npc.homeX)) || 1;
  }

  // Discovering a landmark is its own small celebration.
  for (const place of LANDMARKS) {
    if (!state.discovered.has(place.id) &&
        Math.hypot(place.x - player.x, place.y - player.y) < 6) {
      state.discovered.add(place.id);
      toast(`✦ Discovered ${place.name}`);
      chime();
    }
  }

  for (const star of world.stars) {
    if (!star.taken && Math.hypot(star.x - player.x, star.y - player.y) < 1.15) {
      star.taken = true;
      player.stars++;
      chime();
      toast(`★ Star ${player.stars} of 12 collected!`);
      if (player.stars === 12) {
        fanfare();
        toast('★ Every star found — Lantern Vale sparkles!');
      }
    }
  }

  // Context prompt: the one key that matters right now.
  state.prompt = '';
  if (state.mode === 'play' && !state.dialogue) {
    const target = currentTarget();
    if (!player.inVehicle && Math.hypot(vehicle.x - player.x, vehicle.y - player.y) < 3) {
      state.prompt = 'F — ride the glider-cart (rolls + sails)';
    } else if (player.inVehicle) {
      state.prompt = 'F — hop off';
    } else if (nearestOf(player, npcs, 2.6)) {
      state.prompt = 'E — talk';
    } else if (nearestOf(player, world.braziers.filter((b) => !b.lit), 2.2)) {
      state.prompt = 'E — light the brazier';
    } else if (target && Math.hypot(target.x - player.x, target.y - player.y) < 4.2) {
      state.prompt = target.id === 'village' ? 'E — speak with Mira' : `E — kindle ${target.name} 🏮`;
    }
  }

  // Camera glides after the traveller and stays inside the vale.
  const goalX = Math.max(0, Math.min(WORLD_W * TILE - view.w, player.x * TILE - view.w / 2));
  const goalY = Math.max(0, Math.min(WORLD_H * TILE - view.h, player.y * TILE - view.h / 2));
  const glide = state.mode === 'title' ? 0.012 : Math.min(1, dt * 5.5);
  state.cam.x += (goalX - state.cam.x) * glide;
  state.cam.y += (goalY - state.cam.y) * glide;
  if (state.mode === 'title') {
    // A slow establishing pan across the village and windmill.
    state.cam.x = (34 + Math.sin(state.time * 0.05) * 9) * TILE - view.w / 2;
    state.cam.y = 52 * TILE - view.h / 2;
  }
}

function draw() {
  const cam = state.cam;
  const target = currentTarget();
  drawTerrain(ctx, world, cam, view, state.time);

  // Depth-sorted world: everything stands in y order.
  const drawables = [];
  for (const prop of world.props) {
    if (Math.abs(prop.x * TILE - cam.x - view.w / 2) < view.w / 2 + 90 &&
        Math.abs(prop.y * TILE - cam.y - view.h / 2) < view.h / 2 + 130) {
      drawables.push({ y: prop.y, draw: () => drawProp(ctx, prop, cam, state.time) });
    }
  }
  for (const house of world.houses) {
    drawables.push({ y: house.y, draw: () => drawHouse(ctx, house, cam, state.night ?? 0) });
  }
  for (const place of LANDMARKS) {
    drawables.push({
      y: place.y + 1.4,
      draw: () => drawLandmark(ctx, place, cam, state.time, state.kindled.has(place.id), state.night ?? 0),
    });
  }
  for (const brazier of world.braziers) {
    drawables.push({ y: brazier.y, draw: () => drawBrazier(ctx, brazier, cam, state.time) });
  }
  for (const star of world.stars) {
    drawables.push({ y: star.y, draw: () => drawStar(ctx, star, cam, state.time) });
  }
  for (const npc of npcs) {
    drawables.push({
      y: npc.y,
      draw: () => drawPerson(ctx, npc, cam, state.time, { name: npc.name }),
    });
  }
  drawables.push({
    y: vehicle.y + (player.inVehicle ? 0.2 : 0),
    draw: () => drawVehicle(ctx, vehicle, cam, state.time, player.inVehicle),
  });
  if (!player.inVehicle) {
    drawables.push({
      y: player.y,
      draw: () => drawPerson(ctx, player, cam, state.time, { hat: true, lantern: true, name: 'You' }),
    });
  } else {
    drawables.push({
      y: player.y + 0.35,
      draw: () => drawPerson(ctx, { ...player, x: player.x - 0.42, y: player.y - 0.55 }, cam, state.time, { hat: true, lantern: true }),
    });
  }
  drawables.sort((a, b) => a.y - b.y);
  for (const item of drawables) item.draw();

  if (state.mode === 'play' && target && !state.mapOpen) {
    drawRoute(ctx, player, target, cam, state.time);
  }
  drawClouds(ctx, cam, view, state.time);
  drawBirds(ctx, cam, view, state.time);
  state.night = drawSkyTint(ctx, view, state.dayPhase, state.time);

  if (state.mode === 'title') {
    drawTitle(ctx, view, state.time);
    return;
  }
  drawHud(ctx, view, {
    player, quest: currentQuest(), target, kindled: state.kindled,
    toast: state.toast, toastAge: state.toastAge, dayPhase: state.dayPhase,
    questIndex: state.questIndex, prompt: state.prompt,
  });
  drawMinimap(ctx, view, world, { player, target, kindled: state.kindled });
  if (state.dialogue) drawDialogue(ctx, view, state.dialogue.npc, state.dialogue.line);
  if (state.mapOpen) {
    drawBigMap(ctx, view, world, {
      player, target, kindled: state.kindled, time: state.time,
    });
  }
  if (state.mode === 'victory') drawVictory(ctx, view, { player });
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A tiny handle for curious players in the console.
window.lanternVale = { player, vehicle, state, world, tileAt };
