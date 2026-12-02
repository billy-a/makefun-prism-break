// Prism Break — staged scenes for screenshots. Each shot sets up real game
// state through the game's own functions (start, spawn, damage) and lets the
// game's own renderer draw it. Nothing here draws a pixel itself.
import { COLORS } from './config.js';
import { createShard, makeRng } from './shards.js';
import { startWave } from './waves.js';

export function stageShot(game, api) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return false;
  const seed = Number(params.get('seed') || 7);
  game.rng = makeRng(seed);

  if (shot === 'title') {
    game.phase = 'title';
    return true;
  }

  if (shot === 'play') {
    api.startGame();
    game.score = 340;
    game.wave = 2;
    game.director.wave = 2;
    game.lives = 3;
    game.combo = 2;
    game.prism.x = 470;
    game.prism.colorIndex = 0;
    const spots = [
      [180, 120, 'magenta', 210], [330, 240, 'cyan', 210], [520, 90, 'amber', 210],
      [640, 300, 'cyan', 230], [760, 170, 'magenta', 230], [420, 380, 'amber', 210],
      [880, 260, 'cyan', 230],
    ];
    for (const [x, y, color, speed] of spots) {
      game.shards.push(createShard(x, y, color, speed, 0));
    }
    api.burst(470, 610, COLORS.cyan, 10, 200);
    api.addText(470, 580, '+20', COLORS.cyan);
    return true;
  }

  if (shot === 'combo') {
    api.startGame();
    game.score = 1250;
    game.wave = 3;
    game.director.wave = 3;
    game.lives = 2;
    game.combo = 5;
    game.prism.x = 480;
    game.prism.colorIndex = 1; // magenta
    const spots = [
      [200, 150, 'cyan', 260], [340, 300, 'amber', 260], [620, 110, 'magenta', 280],
      [760, 330, 'cyan', 280], [880, 190, 'amber', 260],
    ];
    for (const [x, y, color, speed] of spots) {
      game.shards.push(createShard(x, y, color, speed, 0));
    }
    // The hero shard: magenta, dead centre over the hot zone, about to pay double.
    game.shards.push(createShard(480, 470, 'magenta', 260, 0));
    api.burst(480, 600, COLORS.magenta, 16, 260);
    api.addText(480, 560, '+40  HOT ZONE x2', COLORS.magenta);
    return true;
  }

  if (shot === 'gameover') {
    api.startGame();
    game.score = 1870;
    game.wave = 4;
    game.director.wave = 4;
    game.catches = 61;
    game.bestCombo = 6;
    game.lives = 3;
    game.prism.x = 480;
    const spots = [
      [220, 200, 'cyan', 200], [700, 140, 'amber', 200], [840, 320, 'magenta', 200],
    ];
    for (const [x, y, color, speed] of spots) {
      game.shards.push(createShard(x, y, color, speed, 0));
    }
    // Three real wrong catches, through the game's own damage path.
    api.damage('WRONG COLOUR — CAUGHT AMBER ON CYAN');
    api.damage('WRONG COLOUR — CAUGHT MAGENTA ON CYAN');
    api.damage('WRONG COLOUR — CAUGHT AMBER ON CYAN');
    return true;
  }

  return false;
}

export { startWave };
