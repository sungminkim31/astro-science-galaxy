/**
 * Rich 60fps HTML5 Canvas Renderer for Astro Gravity Hopper.
 * Renders parallax skies, planetary landmarks, tactile ceramic platforms, Launch Cannons
 * with live physics trajectory arcs, expressive Astro Bot, waving stranded Science Bots,
 * Dust Devil updrafts, Rocket Pad, and on-screen bot radar pointers.
 */
import { WORLD_HEIGHT, computeCannonTrajectory } from './physics.js';

const STARFIELD = Array.from({ length: 70 }, (_, i) => ({
  x: ((i * 197) % 1000) / 1000,
  y: ((i * 113) % 720) / 720,
  r: 1 + (i % 3) * 0.85,
  phase: i * 0.7,
}));

export function renderGame(ctx, state, viewW, viewH) {
  const scale = viewH / WORLD_HEIGHT;
  const virtualViewW = viewW / scale;

  ctx.save();
  ctx.scale(scale, scale);

  const { planet, time, cameraX } = state;
  drawBackground(ctx, planet, virtualViewW, time, cameraX);

  // World-space transform
  ctx.save();
  ctx.translate(-cameraX, 0);

  // Dust Devil Updrafts (behind platforms & player)
  for (const wz of planet.windZones) {
    drawWindZone(ctx, wz, time);
  }

  // Platforms
  for (const plat of planet.platforms) {
    if (plat.x + plat.w < cameraX - 80 || plat.x > cameraX + virtualViewW + 80) continue;
    drawPlatform(ctx, plat, planet);
  }

  // Spring Pads
  for (const sp of state.springs) {
    drawSpring(ctx, sp);
  }

  // Launch Cannons + Trajectory Preview Arc
  for (const c of state.cannons) {
    const isActive = state.player.inCannon === c;
    drawCannon(ctx, c, isActive, planet.gravityPx, time);
  }

  // Fueling Rocket at goal
  const remainingBots = state.bots.filter((b) => !b.rescuedThisRun).length;
  drawRocket(ctx, planet.rocket.x, planet.rocket.y, remainingBots === 0, time);

  // Star Bolts
  for (const st of state.stars) {
    if (!st.collected) drawStarBolt(ctx, st.x, st.y, time);
  }

  // Stranded Science Bots
  for (const bot of state.bots) {
    if (!bot.rescuedThisRun || bot.celebrateTimer > 0) {
      drawStrandedBot(ctx, bot, time);
    }
  }

  // Astro Player (hidden inside barrel while aiming cannon, peeking visor out!)
  if (!state.player.inCannon) {
    drawAstroPlayer(ctx, state.player, planet.isZeroG, time);
  }

  // Particles
  for (const pt of state.particles) {
    const alpha = Math.max(0, pt.life / pt.maxLife);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.restore();

  // Off-screen Bot Radar Pointers (helps an 8-year-old always know where remaining bots are!)
  drawRadarPointers(ctx, state, virtualViewW);

  ctx.restore();
}

function drawBackground(ctx, planet, viewW, t, cameraX) {
  const { theme } = planet;
  const grad = ctx.createLinearGradient(0, 0, 0, WORLD_HEIGHT);
  grad.addColorStop(0, theme.skyTop);
  grad.addColorStop(0.55, theme.skyMid);
  grad.addColorStop(1, theme.skyBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, viewW, WORLD_HEIGHT);

  // Stars for space/moon/zero-g
  if (theme.stars) {
    for (const s of STARFIELD) {
      const sx = ((s.x * viewW - cameraX * 0.08) % viewW + viewW) % viewW;
      const sy = s.y * WORLD_HEIGHT;
      const alpha = 0.4 + 0.55 * Math.sin(t * 2.4 + s.phase);
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Earth hanging in the sky on Moon & Zero-G
  if (theme.earthInSky) {
    const ex = viewW * 0.78 - cameraX * 0.04;
    const ey = 148;
    const eGrad = ctx.createRadialGradient(ex - 16, ey - 16, 8, ex, ey, 62);
    eGrad.addColorStop(0, '#62e0ff');
    eGrad.addColorStop(0.6, '#0b74e8');
    eGrad.addColorStop(1, '#08367a');
    ctx.fillStyle = eGrad;
    ctx.beginPath();
    ctx.arc(ex, ey, 58, 0, Math.PI * 2);
    ctx.fill();
    // Continents
    ctx.fillStyle = 'rgba(72, 212, 130, 0.85)';
    ctx.beginPath();
    ctx.ellipse(ex - 14, ey - 8, 20, 12, 0.3, 0, Math.PI * 2);
    ctx.ellipse(ex + 18, ey + 14, 16, 10, -0.4, 0, Math.PI * 2);
    ctx.fill();
    // Soft atmosphere halo
    ctx.strokeStyle = 'rgba(130, 232, 255, 0.4)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(ex, ey, 61, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Jupiter swirling cloud bands
  if (planet.id === 'jupiter') {
    const bandColors = ['rgba(255,222,173,0.22)', 'rgba(181,92,38,0.24)', 'rgba(255,244,224,0.18)'];
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = bandColors[i % bandColors.length];
      ctx.fillRect(0, 70 + i * 105, viewW, 44);
    }
    // Great Red Spot in the distance!
    const spotX = viewW * 0.72 - cameraX * 0.05;
    ctx.fillStyle = 'rgba(214, 72, 36, 0.55)';
    ctx.beginPath();
    ctx.ellipse(spotX, 240, 88, 46, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(247, 130, 74, 0.45)';
    ctx.beginPath();
    ctx.ellipse(spotX, 240, 56, 26, -0.06, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fluffy clouds on Earth / Jupiter
  if (theme.clouds) {
    ctx.fillStyle = planet.id === 'jupiter' ? 'rgba(255, 241, 218, 0.36)' : 'rgba(255, 255, 255, 0.72)';
    for (let i = 0; i < 6; i++) {
      const cx = (((i * 310 + t * 14) - cameraX * 0.16) % (viewW + 240) + (viewW + 240)) % (viewW + 240) - 120;
      const cy = 95 + (i % 3) * 72;
      ctx.beginPath();
      ctx.arc(cx, cy, 34, 0, Math.PI * 2);
      ctx.arc(cx + 28, cy - 10, 28, 0, Math.PI * 2);
      ctx.arc(cx + 56, cy, 30, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Mars distant canyon silhouettes
  if (planet.id === 'mars') {
    ctx.fillStyle = 'rgba(128, 41, 24, 0.45)';
    ctx.beginPath();
    ctx.moveTo(0, WORLD_HEIGHT);
    for (let x = 0; x <= viewW + 120; x += 120) {
      const worldX = x + cameraX * 0.2;
      const ridgeY = 500 + Math.sin(worldX * 0.005) * 60 + Math.cos(worldX * 0.013) * 35;
      ctx.lineTo(x, ridgeY);
    }
    ctx.lineTo(viewW, WORLD_HEIGHT);
    ctx.closePath();
    ctx.fill();
  }

  // Zero-G orbital station window frames
  if (planet.isZeroG) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 6;
    const spacing = 320;
    const offset = -(cameraX * 0.3) % spacing;
    for (let x = offset; x < viewW + spacing; x += spacing) {
      ctx.beginPath();
      ctx.roundRect(x + 28, 86, 264, 520, 34);
      ctx.stroke();
    }
  }
}

function drawPlatform(ctx, plat, planet) {
  const { theme } = planet;
  ctx.save();

  // Body
  ctx.fillStyle = theme.platformBody;
  ctx.beginPath();
  ctx.roundRect(plat.x, plat.y, plat.w, plat.h, 14);
  ctx.fill();

  // Top tactile surface cap
  ctx.fillStyle = theme.platformTop;
  ctx.beginPath();
  ctx.roundRect(plat.x, plat.y, plat.w, Math.min(18, plat.h), [14, 14, 6, 6]);
  ctx.fill();

  // Ceramic trim stripe
  ctx.fillStyle = theme.platformTrim;
  ctx.fillRect(plat.x + 12, plat.y + Math.min(20, plat.h - 6), Math.max(0, plat.w - 24), 4);

  // Specular top highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.beginPath();
  ctx.roundRect(plat.x + 10, plat.y + 3, Math.max(0, plat.w - 20), 4, 2);
  ctx.fill();

  // Moon crater dots
  if (plat.style === 'moon' && plat.h > 60) {
    ctx.fillStyle = 'rgba(71, 85, 105, 0.28)';
    for (let cx = plat.x + 42; cx < plat.x + plat.w - 30; cx += 78) {
      ctx.beginPath();
      ctx.ellipse(cx, plat.y + 52, 18, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Hover thruster glow under floating buoys/decks
  if (plat.h <= 40 && !planet.isZeroG) {
    ctx.fillStyle = 'rgba(56, 232, 255, 0.45)';
    ctx.beginPath();
    ctx.ellipse(plat.x + 24, plat.y + plat.h + 4, 14, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(plat.x + plat.w - 24, plat.y + plat.h + 4, 14, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawWindZone(ctx, wz, t) {
  ctx.save();
  const grad = ctx.createLinearGradient(wz.x, wz.y + wz.h, wz.x, wz.y);
  grad.addColorStop(0, 'rgba(255, 178, 84, 0.34)');
  grad.addColorStop(0.7, 'rgba(255, 210, 130, 0.16)');
  grad.addColorStop(1, 'rgba(255, 210, 130, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(wz.x, wz.y, wz.w, wz.h, 24);
  ctx.fill();

  // Rising swirling air ribbons
  ctx.strokeStyle = 'rgba(255, 244, 214, 0.62)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const progress = ((t * 0.9 + i / 6) % 1);
    const ry = wz.y + wz.h - progress * wz.h;
    const rx = wz.x + wz.w * 0.5 + Math.sin(progress * 8 + i) * (wz.w * 0.28);
    ctx.globalAlpha = Math.sin(progress * Math.PI);
    ctx.beginPath();
    ctx.moveTo(rx - 14, ry + 8);
    ctx.quadraticCurveTo(rx, ry - 4, rx + 14, ry + 6);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Small upward chevron hint
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.font = '700 13px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('▲ UPDRAFT ▲', wz.x + wz.w / 2, wz.y + wz.h - 14);
  ctx.restore();
}

function drawSpring(ctx, sp) {
  const stretch = sp.bounceAnim * 12;
  ctx.save();
  // Base plate
  ctx.fillStyle = '#0b74e8';
  ctx.beginPath();
  ctx.roundRect(sp.x, sp.y + sp.h - 6, sp.w, 8, 4);
  ctx.fill();

  // Coil zig-zag
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(sp.x + 10, sp.y + sp.h - 6);
  ctx.lineTo(sp.x + sp.w - 10, sp.y + 4 - stretch * 0.5);
  ctx.lineTo(sp.x + 10, sp.y - stretch);
  ctx.stroke();

  // Bright gold bounce top
  ctx.fillStyle = '#ffbc1f';
  ctx.beginPath();
  ctx.roundRect(sp.x - 2, sp.y - 4 - stretch, sp.w + 4, 11, 5);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(sp.x + 6, sp.y - 2 - stretch, sp.w - 12, 3, 2);
  ctx.fill();
  ctx.restore();
}

function drawCannon(ctx, cannon, isActive, gravityPx, t) {
  ctx.save();

  // Live glowing dotted trajectory arc!
  const points = computeCannonTrajectory(cannon, gravityPx, isActive ? 32 : 14, 0.062);
  for (let i = 0; i < points.length; i++) {
    const pt = points[i];
    const ratio = 1 - i / points.length;
    const pulse = isActive ? 0.55 + 0.45 * Math.sin(t * 8 - i * 0.45) : 0.35;
    ctx.fillStyle = isActive
      ? `rgba(56, 232, 255, ${ratio * pulse})`
      : `rgba(255, 255, 255, ${ratio * 0.42})`;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, isActive ? 4.5 + ratio * 3 : 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cannon barrel
  const rad = (-cannon.angle * Math.PI) / 180;
  ctx.save();
  ctx.translate(cannon.x, cannon.y - 16);
  ctx.rotate(rad);

  // Outer white ceramic barrel
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(-18, -19, 54, 38, 12);
  ctx.fill();

  // Cobalt trim ring
  ctx.fillStyle = isActive ? '#ffbc1f' : '#0b74e8';
  ctx.beginPath();
  ctx.roundRect(22, -21, 14, 42, 6);
  ctx.fill();

  // Dark muzzle opening
  ctx.fillStyle = '#0a192f';
  ctx.beginPath();
  ctx.ellipse(34, 0, 5, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Astro peeking happily out of cannon while aiming!
  if (isActive) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(38, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0a192f';
    ctx.beginPath();
    ctx.arc(41, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38e8ff';
    ctx.beginPath();
    ctx.arc(43, -3, 2, 0, Math.PI * 2);
    ctx.arc(43, 3, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Sturdy Astro base pedestal
  ctx.fillStyle = '#0b74e8';
  ctx.beginPath();
  ctx.roundRect(cannon.x - 26, cannon.y - 6, 52, 24, 10);
  ctx.fill();
  ctx.fillStyle = '#e8f4ff';
  ctx.beginPath();
  ctx.arc(cannon.x, cannon.y - 14, 14, 0, Math.PI * 2);
  ctx.fill();

  // Floating prompt badge above idle cannon
  if (!isActive) {
    const bob = Math.sin(t * 4) * 4;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.beginPath();
    ctx.roundRect(cannon.x - 56, cannon.y - 76 + bob, 112, 24, 12);
    ctx.fill();
    ctx.fillStyle = '#0b74e8';
    ctx.font = '700 12px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🚀 LAUNCH PAD', cannon.x, cannon.y - 60 + bob);
  }

  ctx.restore();
}

function drawRocket(ctx, x, y, unlocked, t) {
  ctx.save();
  ctx.translate(x, y);

  // Launch pad base
  ctx.fillStyle = '#dce8f7';
  ctx.beginPath();
  ctx.roundRect(-48, -12, 96, 14, 7);
  ctx.fill();

  // Ready glow ring
  if (unlocked) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 6);
    ctx.fillStyle = `rgba(0, 212, 170, ${0.22 + pulse * 0.25})`;
    ctx.beginPath();
    ctx.ellipse(0, -8, 56 + pulse * 8, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const hoverY = unlocked ? Math.sin(t * 4.5) * 4 : 0;
  ctx.translate(0, hoverY);

  // Thruster flame when unlocked
  if (unlocked) {
    const f = 14 + Math.sin(t * 22) * 5;
    ctx.fillStyle = '#38e8ff';
    ctx.beginPath();
    ctx.moveTo(-12, -14);
    ctx.lineTo(12, -14);
    ctx.lineTo(0, -14 + f + 14);
    ctx.closePath();
    ctx.fill();
  }

  // Rocket fins
  ctx.fillStyle = unlocked ? '#0b74e8' : '#64748b';
  ctx.beginPath();
  ctx.moveTo(-22, -32);
  ctx.lineTo(-40, -10);
  ctx.lineTo(-16, -16);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(22, -32);
  ctx.lineTo(40, -10);
  ctx.lineTo(16, -16);
  ctx.closePath();
  ctx.fill();

  // Rocket white ceramic hull
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(0, -118);
  ctx.quadraticCurveTo(30, -82, 24, -18);
  ctx.lineTo(-24, -18);
  ctx.quadraticCurveTo(-30, -82, 0, -118);
  ctx.closePath();
  ctx.fill();

  // Nose cone accent
  ctx.fillStyle = unlocked ? '#ff6448' : '#94a3b8';
  ctx.beginPath();
  ctx.moveTo(0, -118);
  ctx.quadraticCurveTo(15, -100, 16, -86);
  ctx.lineTo(-16, -86);
  ctx.quadraticCurveTo(-15, -100, 0, -118);
  ctx.closePath();
  ctx.fill();

  // Porthole window
  ctx.fillStyle = '#0a192f';
  ctx.beginPath();
  ctx.arc(0, -58, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = unlocked ? '#38e8ff' : '#475569';
  ctx.beginPath();
  ctx.arc(0, -58, 8, 0, Math.PI * 2);
  ctx.fill();

  // Status label above rocket
  ctx.fillStyle = unlocked ? '#00c2a0' : 'rgba(10, 25, 47, 0.82)';
  ctx.beginPath();
  ctx.roundRect(-64, -152, 128, 26, 13);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 12px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(unlocked ? '🚀 BOARD ROCKET!' : '🤖 RESCUE ALL BOTS', 0, -135);

  ctx.restore();
}

function drawStarBolt(ctx, x, y, t) {
  const bob = Math.sin(t * 4.5 + x * 0.02) * 5;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(Math.sin(t * 2.5 + x) * 0.25);

  ctx.fillStyle = '#ffbc1f';
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const outerA = (i * 2 * Math.PI) / 5 - Math.PI / 2;
    const innerA = outerA + Math.PI / 5;
    ctx.lineTo(Math.cos(outerA) * 13, Math.sin(outerA) * 13);
    ctx.lineTo(Math.cos(innerA) * 6, Math.sin(innerA) * 6);
  }
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fff5cc';
  ctx.beginPath();
  ctx.arc(-2, -2, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStrandedBot(ctx, bot, t) {
  const celebrateLift = bot.celebrateTimer > 0 ? (1.4 - bot.celebrateTimer) * 45 : 0;
  const bob = Math.sin(t * 5 + bot.x) * 4;
  ctx.save();
  ctx.translate(bot.x, bot.y + 18 + bob - celebrateLift);

  if (bot.celebrateTimer > 0) {
    ctx.globalAlpha = Math.min(1, bot.celebrateTimer);
    ctx.rotate(bot.celebrateTimer * 6);
  }

  // Cute waving arms
  const wave = Math.sin(t * 9 + bot.x) * 0.55;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, 4);
  ctx.lineTo(-22, -6 + wave * 12);
  ctx.moveTo(12, 4);
  ctx.lineTo(22, -6 - wave * 12);
  ctx.stroke();

  // Mini bot body
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(-12, -2, 24, 22, 8);
  ctx.fill();
  ctx.fillStyle = '#ffbc1f';
  ctx.beginPath();
  ctx.roundRect(-8, 4, 16, 8, 4);
  ctx.fill();

  // Mini bot helmet
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(-16, -24, 32, 23, 10);
  ctx.fill();
  ctx.fillStyle = '#0a192f';
  ctx.beginPath();
  ctx.roundRect(-12, -20, 24, 15, 7);
  ctx.fill();

  // Glowing eyes
  ctx.fillStyle = '#38e8ff';
  ctx.beginPath();
  ctx.arc(-5, -13, 2.5, 0, Math.PI * 2);
  ctx.arc(5, -13, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Help/Rescue bubble above bot
  if (!bot.rescuedThisRun) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.beginPath();
    ctx.roundRect(-42, -56, 84, 23, 11);
    ctx.fill();
    ctx.fillStyle = '#0b74e8';
    ctx.font = '700 11px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${bot.badge} HELP!`, 0, -41);
  }

  ctx.restore();
}

function drawAstroPlayer(ctx, p, isZeroG, t) {
  ctx.save();
  const cx = p.x + p.w / 2;
  const cy = p.y + p.h / 2;
  ctx.translate(cx, cy);

  if (p.teleportTimer > 0) {
    ctx.strokeStyle = '#38e8ff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 26 + p.teleportTimer * 30, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (p.spinTimer > 0) {
    ctx.rotate(p.spinTimer * Math.PI * 4 * p.facing);
  } else {
    // Subtle lean into movement velocity
    ctx.rotate(Math.max(-0.22, Math.min(0.22, p.vx * 0.0005)));
  }

  ctx.scale(p.facing, 1);

  // Astro's signature twin blue laser-hover beams!
  if (p.hovering) {
    const flicker = 0.8 + Math.sin(t * 28) * 0.2;
    for (const fx of [-8, 8]) {
      const grad = ctx.createLinearGradient(fx, 18, fx, 54);
      grad.addColorStop(0, `rgba(56, 232, 255, ${0.95 * flicker})`);
      grad.addColorStop(1, 'rgba(11, 116, 232, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(fx - 4, 18);
      ctx.lineTo(fx + 4, 18);
      ctx.lineTo(fx + 8, 52);
      ctx.lineTo(fx - 8, 52);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Fluttering blue cape
  const capeWave = Math.sin(t * 14) * 3;
  ctx.fillStyle = '#0b74e8';
  ctx.beginPath();
  ctx.moveTo(-10, -4);
  ctx.quadraticCurveTo(-22, 8 + capeWave, -17, 18 + capeWave * 0.5);
  ctx.lineTo(-2, 12);
  ctx.closePath();
  ctx.fill();

  // Legs with running stride
  const stride = p.grounded && Math.abs(p.vx) > 25 ? Math.sin(t * 16) * 5 : 0;
  ctx.fillStyle = '#0b74e8';
  ctx.beginPath();
  ctx.roundRect(-11 + stride, 10, 8, 10, 4);
  ctx.roundRect(3 - stride, 10, 8, 10, 4);
  ctx.fill();

  // White feet
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(-12 + stride, 17, 10, 6, 3);
  ctx.roundRect(2 - stride, 17, 10, 6, 3);
  ctx.fill();

  // Ceramic torso
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(-12, -5, 24, 18, 8);
  ctx.fill();
  ctx.fillStyle = '#0b74e8';
  ctx.beginPath();
  ctx.roundRect(-8, -1, 16, 8, 4);
  ctx.fill();

  // Antenna
  ctx.strokeStyle = '#d9e8fa';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.lineTo(-2, -33);
  ctx.stroke();
  ctx.fillStyle = '#38e8ff';
  ctx.beginPath();
  ctx.arc(-2, -34, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Glossy helmet head
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(-17, -26, 34, 24, 11);
  ctx.fill();

  // Blue ear pod
  ctx.fillStyle = '#0b74e8';
  ctx.beginPath();
  ctx.roundRect(-19, -19, 5, 10, 2);
  ctx.fill();

  // Dark visor
  ctx.fillStyle = '#0a192f';
  ctx.beginPath();
  ctx.roundRect(-11, -22, 25, 16, 7);
  ctx.fill();

  // Expressive cyan LED eyes
  ctx.fillStyle = '#38e8ff';
  const blink = (t % 3.8) > 3.66;
  if (blink) {
    ctx.fillRect(-5, -15, 6, 2);
    ctx.fillRect(5, -15, 6, 2);
  } else {
    ctx.beginPath();
    ctx.arc(-2, -14, 3, 0, Math.PI * 2);
    ctx.arc(8, -14, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Hover energy arc bar beside Astro when hovering or recharging
  if (!isZeroG && p.hoverFuel < 1.02) {
    const barX = p.x - 10;
    const barY = p.y - 12;
    const pct = Math.max(0, Math.min(1, p.hoverFuel / 1.05));
    ctx.fillStyle = 'rgba(10, 25, 47, 0.68)';
    ctx.beginPath();
    ctx.roundRect(barX, barY, 54, 7, 4);
    ctx.fill();
    ctx.fillStyle = '#38e8ff';
    ctx.beginPath();
    ctx.roundRect(barX + 1, barY + 1, 52 * pct, 5, 3);
    ctx.fill();
  }
}

function drawRadarPointers(ctx, state, viewW) {
  const { cameraX, bots, planet } = state;
  const targets = bots
    .filter((b) => !b.rescuedThisRun)
    .map((b) => ({ x: b.x, y: b.y, label: `${b.badge}` }));

  if (targets.length === 0) {
    targets.push({ x: planet.rocket.x, y: planet.rocket.y - 60, label: '🚀' });
  }

  const usedLeftY = [];
  const usedRightY = [];

  for (const tgt of targets) {
    const sx = tgt.x - cameraX;
    if (sx >= 24 && sx <= viewW - 24) continue;

    const isRight = sx > viewW - 24;
    const px = isRight ? viewW - 38 : 38;
    let py = Math.max(92, Math.min(WORLD_HEIGHT - 120, tgt.y));

    const used = isRight ? usedRightY : usedLeftY;
    while (used.some((uy) => Math.abs(uy - py) < 44)) {
      py += 44;
      if (py > WORLD_HEIGHT - 110) py = 92;
    }
    used.push(py);

    ctx.save();
    ctx.fillStyle = 'rgba(10, 25, 47, 0.88)';
    ctx.beginPath();
    ctx.roundRect(px - 28, py - 18, 56, 36, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 232, 255, 0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 15px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(isRight ? `${tgt.label} ▶` : `◀ ${tgt.label}`, px, py);
    ctx.restore();
  }
}
