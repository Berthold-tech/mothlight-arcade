// The wave director: raises density and speed every wave, introduces a new
// pattern each wave, and runs the clear banner and bonus between waves.

import { BAT, SPORE, WAVE_BONUS, WAVE_CLEAR_SECONDS, WAVE_SECONDS, WEB } from './config.js';
import { spawnBat, spawnSpiral, spawnSpore, spawnWeb } from './hazards.js';
import { clearHazards } from './hazards.js';
import { spawnPetal } from './petals.js';
import { playFanfare, playWhoosh } from './audio.js';

export function waveName(wave) {
  if (wave === 1) return 'First Light';
  if (wave === 2) return 'Bat Sweep';
  if (wave === 3) return 'Spore Storm';
  if (wave === 4) return 'Webbed Garden';
  return `Night Deepens ${wave}`;
}

export function startWave(state, wave) {
  state.wave = wave;
  state.waveTime = 0;
  state.sporeTimer = 0.4;
  state.batTimer = wave >= 2 ? 3 : 999;
  state.webTimer = wave >= 4 ? 5 : 999;
  state.spiralTimer = wave >= 3 ? 7 : 999;
  state.banner = { title: `WAVE ${wave}`, sub: waveName(wave), t: 2.2, max: 2.2 };
  // A fresh wave always seeds a few petals so the player has something to chase.
  for (let i = 0; i < 4; i += 1) spawnPetal(state);
}

export function updateWaves(state, dt) {
  const events = [];
  state.waveTime += dt;

  // Thorn-spore rain, faster as waves climb.
  state.sporeTimer -= dt;
  if (state.sporeTimer <= 0) {
    spawnSpore(state);
    if (state.wave >= 3 && state.rng.chance(0.3)) spawnSpore(state);
    const every = Math.max(SPORE.minSpawn, SPORE.spawnBase + SPORE.spawnPerWave * (state.wave - 1));
    state.sporeTimer = every * state.rng.range(0.7, 1.3);
  }

  // Bat sweeps from wave 2 on.
  if (state.wave >= 2) {
    state.batTimer -= dt;
    if (state.batTimer <= 0) {
      spawnBat(state, state.rng.chance(0.5));
      playWhoosh();
      const every = Math.max(BAT.minSweepEvery, BAT.sweepEveryBase + BAT.sweepPerWave * (state.wave - 1));
      state.batTimer = every * state.rng.range(0.8, 1.2);
    }
  }

  // Spiral bursts from wave 3 on.
  if (state.wave >= 3) {
    state.spiralTimer -= dt;
    if (state.spiralTimer <= 0) {
      spawnSpiral(state, state.rng.range(200, 1080), 90);
      state.spiralTimer = Math.max(5, 11 - state.wave * 0.7);
    }
  }

  // Spider webs from wave 4 on.
  if (state.wave >= 4) {
    state.webTimer -= dt;
    if (state.webTimer <= 0) {
      spawnWeb(state);
      const every = Math.max(WEB.minSpawnEvery, WEB.spawnEveryBase + WEB.spawnPerWave * (state.wave - 1));
      state.webTimer = every;
    }
  }

  // Wave clear: bonus, fanfare, banner, then the next wave begins.
  if (state.waveTime >= WAVE_SECONDS) {
    state.score += WAVE_BONUS + state.wave * 25;
    clearHazards(state);
    playFanfare();
    events.push({ type: 'waveclear', wave: state.wave, bonus: WAVE_BONUS + state.wave * 25 });
    state.screen = 'waveclear';
    state.waveClearTime = 0;
    state.banner = { title: `WAVE ${state.wave} CLEAR!`, sub: `+${WAVE_BONUS + state.wave * 25} bonus`, t: WAVE_CLEAR_SECONDS, max: WAVE_CLEAR_SECONDS };
  }
  return events;
}

export function updateWaveClear(state, dt) {
  state.waveClearTime += dt;
  if (state.banner) state.banner.t -= dt;
  if (state.waveClearTime >= WAVE_CLEAR_SECONDS) {
    startWave(state, state.wave + 1);
    state.screen = 'playing';
  }
}
