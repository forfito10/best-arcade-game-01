// Keyboard + mouse input for MOTHLIGHT.
// Arrow keys / WASD steer, Space or mouse click dashes, P pauses, R restarts,
// Enter starts. The module only records intent; world.js decides what it does.
export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.mouse = { x: 0, y: 0, active: false, lastMoveAt: -10 };
    this.dashQueued = false;
    this.clickQueued = false;
    this.pressed = new Set(); // edge-triggered keys, consumed once per frame
    this._canvas = canvas;

    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (!e.repeat) {
        this.keys.add(e.code);
        this.pressed.add(e.code);
        if (e.code === 'Space') this.dashQueued = true;
      }
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());

    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * canvas.width;
      this.mouse.y = ((e.clientY - rect.top) / rect.height) * canvas.height;
      this.mouse.active = true;
      this.mouse.lastMoveAt = performance.now() / 1000;
    });
    canvas.addEventListener('mousedown', (e) => {
      e.preventDefault();
      this.clickQueued = true;
      this.dashQueued = true;
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * canvas.width;
      this.mouse.y = ((e.clientY - rect.top) / rect.height) * canvas.height;
      this.mouse.active = true;
      this.mouse.lastMoveAt = performance.now() / 1000;
    });
  }

  // Direction from held movement keys, normalised. (0,0) when nothing is held.
  moveVector() {
    let x = 0;
    let y = 0;
    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) x -= 1;
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) x += 1;
    if (this.keys.has('ArrowUp') || this.keys.has('KeyW')) y -= 1;
    if (this.keys.has('ArrowDown') || this.keys.has('KeyS')) y += 1;
    if (x !== 0 && y !== 0) {
      const inv = 1 / Math.hypot(x, y);
      x *= inv;
      y *= inv;
    }
    return { x, y };
  }

  // True once for the frame the key went down; call after reading each frame.
  wasPressed(code) {
    return this.pressed.has(code);
  }

  consumeDash() {
    const queued = this.dashQueued;
    this.dashQueued = false;
    return queued;
  }

  consumeClick() {
    const queued = this.clickQueued;
    this.clickQueued = false;
    return queued;
  }

  endFrame() {
    this.pressed.clear();
  }
}
