// Mothlight tuning: every number that shapes how the game feels lives here,
// so difficulty and scoring can be retuned without touching the other files.

export const W = 1280;
export const H = 720;

export const LIVES = 3;
export const STEP = 1 / 60;
export const BEST_KEY = 'mothlight-best';

// The moth: how fast it answers the mouse and the keys.
export const MOTH = {
  radius: 20,
  accel: 2600,
  maxSpeed: 560,
  mouseFollow: 14,
  drag: 0.86,
  invulnSeconds: 2.0,
  trailLength: 26,
};

// Moonpetals: points, combo growth, magnet pull and lifetime.
export const PETAL = {
  basePoints: 10,
  comboStep: 5,
  comboWindow: 4.0,
  magnetRadius: 150,
  magnetPull: 900,
  collectRadius: 34,
  lifeSeconds: 9,
  spawnEvery: 0.85,
  maxOnScreen: 14,
};

// Thorn-spores: falling hazards. Speed and density grow with the wave.
export const SPORE = {
  radius: 15,
  baseSpeed: 120,
  speedPerWave: 26,
  maxSpeed: 420,
  spawnBase: 1.15,
  spawnPerWave: -0.07,
  minSpawn: 0.42,
  dareRadius: 78,
  darePoints: 25,
};

// Bats sweep across the screen in a sine wave.
export const BAT = {
  radius: 22,
  baseSpeed: 300,
  speedPerWave: 18,
  sweepEveryBase: 9,
  sweepPerWave: -0.6,
  minSweepEvery: 3.5,
};

// Spider webs slow the moth while it is caught inside one.
export const WEB = {
  radius: 64,
  slowFactor: 0.45,
  slowSeconds: 1.1,
  spawnEveryBase: 14,
  spawnPerWave: -0.8,
  minSpawnEvery: 6,
};

// Waves: each lasts WAVE_SECONDS, then a short clear banner and a bonus.
export const WAVE_SECONDS = 26;
export const WAVE_CLEAR_SECONDS = 2.6;
export const WAVE_BONUS = 100;

// The seed the screenshot stager uses, so every staged shot is reproducible.
export const SHOT_SEED = 1;

// Palette of the night garden.
export const COLORS = {
  skyTop: '#0b1026',
  skyMid: '#1a1440',
  skyLow: '#2c1a4d',
  moon: '#f5eeda',
  moonGlow: '#e8d88a',
  petal: '#ffd76a',
  petalCore: '#fff3c4',
  spore: '#c65a7a',
  sporeCore: '#7a2e4d',
  bat: '#3a2b52',
  batWing: '#241a38',
  web: '#cfd6e4',
  mothBody: '#e8e0c8',
  mothWing: '#b8e6c8',
  mothWingSpot: '#7ec8a0',
  lantern: '#ffcf5e',
  hudText: '#f5eeda',
  hudDim: '#b9aed6',
};
