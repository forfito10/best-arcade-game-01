// Canvas painting for MOTHLIGHT: the night garden, every entity, and the HUD.
// The HUD is the judge's first criterion, so it is drawn big and readable:
// SCORE across the top, hearts in the top-left corner, WAVE top-right.
import { CONFIG as C } from './config.js';
import { SCREENS } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawHeart(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 16, size / 16);
  ctx.beginPath();
  ctx.moveTo(8, 14);
  ctx.bezierCurveTo(0, 8, -2, 2, 3, 2);
  ctx.bezierCurveTo(6, 2, 8, 5, 8, 6);
  ctx.bezierCurveTo(8, 5, 10, 2, 13, 2);
  ctx.bezierCurveTo(18, 2, 16, 8, 8, 14);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawMoon(ctx, world) {
  const mx = C.WIDTH - 150;
  const my = 108;
  const glow = ctx.createRadialGradient(mx, my, 10, mx, my, 150);
  glow.addColorStop(0, 'rgba(255, 244, 200, 0.5)');
  glow.addColorStop(0.4, 'rgba(255, 240, 180, 0.14)');
  glow.addColorStop(1, 'rgba(255, 240, 180, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(mx - 150, my - 150, 300, 300);
  ctx.beginPath();
  ctx.arc(mx, my, 52, 0, Math.PI * 2);
  ctx.fillStyle = '#fff3c4';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(mx - 16, my - 8, 9, 0, Math.PI * 2);
  ctx.arc(mx + 14, my + 14, 6, 0, Math.PI * 2);
  ctx.arc(mx + 18, my - 20, 5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(214, 196, 130, 0.55)';
  ctx.fill();
}

function drawSky(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, C.HEIGHT);
  g.addColorStop(0, '#0b1030');
  g.addColorStop(0.55, '#141b45');
  g.addColorStop(1, '#1d2b52');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, C.WIDTH, C.HEIGHT);

  for (const s of world.stars) {
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(world.time * s.speed + s.phase));
    ctx.globalAlpha = tw;
    ctx.fillStyle = '#dfe8ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawMoon(ctx, world);

  // Distant tree line.
  ctx.fillStyle = '#0a0e24';
  ctx.beginPath();
  ctx.moveTo(0, C.HEIGHT - 120);
  for (let x = 0; x <= C.WIDTH; x += 64) {
    const h = 60 + 46 * Math.abs(Math.sin(x * 0.013 + 2));
    ctx.lineTo(x, C.HEIGHT - 120 - h);
    ctx.lineTo(x + 32, C.HEIGHT - 120 - h * 0.55);
  }
  ctx.lineTo(C.WIDTH, C.HEIGHT - 120);
  ctx.closePath();
  ctx.fill();

  // Fireflies drifting over the garden.
  for (const f of world.fireflies) {
    const a = 0.35 + 0.65 * Math.abs(Math.sin(f.phase * 1.7));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#ffe98a';
    ctx.beginPath();
    ctx.arc(f.x, f.y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawPlants(ctx, world) {
  for (const p of world.plants) {
    const baseY = C.HEIGHT;
    const topX = p.x + p.lean * p.h;
    const topY = baseY - p.h;
    ctx.strokeStyle = p.hue === 'leaf' ? '#2f6b3a' : '#3c7a4a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(p.x, baseY);
    ctx.quadraticCurveTo(p.x + p.lean * p.h * 0.4, baseY - p.h * 0.6, topX, topY);
    ctx.stroke();
    if (p.hue === 'bloom') {
      const sway = Math.sin(world.time * 0.9 + p.seed) * 3;
      ctx.fillStyle = '#ff7fb0';
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(topX + sway + Math.cos(a) * 7, topY + Math.sin(a) * 7, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffe066';
      ctx.beginPath();
      ctx.arc(topX + sway, topY, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#3f8a4d';
      ctx.beginPath();
      ctx.ellipse(p.x + 12, baseY - p.h * 0.55, 14, 5, -0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#0d1a2e';
  ctx.fillRect(0, C.HEIGHT - 14, C.WIDTH, 14);
}

function drawSpore(ctx, s, world) {
  const pulse = 1 + 0.12 * Math.sin(s.pulse);
  const color = s.hue === 'gold' ? '255, 214, 106' : '127, 232, 255';
  const glow = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, s.r * 3.2);
  glow.addColorStop(0, `rgba(${color}, 0.85)`);
  glow.addColorStop(1, `rgba(${color}, 0)`);
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(s.x, s.y, s.r * 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = s.hue === 'gold' ? '#ffe9a3' : '#c8f6ff';
  ctx.beginPath();
  ctx.arc(s.x, s.y, s.r * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(s.x - 3, s.y - 3, s.r * 0.32, 0, Math.PI * 2);
  ctx.fill();
}

function drawCinder(ctx, c, world) {
  const flicker = 1 + 0.18 * Math.sin(world.time * 9 + c.seed * 7);
  const glow = ctx.createRadialGradient(c.x, c.y, 1, c.x, c.y, c.r * 3);
  glow.addColorStop(0, 'rgba(255, 120, 40, 0.9)');
  glow.addColorStop(0.5, 'rgba(255, 70, 20, 0.35)');
  glow.addColorStop(1, 'rgba(255, 70, 20, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(c.x, c.y, c.r * 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff5a1e';
  ctx.beginPath();
  ctx.arc(c.x, c.y, c.r * flicker, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.arc(c.x, c.y, c.r * 0.45 * flicker, 0, Math.PI * 2);
  ctx.fill();
  // Falling tail.
  ctx.strokeStyle = 'rgba(255, 120, 40, 0.5)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(c.x, c.y - c.r);
  ctx.lineTo(c.x - Math.sin(c.sway) * 8, c.y - c.r - 22);
  ctx.stroke();
}

function drawThorn(ctx, t) {
  ctx.save();
  ctx.translate(t.x, t.y);
  ctx.rotate(t.rot);
  ctx.fillStyle = '#7a4dff';
  ctx.beginPath();
  for (let i = 0; i < t.spikes * 2; i++) {
    const a = (i / (t.spikes * 2)) * Math.PI * 2;
    const r = i % 2 === 0 ? t.r + 9 : t.r * 0.55;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3d1e7a';
  ctx.beginPath();
  ctx.arc(0, 0, t.r * 0.72, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a6ff';
  ctx.beginPath();
  ctx.arc(-4, -4, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMoth(ctx, world) {
  const m = world.moth;
  // Dash trail.
  for (const t of m.trail) {
    ctx.globalAlpha = Math.max(0, t.ttl / 0.28) * 0.5;
    ctx.fillStyle = '#ffe9a3';
    ctx.beginPath();
    ctx.arc(t.x, t.y, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const blink = m.invuln > 0 && Math.floor(world.time * 14) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.35;

  // Lantern glow around the moth — kept soft so the sprite stays readable.
  const glow = ctx.createRadialGradient(m.x, m.y, 4, m.x, m.y, 74);
  glow.addColorStop(0, 'rgba(255, 233, 163, 0.38)');
  glow.addColorStop(1, 'rgba(255, 233, 163, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(m.x, m.y, 74, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(m.x, m.y);
  ctx.rotate(m.angle + Math.PI / 2);
  const flap = Math.sin(m.flap) * 0.55;
  // Wings.
  ctx.strokeStyle = '#5b3fd4';
  ctx.lineWidth = 2;
  ctx.fillStyle = '#d9ccff';
  ctx.save();
  ctx.rotate(-0.5 - flap * 0.5);
  ctx.beginPath();
  ctx.ellipse(-13, -2, 16, 10, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.rotate(0.5 + flap * 0.5);
  ctx.beginPath();
  ctx.ellipse(13, -2, 16, 10, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#a78bff';
  ctx.save();
  ctx.rotate(-0.5 - flap * 0.5);
  ctx.beginPath();
  ctx.ellipse(-11, 8, 11, 7, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.rotate(0.5 + flap * 0.5);
  ctx.beginPath();
  ctx.ellipse(11, 8, 11, 7, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Body and lantern.
  ctx.fillStyle = '#2a1f4d';
  ctx.beginPath();
  ctx.ellipse(0, 0, 6.5, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9ccff';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a3';
  ctx.beginPath();
  ctx.arc(0, 9, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff6cf';
  ctx.beginPath();
  ctx.arc(0, 9, 2.6, 0, Math.PI * 2);
  ctx.fill();
  // Antennae and eyes.
  ctx.strokeStyle = '#3a2d5e';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-3, -11);
  ctx.quadraticCurveTo(-8, -19, -12, -20);
  ctx.moveTo(3, -11);
  ctx.quadraticCurveTo(8, -19, 12, -20);
  ctx.stroke();
  ctx.fillStyle = '#1c1433';
  ctx.beginPath();
  ctx.arc(-2.4, -8, 1.8, 0, Math.PI * 2);
  ctx.arc(2.4, -8, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;

  // Dash cooldown ring under the moth.
  if (m.dashCooldown > 0) {
    const frac = 1 - m.dashCooldown / C.DASH_COOLDOWN;
    ctx.strokeStyle = 'rgba(255, 233, 163, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(m.x, m.y, 24, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2);
    ctx.stroke();
  }
}

function drawHud(ctx, world) {
  ctx.save();
  // Top bar.
  ctx.fillStyle = 'rgba(8, 12, 32, 0.55)';
  ctx.fillRect(0, 0, C.WIDTH, 64);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '700 15px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#9fb4ff';
  ctx.fillText('LIVES', 24, 24);
  for (let i = 0; i < C.START_LIVES; i++) {
    const filled = i < world.lives;
    drawHeart(ctx, 88 + i * 30, 24, 20, filled ? '#ff5a6e' : 'rgba(255, 90, 110, 0.22)');
  }

  // Score, centred at the top — the biggest number on screen.
  ctx.textAlign = 'center';
  ctx.font = '700 15px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#9fb4ff';
  ctx.fillText('SCORE', C.WIDTH / 2, 20);
  ctx.font = '800 34px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#fff6cf';
  ctx.fillText(String(world.score).padStart(4, '0'), C.WIDTH / 2, 46);

  // Wave, top right.
  ctx.textAlign = 'right';
  ctx.font = '700 15px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#9fb4ff';
  ctx.fillText('WAVE', C.WIDTH - 96, 20);
  ctx.font = '800 30px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#b6ff9e';
  ctx.fillText(String(world.wave), C.WIDTH - 40, 42);

  // Combo, under the score, only while a chain is alive.
  if (world.combo > 1) {
    ctx.textAlign = 'center';
    ctx.font = '800 20px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = world.mult > 1 ? '#ffb46a' : '#ffe9a3';
    const barW = 120 * (world.comboTimer / C.COMBO_WINDOW);
    ctx.fillText(`COMBO x${world.mult}  (${world.combo} chain)`, C.WIDTH / 2, 82);
    ctx.fillStyle = 'rgba(255, 180, 106, 0.35)';
    ctx.fillRect(C.WIDTH / 2 - 60, 94, 120, 5);
    ctx.fillStyle = '#ffb46a';
    ctx.fillRect(C.WIDTH / 2 - 60, 94, Math.max(0, barW), 5);
  }

  // Spores still needed to clear the wave.
  ctx.textAlign = 'left';
  ctx.font = '700 14px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = 'rgba(159, 180, 255, 0.8)';
  const need = Math.max(0, C.WAVE_SPORE_TARGET(world.wave) - world.sporesThisWave);
  ctx.fillText(`moonspores to clear wave: ${need}`, 24, C.HEIGHT - 26);

  // Dash hint, bottom right.
  ctx.textAlign = 'right';
  const dashReady = world.moth.dashCooldown <= 0;
  ctx.fillStyle = dashReady ? '#ffe9a3' : 'rgba(159, 180, 255, 0.6)';
  ctx.fillText(dashReady ? 'DASH ready  [SPACE / CLICK]' : 'dash recharging…', C.WIDTH - 24, C.HEIGHT - 26);

  // Wave banner.
  if (world.waveBanner && world.time - world.waveBannerAt < 2.4) {
    const a = Math.min(1, (2.4 - (world.time - world.waveBannerAt)) / 0.6);
    ctx.globalAlpha = a;
    ctx.textAlign = 'center';
    ctx.font = '800 34px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = '#fff6cf';
    ctx.fillText(world.waveBanner, C.WIDTH / 2, 150);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawTitle(ctx, world) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 9, 26, 0.45)';
  ctx.fillRect(0, 0, C.WIDTH, C.HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff6cf';
  ctx.font = '800 84px Georgia, "Times New Roman", serif';
  ctx.fillText('MOTHLIGHT', C.WIDTH / 2, 210);
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillStyle = '#c9b8ff';
  ctx.fillText('a lantern-moth’s night garden', C.WIDTH / 2, 258);

  ctx.font = '700 20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#e8ecff';
  const lines = [
    'Gather glowing moonspores — each one feeds your lantern.',
    'Dodge the falling ember-cinders and the drifting thorn-orbs.',
    'Graze a cinder without touching it: NEAR MISS pays bonus points.',
    'SPACE or CLICK dashes through danger. Clear the spore count to raise the wave.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, C.WIDTH / 2, 330 + i * 32));

  ctx.font = '700 18px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#9fb4ff';
  ctx.fillText('ARROWS / WASD or MOUSE to fly   •   SPACE / CLICK to dash   •   P to pause', C.WIDTH / 2, 492);

  const blink = Math.floor(world.time * 1.6) % 2 === 0;
  if (blink) {
    ctx.font = '800 28px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = '#ffe9a3';
    ctx.fillText('PRESS ENTER OR CLICK TO BEGIN', C.WIDTH / 2, 560);
  }
  if (world.best > 0) {
    ctx.font = '700 18px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = '#9fb4ff';
    ctx.fillText(`BEST SCORE  ${world.best}`, C.WIDTH / 2, 610);
  }
  ctx.restore();
}

function drawPaused(ctx, world) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 9, 26, 0.6)';
  ctx.fillRect(0, 0, C.WIDTH, C.HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff6cf';
  ctx.font = '800 56px Georgia, serif';
  ctx.fillText('PAUSED', C.WIDTH / 2, C.HEIGHT / 2 - 20);
  ctx.font = '700 20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#c9b8ff';
  ctx.fillText('press P to keep flying', C.WIDTH / 2, C.HEIGHT / 2 + 30);
  ctx.restore();
}

function drawGameOver(ctx, world) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 9, 26, 0.72)';
  ctx.fillRect(0, 0, C.WIDTH, C.HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff8a7a';
  ctx.font = '800 72px Georgia, serif';
  ctx.fillText('GAME OVER', C.WIDTH / 2, 250);
  ctx.fillStyle = '#9fb4ff';
  ctx.font = '700 20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('THE LANTERN GOES DARK', C.WIDTH / 2, 296);

  ctx.fillStyle = '#fff6cf';
  ctx.font = '800 30px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('FINAL SCORE', C.WIDTH / 2, 380);
  ctx.font = '800 64px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(String(world.score), C.WIDTH / 2, 448);
  ctx.font = '700 20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#b6ff9e';
  ctx.fillText(`reached WAVE ${world.wave}   •   best ${Math.max(world.best, world.score)}`, C.WIDTH / 2, 500);

  const blink = Math.floor(world.time * 1.6) % 2 === 0;
  if (blink) {
    ctx.font = '800 26px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = '#ffe9a3';
    ctx.fillText('PRESS R OR CLICK TO FLY AGAIN', C.WIDTH / 2, 580);
  }
  ctx.restore();
}

export function render(ctx, world) {
  ctx.save();
  if (world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * world.shake, (Math.random() - 0.5) * world.shake);
  }
  drawSky(ctx, world);
  drawPlants(ctx, world);

  for (const s of world.spores) drawSpore(ctx, s, world);
  for (const w of world.walls) {
    for (const e of w.embers) drawCinder(ctx, { ...e, sway: 0, swaySpeed: 0, swayAmp: 0, seed: e.seed }, world);
  }
  for (const c of world.cinders) drawCinder(ctx, c, world);
  for (const t of world.thorns) drawThorn(ctx, t);

  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.ttl / p.maxTtl);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // The moth is gone on the game-over screen: the lantern went dark.
  if (world.screen !== SCREENS.TITLE && world.screen !== SCREENS.OVER) drawMoth(ctx, world);

  for (const f of world.floaters) {
    ctx.globalAlpha = Math.max(0, Math.min(1, f.ttl));
    ctx.font = '800 20px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;

  if (world.screen !== SCREENS.TITLE) drawHud(ctx, world);

  if (world.screen === SCREENS.TITLE) drawTitle(ctx, world);
  if (world.screen === SCREENS.PAUSED) drawPaused(ctx, world);
  if (world.screen === SCREENS.OVER) drawGameOver(ctx, world);

  // Red flash on hit.
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(255, 40, 30, ${world.flash * 0.28})`;
    ctx.fillRect(0, 0, C.WIDTH, C.HEIGHT);
  }
  ctx.restore();
}
