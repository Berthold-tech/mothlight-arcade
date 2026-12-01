// Deterministic staging for screenshots: ?shot=start|play|wave|end with
// &seed=N arranges a fixed scene with no user input, so the four screenshots
// are reproducible. main.js paints the staged scene twice and then sets
// window.__shotReady.

import { spawnBat, spawnSpore, spawnWeb } from './hazards.js';
import { spawnPetal } from './petals.js';
import { startWave, waveName } from './waves.js';

function seedGarden(state) {
  state.petals.length = 0;
  state.spores.length = 0;
  state.bats.length = 0;
  state.webs.length = 0;
  state.particles.length = 0;
  for (let i = 0; i < 5; i += 1) spawnPetal(state);
}

export function stageShot(name, state) {
  seedGarden(state);
  state.shake = 0;
  state.deathFlash = 0;
  if (name === 'start') {
    // Title screen: the garden is calm, the moth hovers, petals drift.
    state.screen = 'title';
    state.score = 0;
    state.wave = 1;
    state.lives = 3;
    state.combo = 0;
    state.moth.x = 640;
    state.moth.y = 560;
    return { screen: 'title', best: 2450 };
  }
  if (name === 'play') {
    // The busy wave-3 cover: score up, combo hot, spores, bats and petals everywhere.
    startWave(state, 3);
    state.screen = 'playing';
    state.score = 2450;
    state.combo = 12;
    state.comboTimer = 3.2;
    state.bestCombo = 14;
    state.stats.collected = 61;
    state.stats.nearMiss = 9;
    state.moth.x = 620;
    state.moth.y = 380;
    state.moth.vx = 120;
    state.moth.vy = -60;
    for (let i = 0; i < 18; i += 1) state.moth.trail.push({ x: 620 - i * 7, y: 380 + i * 3, life: 1 - i / 22 });
    for (let i = 0; i < 7; i += 1) spawnPetal(state);
    // Hazards must sit ON screen in a still frame: staged spores and bats
    // are placed by hand, not at their off-screen spawn points.
    const sporeSpots = [[180, 180], [420, 130], [880, 200], [1120, 330], [300, 480], [760, 560], [1010, 520], [150, 320], [980, 120]];
    for (const [sx, sy] of sporeSpots) spawnSpore(state, sx, sy);
    for (let i = 0; i < 3; i += 1) {
      spawnBat(state, i % 2 === 0);
      const b = state.bats[state.bats.length - 1];
      b.x = 220 + i * 400;
      b.y = 150 + i * 110;
      b.baseY = b.y;
    }
    spawnWeb(state);
    state.webs[0].x = 230;
    state.webs[0].y = 300;
    // A few collect bursts frozen mid-sparkle near the moth.
    for (let i = 0; i < 16; i += 1) {
      state.particles.push({
        x: 640 + (state.rng.next() - 0.5) * 220,
        y: 360 + (state.rng.next() - 0.5) * 160,
        vx: 0, vy: 0, r: 2 + state.rng.next() * 3, life: 0.7, max: 0.9,
        color: state.rng.pick(['#ffd76a', '#fff3c4', '#b8e6c8']),
      });
    }
    return { screen: 'playing', best: 2450 };
  }
  if (name === 'wave') {
    startWave(state, 2);
    state.screen = 'waveclear';
    state.score = 1180;
    state.combo = 8;
    state.comboTimer = 2.0;
    state.bestCombo = 11;
    state.stats.collected = 34;
    state.stats.nearMiss = 4;
    state.banner = { title: 'WAVE 2 CLEAR!', sub: '+150 bonus  ·  Next: ' + waveName(3), t: 2.0, max: 2.6 };
    state.moth.x = 640;
    state.moth.y = 400;
    for (const [sx, sy] of [[220, 180], [420, 140], [900, 170], [1080, 300]]) spawnSpore(state, sx, sy);
    for (let i = 0; i < 5; i += 1) spawnPetal(state);
    return { screen: 'waveclear', best: 2450 };
  }
  // 'end': game over with a final score and stats.
  state.screen = 'gameover';
  state.score = 3120;
  state.wave = 4;
  state.lives = 0;
  state.combo = 0;
  state.bestCombo = 18;
  state.stats.collected = 87;
  state.stats.nearMiss = 12;
  state.deathReason = 'Bat strike! The lantern fades…';
  state.moth.x = 640;
  state.moth.y = 360;
  return { screen: 'gameover', best: 3120 };
}
