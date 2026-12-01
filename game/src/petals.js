// Moonpetals: the glowing orbs the moth collects. A petal drifts and pulses,
// is pulled toward a nearby moth, and pays more the longer the combo runs
// without a hit. Events come back to main.js, which owns score and sound.

import { H, PETAL, W } from './config.js';

export function spawnPetal(state, x, y) {
  const rng = state.rng;
  state.petals.push({
    x: x ?? rng.range(60, W - 60),
    y: y ?? rng.range(90, H - 120),
    vx: rng.range(-14, 14),
    vy: rng.range(-10, 10),
    phase: rng.range(0, Math.PI * 2),
    life: PETAL.lifeSeconds,
    r: 13,
    // One in eight petals is a golden bloom worth a bigger burst of light.
    golden: rng.chance(0.125),
  });
}

export function updatePetals(state, dt) {
  const events = [];
  const moth = state.moth;
  for (let i = state.petals.length - 1; i >= 0; i -= 1) {
    const p = state.petals[i];
    p.life -= dt;
    p.phase += dt * 3;
    const dx = moth.x - p.x;
    const dy = moth.y - p.y;
    const d = Math.hypot(dx, dy);
    if (d < PETAL.magnetRadius && d > 1) {
      p.vx += (dx / d) * PETAL.magnetPull * dt;
      p.vy += (dy / d) * PETAL.magnetPull * dt;
    }
    p.vx *= 0.94;
    p.vy *= 0.94;
    p.x += p.vx * dt;
    p.y += p.vy * dt + Math.sin(p.phase) * 12 * dt;

    if (d < PETAL.collectRadius + p.r * 0.4) {
      state.petals.splice(i, 1);
      state.combo += 1;
      state.comboTimer = PETAL.comboWindow;
      if (state.combo > state.bestCombo) state.bestCombo = state.combo;
      state.stats.collected += 1;
      const points = PETAL.basePoints + PETAL.comboStep * Math.min(state.combo - 1, 20);
      events.push({ type: 'collect', x: p.x, y: p.y, points, combo: state.combo, golden: p.golden });
      continue;
    }
    if (p.life <= 0) state.petals.splice(i, 1);
  }

  // Combo decays when the window lapses without a collect.
  if (state.combo > 0) {
    state.comboTimer -= dt;
    if (state.comboTimer <= 0) state.combo = 0;
  }

  // Keep the garden stocked.
  state.petalTimer -= dt;
  if (state.petalTimer <= 0 && state.petals.length < PETAL.maxOnScreen) {
    spawnPetal(state);
    state.petalTimer = PETAL.spawnEvery;
  }
  return events;
}
