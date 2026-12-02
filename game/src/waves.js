// Prism Break — the wave director. Each wave is a quota of shards dealt out in
// readable patterns; later waves are faster, denser and mix the patterns.
// When the quota is spawned and the last shard resolves, the wave clears with
// a bonus and a short breather before the next wave.
import { WAVES } from './config.js';
import { spawnBurst, spawnPair, spawnStream, spawnZigzag } from './shards.js';

export function createDirector(rng) {
  return {
    rng,
    wave: 1,
    spawned: 0,
    quota: 0,
    timer: 0,
    banner: 0, // seconds left on the wave banner; 0 means no banner
    state: 'idle', // idle | spawning | banner
  };
}

export function waveQuota(wave) {
  return WAVES.quotaBase + (wave - 1) * WAVES.quotaPerWave;
}

export function waveSpeed(wave) {
  return Math.min(WAVES.speedMax, WAVES.speedBase + (wave - 1) * WAVES.speedPerWave);
}

export function waveInterval(wave) {
  return Math.max(WAVES.intervalMin, WAVES.intervalBase - (wave - 1) * WAVES.intervalPerWave);
}

export function startWave(director, wave) {
  director.wave = wave;
  director.spawned = 0;
  director.quota = waveQuota(wave);
  director.timer = 0.4;
  director.state = 'spawning';
  director.banner = 0;
}

export function startBanner(director, seconds) {
  director.state = 'banner';
  director.banner = seconds;
}

// Pick one pattern for this wave. Early waves stream; later waves mix in
// zigzags, bursts and pairs so the player reads a new shape each wave.
function firePattern(director, shards) {
  const { rng, wave } = director;
  const speed = waveSpeed(wave) * (0.92 + rng() * 0.16);
  const roll = rng();
  if (wave >= 3 && roll < 0.22) {
    spawnBurst(shards, rng, speed);
    director.spawned += 4;
  } else if (wave >= 2 && roll < 0.48) {
    spawnZigzag(shards, rng, speed);
    director.spawned += 3;
  } else if (roll < 0.62) {
    spawnPair(shards, rng, speed);
    director.spawned += 2;
  } else {
    spawnStream(shards, rng, speed);
    director.spawned += 1;
  }
  if (director.spawned > director.quota) director.spawned = director.quota;
}

// Returns 'cleared' the moment the wave's last shard has resolved.
export function updateDirector(director, shards, dt) {
  if (director.state === 'banner') {
    director.banner -= dt;
    if (director.banner <= 0) {
      startWave(director, director.wave + 1);
    }
    return null;
  }
  if (director.state !== 'spawning') return null;
  director.timer -= dt;
  if (director.timer <= 0 && director.spawned < director.quota) {
    firePattern(director, shards);
    director.timer = waveInterval(director.wave) * (0.8 + director.rng() * 0.5);
  }
  if (director.spawned >= director.quota && shards.length === 0) {
    return 'cleared';
  }
  return null;
}
