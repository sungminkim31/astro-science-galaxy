/**
 * 60fps Microscopic World Canvas Renderer for Portal 6: Micro-Bot Explorer.
 * Renders glowing living environments (Bloodstream, Immune Vessel, Brain Neurons, Giant Leaf, Living Cell),
 * Delivery Stations, floating O2/Germs/Sparks/DNA/Sunlight items, and Micro-Astro's yellow Bot-Submarine!
 */

export function renderMicroWorld(ctx, state, w, h) {
  const { mission, time, sub } = state;
  ctx.save();

  drawMicroBackdrop(ctx, mission.zone, time, w, h);

  // Delivery Zone (Muscle Cell, Brain Core, Chloroplast, or Cell Nucleus)
  if (mission.deliveryZone) {
    drawDeliveryHub(ctx, mission.deliveryZone, sub.carrying.length > 0, time, w, h);
  }

  // Floating collectible / zappable micro items
  for (const item of state.items) {
    if (item.collected || item.delivered) continue;
    drawMicroItem(ctx, item, time, w, h);
  }

  // Particles
  for (const pt of state.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x * w, pt.y * h, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Target waypoint ring when clicking/dragging
  if (state.pointerTarget) {
    const tx = state.pointerTarget.x * w;
    const ty = state.pointerTarget.y * h;
    ctx.strokeStyle = 'rgba(56, 232, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(tx, ty, 12 + Math.sin(time * 8) * 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Micro-Astro Bot Submarine + trailing carried cargo bubbles!
  drawMicroSubmarine(ctx, sub, time, w, h);

  ctx.restore();
}

function drawMicroBackdrop(ctx, zone, t, w, h) {
  const palettes = {
    blood: ['#5b1124', '#8f1d3a', '#ba2c4e'],
    immune: ['#0f344c', '#145375', '#1b769e'],
    brain: ['#071b38', '#0d3163', '#154d96'],
    leaf: ['#0a3622', '#135e3c', '#1e8a58'],
    cell: ['#0a2a47', '#104975', '#176c9c'],
  };
  const [c1, c2, c3] = palettes[zone] || palettes.blood;

  const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
  grad.addColorStop(0, c3);
  grad.addColorStop(0.6, c2);
  grad.addColorStop(1, c1);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  if (zone === 'blood' || zone === 'immune') {
    // Drifting friendly Red Blood Cells in the background!
    for (let i = 0; i < 12; i++) {
      const rx = (((i * 117 + t * 28) % (w + 80)) + (w + 80)) % (w + 80) - 40;
      const ry = ((i * 71) % (h - 60)) + 30 + Math.sin(t * 2 + i) * 8;
      ctx.fillStyle = 'rgba(239, 68, 68, 0.34)';
      ctx.beginPath();
      ctx.ellipse(rx, ry, 24, 15, Math.sin(t + i) * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(153, 27, 27, 0.32)';
      ctx.beginPath();
      ctx.ellipse(rx, ry, 10, 6, Math.sin(t + i) * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (zone === 'brain') {
    // Glowing branching neuron web lines
    ctx.strokeStyle = 'rgba(56, 232, 255, 0.16)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.5);
      ctx.quadraticCurveTo(
        w * 0.5 + Math.cos(a + 0.3) * w * 0.25,
        h * 0.5 + Math.sin(a + 0.3) * h * 0.25,
        w * 0.5 + Math.cos(a) * w * 0.52,
        h * 0.5 + Math.sin(a) * h * 0.52
      );
      ctx.stroke();
    }
  } else if (zone === 'leaf') {
    // Plant cell hexagonal/rounded wall pattern & sunbeams
    ctx.strokeStyle = 'rgba(134, 239, 172, 0.2)';
    ctx.lineWidth = 4;
    for (let x = 24; x < w; x += 130) {
      for (let y = 20; y < h; y += 110) {
        ctx.beginPath();
        ctx.roundRect(x, y, 114, 94, 22);
        ctx.stroke();
      }
    }
  } else if (zone === 'cell') {
    // Glowing outer cell membrane ring + floating mitochondria ovals
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.28)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.5, w * 0.45, h * 0.43, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawDeliveryHub(ctx, dz, hasCargo, t, w, h) {
  const cx = dz.x * w;
  const cy = dz.y * h;
  const r = Math.min(w, h) * dz.r;
  const pulse = 0.5 + 0.5 * Math.sin(t * 6);

  ctx.save();
  ctx.fillStyle = hasCargo ? `rgba(0, 212, 170, ${0.28 + pulse * 0.25})` : 'rgba(255, 255, 255, 0.14)';
  ctx.beginPath();
  ctx.arc(cx, cy, r + (hasCargo ? pulse * 10 : 0), 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = hasCargo ? '#34d399' : 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = hasCargo ? 4 : 2.5;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.font = '28px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(dz.icon, cx, cy - 6);

  ctx.fillStyle = 'rgba(10, 25, 47, 0.85)';
  ctx.beginPath();
  ctx.roundRect(cx - 64, cy + 16, 128, 22, 11);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 11px Fredoka, sans-serif';
  ctx.fillText(hasCargo ? 'DROP OFF HERE!' : dz.label, cx, cy + 27);
  ctx.restore();
}

function drawMicroItem(ctx, item, t, w, h) {
  const x = item.x * w;
  const y = item.y * h + Math.sin(t * 4.5 + item.id) * 4;

  ctx.save();
  ctx.translate(x, y);

  // Soft glowing orb halo
  ctx.fillStyle = `${item.color}38`;
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = item.color;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.font = '18px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(item.icon, 0, 1);

  ctx.fillStyle = 'rgba(10, 25, 47, 0.84)';
  ctx.beginPath();
  ctx.roundRect(-24, 18, 48, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 10px Fredoka, sans-serif';
  ctx.fillText(item.label, 0, 26);

  ctx.restore();
}

function drawMicroSubmarine(ctx, sub, t, w, h) {
  const sx = sub.x * w;
  const sy = sub.y * h;

  // Draw carried cargo orbs trailing behind the submarine!
  for (let i = 0; i < sub.carrying.length; i++) {
    const c = sub.carrying[i];
    const cx = sx - sub.facing * (34 + i * 20);
    const cy = sy + Math.sin(t * 7 + i) * 5;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.beginPath();
    ctx.arc(cx, cy, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(c.icon, cx, cy);
  }

  ctx.save();
  ctx.translate(sx, sy);

  // Shield pulse ring on pickup / germ zap!
  if (sub.pulseTimer > 0) {
    ctx.strokeStyle = `rgba(56, 232, 255, ${sub.pulseTimer * 2})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 32 + (0.5 - sub.pulseTimer) * 34, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.scale(sub.facing, 1);

  // Glowing cyan searchlight beam ahead of submarine
  const beam = ctx.createLinearGradient(22, 0, 96, 0);
  beam.addColorStop(0, 'rgba(56, 232, 255, 0.34)');
  beam.addColorStop(1, 'rgba(56, 232, 255, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(22, -8);
  ctx.lineTo(96, -34);
  ctx.lineTo(96, 34);
  ctx.lineTo(22, 8);
  ctx.closePath();
  ctx.fill();

  // Spinning rear propeller
  const propH = 8 + Math.abs(Math.sin(t * 28)) * 7;
  ctx.fillStyle = '#0b74e8';
  ctx.fillRect(-32, -propH, 6, propH * 2);

  // Submarine conning tower / periscope
  ctx.fillStyle = '#0b74e8';
  ctx.beginPath();
  ctx.roundRect(-8, -26, 18, 14, 6);
  ctx.fill();

  // Glossy yellow & white Astro Bot-Submarine hull!
  ctx.fillStyle = '#ffbc1f';
  ctx.beginPath();
  ctx.ellipse(0, 0, 28, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(0, -4, 24, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Glass cockpit dome with Astro's visor peeking out!
  ctx.fillStyle = '#0a192f';
  ctx.beginPath();
  ctx.arc(9, -1, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#38e8ff';
  ctx.beginPath();
  ctx.arc(7, -2, 2.5, 0, Math.PI * 2);
  ctx.arc(14, -2, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
