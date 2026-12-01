// MOTHLIGHT — game loop and state machine.
// One frame: read input, step the world, paint it. The title, playing,
// paused and game-over screens are all states of the same world.
import { CONFIG as C } from './config.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { newWorld, startGame, updatePlaying, updateTitle, SCREENS } from './world.js';
import { render } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = C.WIDTH;
canvas.height = C.HEIGHT;

const input = new Input(canvas);
const sounds = new SoundBank();
const params = new URLSearchParams(window.location.search);
const world = newWorld(Number(params.get('seed') || '1') || 1);
const isShot = applyShot(world, params);

// Test hook: Playwright drives the game through window.__mothlight.
window.__mothlight = {
  world,
  start: () => {
    sounds.unlock();
    startGame(world);
  },
  state: () => ({
    screen: world.screen,
    score: world.score,
    lives: world.lives,
    wave: world.wave,
    combo: world.combo,
    spores: world.spores.length,
    cinders: world.cinders.length,
    moth: { x: Math.round(world.moth.x), y: Math.round(world.moth.y) },
  }),
};

let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  const move = input.moveVector();
  const dash = input.consumeDash();
  const click = input.consumeClick();
  const nowSec = now / 1000;

  if (world.screen === SCREENS.TITLE) {
    updateTitle(world, dt);
    if (input.wasPressed('Enter') || input.wasPressed('Space') || click) {
      sounds.unlock();
      sounds.start();
      startGame(world);
    }
  } else if (world.screen === SCREENS.PLAYING) {
    if (input.wasPressed('KeyP')) {
      world.screen = SCREENS.PAUSED;
    } else {
      updatePlaying(
        world,
        dt,
        {
          mx: move.x,
          my: move.y,
          mouse: input.mouse.active,
          mouseX: input.mouse.x,
          mouseY: input.mouse.y,
          mouseAt: input.mouse.lastMoveAt,
          now: nowSec,
          dash,
        },
        sounds,
      );
    }
  } else if (world.screen === SCREENS.PAUSED) {
    if (input.wasPressed('KeyP') || input.wasPressed('Enter') || click) {
      world.screen = SCREENS.PLAYING;
    }
  } else if (world.screen === SCREENS.OVER) {
    world.time += dt;
    if (input.wasPressed('KeyR') || input.wasPressed('Enter') || input.wasPressed('Space') || click) {
      sounds.unlock();
      sounds.start();
      startGame(world);
    }
  }

  render(ctx, world);
  input.endFrame();
  requestAnimationFrame(frame);
}

// A shot URL renders one frozen frame and then idles: the world only advances
// while the game is actually being played, so screenshots stay identical.
if (isShot && (world.screen === SCREENS.PLAYING || world.screen === SCREENS.OVER)) {
  render(ctx, world);
} else {
  requestAnimationFrame(frame);
}
