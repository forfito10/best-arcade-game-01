// Synthesised WebAudio sounds for MOTHLIGHT — no audio files, no network.
// Every sound is a tiny oscillator/noise envelope built on first use, after a
// user gesture (browsers block audio before one). Failures are swallowed so a
// headless or muted browser never breaks the game.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this._noiseBuffer = null;
  }

  // Call from a user gesture (start / dash / click) so the context is allowed.
  unlock() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
    } catch {
      this.ctx = null;
    }
  }

  _tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    try {
      const t0 = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch {
      /* audio is decoration, never fatal */
    }
  }

  _noise(dur, vol, filterFreq) {
    if (!this.ctx || this.muted) return;
    try {
      if (!this._noiseBuffer) {
        const len = Math.floor(this.ctx.sampleRate * 0.5);
        this._noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = this._noiseBuffer.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      }
      const t0 = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this._noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = filterFreq;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(filter).connect(gain).connect(this.ctx.destination);
      src.start(t0);
      src.stop(t0 + dur + 0.02);
    } catch {
      /* audio is decoration, never fatal */
    }
  }

  // Pitch climbs with the combo, so a chain sounds like a climb.
  collect(comboStep) {
    const base = 520 + Math.min(comboStep, 12) * 36;
    this._tone(base, 0.12, 'sine', 0.16);
    this._tone(base * 1.5, 0.16, 'sine', 0.1);
  }

  nearMiss() {
    this._tone(1180, 0.1, 'triangle', 0.1, 1750);
  }

  dash() {
    this._noise(0.18, 0.14, 2400);
  }

  hit() {
    this._tone(160, 0.28, 'sawtooth', 0.2, 55);
    this._noise(0.22, 0.18, 320);
  }

  waveClear() {
    [523, 659, 784, 1047].forEach((f, i) => {
      setTimeout(() => this._tone(f, 0.18, 'triangle', 0.13), i * 70);
    });
  }

  gameOver() {
    [392, 330, 262, 196].forEach((f, i) => {
      setTimeout(() => this._tone(f, 0.3, 'triangle', 0.14), i * 140);
    });
  }

  start() {
    this._tone(440, 0.12, 'triangle', 0.12, 660);
  }
}
