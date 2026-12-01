// MOTHLIGHT tuning — every number that shapes how the game feels lives here,
// so balance can be changed without touching the logic in world.js.
export const CONFIG = {
  // Canvas playfield (fixed logical size; the page scales it with CSS).
  WIDTH: 1280,
  HEIGHT: 720,

  // The moth.
  MOTH_RADIUS: 15,
  MOTH_ACCEL: 2600,
  MOTH_MAX_SPEED: 430,
  MOTH_FRICTION: 0.86, // per-frame velocity retention when no key is held
  MOTH_MOUSE_SPEED: 620, // top speed while steering toward the mouse
  DASH_SPEED: 980,
  DASH_TIME: 0.22, // seconds of dash burst
  DASH_COOLDOWN: 1.15, // seconds before the next dash
  HIT_INVULN: 1.6, // seconds of blinking safety after a hit

  // Lives and waves.
  START_LIVES: 3,
  WAVE_SPORE_TARGET: (wave) => 10 + wave * 3, // spores to clear a wave
  WAVE_CLEAR_BONUS: (wave) => 50 * wave,

  // Scoring: a spore pays 10 x the combo multiplier; a near miss pays 5 x it.
  SPORE_BASE: 10,
  NEAR_MISS_BASE: 5,
  COMBO_WINDOW: 2.5, // seconds to keep the chain alive
  COMBO_STEP: 4, // every 4 chain steps the multiplier grows by one
  COMBO_MAX_MULT: 5,

  // Spawning.
  SPORE_INTERVAL: 0.85, // seconds between spore spawns
  SPORE_FALL_SPEED: 34, // spores drift down slowly
  SPORE_MAX: 26,
  CINDER_INTERVAL: (wave) => Math.max(0.34, 1.05 - wave * 0.09),
  CINDER_SPEED: (wave) => 120 + wave * 26,
  CINDER_MAX: (wave) => Math.min(6 + wave * 3, 30),
  THORN_FROM_WAVE: 2,
  THORN_INTERVAL: 3.4,
  THORN_SPEED: 95,
  WALL_FROM_WAVE: 3,
  WALL_INTERVAL: 9.5,
  WALL_FALL_SPEED: 78,
  WALL_GAP: 200, // px wide safe gap in an ember wall

  // Radii and near-miss ring.
  SPORE_RADIUS: 11,
  CINDER_RADIUS: 12,
  THORN_RADIUS: 17,
  NEAR_MISS_RING: 52, // cinders passing inside this ring (without hitting) pay risk

  // Juice.
  SHAKE_ON_HIT: 14,
  PARTICLE_BURST: 14,
};
