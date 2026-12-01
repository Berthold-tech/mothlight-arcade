// Mothlight boot and the one loop: input is read every frame, the world
// advances in fixed 1/60 s steps, and the renderer paints what is there.
// Screens: title, playing, waveclear, paused, game over.
//
// ?seed=N fixes the random pattern. ?shot=start|play|wave|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.

import { BEST_KEY, H, LIVES, STEP, W } from './config.js';
import { createRandom } from './random.js';
import { ACTION_CONFIRM, ACTION_PAUSE, ACTION_RESTART, createInput } from './input.js';
import { playChime, playDare, playStart, playThud, unlockAudio } from './audio.js';
import { createMoth, hurtMoth, resetMoth, updateMoth } from './moth.js';
import { updatePetals } from './petals.js';
import { updateHazards } from './hazards.js';
import { startWave, updateWaveClear, updateWaves } from './waves.js';
import { createRenderer, spawnBurst, updateParticles } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);

function makeState() {
  const rng = createRandom(seed);
  const flowers = [];
  const colors = ['#ffd76a', '#c9a7ff', '#8fd8ff', '#ffb3c8'];
  for (let i = 0; i < 26; i += 1) {
    flowers.push({
      x: 20 + rng.range(0, W - 40),
      y: H - rng.range(6, 46),
      lean: rng.range(-14, 14),
      phase: rng.range(0, Math.PI * 2),
      color: colors[i % colors.length],
    });
  }
  const fireflies = [];
  for (let i = 0; i < 34; i += 1) {
    fireflies.push({
      x: rng.range(0, W),
      y: rng.range(60, H - 120),
      phase: rng.range(0, Math.PI * 2),
      vx: rng.range(-9, 9),
      vy: rng.range(-6, 6),
    });
  }
  return {
    rng,
    time: 0,
    screen: 'title',
    score: 0,
    combo: 0,
    comboTimer: 0,
    bestCombo: 0,
    wave: 1,
    waveTime: 0,
    waveClearTime: 0,
    lives: LIVES,
    moth: createMoth(),
    petals: [],
    spores: [],
    bats: [],
    webs: [],
    particles: [],
    flowers,
    fireflies,
    banner: null,
    shake: 0,
    deathFlash: 0,
    deathReason: '',
    petalTimer: 0.5,
    sporeTimer: 1,
    batTimer: 9,
    webTimer: 14,
    spiralTimer: 7,
    stats: { collected: 0, nearMiss: 0 },
  };
}

const state = makeState();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off: the best score then lasts this visit only.
  }
}

function resetGame() {
  const keep = { rng: state.rng, flowers: state.flowers, fireflies: state.fireflies };
  const fresh = makeState();
  fresh.rng = keep.rng;
  fresh.flowers = keep.flowers;
  fresh.fireflies = keep.fireflies;
  Object.assign(state, fresh);
  resetMoth(state.moth);
  startWave(state, 1);
  state.screen = 'playing';
}

function runShot(name) {
  const scene = stageShot(name, state);
  let painted = 0;
  function paint() {
    renderer.draw(state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = 'title';
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    unlockAudio();
    playStart();
    resetGame();
    screen = 'playing';
    state.screen = 'playing';
    announce('Playing. Three lantern flames.');
  }

  function endGame(reason) {
    state.deathReason = reason;
    screen = 'gameover';
    state.screen = 'gameover';
    if (state.score > best) {
      best = state.score;
      saveBest(best);
    }
    announce(`Game over. Score ${state.score}. Best ${best}.`);
  }

  function applyEvents(events) {
    for (const e of events) {
      if (e.type === 'collect') {
        state.score += e.points;
        spawnBurst(state, e.x, e.y, '#ffd76a', e.golden ? 22 : 14);
        spawnBurst(state, e.x, e.y, '#fff3c4', 6, 140);
        playChime(e.combo);
      } else if (e.type === 'dare') {
        state.score += e.points;
        spawnBurst(state, e.x, e.y, '#8fd8ff', 8, 180);
        playDare();
      } else if (e.type === 'hit') {
        state.lives -= 1;
        state.combo = 0;
        state.shake = 14;
        state.deathFlash = 0.5;
        hurtMoth(state.moth, e.x, e.y);
        spawnBurst(state, state.moth.x, state.moth.y, '#ff5e6e', 22, 320);
        playThud();
        announce(`${e.reason} ${state.lives} ${state.lives === 1 ? 'flame' : 'flames'} left.`);
        if (state.lives <= 0) endGame(e.reason);
      } else if (e.type === 'web') {
        announce('Caught in a web — slowed!');
      } else if (e.type === 'waveclear') {
        screen = 'waveclear';
        state.screen = 'waveclear';
        announce(`Wave ${e.wave} clear. Bonus ${e.bonus}.`);
      }
    }
  }

  function step() {
    state.time += STEP;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - STEP * 34);
    if (state.deathFlash > 0) state.deathFlash = Math.max(0, state.deathFlash - STEP * 1.6);
    if (state.banner && state.banner.t > 0 && screen === 'playing') state.banner.t -= STEP;
    for (const f of state.fireflies) {
      f.x += f.vx * STEP;
      f.y += f.vy * STEP + Math.sin(state.time + f.phase) * 6 * STEP;
      if (f.x < 0) f.x = W;
      if (f.x > W) f.x = 0;
      if (f.y < 40) f.y = 40;
      if (f.y > H - 60) f.y = H - 60;
    }
    updateParticles(state, STEP);
    if (screen === 'title') {
      state.moth.flap += STEP * 8;
      return;
    }
    if (screen === 'waveclear') {
      updateWaveClear(state, STEP);
      screen = state.screen;
      updateMoth(state.moth, input, STEP);
      return;
    }
    updateMoth(state.moth, input, STEP);
    applyEvents(updatePetals(state, STEP));
    applyEvents(updateHazards(state, STEP));
    if (screen === 'playing') applyEvents(updateWaves(state, STEP));
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_RESTART && (screen === 'gameover' || screen === 'playing' || screen === 'waveclear')) {
      startGame();
      return;
    }
    if (actions & ACTION_CONFIRM && (screen === 'title' || screen === 'gameover')) {
      startGame();
      return;
    }
    if (actions & ACTION_PAUSE && screen === 'playing') {
      screen = 'paused';
      state.screen = 'paused';
      announce('Paused.');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === 'paused') {
      screen = 'playing';
      state.screen = 'playing';
      announce('Playing.');
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === 'title' || screen === 'playing' || screen === 'waveclear') {
      while (accumulator >= STEP && (screen === 'title' || screen === 'playing' || screen === 'waveclear')) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(state, screen, best);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === 'playing') {
      screen = 'paused';
      state.screen = 'paused';
      announce('Paused.');
    }
  });

  // Playtest hook: lets an automated run read the live game state.
  window.__game = {
    state,
    get screen() { return screen; },
    get score() { return state.score; },
    get wave() { return state.wave; },
    get lives() { return state.lives; },
  };

  announce('Mothlight. Press Space or click to fly.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
