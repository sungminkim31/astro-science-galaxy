/**
 * 60fps Live Launchpad & Atmospheric Flight Canvas Renderer for Portal 5: Rocket Garage.
 * Renders dynamic custom-built Astro rockets (matching selected nose, fins, booster, payload),
 * sky-to-space altitude transition, Saturn rings / Mars / Orbit landmarks, parachute descent,
 * and live Altitude Gauge!
 */

export function renderRocketLaunchpad(ctx, state, w, h) {
  const { config, time, currentAltitudeKm, mission } = state;
  const altRatio = Math.min(1, currentAltitudeKm / Math.max(100, mission.targetAltitudeKm));

  ctx.save();

  // Dynamic sky -> stratosphere -> deep space gradient based on altitude!
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
  if (altRatio < 0.35) {
    skyGrad.addColorStop(0, '#0d3b78');
    skyGrad.addColorStop(0.55, '#2b82d9');
    skyGrad.addColorStop(1, '#9ad9ff');
  } else if (altRatio < 0.75) {
    skyGrad.addColorStop(0, '#06152e');
    skyGrad.addColorStop(0.55, '#0e356b');
    skyGrad.addColorStop(1, '#2563ab');
  } else {
    skyGrad.addColorStop(0, '#040d1e');
    skyGrad.addColorStop(0.6, '#091f42');
    skyGrad.addColorStop(1, '#123363');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  // Stars appear as you climb higher
  const starAlpha = Math.max(0.15, altRatio);
  for (let i = 0; i < 38; i++) {
    const sx = (i * 73) % w;
    const sy = ((i * 47 + currentAltitudeKm * 1.4) % h + h) % h;
    ctx.fillStyle = `rgba(255, 255, 255, ${starAlpha * (0.45 + 0.55 * Math.sin(time * 3 + i))})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.1 + (i % 3) * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Destination landmark in upper sky (Clouds, Orbit, Mars, or Saturn's Rings!)
  drawDestinationBadge(ctx, mission, w, altRatio, time);

  // Launchpad ground visible at low altitude
  const padOffsetY = Math.min(180, currentAltitudeKm * 1.6);
  if (padOffsetY < 160) {
    ctx.fillStyle = '#334e68';
    ctx.fillRect(0, h - 42 + padOffsetY, w, 60);
    ctx.fillStyle = '#d9e6f2';
    ctx.beginPath();
    ctx.roundRect(w * 0.5 - 66, h - 50 + padOffsetY, 132, 14, 6);
    ctx.fill();
  }

  // Exhaust particles
  for (const pt of state.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x * w, pt.y * h, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Rocket position & animation
  const rx = w * 0.5;
  let ry = h - 108;
  if (state.phase === 'launching') {
    ry = h * 0.54 + Math.sin(time * 32) * 2.5;
  } else if (state.phase === 'descending') {
    const dProg = Math.min(1, state.flightTime / 1.4);
    ry = h * 0.34 + dProg * (h * 0.36);
  } else if (state.phase === 'done') {
    ry = state.lastOutcome && state.lastOutcome.success ? h * 0.45 + Math.sin(time * 3) * 6 : h * 0.58;
  }

  const wobbleRot =
    state.wobbleAmount > 0 && state.phase !== 'garage'
      ? Math.sin(time * 16) * 0.55 * state.wobbleAmount
      : state.phase === 'descending'
        ? Math.sin(time * 4) * 0.14
        : 0;

  drawCustomRocket(ctx, rx, ry, config, state, wobbleRot, time);

  // Deployed Solar Satellite floating beside rocket!
  if (state.satelliteDeployed) {
    drawDeployedSatellite(ctx, rx + 76, ry - 30 + Math.sin(time * 4) * 6, time);
  }

  // Left-side Altitude Bar + Target Line
  drawAltitudeGauge(ctx, currentAltitudeKm, mission.targetAltitudeKm, h);

  ctx.restore();
}

function drawDestinationBadge(ctx, mission, w, altRatio, t) {
  ctx.save();
  const y = 44 + (1 - altRatio) * 14;
  if (mission.id === 'saturn-rings') {
    ctx.translate(w * 0.78, y + 14);
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(254, 243, 199, 0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 2, 34, 8, -0.24, 0, Math.PI * 2);
    ctx.stroke();
  } else if (mission.id === 'mars-launch') {
    ctx.fillStyle = '#e65127';
    ctx.beginPath();
    ctx.arc(w * 0.8, y + 12, 22, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.arc(w * 0.76, y + 10 + Math.sin(t * 2) * 3, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '22px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(mission.icon, w * 0.76, y + 10 + Math.sin(t * 2) * 3);
  }
  ctx.restore();
}

function drawCustomRocket(ctx, x, y, config, state, rot, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  // Giant striped Parachute above capsule when open!
  if (state.parachuteOpen) {
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-42, -96);
    ctx.lineTo(-10, -56);
    ctx.moveTo(42, -96);
    ctx.lineTo(10, -56);
    ctx.moveTo(0, -104);
    ctx.lineTo(0, -56);
    ctx.stroke();

    ctx.fillStyle = '#ff6448';
    ctx.beginPath();
    ctx.arc(0, -92, 46, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, -92, 24, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
  }

  // Thruster flame during active launch
  if (state.phase === 'launching') {
    const flameH = config.engine === 'mega' ? 54 : config.engine === 'twin' ? 40 : 28;
    const flick = Math.sin(t * 38) * 7;
    ctx.fillStyle = '#ff7a33';
    ctx.beginPath();
    ctx.moveTo(-16, 46);
    ctx.lineTo(16, 46);
    ctx.lineTo(0, 46 + flameH + flick);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#38e8ff';
    ctx.beginPath();
    ctx.moveTo(-8, 46);
    ctx.lineTo(8, 46);
    ctx.lineTo(0, 46 + flameH * 0.65);
    ctx.closePath();
    ctx.fill();
  }

  // Fins (none, delta3, aero4)
  if (config.fins === 'delta3' || config.fins === 'aero4') {
    const span = config.fins === 'aero4' ? 42 : 34;
    ctx.fillStyle = config.fins === 'aero4' ? '#0b74e8' : '#ff6448';
    ctx.beginPath();
    ctx.moveTo(-20, 12);
    ctx.lineTo(-span, 44);
    ctx.lineTo(-18, 40);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(20, 12);
    ctx.lineTo(span, 44);
    ctx.lineTo(18, 40);
    ctx.closePath();
    ctx.fill();
    if (config.fins === 'aero4') {
      ctx.fillStyle = '#38e8ff';
      ctx.beginPath();
      ctx.roundRect(-4, 16, 8, 28, 4);
      ctx.fill();
    }
  }

  // Engine booster section
  const boosterW = config.engine === 'mega' ? 48 : config.engine === 'twin' ? 42 : 36;
  ctx.fillStyle = config.engine === 'mega' ? '#0b74e8' : config.engine === 'twin' ? '#334155' : '#64748b';
  ctx.beginPath();
  ctx.roundRect(-boosterW / 2, 16, boosterW, 30, 6);
  ctx.fill();

  // Main ceramic white fuselage
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(-22, -34, 44, 54, 10);
  ctx.fill();

  // Payload stripe / badge
  ctx.fillStyle = config.payload === 'satellite' ? '#ffbc1f' : config.payload === 'chute' ? '#ff6448' : '#0b74e8';
  ctx.fillRect(-22, -6, 44, 8);

  // Astro porthole visor!
  ctx.fillStyle = '#0a192f';
  ctx.beginPath();
  ctx.arc(0, -18, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#38e8ff';
  ctx.beginPath();
  ctx.arc(-3.5, -18, 2.3, 0, Math.PI * 2);
  ctx.arc(3.5, -18, 2.3, 0, Math.PI * 2);
  ctx.fill();

  // Nose Cone (flat, rounded, sleek)
  ctx.fillStyle = '#0b74e8';
  if (config.nose === 'flat') {
    ctx.beginPath();
    ctx.roundRect(-24, -54, 48, 22, 4);
    ctx.fill();
  } else if (config.nose === 'rounded') {
    ctx.beginPath();
    ctx.arc(0, -34, 22, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(0, -76);
    ctx.quadraticCurveTo(22, -52, 22, -34);
    ctx.lineTo(-22, -34);
    ctx.quadraticCurveTo(-22, -52, 0, -76);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

function drawDeployedSatellite(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t * 2) * 0.15);
  // Blue solar wings
  ctx.fillStyle = '#2ea8ff';
  ctx.fillRect(-32, -6, 22, 12);
  ctx.fillRect(10, -6, 22, 12);
  // Gold core body
  ctx.fillStyle = '#ffbc1f';
  ctx.beginPath();
  ctx.roundRect(-10, -10, 20, 20, 5);
  ctx.fill();
  ctx.restore();
}

function drawAltitudeGauge(ctx, currentKm, targetKm, h) {
  const gx = 16;
  const topY = 22;
  const barH = h - 60;
  const pct = Math.min(1, currentKm / Math.max(1, targetKm));

  ctx.save();
  ctx.fillStyle = 'rgba(10, 25, 47, 0.72)';
  ctx.beginPath();
  ctx.roundRect(gx, topY, 16, barH, 8);
  ctx.fill();

  const fillH = Math.max(6, barH * pct);
  ctx.fillStyle = pct >= 1 ? '#00d4aa' : '#38e8ff';
  ctx.beginPath();
  ctx.roundRect(gx + 3, topY + barH - fillH, 10, fillH, 5);
  ctx.fill();

  // Target marker at top
  ctx.fillStyle = '#ffbc1f';
  ctx.font = '700 11px Fredoka, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`🎯 ${targetKm} km`, gx + 22, topY + 10);

  ctx.fillStyle = '#ffffff';
  ctx.fillText(`🚀 ${currentKm} km`, gx, h - 14);
  ctx.restore();
}
