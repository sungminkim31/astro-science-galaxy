/**
 * 60fps Living Glass Bio-Dome Canvas Renderer for Portal 4: Bio-Bot Animal Suits.
 * Renders animated habitats (Rainforest, Ocean Reef, Desert Dunes, Arctic Aurora, Gaia Sanctuary),
 * Astro wearing the active Animal Bot Suit, obstacle beacons, and glowing Food Chain energy arcs!
 */
import { ANIMAL_SUITS } from './domes.js';

export function renderBioDome(ctx, state, w, h) {
  const { dome, time } = state;
  ctx.save();

  // 1. Render biome living habitat background
  drawBiomeHabitat(ctx, dome.biomeType, time, w, h);

  // 2. Curved glass Bio-Dome conservatory ribs across top sky
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 3;
  for (let i = 1; i <= 4; i++) {
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 1.05, w * (0.28 + i * 0.14), h * 0.98, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  }

  // 3. Draw Obstacle Stations along the dome path
  const obsCount = state.obstacles.length;
  for (let i = 0; i < obsCount; i++) {
    const obs = state.obstacles[i];
    const ox = w * (0.34 + (i / Math.max(1, obsCount)) * 0.48);
    const oy = h * 0.66;
    const isTarget = !obs.cleared && state.activeObstacleIdx === i;
    drawObstacleNode(ctx, ox, oy, obs, isTarget, time);
  }

  // 4. Glowing Food Chain Energy Ribbon across top sky when Food Chain is restored!
  if (state.foodChainSolved) {
    drawEnergyFlowBanner(ctx, dome.foodChain.organisms, w, time);
  }

  // 5. Draw Astro wearing the active Animal Bot Suit!
  const shakeX = state.bounceShake > 0 ? Math.sin(time * 42) * 8 * state.bounceShake : 0;
  const leapY = state.actionPulse > 0 ? Math.sin(state.actionPulse * Math.PI) * 38 : Math.sin(time * 3.5) * 4;
  const ax = state.astroX * w + shakeX;
  const ay = h * 0.66 - leapY;
  drawSuitedAstro(ctx, ax, ay, state.equippedSuit, state.actionPulse, time);

  ctx.restore();
}

function drawBiomeHabitat(ctx, biomeType, t, w, h) {
  const palettes = {
    rainforest: ['#0c4a35', '#15803d', '#86efac', '#14532d'],
    ocean: ['#082f49', '#0369a1', '#38bdf8', '#0c4a6e'],
    desert: ['#9a3412', '#ea580c', '#fde68a', '#d97706'],
    arctic: ['#0f172a', '#1e3a8a', '#bae6fd', '#e0f2fe'],
    gaia: ['#0b4a6f', '#0ea5e9', '#bbf7d0', '#16a34a'],
  };
  const [sky1, sky2, sky3, ground] = palettes[biomeType] || palettes.rainforest;

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, sky1);
  bg.addColorStop(0.55, sky2);
  bg.addColorStop(1, sky3);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Biome-specific atmospheric details
  if (biomeType === 'rainforest' || biomeType === 'gaia') {
    // Lush layered foliage hills & falling sparkles/rain
    ctx.fillStyle = 'rgba(20, 83, 45, 0.42)';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc((i * w) / 5 + 30, h * 0.82, 85 + (i % 2) * 28, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(209, 250, 229, 0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const rx = ((i * 73) % w);
      const ry = ((t * 140 + i * 47) % h);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 12);
      ctx.stroke();
    }
  } else if (biomeType === 'ocean') {
    // Sunbeams & swaying kelp + bubbles
    ctx.fillStyle = 'rgba(186, 230, 253, 0.12)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(w * (0.15 + i * 0.24), 0);
      ctx.lineTo(w * (0.24 + i * 0.24), 0);
      ctx.lineTo(w * (0.14 + i * 0.24), h);
      ctx.lineTo(w * (0.04 + i * 0.24), h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.7)';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const kx = w * (0.08 + i * 0.14);
      const sway = Math.sin(t * 2.4 + i) * 14;
      ctx.beginPath();
      ctx.moveTo(kx, h);
      ctx.quadraticCurveTo(kx + sway, h * 0.72, kx - sway * 0.5, h * 0.48);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(224, 242, 254, 0.65)';
    for (let i = 0; i < 14; i++) {
      const bx = (i * 89) % w;
      const by = h - ((t * 55 + i * 53) % h);
      ctx.beginPath();
      ctx.arc(bx, by, 3 + (i % 3) * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (biomeType === 'desert') {
    // Glowing sun + rolling dunes + cacti silhouettes
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(w * 0.84, 52, 28, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(217, 119, 6, 0.5)';
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.quadraticCurveTo(w * 0.28, h * 0.48, w * 0.58, h * 0.74);
    ctx.quadraticCurveTo(w * 0.82, h * 0.54, w, h * 0.74);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  } else if (biomeType === 'arctic') {
    // Northern lights aurora ribbons + drifting snow!
    const aGrad = ctx.createLinearGradient(0, 20, w, 120);
    aGrad.addColorStop(0, 'rgba(52, 211, 153, 0.35)');
    aGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.4)');
    aGrad.addColorStop(1, 'rgba(167, 243, 208, 0.25)');
    ctx.strokeStyle = aGrad;
    ctx.lineWidth = 22;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 30) {
      const y = 58 + Math.sin(x * 0.012 + t * 1.8) * 18;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
    for (let i = 0; i < 22; i++) {
      const sx = (i * 61 + t * 18) % w;
      const sy = (t * 42 + i * 37) % h;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Foreground tactile habitat terrain floor
  ctx.fillStyle = ground;
  ctx.beginPath();
  ctx.roundRect(-10, h * 0.76, w + 20, h * 0.3, 24);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.fillRect(0, h * 0.76, w, 6);
}

function drawObstacleNode(ctx, x, y, obs, isTarget, t) {
  ctx.save();
  ctx.translate(x, y);

  if (isTarget) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 6);
    ctx.strokeStyle = `rgba(255, 188, 31, ${0.5 + pulse * 0.5})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -10, 32 + pulse * 6, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Station pedestal
  ctx.fillStyle = obs.cleared ? '#00c2a0' : '#ffffff';
  ctx.beginPath();
  ctx.roundRect(-28, -32, 56, 44, 16);
  ctx.fill();
  ctx.strokeStyle = obs.cleared ? '#ffffff' : '#0b74e8';
  ctx.lineWidth = 3;
  ctx.stroke();

  const suit = ANIMAL_SUITS[obs.requiredSuit];
  ctx.font = '24px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(obs.cleared ? '✅' : obs.bot ? obs.bot.badge : suit ? suit.icon : '❓', 0, -10);

  // Label pill (auto-sized so titles never truncate)
  ctx.font = '700 11px Fredoka, sans-serif';
  const textW = ctx.measureText(obs.title).width;
  const pillW = Math.max(118, textW + 22);
  ctx.fillStyle = 'rgba(10, 25, 47, 0.88)';
  ctx.beginPath();
  ctx.roundRect(-pillW / 2, 18, pillW, 22, 11);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText(obs.title, 0, 29);
  ctx.restore();
}

function drawEnergyFlowBanner(ctx, organisms, w, t) {
  const pillW = Math.min(w - 36, organisms.length * 108);
  const startX = (w - pillW) / 2;
  ctx.save();
  ctx.fillStyle = 'rgba(6, 95, 70, 0.88)';
  ctx.beginPath();
  ctx.roundRect(startX, 14, pillW, 38, 19);
  ctx.fill();
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 13px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const pulse = Math.sin(t * 6) > 0 ? '⚡' : '→';
  const text = `☀️ ${pulse} ` + organisms.map((o) => `${o.icon} ${o.name}`).join(` ${pulse} `);
  ctx.fillText(text, w / 2, 33);
  ctx.restore();
}

function drawSuitedAstro(ctx, x, y, suitId, actionPulse, t) {
  const suit = suitId ? ANIMAL_SUITS[suitId] : null;
  const accent = suit ? suit.color : '#0b74e8';

  ctx.save();
  ctx.translate(x, y);

  // Sonar rings when Dolphin or Bat suit activates!
  if (actionPulse > 0 && (suitId === 'dolphin' || suitId === 'bat')) {
    ctx.strokeStyle = `rgba(56, 232, 255, ${actionPulse})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -14, 24 + (1 - actionPulse) * 48, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Suit aura glow
  if (suit) {
    ctx.fillStyle = `${accent}38`;
    ctx.beginPath();
    ctx.arc(0, -12, 30 + Math.sin(t * 6) * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Torso
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(-14, -4, 28, 22, 9);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.roundRect(-10, 1, 20, 10, 5);
  ctx.fill();

  // Helmet
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(-20, -30, 40, 28, 12);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Visor
  ctx.fillStyle = '#0a192f';
  ctx.beginPath();
  ctx.roundRect(-14, -25, 28, 18, 8);
  ctx.fill();

  // Happy cyan eyes
  ctx.fillStyle = '#38e8ff';
  ctx.beginPath();
  ctx.arc(-6, -16, 3, 0, Math.PI * 2);
  ctx.arc(6, -16, 3, 0, Math.PI * 2);
  ctx.fill();

  // Suit emblem floating right on Astro's helmet crest!
  if (suit) {
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(suit.icon, 0, -40);
  }

  ctx.restore();
}
