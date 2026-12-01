// Deterministic screenshot states for MOTHLIGHT.
// ?shot=start | ?shot=play | ?shot=play2 | ?shot=end, with &seed=N.
// Each builds a fixed world directly from the seeded RNG, so the same URL
// always renders the same frame — the screenshots are real renders of the
// game's own code, reproducible on any machine.
import { CONFIG as C } from './config.js';
import { newWorld, startGame, showBanner, SCREENS } from './world.js';
import { makeRng, range } from './random.js';

function placeSpores(world, rng, count, yMin, yMax) {
  for (let i = 0; i < count; i++) {
    world.spores.push({
      x: range(rng, 60, C.WIDTH - 60),
      y: range(rng, yMin, yMax),
      r: C.SPORE_RADIUS,
      vy: C.SPORE_FALL_SPEED,
      sway: rng() * Math.PI * 2,
      swaySpeed: 1,
      hue: rng() < 0.7 ? 'gold' : 'cyan',
      pulse: rng() * Math.PI * 2,
    });
  }
}

function placeCinders(world, rng, count, yMin, yMax) {
  for (let i = 0; i < count; i++) {
    world.cinders.push({
      x: range(rng, 50, C.WIDTH - 50),
      y: range(rng, yMin, yMax),
      r: C.CINDER_RADIUS + range(rng, -2, 4),
      vy: 150,
      sway: rng() * Math.PI * 2,
      swaySpeed: 1.8,
      swayAmp: 28,
      nearMissed: false,
      seed: rng() * 10,
    });
  }
}

function placeThorns(world, rng, count) {
  for (let i = 0; i < count; i++) {
    world.thorns.push({
      x: range(rng, 120, C.WIDTH - 120),
      y: range(rng, 120, C.HEIGHT - 260),
      r: C.THORN_RADIUS,
      vx: 95,
      bob: rng() * Math.PI * 2,
      bobSpeed: 1.8,
      bobAmp: 30,
      spikes: 8,
      rot: rng() * Math.PI,
      rotSpeed: 0.8,
    });
  }
}

// A mid-gameplay frame: wave 2, combo alive, moth mid-dash, near-miss floater.
function shotPlay(world, rng) {
  startGame(world);
  world.wave = 2;
  world.score = 1240;
  world.combo = 7;
  world.mult = 2;
  world.comboTimer = 1.9;
  world.sporesThisWave = 6;
  world.moth.x = 640;
  world.moth.y = 430;
  world.moth.vx = 300;
  world.moth.vy = -140;
  world.moth.angle = Math.atan2(-140, 300);
  world.moth.dashTime = 0.14;
  world.moth.dashDirX = 0.9;
  world.moth.dashDirY = -0.43;
  world.moth.trail = [
    { x: 560, y: 468, ttl: 0.26 },
    { x: 590, y: 452, ttl: 0.2 },
    { x: 615, y: 440, ttl: 0.13 },
  ];
  placeSpores(world, rng, 14, 110, 620);
  placeCinders(world, rng, 9, 90, 560);
  // One cinder grazing past the moth: the near-miss moment.
  world.cinders.push({
    x: 700, y: 400, r: 12, vy: 160, sway: 0, swaySpeed: 1.5, swayAmp: 20,
    nearMissed: true, seed: 3,
  });
  world.floaters.push({ x: 700, y: 356, text: 'NEAR MISS +10', color: '#ffb46a', ttl: 1.0 });
  world.floaters.push({ x: 640, y: 330, text: '+20', color: '#ffe9a3', ttl: 0.9 });
  world.particles.push(
    { x: 700, y: 400, vx: 40, vy: -30, ttl: 0.5, maxTtl: 0.8, r: 3, color: '#ffb46a' },
    { x: 690, y: 412, vx: -50, vy: 20, ttl: 0.6, maxTtl: 0.8, r: 2.5, color: '#ffb46a' },
  );
  showBanner(world, '');
  world.waveBannerAt = -10;
}

// A harder frame: wave 4, two lives left, thorn-orbs and an ember wall closing in.
function shotPlay2(world, rng) {
  startGame(world);
  world.wave = 4;
  world.score = 3120;
  world.lives = 2;
  world.combo = 11;
  world.mult = 3;
  world.comboTimer = 2.1;
  world.sporesThisWave = 9;
  world.moth.x = 470;
  world.moth.y = 500;
  world.moth.vx = -260;
  world.moth.vy = -120;
  world.moth.angle = Math.atan2(-120, -260);
  world.moth.dashTime = 0.1;
  world.moth.dashDirX = -0.9;
  world.moth.dashDirY = -0.42;
  world.moth.trail = [
    { x: 540, y: 540, ttl: 0.26 },
    { x: 510, y: 522, ttl: 0.18 },
  ];
  placeSpores(world, rng, 12, 110, 600);
  placeCinders(world, rng, 10, 90, 480);
  placeThorns(world, rng, 3);
  // An ember wall sweeping down with a gap near the moth's lane.
  const gapX = 380;
  const embers = [];
  for (let x = 24; x < C.WIDTH - 20; x += 44) {
    if (x > gapX - 10 && x < gapX + C.WALL_GAP + 10) continue;
    embers.push({ x, y: 170, r: 11, seed: rng() * 10 });
  }
  world.walls.push({ embers, vy: C.WALL_FALL_SPEED, gapX });
  world.floaters.push({ x: 470, y: 440, text: '+30', color: '#ffe9a3', ttl: 1.0 });
  showBanner(world, '');
  world.waveBannerAt = -10;
}

// The game-over frame: final score on screen, wave reached, restart prompt.
function shotEnd(world) {
  startGame(world);
  world.screen = SCREENS.OVER;
  world.score = 2840;
  world.wave = 5;
  world.lives = 0;
  world.best = 2840;
  world.time = 1.5; // blink phase: the restart line is visible
  world.waveBanner = ''; // startGame's "WAVE 1" banner must not leak onto this screen
  world.waveBannerAt = -10;
  world.moth.x = 640;
  world.moth.y = 480;
}

export function applyShot(world, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  const seed = Number(params.get('seed') || '1') || 1;
  const rng = makeRng(seed);
  if (shot === 'start') {
    world.screen = SCREENS.TITLE;
    world.best = 1240;
    world.time = 1.5; // blink phase: the "PRESS ENTER" line is visible
    placeSpores(world, rng, 8, 300, 600);
    return true;
  }
  if (shot === 'play') {
    shotPlay(world, rng);
    return true;
  }
  if (shot === 'play2') {
    shotPlay2(world, rng);
    return true;
  }
  if (shot === 'end') {
    shotEnd(world);
    return true;
  }
  return false;
}
