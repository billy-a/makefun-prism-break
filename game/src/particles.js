// Prism Break — juice. Particles, floating score text, trauma-based screen shake
// and hit-stop. This module never moves a body or changes a rule; it only makes
// the events the game already decided feel like they landed.
// Shake follows the trauma model: shake = trauma^2, decaying in real time so a
// hit-stop never freezes the camera off-centre.
import { VIEW } from './config.js';

export function createEffects() {
  return {
    particles: [],
    texts: [],
    trauma: 0,
    traumaTime: 0,
    hitStop: 0,
    hitStopId: 0,
    flash: 0, // red flash alpha after a wrong catch
    flashColor: '255,60,60',
  };
}

export function burst(effects, x, y, color, n, speed) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = (speed || 220) * (0.4 + Math.random() * 0.8);
    effects.particles.push({
      x, y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 60,
      life: 0.45 + Math.random() * 0.35,
      maxLife: 0.8,
      size: 2 + Math.random() * 4,
      color,
    });
  }
}

export function addText(effects, x, y, text, color) {
  effects.texts.push({ x, y, text, color, life: 0.95, maxLife: 0.95 });
}

export function addTrauma(effects, amount) {
  effects.trauma = Math.min(1, effects.trauma + amount);
}

export function hitStop(effects, seconds) {
  effects.hitStopId += 1;
  effects.hitStop = Math.max(effects.hitStop, seconds);
}

export function flashRed(effects, alpha) {
  effects.flash = Math.max(effects.flash, alpha);
}

// Real-time dt for shake and flash; scaled dt for particles and text so a
// hit-stop freezes the world but the camera keeps settling.
export function updateEffects(effects, dt, realDt) {
  if (effects.trauma > 0) {
    effects.trauma = Math.max(0, effects.trauma - 1.4 * realDt);
    effects.traumaTime += realDt * 30;
  }
  if (effects.hitStop > 0) effects.hitStop -= realDt;
  if (effects.flash > 0) effects.flash = Math.max(0, effects.flash - 2.2 * realDt);
  for (let i = effects.particles.length - 1; i >= 0; i--) {
    const p = effects.particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      effects.particles.splice(i, 1);
      continue;
    }
    p.vy += 420 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  for (let i = effects.texts.length - 1; i >= 0; i--) {
    const t = effects.texts[i];
    t.life -= dt;
    t.y -= 44 * dt;
    if (t.life <= 0) effects.texts.splice(i, 1);
  }
}

export function shakeOffset(effects) {
  const s = effects.trauma * effects.trauma;
  if (s <= 0) return { x: 0, y: 0 };
  const t = effects.traumaTime;
  return {
    x: 13 * s * Math.sin(t * 1.7),
    y: 9 * s * Math.sin(t * 2.3),
  };
}

export function drawEffects(ctx, effects) {
  for (const p of effects.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  for (const t of effects.texts) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, t.life / t.maxLife);
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = t.color;
    ctx.shadowColor = t.color;
    ctx.shadowBlur = 10;
    ctx.fillText(t.text, t.x, t.y);
    ctx.restore();
  }
  if (effects.flash > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.45, effects.flash);
    ctx.fillStyle = `rgb(${effects.flashColor})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.restore();
  }
}
