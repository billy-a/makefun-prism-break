// Prism Break — tuning and palette. Every number the game balances on lives here,
// so difficulty and look can be tuned without touching the mechanics.
export const VIEW = { width: 960, height: 720 };

export const COLOR_NAMES = ['cyan', 'magenta', 'amber'];
export const COLORS = {
  cyan: '#2dd4ff',
  magenta: '#ff4fd8',
  amber: '#ffb020',
};
export const COLOR_GLOWS = {
  cyan: 'rgba(45, 212, 255, 0.55)',
  magenta: 'rgba(255, 79, 216, 0.55)',
  amber: 'rgba(255, 176, 32, 0.55)',
};

export const PRISM = {
  width: 116,
  height: 54,
  y: 648,
  speed: 640,
  accel: 4200,
  friction: 9,
};

export const SHARD = { width: 30, height: 46 };
export const FLOOR_Y = 692;
export const CATCH_TOP = 612;
export const START_LIVES = 3;
export const HOT_ZONE = 0.42; // center fraction of the prism that pays double
export const COMBO_CAP = 8;

export const SCORE = {
  catch: 10,
  comboStep: 2, // extra points per combo level
  hotZoneMultiplier: 2,
  waveClear: 50, // times the wave number just cleared
};

export const WAVES = {
  quotaBase: 12, // shards in wave 1
  quotaPerWave: 4, // extra shards per wave
  speedBase: 168, // px/s fall speed in wave 1
  speedPerWave: 24,
  speedMax: 430,
  intervalBase: 1.15, // seconds between spawns in wave 1
  intervalPerWave: 0.08,
  intervalMin: 0.5,
  bannerSeconds: 2.2,
};

export const FEEL = {
  catchTrauma: 0.16,
  wrongTrauma: 0.85,
  wrongHitStop: 0.12,
};
