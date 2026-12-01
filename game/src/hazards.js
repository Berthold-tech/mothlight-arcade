// Hazards: thorn-spores that fall, bats that sweep across in a sine wave, and
// spider webs that slow the moth. Collisions and near-misses come back as
// events so main.js can score them, shake the screen and name the death.

import { BAT, H, SPORE, W, WEB } from './config.js';

export function spawnSpore(state, x, y, speedMul = 1) {
  const rng = state.rng;
  state.spores.push({
    x: x ?? rng.range(30, W - 30),
    y: y ?? -24,
    vy: (SPORE.baseSpeed + SPORE.speedPerWave * (state.wave - 1)) * speedMul * rng.range(0.85, 1.2),
    vx: rng.range(-24, 24),
    rot: rng.range(0, Math.PI * 2),
    vr: rng.range(-2.4, 2.4),
    r: SPORE.radius,
    dared: false,
  });
}

// A ring of spores bursting outward from one point (wave 3+ pattern).
export function spawnSpiral(state, cx, cy) {
  const n = 8 + state.wave;
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2;
    state.spores.push({
      x: cx,
      y: cy,
      vy: Math.sin(a) * 170 + 60,
      vx: Math.cos(a) * 170,
      rot: a,
      vr: 1.5,
      r: SPORE.radius,
      dared: false,
    });
  }
}

export function spawnBat(state, fromLeft) {
  const rng = state.rng;
  const speed = BAT.baseSpeed + BAT.speedPerWave * (state.wave - 1);
  state.bats.push({
    x: fromLeft ? -50 : W + 50,
    y: rng.range(110, H - 160),
    vx: fromLeft ? speed : -speed,
    baseY: 0,
    phase: rng.range(0, Math.PI * 2),
    amp: rng.range(46, 96),
    r: BAT.radius,
  });
  state.bats[state.bats.length - 1].baseY = state.bats[state.bats.length - 1].y;
}

export function spawnWeb(state) {
  const rng = state.rng;
  state.webs.push({
    x: rng.range(120, W - 120),
    y: rng.range(140, H - 140),
    r: WEB.radius,
    life: 14,
    phase: rng.range(0, Math.PI * 2),
  });
}

function hitTest(moth, obj) {
  const dx = moth.x - obj.x;
  const dy = moth.y - obj.y;
  const rr = moth.radius * 0.82 + obj.r * 0.82;
  return dx * dx + dy * dy < rr * rr;
}

// Clears every hazard at once — used when a wave clears so the next wave
// starts from a clean garden.
export function clearHazards(state) {
  state.spores.length = 0;
  state.bats.length = 0;
  state.webs.length = 0;
}

export function updateHazards(state, dt) {
  const events = [];
  const moth = state.moth;

  for (let i = state.spores.length - 1; i >= 0; i -= 1) {
    const s = state.spores[i];
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.rot += s.vr * dt;
    if (s.y > H + 40 || s.x < -60 || s.x > W + 60) {
      state.spores.splice(i, 1);
      continue;
    }
    if (moth.invuln <= 0 && hitTest(moth, s)) {
      state.spores.splice(i, 1);
      events.push({ type: 'hit', reason: 'Thorn hit!', x: s.x, y: s.y });
      continue;
    }
    // Dare bonus: a spore that threads past very close without touching.
    if (!s.dared && moth.invuln <= 0) {
      const d = Math.hypot(moth.x - s.x, moth.y - s.y);
      if (d < SPORE.dareRadius && d > moth.radius + s.r) {
        s.dared = true;
        state.stats.nearMiss += 1;
        events.push({ type: 'dare', x: s.x, y: s.y, points: SPORE.darePoints });
      }
    }
  }

  for (let i = state.bats.length - 1; i >= 0; i -= 1) {
    const b = state.bats[i];
    b.phase += dt * 5;
    b.x += b.vx * dt;
    b.y = b.baseY + Math.sin(b.phase) * b.amp;
    if (b.x < -90 || b.x > W + 90) {
      state.bats.splice(i, 1);
      continue;
    }
    if (moth.invuln <= 0 && hitTest(moth, b)) {
      state.bats.splice(i, 1);
      events.push({ type: 'hit', reason: 'Bat strike!', x: b.x, y: b.y });
    }
  }

  for (let i = state.webs.length - 1; i >= 0; i -= 1) {
    const w = state.webs[i];
    w.life -= dt;
    w.phase += dt;
    if (w.life <= 0) {
      state.webs.splice(i, 1);
      continue;
    }
    const d = Math.hypot(moth.x - w.x, moth.y - w.y);
    if (d < w.r) {
      moth.slow = WEB.slowSeconds;
      if (!w.warned) {
        w.warned = true;
        events.push({ type: 'web', x: w.x, y: w.y });
      }
    }
  }
  return events;
}
