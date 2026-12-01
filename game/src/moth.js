// The luna moth: movement, its glowing trail, the brief invulnerability after
// a hit, and the slowdown while caught in a spider web. The trail is a queue
// of past positions that fades out behind the lantern light.

import { H, MOTH, W } from './config.js';

export function createMoth() {
  return {
    x: W / 2,
    y: H / 2 + 80,
    vx: 0,
    vy: 0,
    radius: MOTH.radius,
    invuln: 0,
    slow: 0,
    trail: [],
    flap: 0,
    facing: 1,
  };
}

export function resetMoth(moth) {
  const fresh = createMoth();
  Object.assign(moth, fresh);
}

export function updateMoth(moth, input, dt) {
  const dir = input.direction();
  const now = performance.now();
  const mouseFresh = input.mouse.active && now - input.mouse.movedAt < 900;

  if (dir.active) {
    moth.vx += dir.x * MOTH.accel * dt;
    moth.vy += dir.y * MOTH.accel * dt;
  } else if (mouseFresh) {
    // Chase the pointer with a spring: fast, but never teleporting.
    const dx = input.mouse.x - moth.x;
    const dy = input.mouse.y - moth.y;
    moth.vx += dx * MOTH.mouseFollow * dt * 10;
    moth.vy += dy * MOTH.mouseFollow * dt * 10;
  }

  const speedCap = MOTH.maxSpeed * (moth.slow > 0 ? 0.45 : 1);
  const speed = Math.hypot(moth.vx, moth.vy);
  if (speed > speedCap) {
    moth.vx = (moth.vx / speed) * speedCap;
    moth.vy = (moth.vy / speed) * speedCap;
  }
  moth.vx *= Math.pow(MOTH.drag, dt * 60);
  moth.vy *= Math.pow(MOTH.drag, dt * 60);

  moth.x += moth.vx * dt;
  moth.y += moth.vy * dt;
  moth.x = Math.max(24, Math.min(W - 24, moth.x));
  moth.y = Math.max(24, Math.min(H - 24, moth.y));

  if (Math.abs(moth.vx) > 30) moth.facing = moth.vx > 0 ? 1 : -1;
  moth.flap += dt * (6 + Math.min(10, speed / 60));
  if (moth.invuln > 0) moth.invuln -= dt;
  if (moth.slow > 0) moth.slow -= dt;

  moth.trail.push({ x: moth.x, y: moth.y, life: 1 });
  if (moth.trail.length > MOTH.trailLength) moth.trail.shift();
  for (const p of moth.trail) p.life -= dt * 2.4;
  while (moth.trail.length > 0 && moth.trail[0].life <= 0) moth.trail.shift();
}

// Called when a hazard lands: lose a flame, flash invulnerable, get knocked back.
export function hurtMoth(moth, fromX, fromY) {
  moth.invuln = MOTH.invulnSeconds;
  const dx = moth.x - fromX;
  const dy = moth.y - fromY;
  const d = Math.hypot(dx, dy) || 1;
  moth.vx = (dx / d) * 420;
  moth.vy = (dy / d) * 420;
  moth.trail.length = 0;
}
