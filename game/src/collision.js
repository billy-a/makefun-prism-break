// Prism Break — catch and miss resolution. One function, one decision per shard:
// it either lands on the prism or reaches the floor, and the colour match
// decides whether that is a score, a wrong catch or a dropped shard.
// A dropped shard of your own colour only breaks the combo: it costs no life,
// because two pairs can fall in two lanes at once and no catch is owed for a
// shard the player could never have reached. Lives are lost only by catching
// the wrong colour. Returns an array of events for the game loop to turn
// into juice and sound.
import { CATCH_TOP, COLORS, FLOOR_Y, HOT_ZONE, PRISM, SCORE } from './config.js';
import { prismColor } from './prism.js';

const SHARD_HALF = 15;

export function resolveShards(prism, shards, game) {
  const events = [];
  const halfW = PRISM.width / 2;
  const catchY = CATCH_TOP + 30;
  for (let i = shards.length - 1; i >= 0; i--) {
    const s = shards[i];
    const dx = Math.abs(s.x - prism.x);
    // Landing on the prism.
    if (s.y >= catchY && s.y <= catchY + 44 && dx <= halfW + SHARD_HALF) {
      shards.splice(i, 1);
      if (s.color === prismColor(prism)) {
        const hot = dx <= (PRISM.width * HOT_ZONE) / 2;
        const combo = game.combo + 1;
        const points = (SCORE.catch + SCORE.comboStep * (combo - 1)) * (hot ? SCORE.hotZoneMultiplier : 1);
        events.push({ type: hot ? 'hot' : 'catch', x: s.x, y: catchY, color: s.color, points, combo });
      } else {
        events.push({ type: 'wrong', x: s.x, y: catchY, color: s.color, caught: prismColor(prism) });
      }
      continue;
    }
    // Reaching the floor uncaught.
    if (s.y >= FLOOR_Y) {
      shards.splice(i, 1);
      if (s.color === prismColor(prism)) {
        events.push({ type: 'drop', x: s.x, y: FLOOR_Y, color: s.color });
      } else {
        events.push({ type: 'dodge', x: s.x, y: FLOOR_Y, color: s.color });
      }
    }
  }
  return events;
}
