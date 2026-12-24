// Lantern Vale — the traveller: movement, stamina, hearts and the cart.

import { WORLD_W, WORLD_H } from './config.js';
import { isWalkable, speedFactor, tileAt } from './world.js';

export function createPlayer() {
  return {
    x: 34.5, y: 64.5, vx: 0, vy: 0, facing: 1, moving: false,
    coat: '#ff5964', hair: '#5b3a29',
    hearts: 5, maxHearts: 5, stamina: 1, coins: 0, stars: 0,
    inVehicle: false, swimming: false, distanceWalked: 0,
  };
}

export function createVehicle() {
  return { x: 30.5, y: 66.5, angle: 0 };
}

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

export function updatePlayer(player, vehicle, world, input, dt) {
  const axisX = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const axisY = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  const length = Math.hypot(axisX, axisY) || 1;
  const wantsSprint = input.sprint && player.stamina > 0.02 && !player.inVehicle;
  if (wantsSprint && (axisX || axisY)) player.stamina = clamp(player.stamina - dt * 0.32, 0, 1);
  else player.stamina = clamp(player.stamina + dt * 0.22, 0, 1);

  const ground = speedFactor(world, player.x, player.y, player.inVehicle);
  const baseSpeed = player.inVehicle ? 9.4 : wantsSprint ? 7.4 : 4.9;
  const speed = baseSpeed * ground;
  const targetVx = (axisX / length) * speed;
  const targetVy = (axisY / length) * speed;
  const ease = player.inVehicle ? 2.6 : 11; // the cart has weight; feet are nimble
  player.vx += (targetVx - player.vx) * Math.min(1, ease * dt);
  player.vy += (targetVy - player.vy) * Math.min(1, ease * dt);
  player.moving = Math.hypot(player.vx, player.vy) > 0.45;
  if (axisX) player.facing = axisX > 0 ? 1 : -1;

  // Axis-separated collision so the traveller slides along cliffs and shores.
  const nextX = clamp(player.x + player.vx * dt, 1.2, WORLD_W - 1.2);
  const nextY = clamp(player.y + player.vy * dt, 1.2, WORLD_H - 1.2);
  if (isWalkable(world, nextX, player.y, player.inVehicle)) {
    player.distanceWalked += Math.abs(nextX - player.x);
    player.x = nextX;
  } else player.vx = 0;
  if (isWalkable(world, player.x, nextY, player.inVehicle)) {
    player.distanceWalked += Math.abs(nextY - player.y);
    player.y = nextY;
  } else player.vy = 0;

  player.swimming = !player.inVehicle && tileAt(world, player.x, player.y) === 'water';
  if (player.inVehicle) {
    vehicle.x = player.x;
    vehicle.y = player.y;
    if (player.moving) vehicle.angle = Math.atan2(player.vy, player.vx);
  }
}

export function nearestOf(player, items, range) {
  let best = null, bestDistance = range;
  for (const item of items) {
    const d = Math.hypot(item.x - player.x, item.y - player.y);
    if (d < bestDistance) { best = item; bestDistance = d; }
  }
  return best;
}
