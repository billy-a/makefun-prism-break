// Prism Break — falling light shards. A shard is one coloured gem with a fall
// speed, a drift and a spin. Patterns (stream, zigzag, burst) are built here;
// the wave director in waves.js decides when each pattern fires.
import { COLOR_NAMES, COLORS, COLOR_GLOWS, SHARD, VIEW } from './config.js';

export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createShard(x, y, color, speed, drift) {
  return {
    x,
    y,
    color,
    speed,
    drift: drift || 0,
    spin: 0,
    spinSpeed: (Math.random() - 0.5) * 2.4,
    wobble: Math.random() * Math.PI * 2,
    wobbleSpeed: 1.6 + Math.random() * 1.4,
    trail: [],
  };
}

function pickColor(rng) {
  return COLOR_NAMES[Math.floor(rng() * COLOR_NAMES.length)];
}

function laneX(rng, margin) {
  return margin + rng() * (VIEW.width - margin * 2);
}

// One shard straight down a random lane.
export function spawnStream(shards, rng, speed) {
  shards.push(createShard(laneX(rng, 60), -40, pickColor(rng), speed, 0));
}

// Three shards down alternating lanes: a zigzag the player reads at a glance.
export function spawnZigzag(shards, rng, speed) {
  const base = 140 + rng() * (VIEW.width - 280);
  const step = 150 + rng() * 90;
  for (let i = 0; i < 3; i++) {
    const x = Math.max(50, Math.min(VIEW.width - 50, base + (i % 2 === 0 ? -step : step) * (i === 0 ? 0 : 1)));
    shards.push(createShard(x, -40 - i * 70, pickColor(rng), speed, (i % 2 === 0 ? -1 : 1) * 26));
  }
}

// A fan of four or five shards at once: the wave's pressure moment.
export function spawnBurst(shards, rng, speed) {
  const n = 4 + Math.floor(rng() * 2);
  const gap = (VIEW.width - 160) / (n - 1);
  for (let i = 0; i < n; i++) {
    shards.push(createShard(80 + i * gap + (rng() - 0.5) * 30, -40 - (i % 2) * 46, pickColor(rng), speed, 0));
  }
}

// Two shards of the same colour side by side: a free catch if the player is ready.
export function spawnPair(shards, rng, speed) {
  const color = pickColor(rng);
  const x = 120 + rng() * (VIEW.width - 240);
  shards.push(createShard(x, -40, color, speed, 0));
  shards.push(createShard(x + 56, -40, color, speed, 0));
}

export function updateShards(shards, dt) {
  for (const s of shards) {
    s.y += s.speed * dt;
    s.x += s.drift * dt + Math.sin(s.wobble) * 14 * dt;
    s.wobble += s.wobbleSpeed * dt;
    s.spin += s.spinSpeed * dt;
    s.trail.push({ x: s.x, y: s.y });
    if (s.trail.length > 5) s.trail.shift();
  }
}

export function drawShard(ctx, s) {
  // Fading trail.
  for (let i = 0; i < s.trail.length; i++) {
    const t = s.trail[i];
    const a = (i / s.trail.length) * 0.3;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = COLORS[s.color];
    ctx.beginPath();
    ctx.arc(t.x, t.y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(s.spin * 0.35);
  ctx.shadowColor = COLORS[s.color];
  ctx.shadowBlur = 16;
  // Diamond gem.
  ctx.beginPath();
  ctx.moveTo(0, -SHARD.height / 2);
  ctx.lineTo(SHARD.width / 2, 0);
  ctx.lineTo(0, SHARD.height / 2);
  ctx.lineTo(-SHARD.width / 2, 0);
  ctx.closePath();
  const grad = ctx.createLinearGradient(0, -SHARD.height / 2, 0, SHARD.height / 2);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.4, COLORS[s.color]);
  grad.addColorStop(1, COLOR_GLOWS[s.color]);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.stroke();
  // Inner sparkle.
  ctx.beginPath();
  ctx.moveTo(0, -SHARD.height / 4);
  ctx.lineTo(SHARD.width / 4, 0);
  ctx.lineTo(0, SHARD.height / 4);
  ctx.lineTo(-SHARD.width / 4, 0);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fill();
  ctx.restore();
}
