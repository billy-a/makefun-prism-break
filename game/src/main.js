// Prism Break — boot and game loop. Owns the state machine (title, playing,
// paused, game over), the frame clock with hit-stop, and the wiring between
// input, prism, shards, waves, collision, effects, audio and HUD.
import { COLORS, COMBO_CAP, FEEL, SCORE, START_LIVES, VIEW, WAVES } from './config.js';
import {
  playCatch, playDrop, playGameOver, playHotZone, playRotate, playStart,
  playWaveClear, playWrong, unlockAudio,
} from './audio.js';
import { resolveShards } from './collision.js';
import { createInput } from './input.js';
import { drawGameOver, drawHud, drawPaused, drawTitle, drawWaveBanner } from './hud.js';
import {
  addText, addTrauma, burst, createEffects, drawEffects, flashRed, hitStop,
  shakeOffset, updateEffects,
} from './particles.js';
import { createPrism, drawPrism, prismColor, rotatePrism, updatePrism } from './prism.js';
import { drawBackground } from './render.js';
import { createShard, drawShard, makeRng, updateShards } from './shards.js';
import { stageShot } from './shots.js';
import { createDirector, startBanner, startWave, updateDirector } from './waves.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const game = {
  phase: 'title', // title | playing | paused | gameover
  score: 0,
  lives: START_LIVES,
  wave: 1,
  combo: 0,
  bestCombo: 0,
  catches: 0,
  best: 0,
  deathReason: '',
  gameOverAt: 0,
  time: 0,
  rng: makeRng((Date.now() % 2147483647) || 1),
  prism: createPrism(),
  shards: [],
  director: createDirector(makeRng((Date.now() % 2147483647) || 1)),
  effects: createEffects(),
  ambientTimer: 0,
};

try {
  game.best = Number(window.localStorage.getItem('prism-break-best') || 0) || 0;
} catch {
  game.best = 0;
}

function saveBest() {
  if (game.score > game.best) {
    game.best = game.score;
    try {
      window.localStorage.setItem('prism-break-best', String(game.best));
    } catch {
      // Storage unavailable (private mode, file://): best score is session-only.
    }
  }
}

const input = createInput(canvas);

// Letterbox the 960x720 playfield into the window, crisp at device pixel ratio.
let viewScale = 1;
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  const cssW = Math.max(320, Math.floor(VIEW.width * scale));
  const cssH = Math.max(240, Math.floor(VIEW.height * scale));
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  canvas.width = Math.floor(cssW * dpr);
  canvas.height = Math.floor(cssH * dpr);
  viewScale = canvas.width / VIEW.width;
}
window.addEventListener('resize', resize);
resize();

function startGame() {
  game.score = 0;
  game.lives = START_LIVES;
  game.wave = 1;
  game.combo = 0;
  game.bestCombo = 0;
  game.catches = 0;
  game.deathReason = '';
  game.shards.length = 0;
  game.effects.particles.length = 0;
  game.effects.texts.length = 0;
  game.effects.trauma = 0;
  game.effects.flash = 0;
  game.prism = createPrism();
  game.director = createDirector(game.rng);
  startWave(game.director, 1);
  game.phase = 'playing';
  playStart();
}

function damage(reason) {
  game.lives -= 1;
  game.combo = 0;
  game.deathReason = reason;
  if (game.lives <= 0) {
    game.lives = 0;
    game.phase = 'gameover';
    game.gameOverAt = performance.now();
    saveBest();
    playGameOver();
  }
}

function applyEvent(ev) {
  if (ev.type === 'catch' || ev.type === 'hot') {
    game.combo = Math.min(COMBO_CAP, ev.combo);
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    game.score += ev.points;
    game.catches += 1;
    game.prism.pop = 0.18;
    burst(game.effects, ev.x, ev.y, COLORS[ev.color], ev.type === 'hot' ? 18 : 10, 240);
    addText(game.effects, ev.x, ev.y - 30, `+${ev.points}${ev.type === 'hot' ? '  HOT ZONE x2' : ''}`, COLORS[ev.color]);
    addTrauma(game.effects, FEEL.catchTrauma);
    if (ev.type === 'hot') playHotZone(game.combo);
    else playCatch(game.combo);
  } else if (ev.type === 'wrong') {
    burst(game.effects, ev.x, ev.y, '#ff5d73', 22, 300);
    addText(game.effects, ev.x, ev.y - 30, 'WRONG COLOUR', '#ff5d73');
    flashRed(game.effects, 0.5);
    addTrauma(game.effects, FEEL.wrongTrauma);
    hitStop(game.effects, FEEL.wrongHitStop);
    playWrong();
    damage(`WRONG COLOUR — CAUGHT ${ev.color.toUpperCase()} ON ${ev.caught.toUpperCase()}`);
  } else if (ev.type === 'drop') {
    // A dropped shard of your own colour breaks the combo, nothing more:
    // no life is owed for a shard the player could never have reached.
    game.combo = 0;
    addText(game.effects, ev.x, ev.y - 30, `DROPPED ${ev.color.toUpperCase()}`, 'rgba(255,255,255,0.7)');
    playDrop();
  } else if (ev.type === 'dodge') {
    burst(game.effects, ev.x, ev.y, COLORS[ev.color], 3, 120);
  }
}

function updatePlaying(dt) {
  const moveDir = input.moveDirection();
  if (input.consumeRotate()) {
    rotatePrism(game.prism);
    playRotate();
  }
  updatePrism(game.prism, dt, moveDir, input.mouseTargetX());
  updateShards(game.shards, dt);
  const cleared = updateDirector(game.director, game.shards, dt);
  game.wave = game.director.wave;
  if (cleared === 'cleared') {
    const bonus = SCORE.waveClear * game.wave;
    game.score += bonus;
    addText(game.effects, VIEW.width / 2, VIEW.height / 2 + 44, `WAVE CLEAR  +${bonus}`, '#ffd166');
    playWaveClear();
    startBanner(game.director, WAVES.bannerSeconds);
  }
  for (const ev of resolveShards(game.prism, game.shards, game)) {
    applyEvent(ev);
    if (game.phase !== 'playing') break;
  }
}

function updateTitle(dt) {
  // Attract mode: slow shards drift down and fade out at the floor.
  game.ambientTimer -= dt;
  if (game.ambientTimer <= 0) {
    game.ambientTimer = 0.9;
    const colors = ['cyan', 'magenta', 'amber'];
    game.shards.push(createShard(60 + game.rng() * (VIEW.width - 120), -40, colors[Math.floor(game.rng() * 3)], 60 + game.rng() * 60, 0));
  }
  updateShards(game.shards, dt);
  for (let i = game.shards.length - 1; i >= 0; i--) {
    if (game.shards[i].y > VIEW.height + 40) game.shards.splice(i, 1);
  }
}

function render() {
  ctx.setTransform(viewScale, 0, 0, viewScale, 0, 0);
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  const shake = shakeOffset(game.effects);
  ctx.save();
  ctx.translate(shake.x, shake.y);
  drawBackground(ctx, game.time);
  for (const s of game.shards) drawShard(ctx, s);
  if (game.phase !== 'title') drawPrism(ctx, game.prism);
  drawEffects(ctx, game.effects);
  ctx.restore();

  if (game.phase === 'playing' || game.phase === 'paused') {
    drawHud(ctx, game);
    if (game.director.state === 'banner') drawWaveBanner(ctx, game);
  }
  if (game.phase === 'title') drawTitle(ctx, game);
  if (game.phase === 'paused') drawPaused(ctx);
  if (game.phase === 'gameover') {
    drawHud(ctx, game);
    drawGameOver(ctx, game);
  }
}

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const rawDt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  game.time += rawDt;

  // Hit-stop: the world runs at 5% speed while the timer burns in real time.
  let dt = rawDt;
  if (game.effects.hitStop > 0) dt = rawDt * 0.05;
  updateEffects(game.effects, dt, rawDt);

  if (input.consumePause() && (game.phase === 'playing' || game.phase === 'paused')) {
    game.phase = game.phase === 'playing' ? 'paused' : 'playing';
  }
  if (input.consumeRestart() && game.phase !== 'title') {
    unlockAudio();
    startGame();
  } else if (input.consumeStart()) {
    unlockAudio();
    if (game.phase === 'title') {
      startGame();
    } else if (game.phase === 'gameover' && now - game.gameOverAt > 500) {
      startGame();
    }
  }
  // A rotate pressed on the title screen must not leak into the first seconds of play.
  if (game.phase === 'title') input.consumeRotate();

  if (game.phase === 'playing') updatePlaying(dt);
  else if (game.phase === 'title') updateTitle(dt);

  render();
}

// Debug handle for headless play-testing: read-only state, no cheats.
window.__prism = {
  game,
  state() {
    return {
      phase: game.phase,
      score: game.score,
      lives: game.lives,
      wave: game.wave,
      combo: game.combo,
      catches: game.catches,
      shards: game.shards.length,
      prismX: Math.round(game.prism.x),
      prismColor: prismColor(game.prism),
      best: game.best,
    };
  },
};

stageShot(game, {
  startGame,
  damage,
  burst: (x, y, color, n, speed) => burst(game.effects, x, y, color, n, speed),
  addText: (x, y, text, color) => addText(game.effects, x, y, text, color),
});

requestAnimationFrame(frame);
