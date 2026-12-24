// Lantern Vale — heads-up display, minimap, the big map and dialogue.

import { WORLD_W, WORLD_H, LANDMARKS, COLORS } from './config.js';

const MAP_COLORS = {
  deep: '#1d6f9f', water: '#35a7d9', sand: '#f2d492', grass: '#79c25f',
  meadow: '#93d36b', forest: '#3e7d44', rock: '#8d99ae', snow: '#ffffff',
  road: '#e3c08d', bridge: '#b08968', plaza: '#e8dcc3', dune: '#eec27f',
};

function panel(ctx, x, y, w, h, radius = 16) {
  ctx.fillStyle = 'rgba(255,243,214,0.94)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  ctx.strokeStyle = 'rgba(32,48,58,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function drawHud(ctx, view, state) {
  const { player, quest, target, kindled, toast, toastAge, dayPhase } = state;
  // Quest banner, top-left: the task is always readable at a glance.
  panel(ctx, 18, 16, 470, 86);
  ctx.fillStyle = COLORS.coral;
  ctx.beginPath();
  ctx.roundRect(18, 16, 470, 30, [16, 16, 0, 0]);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 17px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`★ TASK ${Math.min(state.questIndex + 1, 7)} / 7 — KINDLE THE VALE`, 36, 38);
  ctx.fillStyle = COLORS.ink;
  ctx.font = '800 21px system-ui, sans-serif';
  ctx.fillText(quest ? quest.title : 'The vale is lit — free roam!', 36, 72);
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillStyle = '#5a6b74';
  const distance = target
    ? `${target.icon} ${target.name} · ${Math.round(Math.hypot(target.x - player.x, target.y - player.y) * 12)} m · follow the red route`
    : 'Explore, collect stars, talk to everyone.';
  ctx.fillText(distance, 36, 93);

  // Hearts, stamina, stars and lanterns, under the banner.
  panel(ctx, 18, 112, 300, 44, 14);
  ctx.font = '20px system-ui, sans-serif';
  for (let i = 0; i < player.maxHearts; i++) {
    ctx.fillStyle = i < player.hearts ? '#ff5964' : '#c9cfd4';
    ctx.fillText('♥', 32 + i * 24, 142);
  }
  ctx.fillStyle = '#20303a';
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.fillText(`★ ${player.stars}/12   🏮 ${kindled.size}/6`, 168, 141);
  ctx.fillStyle = 'rgba(32,48,58,0.18)';
  ctx.beginPath(); ctx.roundRect(32, 147, 120, 6, 3); ctx.fill();
  ctx.fillStyle = '#7bc950';
  ctx.beginPath(); ctx.roundRect(32, 147, 120 * player.stamina, 6, 3); ctx.fill();

  // Compass strip, top-centre.
  const cx = view.w / 2;
  panel(ctx, cx - 150, 16, 300, 38, 19);
  ctx.font = '900 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const marks = [['W', -120], ['NW', -60], ['N', 0], ['NE', 60], ['E', 120]];
  for (const [text, dx] of marks) {
    ctx.fillStyle = text === 'N' ? '#ff5964' : '#5a6b74';
    ctx.fillText(text, cx + dx, 41);
  }
  if (target) {
    const angle = Math.atan2(target.y - player.y, target.x - player.x);
    const dx = Math.max(-112, Math.min(112, Math.sin(angle) * 128));
    ctx.fillStyle = '#ff5964';
    ctx.beginPath();
    ctx.moveTo(cx + dx, 48);
    ctx.lineTo(cx + dx - 7, 34);
    ctx.lineTo(cx + dx + 7, 34);
    ctx.closePath(); ctx.fill();
  }
  // Sun / moon dial.
  const sunAngle = dayPhase * Math.PI * 2 - Math.PI / 2;
  ctx.fillStyle = dayPhase > 0.55 && dayPhase < 0.95 ? '#20304f' : '#8fd8ef';
  ctx.beginPath(); ctx.arc(view.w - 268, 44, 24, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(32,48,58,0.35)';
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(view.w - 268 + Math.cos(sunAngle) * 14, 44 + Math.sin(sunAngle) * 14, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#20303a';
  ctx.font = '700 11px system-ui, sans-serif';
  const phaseName = dayPhase < 0.08 ? 'DAWN' : dayPhase < 0.42 ? 'DAY'
    : dayPhase < 0.6 ? 'DUSK' : 'NIGHT';
  ctx.fillText(phaseName, view.w - 268, 82);

  // Controls bar, bottom.
  panel(ctx, 18, view.h - 58, 706, 42, 14);
  ctx.fillStyle = COLORS.ink;
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('WASD / arrows — move    Shift — sprint    E — talk / kindle    F — glider-cart    M — map', 36, view.h - 31);

  if (state.prompt) {
    ctx.font = '900 19px system-ui, sans-serif';
    const w = ctx.measureText(state.prompt).width + 44;
    panel(ctx, view.w / 2 - w / 2, view.h - 118, w, 44, 22);
    ctx.fillStyle = COLORS.ink;
    ctx.textAlign = 'center';
    ctx.fillText(state.prompt, view.w / 2, view.h - 89);
  }

  if (toast && toastAge < 4.2) {
    const alpha = toastAge > 3.4 ? 1 - (toastAge - 3.4) / 0.8 : 1;
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.font = '900 24px system-ui, sans-serif';
    const w = ctx.measureText(toast).width + 56;
    panel(ctx, view.w / 2 - w / 2, 118, w, 52, 26);
    ctx.fillStyle = COLORS.ink;
    ctx.textAlign = 'center';
    ctx.fillText(toast, view.w / 2, 152);
    ctx.restore();
  }
}

function drawWorldOnMap(ctx, world, rect) {
  const sx = rect.w / WORLD_W, sy = rect.h / WORLD_H;
  for (let y = 0; y < WORLD_H; y++) {
    for (let x = 0; x < WORLD_W; x++) {
      ctx.fillStyle = MAP_COLORS[world.tiles[y][x]];
      ctx.fillRect(rect.x + x * sx, rect.y + y * sy, sx + 0.6, sy + 0.6);
    }
  }
  return { sx, sy };
}

export function drawMinimap(ctx, view, world, state) {
  const rect = { x: view.w - 232, y: 16, w: 214, h: 157 };
  panel(ctx, rect.x - 8, rect.y - 8, rect.w + 16, rect.h + 16, 16);
  const { sx, sy } = drawWorldOnMap(ctx, world, rect);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 10);
  ctx.clip();
  if (state.target) {
    ctx.strokeStyle = '#ff5964';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(rect.x + state.player.x * sx, rect.y + state.player.y * sy);
    ctx.lineTo(rect.x + state.target.x * sx, rect.y + state.target.y * sy);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
  for (const place of LANDMARKS) {
    const px = rect.x + place.x * sx, py = rect.y + place.y * sy;
    ctx.fillStyle = state.kindled.has(place.id) ? '#ffd166' : '#ffffff';
    ctx.strokeStyle = '#20303a';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(px, py, 4.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  const px = rect.x + state.player.x * sx, py = rect.y + state.player.y * sy;
  ctx.fillStyle = '#ff5964';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#20303a';
  ctx.font = '900 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,243,214,0.9)';
  ctx.beginPath();
  ctx.roundRect(rect.x + 2, rect.y + rect.h - 22, 62, 19, 9);
  ctx.fill();
  ctx.fillStyle = '#20303a';
  ctx.fillText('MAP · M', rect.x + 9, rect.y + rect.h - 8);
}

export function drawBigMap(ctx, view, world, state) {
  ctx.fillStyle = 'rgba(16,30,42,0.72)';
  ctx.fillRect(0, 0, view.w, view.h);
  const rect = { x: 90, y: 74, w: view.w - 180, h: view.h - 190 };
  panel(ctx, rect.x - 22, rect.y - 52, rect.w + 44, rect.h + 118, 22);
  ctx.fillStyle = COLORS.ink;
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🗺  Map of Lantern Vale', rect.x, rect.y - 16);
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillStyle = '#5a6b74';
  ctx.fillText('Red route · gold = kindled · M closes', rect.x + 452, rect.y - 16);
  const { sx, sy } = drawWorldOnMap(ctx, world, rect);
  ctx.strokeStyle = 'rgba(32,48,58,0.4)';
  ctx.lineWidth = 2;
  ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
  if (state.target) {
    ctx.strokeStyle = '#ff5964';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.lineDashOffset = -state.time * 30;
    ctx.beginPath();
    ctx.moveTo(rect.x + state.player.x * sx, rect.y + state.player.y * sy);
    ctx.quadraticCurveTo(
      rect.x + ((state.player.x + state.target.x) / 2) * sx,
      rect.y + ((state.player.y + state.target.y) / 2 - 6) * sy,
      rect.x + state.target.x * sx, rect.y + state.target.y * sy);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const place of LANDMARKS) {
    const px = rect.x + place.x * sx, py = rect.y + place.y * sy;
    const isTarget = state.target?.id === place.id;
    ctx.fillStyle = state.kindled.has(place.id) ? '#ffd166' : '#ffffff';
    ctx.strokeStyle = isTarget ? '#ff5964' : '#20303a';
    ctx.lineWidth = isTarget ? 3.4 : 2;
    ctx.beginPath(); ctx.arc(px, py, isTarget ? 11 : 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.font = '15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#20303a';
    ctx.fillText(place.icon, px, py + 5);
    ctx.font = '800 15px system-ui, sans-serif';
    const labelW = ctx.measureText(place.name).width + 12;
    ctx.fillStyle = 'rgba(255,243,214,0.9)';
    ctx.beginPath();
    ctx.roundRect(px - labelW / 2, py + 12, labelW, 21, 10);
    ctx.fill();
    ctx.fillStyle = '#20303a';
    ctx.fillText(place.name, px, py + 27);
  }
  for (const star of world.stars) {
    if (star.taken) continue;
    ctx.fillStyle = '#e0a800';
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★', rect.x + star.x * sx, rect.y + star.y * sy + 5);
  }
  const px = rect.x + state.player.x * sx, py = rect.y + state.player.y * sy;
  ctx.fillStyle = '#ff5964';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(px, py, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.font = '900 15px system-ui, sans-serif';
  ctx.fillStyle = '#ff5964';
  ctx.fillText('YOU', px - 30, py - 14);
  ctx.fillStyle = '#5a6b74';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Roads are pale · bridges cross the river · the glider-cart sails the bay and rolls the roads', rect.x, rect.y + rect.h + 38);
}

export function drawDialogue(ctx, view, npc, lineIndex) {
  const w = Math.min(760, view.w - 80), x = (view.w - w) / 2, y = view.h - 196;
  panel(ctx, x, y, w, 128, 18);
  ctx.fillStyle = npc.coat;
  ctx.beginPath(); ctx.arc(x + 52, y + 52, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd9b3';
  ctx.beginPath(); ctx.arc(x + 52, y + 44, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = npc.hair;
  ctx.beginPath(); ctx.arc(x + 52, y + 37, 19.5, Math.PI, 0); ctx.fill();
  ctx.fillStyle = COLORS.ink;
  ctx.font = '900 22px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${npc.name} · ${npc.role}`, x + 100, y + 42);
  ctx.font = '600 20px system-ui, sans-serif';
  wrapText(ctx, npc.lines[lineIndex], x + 100, y + 76, w - 130, 27);
  ctx.fillStyle = '#5a6b74';
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.fillText('E — continue', x + w - 110, y + 112);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '', cy = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else line = trial;
  }
  if (line) ctx.fillText(line, x, cy);
}

export function drawTitle(ctx, view, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, view.h);
  grad.addColorStop(0, 'rgba(16,42,74,0.30)');
  grad.addColorStop(0.55, 'rgba(16,42,74,0.06)');
  grad.addColorStop(1, 'rgba(16,42,74,0.42)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, view.w, view.h);
  ctx.textAlign = 'center';
  ctx.font = '900 92px Georgia, serif';
  ctx.fillStyle = 'rgba(32,48,58,0.45)';
  ctx.fillText('LANTERN VALE', view.w / 2 + 4, 154);
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('LANTERN VALE', view.w / 2, 150);
  ctx.font = 'italic 700 27px Georgia, serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText('— an open-world lantern adventure —', view.w / 2, 196);
  const w = 620, x = view.w / 2 - w / 2, y = view.h - 252;
  panel(ctx, x, y, w, 196, 22);
  ctx.fillStyle = COLORS.ink;
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillText('Cross the vale on foot or by glider-cart. Kindle six landmarks,', view.w / 2, y + 44);
  ctx.fillText('follow the red route, collect 12 stars, and light the night.', view.w / 2, y + 74);
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.fillStyle = '#5a6b74';
  ctx.fillText('WASD move · Shift sprint · E talk / kindle · F ride · M map', view.w / 2, y + 108);
  const pulse = 1 + Math.sin(time * 3.4) * 0.03;
  ctx.save();
  ctx.translate(view.w / 2, y + 152);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = COLORS.coral;
  ctx.beginPath();
  ctx.roundRect(-130, -27, 260, 54, 27);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.fillText('▶  START  (Enter)', 0, 8);
  ctx.restore();
}

export function drawVictory(ctx, view, state) {
  ctx.fillStyle = 'rgba(16,30,42,0.55)';
  ctx.fillRect(0, 0, view.w, view.h);
  const w = 640, x = view.w / 2 - w / 2, y = view.h / 2 - 170;
  panel(ctx, x, y, w, 340, 24);
  ctx.textAlign = 'center';
  ctx.font = '64px system-ui, sans-serif';
  ctx.fillText('🏮', view.w / 2, y + 86);
  ctx.fillStyle = COLORS.ink;
  ctx.font = '900 40px Georgia, serif';
  ctx.fillText('The Vale Is Lit!', view.w / 2, y + 140);
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillStyle = '#5a6b74';
  ctx.fillText(`Stars found ${state.player.stars}/12 · distance travelled ${Math.round(state.player.distanceWalked * 12)} m`, view.w / 2, y + 182);
  ctx.fillText('Every landmark shines from Frostcap to the lighthouse.', view.w / 2, y + 212);
  ctx.fillStyle = COLORS.coral;
  ctx.beginPath();
  ctx.roundRect(view.w / 2 - 150, y + 238, 300, 54, 27);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 21px system-ui, sans-serif';
  ctx.fillText('Keep exploring  (Enter)', view.w / 2, y + 272);
}
