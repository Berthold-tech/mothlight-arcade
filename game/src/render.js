// Everything on screen: the night garden, the moth and its lantern trail,
// the hazards, the particles, and every screen (title, HUD, banner, pause,
// game over). All art is drawn procedurally on the canvas.

import { COLORS, H, LIVES, W } from './config.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const stars = [];
  for (let i = 0; i < 110; i += 1) {
    stars.push({
      x: Math.random() * W,
      y: Math.random() * H * 0.55,
      r: Math.random() * 1.6 + 0.4,
      tw: Math.random() * Math.PI * 2,
    });
  }

  function circle(x, y, r, fill) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function drawBackground(state) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, COLORS.skyTop);
    g.addColorStop(0.55, COLORS.skyMid);
    g.addColorStop(1, COLORS.skyLow);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    for (const s of stars) {
      const a = 0.35 + 0.45 * Math.abs(Math.sin(state.time * 1.4 + s.tw));
      ctx.globalAlpha = a;
      circle(s.x, s.y, s.r, '#ffffff');
    }
    ctx.globalAlpha = 1;

    // The moon, high on the right, with a soft halo.
    const mg = ctx.createRadialGradient(1080, 110, 10, 1080, 110, 150);
    mg.addColorStop(0, 'rgba(245, 238, 218, 0.55)');
    mg.addColorStop(1, 'rgba(245, 238, 218, 0)');
    ctx.fillStyle = mg;
    ctx.fillRect(920, -40, 320, 300);
    circle(1080, 110, 52, COLORS.moon);
    circle(1062, 96, 10, '#e2d6b4');
    circle(1098, 126, 7, '#e2d6b4');
    circle(1072, 132, 5, '#e2d6b4');

    // Rolling hills and glowing night flowers along the bottom.
    ctx.fillStyle = '#141b33';
    ctx.beginPath();
    ctx.moveTo(0, 640);
    for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 640 - Math.sin(x * 0.006 + 1.2) * 26);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0e1428';
    ctx.beginPath();
    ctx.moveTo(0, 690);
    for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 690 - Math.sin(x * 0.008) * 16);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    for (const f of state.flowers) {
      ctx.strokeStyle = '#2c4a34';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(f.x, H);
      ctx.quadraticCurveTo(f.x + f.lean, H - 34, f.x + f.lean * 1.4, f.y);
      ctx.stroke();
      const glow = 0.55 + 0.35 * Math.sin(state.time * 2 + f.phase);
      ctx.globalAlpha = glow;
      circle(f.x + f.lean * 1.4, f.y, 7, f.color);
      ctx.globalAlpha = 1;
      circle(f.x + f.lean * 1.4, f.y, 3, '#fff7d6');
    }

    // Fireflies drifting through the dark.
    for (const f of state.fireflies) {
      const a = 0.25 + 0.6 * Math.abs(Math.sin(state.time * 1.8 + f.phase));
      ctx.globalAlpha = a;
      circle(f.x, f.y, 3.2, '#ffe98a');
      ctx.globalAlpha = a * 0.35;
      circle(f.x, f.y, 9, '#ffe98a');
    }
    ctx.globalAlpha = 1;
  }

  function drawWeb(w) {
    ctx.save();
    ctx.translate(w.x, w.y);
    ctx.strokeStyle = 'rgba(207, 214, 228, 0.75)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + w.phase * 0.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * w.r, Math.sin(a) * w.r);
      ctx.stroke();
    }
    for (let ring = 1; ring <= 3; ring += 1) {
      ctx.beginPath();
      for (let i = 0; i <= 16; i += 1) {
        const a = (i / 16) * Math.PI * 2;
        const rr = (w.r * ring) / 3;
        const x = Math.cos(a) * rr;
        const y = Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPetal(p) {
    const pulse = 1 + 0.18 * Math.sin(p.phase * 2);
    const glowColor = p.golden ? '255, 190, 60' : '255, 215, 106';
    const glow = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, (p.golden ? 46 : 34) * pulse);
    glow.addColorStop(0, `rgba(${glowColor}, 0.9)`);
    glow.addColorStop(0.5, `rgba(${glowColor}, 0.28)`);
    glow.addColorStop(1, `rgba(${glowColor}, 0)`);
    ctx.fillStyle = glow;
    // The fill must cover the whole gradient, or its edge shows as a square.
    ctx.fillRect(p.x - 60, p.y - 60, 120, 120);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(Math.sin(p.phase) * 0.5);
    ctx.fillStyle = COLORS.petal;
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 8, Math.sin(a) * 8, 8, 4.5, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    circle(p.x, p.y, 5, COLORS.petalCore);
  }

  function drawSpore(s) {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.rot);
    ctx.fillStyle = COLORS.spore;
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      const rr = i % 2 === 0 ? s.r + 7 : s.r - 3;
      const x = Math.cos(a) * rr;
      const y = Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    circle(0, 0, s.r - 5, COLORS.sporeCore);
    circle(-3, -3, 3, '#e88aa8');
    ctx.restore();
  }

  function drawBat(b) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.scale(b.vx > 0 ? 1 : -1, 1);
    const flap = Math.sin(b.phase * 2) * 0.7;
    ctx.fillStyle = COLORS.batWing;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-26, -26 - flap * 22, -52, -6 - flap * 16);
    ctx.quadraticCurveTo(-30, 6, -12, 4);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(26, -26 - flap * 22, 52, -6 - flap * 16);
    ctx.quadraticCurveTo(30, 6, 12, 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLORS.bat;
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-6, -8);
    ctx.lineTo(-3, -18);
    ctx.lineTo(1, -9);
    ctx.lineTo(5, -18);
    ctx.lineTo(8, -8);
    ctx.closePath();
    ctx.fill();
    circle(12, -2, 2.4, '#ff5e6e');
    ctx.restore();
  }

  function drawMoth(state) {
    const m = state.moth;
    if (m.invuln > 0 && Math.floor(state.time * 14) % 2 === 0) return;
    // Lantern trail: small fading embers, never a thick tail.
    for (let i = 0; i < m.trail.length; i += 1) {
      const p = m.trail[i];
      const a = Math.max(0, p.life) * 0.45 * (i / m.trail.length);
      ctx.globalAlpha = a;
      circle(p.x, p.y, 2 + 4.5 * (i / m.trail.length), '#ffcf5e');
    }
    ctx.globalAlpha = 1;
    const glow = ctx.createRadialGradient(m.x, m.y, 4, m.x, m.y, 90);
    glow.addColorStop(0, 'rgba(255, 207, 94, 0.5)');
    glow.addColorStop(1, 'rgba(255, 207, 94, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(m.x - 95, m.y - 95, 190, 190);

    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.scale(m.facing, 1);
    const flap = Math.sin(m.flap) * 0.55;
    // Wings: pale green luna wings with eye spots.
    ctx.fillStyle = COLORS.mothWing;
    ctx.save();
    ctx.rotate(-0.5 - flap * 0.5);
    ctx.beginPath();
    ctx.ellipse(-16, -14, 26, 13, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.rotate(0.5 + flap * 0.5);
    ctx.beginPath();
    ctx.ellipse(-16, 14, 26, 13, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    circle(-30, -16, 4, COLORS.mothWingSpot);
    circle(-30, 16, 4, COLORS.mothWingSpot);
    // Body and antennae.
    ctx.fillStyle = COLORS.mothBody;
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    circle(14, 0, 5, COLORS.mothBody);
    ctx.strokeStyle = COLORS.mothBody;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(16, -3);
    ctx.quadraticCurveTo(28, -14, 34, -12);
    ctx.moveTo(16, 3);
    ctx.quadraticCurveTo(28, 14, 34, 12);
    ctx.stroke();
    circle(15, -2, 1.6, '#1a1440');
    // The lantern, carried below.
    ctx.strokeStyle = '#8a6a2a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-2, 5);
    ctx.lineTo(-2, 12);
    ctx.stroke();
    circle(-2, 20, 7, COLORS.lantern);
    circle(-2, 20, 3.4, '#fff3c4');
    ctx.restore();
  }

  function drawParticles(state) {
    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      circle(p.x, p.y, p.r, p.color);
    }
    ctx.globalAlpha = 1;
  }

  function drawFlame(x, y, lit, t) {
    if (!lit) {
      ctx.globalAlpha = 0.3;
      circle(x, y, 9, '#5a5470');
      ctx.globalAlpha = 1;
      return;
    }
    const flick = 1 + 0.16 * Math.sin(t * 9 + x);
    const g = ctx.createRadialGradient(x, y, 1, x, y, 18 * flick);
    g.addColorStop(0, '#fff3c4');
    g.addColorStop(0.45, '#ffcf5e');
    g.addColorStop(1, 'rgba(255, 110, 60, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y - 2, 10 * flick, 13 * flick, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawHud(state) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // Score, big, top centre.
    ctx.font = '700 44px Georgia, serif';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fillText(String(state.score), W / 2 + 2, 42);
    ctx.fillStyle = COLORS.hudText;
    ctx.fillText(String(state.score), W / 2, 40);
    ctx.font = '600 13px Georgia, serif';
    ctx.fillStyle = COLORS.hudDim;
    ctx.fillText('S C O R E', W / 2, 72);

    // Combo meter under the score.
    if (state.combo >= 2) {
      const wdt = Math.min(220, 60 + state.combo * 12);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
      ctx.fillRect(W / 2 - wdt / 2, 88, wdt, 10);
      ctx.fillStyle = '#ffd76a';
      ctx.fillRect(W / 2 - wdt / 2, 88, wdt * (state.comboTimer / 4), 10);
      ctx.font = '700 15px Georgia, serif';
      ctx.fillStyle = '#ffd76a';
      ctx.fillText(`COMBO x${state.combo}`, W / 2, 114);
    }

    // Wave, top left.
    ctx.textAlign = 'left';
    ctx.font = '700 26px Georgia, serif';
    ctx.fillStyle = COLORS.hudText;
    ctx.fillText(`WAVE ${state.wave}`, 28, 34);
    ctx.font = '600 15px Georgia, serif';
    ctx.fillStyle = COLORS.hudDim;
    ctx.fillText(`${state.stats.collected} petals`, 28, 62);

    // Lives as lantern flames, top right.
    ctx.textAlign = 'right';
    ctx.font = '600 15px Georgia, serif';
    ctx.fillStyle = COLORS.hudDim;
    ctx.fillText('LIVES', W - 28, 22);
    for (let i = 0; i < LIVES; i += 1) {
      drawFlame(W - 44 - i * 34, 48, i < state.lives, state.time);
    }
    ctx.textAlign = 'center';
  }

  function drawBanner(state) {
    const b = state.banner;
    if (!b || b.t <= 0) return;
    const a = Math.min(1, b.t / 0.4, (b.max - b.t) / 0.25 + 0.4);
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, a));
    ctx.textAlign = 'center';
    ctx.font = '700 64px Georgia, serif';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillText(b.title, W / 2 + 3, 263);
    ctx.fillStyle = '#ffe98a';
    ctx.fillText(b.title, W / 2, 260);
    ctx.font = '600 24px Georgia, serif';
    ctx.fillStyle = COLORS.hudText;
    ctx.fillText(b.sub, W / 2, 312);
    ctx.restore();
  }

  function drawTitle(state, best) {
    ctx.fillStyle = 'rgba(8, 10, 28, 0.45)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.font = '700 84px Georgia, serif';
    ctx.fillStyle = '#ffe98a';
    ctx.shadowColor = 'rgba(255, 207, 94, 0.8)';
    ctx.shadowBlur = 34;
    ctx.fillText('MOTHLIGHT', W / 2, 210);
    ctx.shadowBlur = 0;
    ctx.font = 'italic 600 28px Georgia, serif';
    ctx.fillStyle = COLORS.hudText;
    ctx.fillText('Lantern of the Night Garden', W / 2, 262);
    ctx.font = '600 20px Georgia, serif';
    ctx.fillStyle = COLORS.hudDim;
    ctx.fillText('Guide the luna moth. Gather moonpetals, dodge thorns and bats.', W / 2, 330);
    ctx.fillText('Near misses pay a Dare bonus. Three lantern flames. That is all you get.', W / 2, 360);
    const pulse = 0.65 + 0.35 * Math.sin(state.time * 3);
    ctx.globalAlpha = pulse;
    ctx.font = '700 26px Georgia, serif';
    ctx.fillStyle = '#ffd76a';
    ctx.fillText('Move: mouse or WASD / arrows  —  Click or Space to fly', W / 2, 440);
    ctx.globalAlpha = 1;
    if (best > 0) {
      ctx.font = '600 20px Georgia, serif';
      ctx.fillStyle = COLORS.hudText;
      ctx.fillText(`Best score: ${best}`, W / 2, 490);
    }
  }

  function drawGameOver(state, best) {
    ctx.fillStyle = 'rgba(8, 6, 20, 0.72)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.font = '700 58px Georgia, serif';
    ctx.fillStyle = '#ff8fa3';
    ctx.fillText('THE LANTERN FADES', W / 2, 180);
    ctx.font = '600 22px Georgia, serif';
    ctx.fillStyle = COLORS.hudText;
    ctx.fillText(state.deathReason || 'The night garden claims another moth.', W / 2, 228);
    ctx.font = '600 18px Georgia, serif';
    ctx.fillStyle = COLORS.hudDim;
    ctx.fillText('FINAL SCORE', W / 2, 300);
    ctx.font = '700 84px Georgia, serif';
    ctx.fillStyle = '#ffe98a';
    ctx.shadowColor = 'rgba(255, 207, 94, 0.8)';
    ctx.shadowBlur = 30;
    ctx.fillText(String(state.score), W / 2, 372);
    ctx.shadowBlur = 0;
    ctx.font = '600 22px Georgia, serif';
    ctx.fillStyle = COLORS.hudText;
    ctx.fillText(`Wave ${state.wave}  ·  Best combo x${state.bestCombo}  ·  ${state.stats.collected} petals  ·  ${state.stats.nearMiss} dares`, W / 2, 448);
    if (state.score >= best && state.score > 0) {
      ctx.fillStyle = '#ffd76a';
      ctx.fillText('NEW BEST!', W / 2, 488);
    } else {
      ctx.fillStyle = COLORS.hudDim;
      ctx.fillText(`Best: ${best}`, W / 2, 488);
    }
    const pulse = 0.65 + 0.35 * Math.sin(state.time * 3);
    ctx.globalAlpha = pulse;
    ctx.font = '700 26px Georgia, serif';
    ctx.fillStyle = '#ffd76a';
    ctx.fillText('Press R to fly again', W / 2, 556);
    ctx.globalAlpha = 1;
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(8, 10, 28, 0.6)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.font = '700 52px Georgia, serif';
    ctx.fillStyle = COLORS.hudText;
    ctx.fillText('PAUSED', W / 2, 330);
    ctx.font = '600 22px Georgia, serif';
    ctx.fillStyle = COLORS.hudDim;
    ctx.fillText('Press P to keep flying', W / 2, 380);
  }

  function draw(state, screen, best) {
    ctx.save();
    if (state.shake > 0) {
      const s = state.shake;
      ctx.translate((Math.random() - 0.5) * s * 2, (Math.random() - 0.5) * s * 2);
    }
    drawBackground(state);
    for (const w of state.webs) drawWeb(w);
    for (const p of state.petals) drawPetal(p);
    for (const s of state.spores) drawSpore(s);
    for (const b of state.bats) drawBat(b);
    if (screen === 'playing' || screen === 'waveclear' || screen === 'paused') drawMoth(state);
    else {
      // A lone moth hovers over the title screen.
      const ghost = { ...state.moth, x: W / 2, y: 560, trail: state.moth.trail.slice(-8), invuln: 0, flap: state.moth.flap, facing: 1 };
      const saved = state.moth;
      state.moth = ghost;
      drawMoth(state);
      state.moth = saved;
    }
    drawParticles(state);
    if (screen === 'playing' || screen === 'waveclear' || screen === 'paused') drawHud(state);
    drawBanner(state);
    if (state.deathFlash > 0) {
      ctx.fillStyle = `rgba(255, 60, 90, ${Math.min(0.4, state.deathFlash)})`;
      ctx.fillRect(0, 0, W, H);
    }
    if (screen === 'title') drawTitle(state, best);
    if (screen === 'gameover') drawGameOver(state, best);
    if (screen === 'paused') drawPaused();
    ctx.restore();
  }

  return { draw };
}

// Particles live in state.particles; bursts are spawned by main.js on events.
export function spawnBurst(state, x, y, color, n, speed = 260) {
  for (let i = 0; i < n; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.3 + Math.random() * 0.7);
    state.particles.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      r: 2 + Math.random() * 3.5,
      life: 0.5 + Math.random() * 0.4,
      max: 0.9,
      color,
    });
  }
}

export function updateParticles(state, dt) {
  for (let i = state.particles.length - 1; i >= 0; i -= 1) {
    const p = state.particles[i];
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.96;
    p.vy *= 0.96;
    if (p.life <= 0) state.particles.splice(i, 1);
  }
}
