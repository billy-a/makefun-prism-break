// Prism Break — synthesized sound effects. Web Audio only, no audio files,
// no network. Every sound is a short oscillator envelope built on the spot.
let ctx = null;
let master = null;

function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') void ctx.resume();
    return true;
  }
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return false;
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.35;
    master.connect(ctx.destination);
    return true;
  } catch {
    return false;
  }
}

function tone(freq, dur, type, vol, slideTo) {
  if (!ctx || !master) return;
  const t0 = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

// Unlock audio on the first user gesture; browsers block it before then.
export function unlockAudio() {
  ensureAudio();
}

// A catch pops higher as the combo climbs: the reward is audible.
export function playCatch(combo) {
  if (!ensureAudio()) return;
  const base = 520 + Math.min(combo, 8) * 55;
  tone(base, 0.09, 'sine', 0.5);
  tone(base * 1.5, 0.12, 'sine', 0.35);
}

export function playHotZone(combo) {
  if (!ensureAudio()) return;
  const base = 660 + Math.min(combo, 8) * 55;
  tone(base, 0.08, 'triangle', 0.5);
  tone(base * 1.25, 0.1, 'triangle', 0.4);
  tone(base * 2, 0.14, 'sine', 0.3);
}

export function playWrong() {
  if (!ensureAudio()) return;
  tone(180, 0.28, 'sawtooth', 0.4, 55);
  tone(90, 0.32, 'square', 0.25, 40);
}

export function playDrop() {
  if (!ensureAudio()) return;
  tone(240, 0.2, 'triangle', 0.35, 70);
}

export function playRotate() {
  if (!ensureAudio()) return;
  tone(340, 0.05, 'square', 0.16, 460);
}

export function playWaveClear() {
  if (!ensureAudio()) return;
  [523, 659, 784, 1047].forEach((f, i) => {
    setTimeout(() => tone(f, 0.14, 'triangle', 0.35), i * 70);
  });
}

export function playGameOver() {
  if (!ensureAudio()) return;
  [392, 330, 262, 196].forEach((f, i) => {
    setTimeout(() => tone(f, 0.3, 'triangle', 0.35), i * 160);
  });
}

export function playStart() {
  if (!ensureAudio()) return;
  [262, 392, 523].forEach((f, i) => {
    setTimeout(() => tone(f, 0.1, 'triangle', 0.3), i * 60);
  });
}
