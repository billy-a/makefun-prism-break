// Prism Break — the player's prism. It slides along the bottom, and each rotate
// turns it a third of a turn so a different colour faces up. The three dots above
// it show the colour order, with the active colour lit, so the player always
// knows what they are catching with.
import { COLOR_NAMES, COLORS, PRISM, VIEW } from './config.js';

export function createPrism() {
  return {
    x: VIEW.width / 2,
    vx: 0,
    colorIndex: 0, // 0 cyan, 1 magenta, 2 amber
    angle: 0, // visual rotation, eases toward colorIndex * 120deg
    pop: 0, // catch squash-and-stretch timer
    mouseX: null,
  };
}

export function prismColor(prism) {
  return COLOR_NAMES[prism.colorIndex];
}

export function rotatePrism(prism) {
  prism.colorIndex = (prism.colorIndex + 1) % COLOR_NAMES.length;
}

export function updatePrism(prism, dt, moveDir, mouseTargetX) {
  // Keyboard: accelerate toward the held direction, friction when released.
  if (moveDir !== 0) {
    prism.vx += moveDir * PRISM.accel * dt;
    prism.mouseX = null;
  } else if (mouseTargetX !== null && mouseTargetX !== undefined) {
    // Mouse / touch: glide toward the pointer.
    const dx = mouseTargetX - prism.x;
    prism.vx = dx * 10;
    prism.mouseX = mouseTargetX;
  } else {
    prism.vx -= prism.vx * Math.min(1, PRISM.friction * dt);
    if (Math.abs(prism.vx) < 4) prism.vx = 0;
  }
  prism.vx = Math.max(-PRISM.speed, Math.min(PRISM.speed, prism.vx));
  prism.x += prism.vx * dt;
  const half = PRISM.width / 2 + 6;
  if (prism.x < half) {
    prism.x = half;
    prism.vx = 0;
  }
  if (prism.x > VIEW.width - half) {
    prism.x = VIEW.width - half;
    prism.vx = 0;
  }
  // Visual rotation eases toward the colour's third of a turn.
  const target = prism.colorIndex * ((Math.PI * 2) / 3);
  let diff = target - prism.angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  prism.angle += diff * Math.min(1, 14 * dt);
  if (prism.pop > 0) prism.pop -= dt;
}

export function drawPrism(ctx, prism) {
  const color = COLOR_NAMES[prism.colorIndex];
  const x = prism.x;
  const y = PRISM.y;
  const w = PRISM.width;
  const h = PRISM.height;
  const squash = prism.pop > 0 ? 1 + Math.sin((prism.pop / 0.18) * Math.PI) * 0.12 : 1;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(2 - squash > 1 ? 1 : squash, squash);

  // Glow under the prism.
  ctx.shadowColor = COLORS[color];
  ctx.shadowBlur = 26;

  // The prism body: a gem triangle filled with the active colour.
  ctx.beginPath();
  ctx.moveTo(0, -h / 2 - 6);
  ctx.lineTo(w / 2, h / 2);
  ctx.lineTo(-w / 2, h / 2);
  ctx.closePath();
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.35, COLORS[color]);
  grad.addColorStop(1, '#0b1020');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 3;
  ctx.strokeStyle = COLORS[color];
  ctx.stroke();

  // The two idle facets, tinted with the other colours at low alpha.
  const others = COLOR_NAMES.filter((c) => c !== color);
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = COLORS[others[0]];
  ctx.beginPath();
  ctx.moveTo(0, -h / 2 - 6);
  ctx.lineTo(-w / 2, h / 2);
  ctx.lineTo(0, h / 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS[others[1]];
  ctx.beginPath();
  ctx.moveTo(0, -h / 2 - 6);
  ctx.lineTo(w / 2, h / 2);
  ctx.lineTo(0, h / 2);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  // Bright core line where the light splits.
  ctx.beginPath();
  ctx.moveTo(0, -h / 2 - 6);
  ctx.lineTo(0, h / 2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.stroke();
  ctx.restore();

  // Hot zone: the bright centre strip that pays double.
  const hotW = w * 0.42;
  ctx.save();
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x - hotW / 2, y + h / 2 + 4, hotW, 3);
  ctx.globalAlpha = 0.5;
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('x2', x, y + h / 2 + 20);
  ctx.restore();

  // Colour dots above the prism: the rotation order, active one lit.
  ctx.save();
  ctx.textAlign = 'center';
  for (let i = 0; i < 3; i++) {
    const cx = x + (i - 1) * 26;
    const cy = y - h / 2 - 26;
    const active = i === prism.colorIndex;
    ctx.beginPath();
    ctx.arc(cx, cy, active ? 8 : 5, 0, Math.PI * 2);
    ctx.fillStyle = COLORS[COLOR_NAMES[i]];
    ctx.globalAlpha = active ? 1 : 0.45;
    ctx.shadowColor = COLORS[COLOR_NAMES[i]];
    ctx.shadowBlur = active ? 12 : 0;
    ctx.fill();
  }
  ctx.restore();
}
