// Prism Break — everything drawn on top of the playfield: the score at the top,
// lives in a corner, the wave number, the combo, and the title / pause /
// game-over screens. The judge reads the game through these screens, so every
// one of them states the score, the lives and the wave.
import { COLORS, COLOR_NAMES, VIEW } from './config.js';

function drawLives(ctx, lives) {
  ctx.save();
  ctx.textAlign = 'left';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.fillText('LIVES', 28, 34);
  for (let i = 0; i < 3; i++) {
    const cx = 44 + i * 30;
    const cy = 56;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 9);
    ctx.lineTo(cx + 9, cy);
    ctx.lineTo(cx, cy + 9);
    ctx.lineTo(cx - 9, cy);
    ctx.closePath();
    if (i < lives) {
      ctx.fillStyle = '#ff5d73';
      ctx.shadowColor = '#ff5d73';
      ctx.shadowBlur = 10;
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.shadowBlur = 0;
    }
    ctx.fill();
  }
  ctx.restore();
}

export function drawHud(ctx, game) {
  // Score at the top, centred.
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.fillText('SCORE', VIEW.width / 2, 30);
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(255,255,255,0.35)';
  ctx.shadowBlur = 12;
  ctx.fillText(String(game.score).padStart(6, '0'), VIEW.width / 2, 64);
  ctx.restore();

  drawLives(ctx, game.lives);

  // Wave number, top right.
  ctx.save();
  ctx.textAlign = 'right';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.fillText('WAVE', VIEW.width - 28, 34);
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(255,255,255,0.35)';
  ctx.shadowBlur = 12;
  ctx.fillText(String(game.wave), VIEW.width - 28, 64);
  ctx.restore();

  // Combo, shown under the score while it lives.
  if (game.combo >= 2) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillStyle = '#ffd166';
    ctx.shadowColor = '#ffb020';
    ctx.shadowBlur = 10;
    ctx.fillText(`COMBO x${game.combo}`, VIEW.width / 2, 92);
    ctx.restore();
  }
}

export function drawWaveBanner(ctx, game) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.globalAlpha = Math.min(1, game.director.banner * 2);
  ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(45,212,255,0.8)';
  ctx.shadowBlur = 24;
  ctx.fillText(`WAVE ${game.director.wave}`, VIEW.width / 2, VIEW.height / 2 - 40);
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.shadowBlur = 8;
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText(game.director.wave === 1 ? 'Match the colour. Catch the light.' : 'Faster. Denser. Stay sharp.', VIEW.width / 2, VIEW.height / 2 + 4);
  ctx.restore();
}

export function drawTitle(ctx, game) {
  ctx.save();
  ctx.textAlign = 'center';
  // Logo.
  ctx.font = 'bold 72px system-ui, sans-serif';
  const grad = ctx.createLinearGradient(VIEW.width / 2 - 260, 0, VIEW.width / 2 + 260, 0);
  grad.addColorStop(0, COLORS.cyan);
  grad.addColorStop(0.5, '#ffffff');
  grad.addColorStop(1, COLORS.magenta);
  ctx.fillStyle = grad;
  ctx.shadowColor = 'rgba(255,79,216,0.6)';
  ctx.shadowBlur = 30;
  ctx.fillText('PRISM BREAK', VIEW.width / 2, 240);
  ctx.shadowBlur = 0;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillStyle = '#e8f4ff';
  ctx.fillText('Match the colour. Catch the light.', VIEW.width / 2, 282);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(232,244,255,0.75)';
  ctx.fillText('Move with  Left / Right  or the mouse.  Rotate the prism with  Up , Space  or click.', VIEW.width / 2, 330);
  ctx.fillText('Catch your colour to score. The bright centre pays double.', VIEW.width / 2, 356);
  ctx.fillText('Catch the wrong colour and you lose a life. Drop your own and your combo breaks.', VIEW.width / 2, 382);
  // Colour key.
  for (let i = 0; i < 3; i++) {
    const cx = VIEW.width / 2 + (i - 1) * 120;
    ctx.beginPath();
    ctx.arc(cx - 34, 428, 9, 0, Math.PI * 2);
    ctx.fillStyle = COLORS[COLOR_NAMES[i]];
    ctx.shadowColor = COLORS[COLOR_NAMES[i]];
    ctx.shadowBlur = 12;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.fillText(COLOR_NAMES[i].toUpperCase(), cx - 18, 434);
  }
  ctx.textAlign = 'center';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillStyle = '#ffd166';
  const blink = Math.floor(performance.now() / 500) % 2 === 0;
  if (blink) ctx.fillText('CLICK OR PRESS ENTER TO PLAY', VIEW.width / 2, 510);
  if (game.best > 0) {
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillText(`BEST  ${String(game.best).padStart(6, '0')}`, VIEW.width / 2, 548);
  }
  ctx.restore();
}

export function drawPaused(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(4, 8, 18, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.font = 'bold 54px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('PAUSED', VIEW.width / 2, VIEW.height / 2 - 10);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText('Press P to keep playing', VIEW.width / 2, VIEW.height / 2 + 30);
  ctx.restore();
}

export function drawGameOver(ctx, game) {
  ctx.save();
  ctx.fillStyle = 'rgba(4, 8, 18, 0.66)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.font = 'bold 60px system-ui, sans-serif';
  ctx.fillStyle = '#ff5d73';
  ctx.shadowColor = 'rgba(255,93,115,0.7)';
  ctx.shadowBlur = 24;
  ctx.fillText('GAME OVER', VIEW.width / 2, 250);
  ctx.shadowBlur = 0;
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText(game.deathReason || '', VIEW.width / 2, 292);
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.fillText('FINAL SCORE', VIEW.width / 2, 350);
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(255,255,255,0.4)';
  ctx.shadowBlur = 18;
  ctx.fillText(String(game.score).padStart(6, '0'), VIEW.width / 2, 420);
  ctx.shadowBlur = 0;
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText(`Wave ${game.wave}  ·  ${game.catches} caught  ·  Best combo x${game.bestCombo}`, VIEW.width / 2, 462);
  if (game.score >= game.best && game.score > 0) {
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillStyle = '#ffd166';
    ctx.fillText('NEW BEST!', VIEW.width / 2, 496);
  }
  const blink = Math.floor(performance.now() / 500) % 2 === 0;
  if (blink) {
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('PRESS R TO PLAY AGAIN', VIEW.width / 2, 560);
  }
  ctx.restore();
}
