# MOTHLIGHT — a lantern-moth arcade game

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/forfito10/best-arcade-game-01/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/forfito10/best-arcade-game-01/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

You are a lantern-moth flying through a night garden. Gather glowing
moonspores to feed your lantern, dodge the falling ember-cinders and the
drifting thorn-orbs, and survive wave after wave as the garden gets faster
and meaner.

## How to play

- **Fly** with the arrow keys / WASD, or steer with the mouse.
- **Dash** with Space or a mouse click: a short burst of speed with brief
  invulnerability. It recharges in about a second — spend it when a cinder
  is about to land on you.
- **Collect moonspores** for points. Collect them quickly in a row to build
  a combo: every 4 chain steps raises your score multiplier (up to x5).
- **Graze a cinder** without touching it for a NEAR MISS bonus — the game
  pays for risk.
- **Clear a wave** by collecting its spore count and earn a wave-clear
  bonus. Wave 2 adds drifting thorn-orbs; wave 3 adds sweeping ember
  walls with a gap to thread.
- You have **3 lives**. A hit costs one and briefly makes you invulnerable.
  Lose all three and the lantern goes dark — press **R** or click to fly
  again instantly.
- **P** pauses.

## Scoring

- Moonspore: 10 × multiplier
- Near miss: 5 × multiplier (and it feeds the combo)
- Wave clear: 50 × wave number

## Run it

Static files, no build step, no network:

```sh
node serve.ts   # then open http://localhost:8080
```

or serve `game/` with any static HTTP server and open `game/index.html`.

## Layout

- `game/index.html` — the page, canvas and styles
- `game/src/config.js` — all tuning numbers
- `game/src/random.js` — seeded randomness for reproducible shots
- `game/src/input.js` — keyboard + mouse
- `game/src/audio.js` — synthesised WebAudio sounds (no audio files)
- `game/src/world.js` — entities, spawning, waves, collisions, scoring
- `game/src/render.js` — canvas drawing and the HUD
- `game/src/shots.js` — deterministic screenshot states (`?shot=play&seed=1` …)
- `game/src/main.js` — game loop and state machine
- `main.ts` — the make.fun hand-in program (copies `game/` + `screenshots/`
  to `/output` and writes `dossier.json`)
- `shots.json` — the three screenshot definitions
- `screenshots/` — real renders of the game's own code

All art is drawn in code on a canvas and all sounds are synthesised in the
browser. Nothing is loaded from the network.
