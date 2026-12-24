// Lantern Vale — drawing the vale: terrain, landmarks, people, weather.
// Everything is painted with canvas shapes; the game ships no image files.

import { TILE, WORLD_W, WORLD_H, LANDMARKS } from './config.js';

const TILE_COLORS = {
  deep: '#1d6f9f', water: '#35a7d9', sand: '#f2d492', grass: '#79c25f',
  meadow: '#93d36b', forest: '#4e9a51', rock: '#8d99ae', snow: '#f4f8fb',
  road: '#e3c08d', bridge: '#b08968', plaza: '#e8dcc3', dune: '#eec27f',
};

export function drawTerrain(ctx, world, cam, view, time) {
  const x0 = Math.max(0, Math.floor(cam.x / TILE) - 1);
  const y0 = Math.max(0, Math.floor(cam.y / TILE) - 1);
  const x1 = Math.min(WORLD_W - 1, x0 + Math.ceil(view.w / TILE) + 2);
  const y1 = Math.min(WORLD_H - 1, y0 + Math.ceil(view.h / TILE) + 2);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const kind = world.tiles[y][x];
      const px = x * TILE - cam.x, py = y * TILE - cam.y;
      ctx.fillStyle = TILE_COLORS[kind];
      ctx.fillRect(px, py, TILE + 1, TILE + 1);
      const seed = ((x * 73856093) ^ (y * 19349663)) % 97;
      // Gentle checker shading keeps big fields from reading as flat colour.
      if ((x + y) % 2 === 0 && kind !== 'water' && kind !== 'deep') {
        ctx.fillStyle = 'rgba(255,255,255,0.055)';
        ctx.fillRect(px, py, TILE + 1, TILE + 1);
      }
      if (seed % 5 === 0 && (kind === 'grass' || kind === 'meadow')) {
        ctx.strokeStyle = 'rgba(46,110,52,0.5)';
        ctx.lineWidth = 2;
        for (let blade = 0; blade < 3; blade++) {
          const bx = px + 8 + blade * 9 + (seed % 5);
          ctx.beginPath();
          ctx.moveTo(bx, py + 30);
          ctx.quadraticCurveTo(bx + 2, py + 20, bx + 5, py + 15);
          ctx.stroke();
        }
      }
      if (kind === 'grass' || kind === 'meadow' || kind === 'forest') {
        ctx.fillStyle = 'rgba(255,255,255,0.10)';
        if (seed % 3 === 0) ctx.fillRect(px + (seed % 24), py + (seed % 29), 7, 3);
        ctx.fillStyle = 'rgba(30,90,40,0.18)';
        if (seed % 4 === 0) ctx.fillRect(px + (seed % 30), py + (seed % 26), 4, 6);
      } else if (kind === 'water' || kind === 'deep') {
        ctx.strokeStyle = 'rgba(255,255,255,0.35)';
        ctx.lineWidth = 2;
        const wave = Math.sin(time * 1.6 + x * 0.7 + y) * 3;
        ctx.beginPath();
        ctx.moveTo(px + 6, py + 14 + wave);
        ctx.quadraticCurveTo(px + 20, py + 8 + wave, px + 34, py + 14 + wave);
        ctx.stroke();
      } else if (kind === 'road' || kind === 'plaza') {
        ctx.fillStyle = 'rgba(120,85,45,0.20)';
        if (seed % 2 === 0) ctx.fillRect(px + (seed % 26), py + (seed % 30), 6, 4);
      } else if (kind === 'bridge') {
        ctx.fillStyle = 'rgba(80,50,25,0.45)';
        for (let i = 0; i < 4; i++) ctx.fillRect(px, py + i * 10, TILE, 3);
      } else if (kind === 'snow') {
        ctx.fillStyle = 'rgba(160,200,230,0.35)';
        if (seed % 3 === 0) ctx.fillRect(px + (seed % 24), py + (seed % 28), 10, 4);
      } else if (kind === 'dune' || kind === 'sand') {
        ctx.strokeStyle = 'rgba(180,130,60,0.35)';
        ctx.beginPath();
        ctx.moveTo(px + 4, py + 26);
        ctx.quadraticCurveTo(px + 20, py + 18, px + 36, py + 26);
        ctx.stroke();
      }
    }
  }
}

function shadow(ctx, x, y, rx, ry) {
  ctx.fillStyle = 'rgba(20,40,30,0.22)';
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawProp(ctx, prop, cam, time) {
  const x = prop.x * TILE - cam.x, y = prop.y * TILE - cam.y, s = prop.s;
  if (prop.type === 'pine') {
    shadow(ctx, x, y + 4, 16 * s, 6 * s);
    ctx.fillStyle = '#7a4a2b';
    ctx.fillRect(x - 3 * s, y - 8 * s, 6 * s, 12 * s);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = ['#2d6a4f', '#35855f', '#40916c'][i];
      const w = (30 - i * 7) * s, top = y - (16 + i * 15) * s;
      ctx.beginPath();
      ctx.moveTo(x - w / 2, top + 18 * s);
      ctx.lineTo(x, top);
      ctx.lineTo(x + w / 2, top + 18 * s);
      ctx.closePath();
      ctx.fill();
    }
  } else if (prop.type === 'tree') {
    shadow(ctx, x, y + 4, 18 * s, 7 * s);
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(x - 3 * s, y - 14 * s, 7 * s, 18 * s);
    ctx.fillStyle = '#3f9d4e';
    for (const [dx, dy, r] of [[-11, -22, 15], [11, -22, 15], [0, -34, 18]]) {
      ctx.beginPath();
      ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ff8fa3';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(x + Math.sin(i * 2.4) * 14 * s, y - (24 + (i % 3) * 7) * s, 3 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (prop.type === 'flowers') {
    const petals = ['#ff8fa3', '#ffd166', '#c77dff', '#ffffff'][prop.hue];
    for (let i = 0; i < 6; i++) {
      const fx = x + Math.sin(i * 2.1) * 12 * s, fy = y + Math.cos(i * 1.7) * 8 * s;
      ctx.fillStyle = petals;
      ctx.beginPath(); ctx.arc(fx, fy, 3.4 * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffb703';
      ctx.beginPath(); ctx.arc(fx, fy, 1.5 * s, 0, Math.PI * 2); ctx.fill();
    }
  } else if (prop.type === 'boulder') {
    shadow(ctx, x, y + 5, 17 * s, 7 * s);
    ctx.fillStyle = '#9aa7b8';
    ctx.beginPath();
    ctx.moveTo(x - 16 * s, y + 4 * s);
    ctx.lineTo(x - 8 * s, y - 14 * s);
    ctx.lineTo(x + 7 * s, y - 18 * s);
    ctx.lineTo(x + 16 * s, y + 4 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.moveTo(x - 8 * s, y - 14 * s);
    ctx.lineTo(x + 7 * s, y - 18 * s);
    ctx.lineTo(x + 2 * s, y - 6 * s);
    ctx.closePath(); ctx.fill();
  } else if (prop.type === 'palm') {
    shadow(ctx, x, y + 4, 15 * s, 6 * s);
    ctx.strokeStyle = '#a9743f';
    ctx.lineWidth = 5 * s;
    ctx.beginPath();
    ctx.moveTo(x, y + 4);
    ctx.quadraticCurveTo(x + 6 * s, y - 18 * s, x + 12 * s, y - 32 * s);
    ctx.stroke();
    ctx.strokeStyle = '#2fa84f';
    ctx.lineWidth = 4 * s;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.sin(time + x) * 0.05;
      ctx.beginPath();
      ctx.moveTo(x + 12 * s, y - 32 * s);
      ctx.quadraticCurveTo(
        x + 12 * s + Math.cos(a) * 16 * s, y - 32 * s + Math.sin(a) * 8 * s - 6 * s,
        x + 12 * s + Math.cos(a) * 26 * s, y - 32 * s + Math.sin(a) * 14 * s + 6 * s);
      ctx.stroke();
    }
  } else if (prop.type === 'cactus') {
    shadow(ctx, x, y + 4, 12 * s, 5 * s);
    ctx.fillStyle = '#3a9d6e';
    ctx.fillRect(x - 5 * s, y - 30 * s, 10 * s, 34 * s);
    ctx.fillRect(x - 14 * s, y - 20 * s, 6 * s, 12 * s);
    ctx.fillRect(x + 8 * s, y - 24 * s, 6 * s, 14 * s);
    ctx.fillStyle = '#ff8fa3';
    ctx.beginPath(); ctx.arc(x, y - 32 * s, 4 * s, 0, Math.PI * 2); ctx.fill();
  } else if (prop.type === 'mushroom') {
    ctx.fillStyle = '#fff3d6';
    ctx.fillRect(x - 3, y - 8, 6, 9);
    ctx.fillStyle = '#e63946';
    ctx.beginPath(); ctx.arc(x, y - 8, 9, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(x - 3, y - 12, 2, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawHouse(ctx, house, cam, night) {
  const x = house.x * TILE - cam.x, y = house.y * TILE - cam.y;
  shadow(ctx, x, y + 16, 34, 10);
  ctx.fillStyle = '#fff6e3';
  ctx.fillRect(x - 26, y - 22, 52, 38);
  ctx.fillStyle = house.roof;
  ctx.beginPath();
  ctx.moveTo(x - 34, y - 20);
  ctx.lineTo(x, y - 50);
  ctx.lineTo(x + 34, y - 20);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  ctx.beginPath();
  ctx.moveTo(x, y - 50); ctx.lineTo(x + 34, y - 20); ctx.lineTo(x, y - 20);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(x - 7, y - 6, 14, 22);
  ctx.fillStyle = night > 0.35 ? '#ffd166' : '#bfe7f5';
  ctx.fillRect(x - 20, y - 12, 11, 11);
  ctx.fillRect(x + 10, y - 12, 11, 11);
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 20, y - 12, 11, 11);
  ctx.strokeRect(x + 10, y - 12, 11, 11);
}

function label(ctx, text, x, y) {
  ctx.font = '700 15px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 18;
  ctx.fillStyle = 'rgba(255,243,214,0.92)';
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - 13, w, 24, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(32,48,58,0.35)';
  ctx.stroke();
  ctx.fillStyle = '#20303a';
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y + 4);
}

export function drawLandmark(ctx, place, cam, time, kindled, night) {
  const x = place.x * TILE - cam.x, y = place.y * TILE - cam.y;
  if (x < -260 || y < -320 || x > ctx.canvas.width + 260 || y > ctx.canvas.height + 260) return;

  if (place.kind === 'windmill') {
    shadow(ctx, x, y + 34, 46, 13);
    ctx.fillStyle = '#f7ead2';
    ctx.beginPath();
    ctx.moveTo(x - 30, y + 34); ctx.lineTo(x - 17, y - 74);
    ctx.lineTo(x + 17, y - 74); ctx.lineTo(x + 30, y + 34);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c94f6d';
    ctx.beginPath();
    ctx.moveTo(x - 24, y - 72); ctx.lineTo(x, y - 104); ctx.lineTo(x + 24, y - 72);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(x - 9, y + 6, 18, 28);
    ctx.fillStyle = night > 0.35 ? '#ffd166' : '#bfe7f5';
    ctx.fillRect(x - 7, y - 52, 14, 16);
    const spin = time * 0.55;
    ctx.save();
    ctx.translate(x, y - 66);
    ctx.rotate(spin);
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = '#fff6e3';
      ctx.fillRect(4, -9, 58, 18);
      ctx.strokeStyle = '#8a5a33';
      ctx.strokeRect(4, -9, 58, 18);
    }
    ctx.restore();
    ctx.fillStyle = '#20303a';
    ctx.beginPath(); ctx.arc(x, y - 66, 7, 0, Math.PI * 2); ctx.fill();
  } else if (place.kind === 'lighthouse') {
    shadow(ctx, x, y + 40, 44, 12);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#ffffff' : '#e63946';
      const w = 42 - i * 4;
      ctx.fillRect(x - w / 2, y + 36 - (i + 1) * 26, w, 26);
    }
    ctx.fillStyle = '#20303a';
    ctx.fillRect(x - 17, y - 112, 34, 20);
    ctx.fillStyle = kindled ? '#ffd166' : '#9fb6c3';
    ctx.fillRect(x - 11, y - 108, 22, 13);
    ctx.beginPath();
    ctx.moveTo(x - 22, y - 112); ctx.lineTo(x, y - 134); ctx.lineTo(x + 22, y - 112);
    ctx.closePath(); ctx.fillStyle = '#20303a'; ctx.fill();
    if (kindled) {
      const beam = Math.sin(time * 0.7) * 0.55;
      const grad = ctx.createLinearGradient(x, y - 102, x + Math.cos(beam) * 330, y - 102 + Math.sin(beam) * 120);
      grad.addColorStop(0, 'rgba(255,209,102,0.55)');
      grad.addColorStop(1, 'rgba(255,209,102,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x, y - 102);
      ctx.lineTo(x + Math.cos(beam - 0.13) * 340, y - 102 + Math.sin(beam - 0.13) * 340);
      ctx.lineTo(x + Math.cos(beam + 0.13) * 340, y - 102 + Math.sin(beam + 0.13) * 340);
      ctx.closePath(); ctx.fill();
    }
  } else if (place.kind === 'castle') {
    shadow(ctx, x, y + 42, 86, 16);
    ctx.fillStyle = '#b8c4d4';
    ctx.fillRect(x - 62, y - 46, 124, 86);
    for (const dx of [-62, 30]) {
      ctx.fillRect(x + dx, y - 96, 34, 136);
      ctx.fillStyle = '#5b7fa6';
      ctx.beginPath();
      ctx.moveTo(x + dx - 5, y - 94);
      ctx.lineTo(x + dx + 17, y - 132);
      ctx.lineTo(x + dx + 39, y - 94);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#b8c4d4';
    }
    ctx.fillStyle = '#8d99ae';
    for (let i = 0; i < 6; i++) ctx.fillRect(x - 58 + i * 21, y - 60, 13, 16);
    ctx.fillStyle = '#4a3728';
    ctx.beginPath();
    ctx.arc(x, y + 40, 19, Math.PI, 0);
    ctx.fillRect(x - 19, y + 20, 38, 20);
    ctx.fill();
    ctx.fillStyle = night > 0.35 ? '#ffd166' : '#33546d';
    for (const dx of [-45, 47]) ctx.fillRect(x + dx - 6, y - 76, 12, 18);
    ctx.strokeStyle = '#e63946';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y - 60); ctx.lineTo(x, y - 96); ctx.stroke();
    ctx.fillStyle = '#e63946';
    const flutter = Math.sin(time * 4) * 4;
    ctx.beginPath();
    ctx.moveTo(x, y - 96); ctx.lineTo(x + 34, y - 88 + flutter); ctx.lineTo(x, y - 78);
    ctx.closePath(); ctx.fill();
  } else if (place.kind === 'shrine') {
    shadow(ctx, x, y + 36, 70, 14);
    ctx.fillStyle = '#d9c7a7';
    ctx.fillRect(x - 64, y + 22, 128, 16);
    ctx.fillRect(x - 48, y + 6, 96, 16);
    for (const dx of [-44, 44]) {
      ctx.fillStyle = '#c94f6d';
      ctx.fillRect(x + dx - 7, y - 78, 14, 86);
    }
    ctx.fillStyle = '#a4133c';
    ctx.beginPath();
    ctx.moveTo(x - 78, y - 74);
    ctx.quadraticCurveTo(x, y - 104, x + 78, y - 74);
    ctx.lineTo(x + 62, y - 60);
    ctx.quadraticCurveTo(x, y - 84, x - 62, y - 60);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(x, y - 34, 15 + Math.sin(time * 3) * 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath(); ctx.arc(x, y - 34, 8, 0, Math.PI * 2); ctx.fill();
  } else if (place.kind === 'peak') {
    shadow(ctx, x, y + 52, 110, 18);
    ctx.fillStyle = '#7d8ca3';
    ctx.beginPath();
    ctx.moveTo(x - 118, y + 54); ctx.lineTo(x, y - 138); ctx.lineTo(x + 118, y + 54);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#98a8bf';
    ctx.beginPath();
    ctx.moveTo(x, y - 138); ctx.lineTo(x + 118, y + 54); ctx.lineTo(x + 12, y + 54);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(x - 38, y - 76); ctx.lineTo(x, y - 138); ctx.lineTo(x + 38, y - 76);
    ctx.lineTo(x + 18, y - 88); ctx.lineTo(x, y - 72); ctx.lineTo(x - 18, y - 88);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#e63946';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y - 138); ctx.lineTo(x, y - 168); ctx.stroke();
    ctx.fillStyle = kindled ? '#ffd166' : '#e63946';
    ctx.beginPath();
    ctx.moveTo(x, y - 168); ctx.lineTo(x + 30, y - 160); ctx.lineTo(x, y - 150);
    ctx.closePath(); ctx.fill();
  } else if (place.kind === 'falls') {
    ctx.fillStyle = '#8d99ae';
    ctx.beginPath();
    ctx.moveTo(x - 76, y + 30); ctx.lineTo(x - 52, y - 92);
    ctx.lineTo(x + 52, y - 92); ctx.lineTo(x + 76, y + 30);
    ctx.closePath(); ctx.fill();
    const grad = ctx.createLinearGradient(0, y - 92, 0, y + 34);
    grad.addColorStop(0, '#caf0f8');
    grad.addColorStop(1, '#48cae4');
    ctx.fillStyle = grad;
    ctx.fillRect(x - 24, y - 92, 48, 124);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const fx = x - 16 + i * 11;
      ctx.beginPath();
      ctx.moveTo(fx, y - 88);
      ctx.lineTo(fx + Math.sin(time * 5 + i) * 3, y + 28);
      ctx.stroke();
    }
    for (const [color, r] of [['#ef476f', 62], ['#ffd166', 52], ['#06d6a0', 42]]) {
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(x, y + 34, r, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(x - 30 + i * 10, y + 36 + Math.sin(time * 4 + i) * 3, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (place.kind === 'village' || place.kind === 'harbor') {
    // A well / fountain heart for the settlement.
    shadow(ctx, x, y + 18, 34, 10);
    ctx.fillStyle = '#b08968';
    ctx.beginPath(); ctx.ellipse(x, y + 8, 30, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#48cae4';
    ctx.beginPath(); ctx.ellipse(x, y + 4, 23, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y + 2);
    ctx.quadraticCurveTo(x - 8, y - 26 - Math.sin(time * 3) * 3, x - 14, y + 2);
    ctx.moveTo(x, y + 2);
    ctx.quadraticCurveTo(x + 8, y - 26 - Math.cos(time * 3) * 3, x + 14, y + 2);
    ctx.stroke();
    if (place.kind === 'harbor') {
      for (const dx of [-92, 88]) {
        const bx = x + dx, by = y + 54 + Math.sin(time * 1.4 + dx) * 4;
        ctx.fillStyle = '#8a5a33';
        ctx.beginPath();
        ctx.moveTo(bx - 34, by); ctx.lineTo(bx + 34, by);
        ctx.lineTo(bx + 22, by + 16); ctx.lineTo(bx - 22, by + 16);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#5b3a29';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by - 58); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(bx + 3, by - 56); ctx.lineTo(bx + 3, by - 6); ctx.lineTo(bx + 30, by - 6);
        ctx.closePath(); ctx.fill();
      }
    }
  } else if (place.kind === 'forest') {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      drawProp(ctx, { type: 'pine', x: place.x + Math.cos(a) * 2.6, y: place.y + Math.sin(a) * 2.2, s: 1.25 }, cam, time);
    }
    ctx.fillStyle = '#ffe66d';
    for (let i = 0; i < 14; i++) {
      const fx = x + Math.sin(time * 0.9 + i * 2.3) * 74;
      const fy = y - 18 + Math.cos(time * 1.2 + i * 1.7) * 34;
      ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(time * 2 + i));
      ctx.beginPath(); ctx.arc(fx, fy, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (place.kind === 'dunes') {
    ctx.strokeStyle = 'rgba(180,130,60,0.7)';
    ctx.lineWidth = 5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(x - 90, y + 28 - i * 26);
      ctx.quadraticCurveTo(x, y - 18 - i * 26, x + 90, y + 28 - i * 26);
      ctx.stroke();
    }
    drawProp(ctx, { type: 'cactus', x: place.x - 1.6, y: place.y + 0.6, s: 1.3 }, cam, time);
    drawProp(ctx, { type: 'cactus', x: place.x + 1.8, y: place.y + 1, s: 1 }, cam, time);
  }

  if (kindled) {
    const glow = ctx.createRadialGradient(x, y - 26, 4, x, y - 26, 92);
    glow.addColorStop(0, 'rgba(255,209,102,0.5)');
    glow.addColorStop(1, 'rgba(255,209,102,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y - 26, 92, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(x, y - 26 + Math.sin(time * 2.4) * 3, 7, 0, Math.PI * 2); ctx.fill();
  }
  label(ctx, `${place.icon} ${place.name}`, x, y + 62);
}

export function drawPerson(ctx, person, cam, time, options = {}) {
  const x = person.x * TILE - cam.x, y = person.y * TILE - cam.y;
  ctx.save();
  ctx.translate(x, y + 16);
  ctx.scale(1.32, 1.32);
  ctx.translate(-x, -(y + 16));
  const moving = person.moving;
  const step = moving ? Math.sin(time * 11) * 6 : 0;
  const bob = moving ? Math.abs(Math.sin(time * 11)) * 3 : Math.sin(time * 2 + x) * 1.2;
  shadow(ctx, x, y + 16, 17, 6);
  // Legs and boots.
  ctx.strokeStyle = '#33546d';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 5, y + 2 - bob);
  ctx.lineTo(x - 6 + step, y + 15);
  ctx.moveTo(x + 5, y + 2 - bob);
  ctx.lineTo(x + 6 - step, y + 15);
  ctx.stroke();
  // Coat with a belt.
  ctx.fillStyle = person.coat;
  ctx.beginPath();
  ctx.roundRect(x - 13, y - 24 - bob, 26, 30, 9);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(x - 13, y - 4 - bob, 26, 5);
  // Arms swing against the stride.
  ctx.strokeStyle = person.coat;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 18 - bob);
  ctx.lineTo(x - 17 - step * 0.7, y - 2 - bob);
  ctx.moveTo(x + 12, y - 18 - bob);
  ctx.lineTo(x + 17 + step * 0.7, y - 2 - bob);
  ctx.stroke();
  // Head, hair and a friendly face.
  ctx.fillStyle = '#ffd9b3';
  ctx.beginPath(); ctx.arc(x, y - 36 - bob, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = person.hair;
  ctx.beginPath(); ctx.arc(x, y - 41 - bob, 13.5, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.fillRect(x - 13.5, y - 42 - bob, 5, 15);
  ctx.fillRect(x + 8.5, y - 42 - bob, 5, 15);
  const look = (person.facing ?? 1) * 3;
  ctx.fillStyle = '#20303a';
  ctx.beginPath(); ctx.arc(x - 4.5 + look, y - 35 - bob, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 4.5 + look, y - 35 - bob, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b5654d';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x + look, y - 30 - bob, 4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  if (options.hat) {
    ctx.fillStyle = '#ffc857';
    ctx.beginPath(); ctx.ellipse(x, y - 47 - bob, 19, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y - 47 - bob, 11, Math.PI, 0); ctx.fill();
  }
  if (options.lantern) {
    const lx = x + 22, ly = y - 6 - bob + Math.sin(time * 3) * 2;
    const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 54);
    glow.addColorStop(0, 'rgba(255,209,102,0.65)');
    glow.addColorStop(1, 'rgba(255,209,102,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(lx, ly, 54, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#20303a';
    ctx.fillRect(lx - 6, ly - 9, 12, 17);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(lx - 4, ly - 6, 8, 11);
  }
  if (options.name) label(ctx, options.name, x, y - 66 - bob);
  ctx.restore();
}

export function drawVehicle(ctx, vehicle, cam, time, occupied) {
  const x = vehicle.x * TILE - cam.x, y = vehicle.y * TILE - cam.y;
  const bob = Math.sin(time * 2.2) * 2.5;
  shadow(ctx, x, y + 20, 40, 10);
  // Hull that rolls on land and sails on water.
  ctx.fillStyle = '#c94f6d';
  ctx.beginPath();
  ctx.moveTo(x - 42, y + 6 + bob);
  ctx.quadraticCurveTo(x, y + 30 + bob, x + 44, y + 2 + bob);
  ctx.lineTo(x + 34, y - 8 + bob);
  ctx.lineTo(x - 32, y - 8 + bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(x - 34, y - 13 + bob, 68, 7);
  for (const dx of [-24, 24]) {
    ctx.fillStyle = '#20303a';
    ctx.beginPath(); ctx.arc(x + dx, y + 18 + bob, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(x + dx, y + 18 + bob, 4, 0, Math.PI * 2); ctx.fill();
  }
  // Glider sail.
  ctx.strokeStyle = '#5b3a29';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - 4, y - 10 + bob); ctx.lineTo(x - 4, y - 74 + bob); ctx.stroke();
  const billow = Math.sin(time * 3.4) * 5;
  ctx.fillStyle = '#fff6e3';
  ctx.beginPath();
  ctx.moveTo(x, y - 72 + bob);
  ctx.quadraticCurveTo(x + 34 + billow, y - 46 + bob, x + 30, y - 14 + bob);
  ctx.lineTo(x, y - 14 + bob);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#e0cfa8';
  ctx.stroke();
  ctx.fillStyle = '#ff7a66';
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 74 + bob);
  ctx.lineTo(x - 30, y - 66 + bob + Math.sin(time * 5) * 3);
  ctx.lineTo(x - 4, y - 58 + bob);
  ctx.closePath(); ctx.fill();
  if (!occupied) label(ctx, 'F — ride the glider-cart', x, y - 92 + bob);
}

export function drawStar(ctx, star, cam, time) {
  if (star.taken) return;
  const x = star.x * TILE - cam.x, y = star.y * TILE - cam.y + Math.sin(time * 2.6 + star.id) * 5;
  const glow = ctx.createRadialGradient(x, y, 2, x, y, 34);
  glow.addColorStop(0, 'rgba(255,230,109,0.8)');
  glow.addColorStop(1, 'rgba(255,230,109,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe66d';
  ctx.strokeStyle = '#e0a800';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 8 : 17;
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2 + Math.sin(time * 1.8 + star.id) * 0.16;
    const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
}

export function drawBrazier(ctx, brazier, cam, time) {
  const x = brazier.x * TILE - cam.x, y = brazier.y * TILE - cam.y;
  shadow(ctx, x, y + 12, 18, 6);
  ctx.fillStyle = '#5b3a29';
  ctx.fillRect(x - 4, y - 4, 8, 16);
  ctx.fillStyle = '#8d99ae';
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 12); ctx.lineTo(x + 16, y - 12);
  ctx.lineTo(x + 9, y + 1); ctx.lineTo(x - 9, y + 1);
  ctx.closePath(); ctx.fill();
  if (brazier.lit) {
    for (const [color, r, dy] of [['#ff7a66', 13, -18], ['#ffd166', 9, -24], ['#fff3d6', 5, -29]]) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(x + Math.sin(time * 7 + dy) * 2, y + dy, r * 0.62, r, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawRoute(ctx, from, to, cam, time) {
  const ax = from.x * TILE - cam.x, ay = from.y * TILE - cam.y;
  const bx = to.x * TILE - cam.x, by = to.y * TILE - cam.y;
  const mx = (ax + bx) / 2, my = (ay + by) / 2 - 60;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 7;
  ctx.setLineDash([2, 16]);
  ctx.lineCap = 'round';
  ctx.lineDashOffset = -time * 34;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.quadraticCurveTo(mx, my, bx, by);
  ctx.stroke();
  ctx.strokeStyle = '#ff5964';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.quadraticCurveTo(mx, my, bx, by);
  ctx.stroke();
  ctx.restore();
  // A bobbing marker over the destination.
  const bob = Math.sin(time * 3.2) * 6;
  ctx.fillStyle = '#ff5964';
  ctx.beginPath();
  ctx.moveTo(bx, by - 64 + bob);
  ctx.lineTo(bx - 13, by - 92 + bob);
  ctx.lineTo(bx + 13, by - 92 + bob);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(bx, by - 92 + bob, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '900 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', bx, by - 86 + bob);
}

export function drawSkyTint(ctx, view, dayPhase, time) {
  // dayPhase: 0 dawn, 0.25 noon, 0.5 dusk, 0.75 midnight.
  const darkness = Math.max(0, Math.sin((dayPhase - 0.5) * Math.PI * 2)) * 0.44;
  if (darkness > 0.01) {
    ctx.fillStyle = `rgba(18,28,74,${darkness.toFixed(3)})`;
    ctx.fillRect(0, 0, view.w, view.h);
  }
  const dusk = Math.exp(-Math.pow((dayPhase - 0.5) * 7, 2)) +
               Math.exp(-Math.pow(dayPhase * 7, 2));
  if (dusk > 0.03) {
    ctx.fillStyle = `rgba(255,122,80,${(dusk * 0.16).toFixed(3)})`;
    ctx.fillRect(0, 0, view.w, view.h);
  }
  if (darkness > 0.22) {
    // Aurora ribbons and stars over the night vale.
    for (let band = 0; band < 3; band++) {
      ctx.strokeStyle = ['rgba(80,255,190,0.30)', 'rgba(120,200,255,0.24)', 'rgba(200,140,255,0.20)'][band];
      ctx.lineWidth = 26 - band * 6;
      ctx.beginPath();
      for (let x = -40; x <= view.w + 40; x += 40) {
        const y = 96 + band * 36 + Math.sin(x * 0.006 + time * 0.35 + band * 1.7) * 26;
        if (x === -40) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 70; i++) {
      const sx = (i * 173) % view.w, sy = (i * 97) % Math.floor(view.h * 0.55);
      ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(time * 1.6 + i));
      ctx.fillRect(sx, sy, 2.4, 2.4);
    }
    ctx.globalAlpha = 1;
  }
  return Math.min(1, darkness * 2.2);
}

export function drawClouds(ctx, cam, view, time) {
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  for (let i = 0; i < 9; i++) {
    const speed = 9 + i * 2;
    const x = ((i * 431 + time * speed - cam.x * 0.35) % (view.w + 420)) - 210;
    const y = 40 + (i * 137) % Math.max(140, view.h - 160);
    for (const [dx, dy, r] of [[0, 0, 44], [38, 6, 34], [-38, 8, 30], [8, -16, 30]]) {
      ctx.beginPath();
      ctx.ellipse(x + dx, y + dy, r * 1.5, r * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawBirds(ctx, cam, view, time) {
  ctx.strokeStyle = 'rgba(32,48,58,0.75)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const x = ((i * 263 + time * (26 + i * 4) - cam.x * 0.6) % (view.w + 160)) - 80;
    const y = 70 + (i * 83) % 220 + Math.sin(time * 2 + i) * 8;
    const flap = Math.sin(time * 9 + i * 1.9) * 6;
    ctx.beginPath();
    ctx.moveTo(x - 11, y + flap);
    ctx.quadraticCurveTo(x - 4, y - 4, x, y);
    ctx.quadraticCurveTo(x + 4, y - 4, x + 11, y + flap);
    ctx.stroke();
  }
}

export { LANDMARKS };
