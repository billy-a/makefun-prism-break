// Prism Break — keyboard, mouse and touch input. One job: turn raw events into
// the small set of intents the game loop reads each frame. Edge-triggered actions
// (rotate, start, restart, pause) are consumed once, so holding a key never
// double-fires. Movement is read live every frame, so controls answer same-frame.
export function createInput(canvas) {
  const keys = new Set();
  let mouseX = null;
  let mouseActive = false;
  let rotateQueued = false;
  let startQueued = false;
  let restartQueued = false;
  let pauseQueued = false;

  const GAME_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'];

  function onKeyDown(e) {
    if (GAME_KEYS.includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code);
    if (e.code === 'ArrowUp' || e.code === 'Space') rotateQueued = true;
    if (e.code === 'Enter' || e.code === 'Space') startQueued = true;
    if (e.code === 'KeyR') restartQueued = true;
    if (e.code === 'KeyP' || e.code === 'Escape') pauseQueued = true;
  }

  function onKeyUp(e) {
    keys.delete(e.code);
  }

  function onMouseMove(e) {
    const rect = canvas.getBoundingClientRect();
    mouseX = ((e.clientX - rect.left) / rect.width) * 960;
    mouseActive = true;
  }

  function onMouseDown(e) {
    onMouseMove(e);
    rotateQueued = true;
    startQueued = true;
  }

  function onTouchMove(e) {
    e.preventDefault();
    const t = e.touches[0];
    if (!t) return;
    const rect = canvas.getBoundingClientRect();
    mouseX = ((t.clientX - rect.left) / rect.width) * 960;
    mouseActive = true;
  }

  function onTouchStart(e) {
    e.preventDefault();
    onTouchMove(e);
    startQueued = true;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);
  canvas.addEventListener('touchmove', onTouchMove, { passive: false });
  canvas.addEventListener('touchstart', onTouchStart, { passive: false });

  return {
    // -1 left, +1 right, 0 still. Keyboard wins over mouse when both are held.
    moveDirection() {
      const left = keys.has('ArrowLeft') || keys.has('KeyA');
      const right = keys.has('ArrowRight') || keys.has('KeyD');
      if (left && !right) return -1;
      if (right && !left) return 1;
      return 0;
    },
    mouseTargetX() {
      return mouseActive ? mouseX : null;
    },
    clearMouse() {
      mouseActive = false;
    },
    consumeRotate() {
      const v = rotateQueued;
      rotateQueued = false;
      return v;
    },
    consumeStart() {
      const v = startQueued;
      startQueued = false;
      return v;
    },
    consumeRestart() {
      const v = restartQueued;
      restartQueued = false;
      return v;
    },
    consumePause() {
      const v = pauseQueued;
      pauseQueued = false;
      return v;
    },
  };
}
