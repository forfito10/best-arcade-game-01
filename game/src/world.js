// The night garden: entities, spawning, waves, collisions and scoring.
// World knows nothing about drawing or input devices — main.js feeds it the
// player's intent each frame and render.js paints whatever it holds.
import { CONFIG as C } from './config.js';
import { makeRng, range } from './random.js';

export const SCREENS = { TITLE: 'title', PLAYING: 'playing', PAUSED: 'paused', OVER: 'over' };

export function newWorld(seed = 1) {
  const rng = makeRng(seed);
  return {
    rng,
    time: 0,
    screen: SCREENS.TITLE,
    score: 0,
    best: 0,
    lives: C.START_LIVES,
    wave: 1,
    combo: 0,
    comboTimer: 0,
    mult: 1,
    sporesThisWave: 0,
    waveBanner: '',
    waveBannerAt: -10,
    flash: 0, // red flash on hit, 0..1
    shake: 0, // screen shake magnitude
    sporeTimer: 0.4,
    cinderTimer: 0.8,
    thornTimer: 2.5,
    wallTimer: 6,
    moth: {
      x: C.WIDTH / 2,
      y: C.HEIGHT - 150,
      vx: 0,
      vy: 0,
      angle: -Math.PI / 2,
      flap: 0,
      dashTime: 0,
      dashCooldown: 0,
      dashDirX: 0,
      dashDirY: -1,
      invuln: 0,
      trail: [],
    },
    spores: [],
    cinders: [],
    thorns: [],
    walls: [], // each wall is a row of cinder-like embers with a gap
    particles: [],
    floaters: [], // floating score popups: {x, y, text, color, ttl}
    stars: Array.from({ length: 90 }, () => ({
      x: rng() * C.WIDTH,
      y: rng() * C.HEIGHT * 0.55,
      r: range(rng, 0.6, 2.1),
      phase: rng() * Math.PI * 2,
      speed: range(rng, 0.4, 1.6),
    })),
    plants: Array.from({ length: 26 }, (_, i) => ({
      x: (i / 25) * C.WIDTH + range(rng, -14, 14),
      h: range(rng, 26, 78),
      lean: range(rng, -0.3, 0.3),
      hue: rng() < 0.5 ? 'leaf' : 'bloom',
      seed: rng() * 10,
    })),
    fireflies: Array.from({ length: 14 }, () => ({
      x: rng() * C.WIDTH,
      y: range(rng, C.HEIGHT * 0.45, C.HEIGHT * 0.9),
      phase: rng() * Math.PI * 2,
      speed: range(rng, 0.2, 0.7),
    })),
  };
}

export function startGame(world) {
  world.screen = SCREENS.PLAYING;
  world.score = 0;
  world.lives = C.START_LIVES;
  world.wave = 1;
  world.combo = 0;
  world.comboTimer = 0;
  world.mult = 1;
  world.sporesThisWave = 0;
  world.sporeTimer = 0.4;
  world.cinderTimer = 0.8;
  world.thornTimer = 2.5;
  world.wallTimer = 6;
  world.spores = [];
  world.cinders = [];
  world.thorns = [];
  world.walls = [];
  world.particles = [];
  world.floaters = [];
  world.flash = 0;
  world.shake = 0;
  const m = world.moth;
  m.x = C.WIDTH / 2;
  m.y = C.HEIGHT - 150;
  m.vx = 0;
  m.vy = 0;
  m.dashTime = 0;
  m.dashCooldown = 0;
  m.invuln = 1;
  m.trail = [];
  showBanner(world, 'WAVE 1 — gather moonspores');
}

export function showBanner(world, text) {
  world.waveBanner = text;
  world.waveBannerAt = world.time;
}

function spawnSpore(world, x, y) {
  const rng = world.rng;
  world.spores.push({
    x: x ?? range(rng, 40, C.WIDTH - 40),
    y: y ?? -20,
    r: C.SPORE_RADIUS,
    vy: C.SPORE_FALL_SPEED + range(rng, -8, 14),
    sway: range(rng, 0, Math.PI * 2),
    swaySpeed: range(rng, 0.6, 1.6),
    hue: rng() < 0.72 ? 'gold' : 'cyan',
    pulse: rng() * Math.PI * 2,
  });
}

function spawnCinder(world) {
  const rng = world.rng;
  world.cinders.push({
    x: range(rng, 30, C.WIDTH - 30),
    y: -24,
    r: C.CINDER_RADIUS + range(rng, -2, 4),
    vy: C.CINDER_SPEED(world.wave) * range(rng, 0.85, 1.25),
    sway: range(rng, 0, Math.PI * 2),
    swaySpeed: range(rng, 1.2, 2.6),
    swayAmp: range(rng, 12, 42),
    nearMissed: false,
    seed: rng() * 10,
  });
}

function spawnThorn(world) {
  const rng = world.rng;
  const fromLeft = rng() < 0.5;
  world.thorns.push({
    x: fromLeft ? -30 : C.WIDTH + 30,
    y: range(rng, 90, C.HEIGHT - 190),
    r: C.THORN_RADIUS,
    vx: (fromLeft ? 1 : -1) * C.THORN_SPEED * range(rng, 0.9, 1.3),
    bob: range(rng, 0, Math.PI * 2),
    bobSpeed: range(rng, 1.4, 2.4),
    bobAmp: range(rng, 18, 44),
    spikes: 8,
    rot: rng() * Math.PI,
    rotSpeed: range(rng, -1.2, 1.2),
  });
}

function spawnWall(world) {
  const rng = world.rng;
  const gapX = range(rng, 140, C.WIDTH - 140 - C.WALL_GAP);
  const embers = [];
  for (let x = 24; x < C.WIDTH - 20; x += 44) {
    if (x > gapX - 10 && x < gapX + C.WALL_GAP + 10) continue;
    embers.push({ x, y: -24, r: 11, seed: rng() * 10 });
  }
  world.walls.push({ embers, vy: C.WALL_FALL_SPEED, gapX });
}

function burst(world, x, y, color, n, speed) {
  for (let i = 0; i < n; i++) {
    const a = world.rng() * Math.PI * 2;
    const s = range(world.rng, speed * 0.3, speed);
    world.particles.push({
      x, y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      ttl: range(world.rng, 0.35, 0.8),
      maxTtl: 0.8,
      r: range(world.rng, 1.5, 3.6),
      color,
    });
  }
}

function floater(world, x, y, text, color) {
  world.floaters.push({ x, y, text, color, ttl: 1.1 });
}

function collectSpore(world, spore, sounds) {
  world.combo += 1;
  world.comboTimer = C.COMBO_WINDOW;
  world.mult = Math.min(1 + Math.floor(world.combo / C.COMBO_STEP), C.COMBO_MAX_MULT);
  const gained = C.SPORE_BASE * world.mult;
  world.score += gained;
  world.sporesThisWave += 1;
  burst(world, spore.x, spore.y, spore.hue === 'gold' ? '#ffd76a' : '#7fe8ff', 12, 160);
  floater(world, spore.x, spore.y - 14, `+${gained}`, '#ffe9a3');
  if (sounds) sounds.collect(world.combo);
  if (world.sporesThisWave >= C.WAVE_SPORE_TARGET(world.wave)) {
    const bonus = C.WAVE_CLEAR_BONUS(world.wave);
    world.score += bonus;
    floater(world, C.WIDTH / 2, C.HEIGHT / 2 - 60, `WAVE CLEAR  +${bonus}`, '#b6ff9e');
    if (sounds) sounds.waveClear();
    world.wave += 1;
    world.sporesThisWave = 0;
    world.cinders = [];
    world.thorns = [];
    world.walls = [];
    showBanner(world, `WAVE ${world.wave} — faster embers`);
  }
}

function hitMoth(world, sounds) {
  if (world.moth.invuln > 0 || world.moth.dashTime > 0) return;
  world.lives -= 1;
  world.combo = 0;
  world.mult = 1;
  world.comboTimer = 0;
  world.flash = 1;
  world.shake = C.SHAKE_ON_HIT;
  const m = world.moth;
  burst(world, m.x, m.y, '#ff5a4e', 22, 260);
  floater(world, m.x, m.y - 30, world.lives > 0 ? 'OUCH — a cinder!' : '', '#ff8a7a');
  if (sounds) sounds.hit();
  if (world.lives <= 0) {
    world.screen = SCREENS.OVER;
    world.best = Math.max(world.best, world.score);
    if (sounds) sounds.gameOver();
  } else {
    m.invuln = C.HIT_INVULN;
  }
}

// Steer the moth. `intent` is {mx, my, mouse, mouseX, mouseY, now, dash} from main.js.
export function updatePlaying(world, dt, intent, sounds) {
  const m = world.moth;
  world.time += dt;
  if (world.flash > 0) world.flash = Math.max(0, world.flash - dt * 2.2);
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 34);
  if (m.invuln > 0) m.invuln -= dt;
  if (m.dashCooldown > 0) m.dashCooldown -= dt;

  // Dash: a burst in the current move direction (or toward the mouse).
  if (intent.dash && m.dashCooldown <= 0 && m.dashTime <= 0) {
    let dx = intent.mx;
    let dy = intent.my;
    if (dx === 0 && dy === 0 && intent.mouse) {
      dx = intent.mouseX - m.x;
      dy = intent.mouseY - m.y;
    }
    const len = Math.hypot(dx, dy);
    if (len > 1) {
      m.dashDirX = dx / len;
      m.dashDirY = dy / len;
    } else {
      m.dashDirX = 0;
      m.dashDirY = -1;
    }
    m.dashTime = C.DASH_TIME;
    m.dashCooldown = C.DASH_COOLDOWN;
    if (sounds) sounds.dash();
  }

  if (m.dashTime > 0) {
    m.dashTime -= dt;
    m.vx = m.dashDirX * C.DASH_SPEED;
    m.vy = m.dashDirY * C.DASH_SPEED;
    m.trail.push({ x: m.x, y: m.y, ttl: 0.28 });
  } else if (intent.mx !== 0 || intent.my !== 0) {
    m.vx += intent.mx * C.MOTH_ACCEL * dt;
    m.vy += intent.my * C.MOTH_ACCEL * dt;
    const speed = Math.hypot(m.vx, m.vy);
    if (speed > C.MOTH_MAX_SPEED) {
      m.vx = (m.vx / speed) * C.MOTH_MAX_SPEED;
      m.vy = (m.vy / speed) * C.MOTH_MAX_SPEED;
    }
  } else if (intent.mouse && intent.now - intent.mouseAt < 2.5) {
    // Mouse steering: glide toward the pointer, easing in as we arrive.
    const dx = intent.mouseX - m.x;
    const dy = intent.mouseY - m.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 6) {
      const want = Math.min(C.MOTH_MOUSE_SPEED, dist * 6);
      m.vx += ((dx / dist) * want - m.vx) * Math.min(1, dt * 10);
      m.vy += ((dy / dist) * want - m.vy) * Math.min(1, dt * 10);
    } else {
      m.vx *= Math.pow(0.02, dt);
      m.vy *= Math.pow(0.02, dt);
    }
  } else {
    m.vx *= Math.pow(C.MOTH_FRICTION, dt * 60);
    m.vy *= Math.pow(C.MOTH_FRICTION, dt * 60);
  }

  m.x += m.vx * dt;
  m.y += m.vy * dt;
  m.x = Math.max(24, Math.min(C.WIDTH - 24, m.x));
  m.y = Math.max(76, Math.min(C.HEIGHT - 56, m.y));
  if (Math.hypot(m.vx, m.vy) > 30) {
    m.angle = Math.atan2(m.vy, m.vx);
  }
  m.flap += dt * (6 + Math.hypot(m.vx, m.vy) / 60);
  for (const t of m.trail) t.ttl -= dt;
  m.trail = m.trail.filter((t) => t.ttl > 0);

  // Combo decay.
  if (world.comboTimer > 0) {
    world.comboTimer -= dt;
    if (world.comboTimer <= 0) {
      world.combo = 0;
      world.mult = 1;
    }
  }

  // Spawning.
  world.sporeTimer -= dt;
  if (world.sporeTimer <= 0 && world.spores.length < C.SPORE_MAX) {
    spawnSpore(world);
    world.sporeTimer = C.SPORE_INTERVAL * range(world.rng, 0.75, 1.25);
  }
  world.cinderTimer -= dt;
  if (world.cinderTimer <= 0 && world.cinders.length < C.CINDER_MAX(world.wave)) {
    spawnCinder(world);
    world.cinderTimer = C.CINDER_INTERVAL(world.wave) * range(world.rng, 0.8, 1.2);
  }
  if (world.wave >= C.THORN_FROM_WAVE) {
    world.thornTimer -= dt;
    if (world.thornTimer <= 0) {
      spawnThorn(world);
      world.thornTimer = C.THORN_INTERVAL * range(world.rng, 0.85, 1.3);
    }
  }
  if (world.wave >= C.WALL_FROM_WAVE) {
    world.wallTimer -= dt;
    if (world.wallTimer <= 0) {
      spawnWall(world);
      world.wallTimer = C.WALL_INTERVAL * range(world.rng, 0.9, 1.2);
    }
  }

  // Move spores.
  for (const s of world.spores) {
    s.y += s.vy * dt;
    s.sway += s.swaySpeed * dt;
    s.x += Math.sin(s.sway) * 14 * dt;
    s.pulse += dt * 3;
  }
  world.spores = world.spores.filter((s) => s.y < C.HEIGHT + 30);

  // Move cinders, paying near misses.
  for (const c of world.cinders) {
    c.y += c.vy * dt;
    c.sway += c.swaySpeed * dt;
    c.x += Math.sin(c.sway) * c.swayAmp * dt;
    const d = Math.hypot(c.x - m.x, c.y - m.y);
    if (!c.nearMissed && d < C.NEAR_MISS_RING && d > c.r + C.MOTH_RADIUS) {
      c.nearMissed = true;
      world.combo += 1;
      world.comboTimer = C.COMBO_WINDOW;
      world.mult = Math.min(1 + Math.floor(world.combo / C.COMBO_STEP), C.COMBO_MAX_MULT);
      const gained = C.NEAR_MISS_BASE * world.mult;
      world.score += gained;
      floater(world, m.x, m.y - 34, `NEAR MISS +${gained}`, '#ffb46a');
      burst(world, (c.x + m.x) / 2, (c.y + m.y) / 2, '#ffb46a', 5, 90);
      if (sounds) sounds.nearMiss();
    }
  }
  world.cinders = world.cinders.filter((c) => c.y < C.HEIGHT + 40);

  // Move thorn-orbs.
  for (const t of world.thorns) {
    t.x += t.vx * dt;
    t.bob += t.bobSpeed * dt;
    t.y += Math.sin(t.bob) * t.bobAmp * dt;
    t.rot += t.rotSpeed * dt;
  }
  world.thorns = world.thorns.filter((t) => t.x > -60 && t.x < C.WIDTH + 60);

  // Move ember walls.
  for (const w of world.walls) {
    for (const e of w.embers) e.y += w.vy * dt;
  }
  world.walls = world.walls.filter((w) => w.embers[0] && w.embers[0].y < C.HEIGHT + 40);

  // Particles and floaters.
  for (const p of world.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= Math.pow(0.2, dt);
    p.vy *= Math.pow(0.2, dt);
    p.ttl -= dt;
  }
  world.particles = world.particles.filter((p) => p.ttl > 0);
  for (const f of world.floaters) {
    f.y -= 34 * dt;
    f.ttl -= dt;
  }
  world.floaters = world.floaters.filter((f) => f.ttl > 0);

  // Collisions: spores are good, everything else hurts.
  for (let i = world.spores.length - 1; i >= 0; i--) {
    const s = world.spores[i];
    if (Math.hypot(s.x - m.x, s.y - m.y) < s.r + C.MOTH_RADIUS + 4) {
      world.spores.splice(i, 1);
      collectSpore(world, s, sounds);
    }
  }
  if (m.invuln <= 0 && m.dashTime <= 0) {
    for (const c of world.cinders) {
      if (Math.hypot(c.x - m.x, c.y - m.y) < c.r + C.MOTH_RADIUS - 2) {
        hitMoth(world, sounds);
        break;
      }
    }
    if (world.screen === SCREENS.PLAYING) {
      for (const t of world.thorns) {
        if (Math.hypot(t.x - m.x, t.y - m.y) < t.r + C.MOTH_RADIUS - 3) {
          hitMoth(world, sounds);
          break;
        }
      }
    }
    if (world.screen === SCREENS.PLAYING) {
      outer: for (const w of world.walls) {
        for (const e of w.embers) {
          if (Math.hypot(e.x - m.x, e.y - m.y) < e.r + C.MOTH_RADIUS - 2) {
            hitMoth(world, sounds);
            break outer;
          }
        }
      }
    }
  }
}

// Ambient motion on the title screen: the garden breathes while we wait.
export function updateTitle(world, dt) {
  world.time += dt;
  for (const f of world.fireflies) {
    f.phase += f.speed * dt;
    f.x += Math.sin(f.phase * 0.7) * 12 * dt;
    f.y += Math.cos(f.phase * 0.9) * 8 * dt;
  }
  if (world.spores.length < 9 && world.rng() < dt * 0.8) {
    spawnSpore(world, range(world.rng, 60, C.WIDTH - 60), range(world.rng, 120, C.HEIGHT - 220));
  }
  for (const s of world.spores) {
    s.pulse += dt * 3;
    s.y += Math.sin(s.pulse) * 6 * dt;
  }
}
