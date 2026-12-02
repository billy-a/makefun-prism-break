// Prism Break — the playfield backdrop: a deep-space gradient, a drifting
// starfield, faint light beams from the prism's home, and the floor line.
// Everything here is drawn, nothing is loaded, so the game has no assets.
import { VIEW } from './config.js';

let stars = null;

function getStars() {
  if (stars) return stars;
  stars = [];
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 90; i++) {
    stars.push({
      x: rand() * VIEW.width,
      y: rand() * VIEW.height,
      r: 0.6 + rand() * 1.6,
      tw: rand() * Math.PI * 2,
      speed: 0.4 + rand() * 1.2,
    });
  }
  return stars;
}

export function drawBackground(ctx, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, '#0a0f22');
  grad.addColorStop(0.55, '#0b1030');
  grad.addColorStop(1, '#120a24');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // Stars, twinkling slowly.
  for (const s of getStars()) {
    const a = 0.25 + 0.55 * Math.abs(Math.sin(time * s.speed + s.tw));
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = '#cfe8ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Three soft light beams rising from the floor: the prism's home.
  ctx.save();
  ctx.globalAlpha = 0.05;
  const beams = [
    { x: VIEW.width * 0.22, c: '#2dd4ff' },
    { x: VIEW.width * 0.5, c: '#ff4fd8' },
    { x: VIEW.width * 0.78, c: '#ffb020' },
  ];
  for (const b of beams) {
    const g = ctx.createLinearGradient(b.x, VIEW.height, b.x, 0);
    g.addColorStop(0, b.c);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(b.x - 26, VIEW.height);
    ctx.lineTo(b.x + 26, VIEW.height);
    ctx.lineTo(b.x + 90, 0);
    ctx.lineTo(b.x - 90, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Floor line.
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 692);
  ctx.lineTo(VIEW.width, 692);
  ctx.stroke();
  ctx.restore();
}
