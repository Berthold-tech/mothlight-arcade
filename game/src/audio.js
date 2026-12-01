// Synthesised sound: every effect is built with WebAudio oscillators, so the
// game ships no audio files at all. The context is created lazily on the first
// user gesture; until then every call is a silent no-op, which also keeps
// headless screenshot runs free of console errors.

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

let ctx = null;
let master = null;

export function unlockAudio() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.16;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    // Sound is garnish: a browser without audio still plays the game.
  }
}

function tone(freq, dur, type, vol, when = 0, slideTo = 0) {
  if (!ctx || !master) return;
  try {
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  } catch {
    // Ignore a failed note rather than breaking the frame.
  }
}

// A pentatonic chime that climbs with the combo, so long streaks sound richer.
export function playChime(combo) {
  const idx = Math.min(PENTATONIC.length - 1, 2 + Math.floor(combo / 3));
  tone(PENTATONIC[idx], 0.35, 'sine', 0.9);
  tone(PENTATONIC[Math.min(PENTATONIC.length - 1, idx + 2)], 0.3, 'sine', 0.4, 0.05);
}

// A low thud for taking a hit.
export function playThud() {
  tone(140, 0.28, 'triangle', 1.0, 0, 55);
  tone(70, 0.32, 'sine', 0.9, 0, 40);
}

// A rising fanfare when a wave clears.
export function playFanfare() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.4, 'triangle', 0.7, i * 0.09));
}

// A soft tick for a near-miss dare.
export function playDare() {
  tone(1567.98, 0.16, 'sine', 0.5);
  tone(2093.0, 0.2, 'sine', 0.35, 0.04);
}

// A short flutter when a bat sweeps in.
export function playWhoosh() {
  tone(320, 0.22, 'sawtooth', 0.12, 0, 640);
}

// A soft click for starting the game from the title screen.
export function playStart() {
  tone(659.25, 0.12, 'triangle', 0.5);
  tone(987.77, 0.22, 'triangle', 0.5, 0.07);
}
