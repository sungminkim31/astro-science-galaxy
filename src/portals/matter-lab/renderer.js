/**
 * 60fps HTML5 Canvas Renderer for each Portal 3 Matter Chamber.
 * Renders glossy glass chambers, ice/liquid/steam/chocolate/wax/saltwater/oil layers,
 * live thermometer gauges, animated molecules (Molecule Vision), and cheering mini-bots!
 */
import { INGREDIENT_BY_ID } from './labs.js';

export function renderMatterChamber(ctx, chamber, showMolecules, t, w, h) {
  ctx.save();

  // Dark lab chamber glass interior
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#0f2c44');
  bg.addColorStop(1, '#091b2e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle vertical glass reflection stripe
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.fillRect(14, 10, 18, h - 20);

  if (chamber.kind === 'thermal') {
    drawThermalVisual(ctx, chamber, t, w, h);
    drawThermometer(ctx, chamber, w, h);
  } else if (chamber.kind === 'saltwater') {
    drawSaltwaterVisual(ctx, chamber, t, w, h);
  } else if (chamber.kind === 'beaker') {
    drawBeakerVisual(ctx, chamber, t, w, h);
  }

  // Molecule Vision overlay!
  if (showMolecules) {
    drawMolecules(ctx, chamber, w, h);
  }

  // Freeze / Heat Ray beam flash
  if (chamber.rayFlash) {
    const alpha = Math.min(1, chamber.rayFlash.timer * 2.4) * 0.45;
    ctx.fillStyle =
      chamber.rayFlash.type === 'heat'
        ? `rgba(255, 120, 50, ${alpha})`
        : `rgba(80, 224, 255, ${alpha})`;
    ctx.fillRect(0, 0, w, h);
  }

  // Draw stranded/rescued Mini-Bot(s) inside or at top of chamber
  if (chamber.bots && chamber.bots.length > 0) {
    const bot = chamber.bots[0];
    const botY = chamber.solved ? 36 + Math.sin(t * 7) * 5 : 44 + Math.sin(t * 3) * 2;
    drawChamberMiniBot(ctx, w * 0.5, botY, bot, chamber.solved, t);
  }

  ctx.restore();
}

function drawThermalVisual(ctx, ch, t, w, h) {
  const phase = ch.phase;
  const sub = ch.substance;

  // Special Hot Air Balloon visual
  if (ch.visualStyle === 'balloon') {
    const cy = h * (0.78 - ch.floatLevel * 0.46);
    const cx = w * 0.48;
    // Burner flame when hot
    if (ch.temp >= 50) {
      ctx.fillStyle = '#ff9933';
      ctx.beginPath();
      ctx.arc(cx, cy + 32, 7 + Math.sin(t * 18) * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Balloon envelope
    const bGrad = ctx.createRadialGradient(cx - 10, cy - 12, 6, cx, cy, 38);
    bGrad.addColorStop(0, '#ffd44d');
    bGrad.addColorStop(1, '#ff6448');
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, 32, 0, Math.PI * 2);
    ctx.fill();
    // Basket
    ctx.fillStyle = '#b07246';
    ctx.beginPath();
    ctx.roundRect(cx - 12, cy + 36, 24, 14, 4);
    ctx.fill();
    return;
  }

  if (phase === 'solid') {
    const topY = ch.visualStyle === 'iceberg' ? h * (0.64 - ch.floatLevel * 0.25) : h * 0.48;
    if (ch.visualStyle === 'iceberg') {
      // Liquid ocean under floating ice raft
      ctx.fillStyle = 'rgba(14, 148, 224, 0.58)';
      ctx.fillRect(0, h * 0.52, w, h * 0.48);
    }
    const solidColors = {
      water: ['#bdf4ff', '#67d4f6'],
      chocolate: ['#7c4223', '#4e2612'],
      wax: ['#fff4cc', '#e5c97b'],
    };
    const [c1, c2] = solidColors[sub] || solidColors.water;
    const grad = ctx.createLinearGradient(0, topY, 0, h);
    grad.addColorStop(0, c1);
    grad.addColorStop(1, c2);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(14, topY, w - 66, h - topY - 12, 12);
    ctx.fill();

    // Facet shine lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(26, topY + 12);
    ctx.lineTo(w - 76, topY + 12);
    ctx.stroke();
  } else if (phase === 'liquid') {
    const liquidColors = {
      water: ['rgba(46, 178, 255, 0.85)', 'rgba(11, 116, 232, 0.9)'],
      chocolate: ['rgba(145, 74, 34, 0.92)', 'rgba(84, 38, 16, 0.95)'],
      wax: ['rgba(255, 228, 138, 0.88)', 'rgba(224, 175, 62, 0.92)'],
    };
    const [c1, c2] = liquidColors[sub] || liquidColors.water;
    const grad = ctx.createLinearGradient(0, h * 0.5, 0, h);
    grad.addColorStop(0, c1);
    grad.addColorStop(1, c2);
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.54);
    for (let x = 0; x <= w; x += 18) {
      const wy = h * 0.54 + Math.sin(x * 0.045 + t * 4.5) * 6;
      ctx.lineTo(x, wy);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  } else {
    // Gas / Rising Steam Updraft!
    ctx.fillStyle = 'rgba(56, 200, 255, 0.25)';
    ctx.fillRect(0, h * 0.84, w, h * 0.16);

    for (let i = 0; i < 8; i++) {
      const prog = (t * 0.75 + i / 8) % 1;
      const py = h * 0.88 - prog * (h * 0.78);
      const px = w * 0.18 + ((i * 53) % Math.max(40, w - 120)) + Math.sin(prog * 7 + i) * 14;
      ctx.fillStyle = `rgba(224, 247, 255, ${Math.sin(prog * Math.PI) * 0.65})`;
      ctx.beginPath();
      ctx.arc(px, py, 14 + prog * 12, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawThermometer(ctx, ch, w, h) {
  const tx = w - 34;
  const topY = 18;
  const barH = h - 48;
  const frac = Math.max(0, Math.min(1, (ch.temp - ch.minTemp) / Math.max(1, ch.maxTemp - ch.minTemp)));

  ctx.save();
  // Glass tube
  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.beginPath();
  ctx.roundRect(tx, topY, 14, barH, 7);
  ctx.fill();

  // Fill mercury
  const fillH = Math.max(8, barH * frac);
  const color = ch.temp <= ch.meltPoint ? '#38e8ff' : ch.temp >= ch.boilPoint ? '#ff6448' : '#ffbc1f';
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(tx + 2, topY + barH - fillH, 10, fillH, 5);
  ctx.fill();

  // Bulb
  ctx.beginPath();
  ctx.arc(tx + 7, topY + barH + 5, 10, 0, Math.PI * 2);
  ctx.fill();

  // Readout pill
  ctx.fillStyle = 'rgba(10, 25, 47, 0.88)';
  ctx.beginPath();
  ctx.roundRect(w - 64, h - 24, 56, 18, 9);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 11px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${ch.temp}°C`, w - 36, h - 15);
  ctx.restore();
}

function drawSaltwaterVisual(ctx, ch, t, w, h) {
  const ratio = Math.min(1, ch.salt / ch.targetSalt);
  // Water turns richer aqua-teal as salt density increases
  const grad = ctx.createLinearGradient(0, h * 0.25, 0, h);
  grad.addColorStop(0, `rgba(${28 + ratio * 30}, ${160 + ratio * 55}, 235, 0.78)`);
  grad.addColorStop(1, `rgba(11, ${96 + ratio * 60}, 190, 0.92)`);
  ctx.fillStyle = grad;

  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, h * 0.28);
  for (let x = 0; x <= w; x += 18) {
    ctx.lineTo(x, h * 0.28 + Math.sin(x * 0.04 + t * 3.5) * 4);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Sparkly dissolved salt crystals
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  for (let i = 0; i < ch.salt * 10; i++) {
    const sx = ((i * 67 + t * 12) % (w - 24)) + 12;
    const sy = h * 0.36 + ((i * 37) % Math.floor(h * 0.54));
    ctx.fillRect(sx, sy, 3.5, 3.5);
  }

  // Rising Sub-Bot Capsule
  const subY = h * (0.8 - ch.floatLevel * 0.45);
  ctx.fillStyle = '#ffbc1f';
  ctx.beginPath();
  ctx.roundRect(w * 0.5 - 26, subY - 14, 52, 28, 14);
  ctx.fill();
  ctx.fillStyle = '#0a192f';
  ctx.beginPath();
  ctx.arc(w * 0.5, subY, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#38e8ff';
  ctx.beginPath();
  ctx.arc(w * 0.5, subY, 5, 0, Math.PI * 2);
  ctx.fill();

  // Density badge
  ctx.fillStyle = 'rgba(10, 25, 47, 0.85)';
  ctx.beginPath();
  ctx.roundRect(10, h - 26, 126, 20, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 11px Fredoka, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`🧂 Salt: ${ch.salt} / ${ch.targetSalt} scoops`, 18, h - 16);
}

function drawBeakerVisual(ctx, ch, t, w, h) {
  const reaction = ch.mixResult.reaction;

  if (reaction === 'layers') {
    // Water bottom layer + Floating golden oil top layer!
    ctx.fillStyle = 'rgba(30, 150, 240, 0.84)';
    ctx.fillRect(0, h * 0.62, w, h * 0.38);

    ctx.fillStyle = 'rgba(255, 204, 51, 0.9)';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.62);
    ctx.lineTo(0, h * 0.36);
    for (let x = 0; x <= w; x += 16) {
      ctx.lineTo(x, h * 0.36 + Math.sin(x * 0.05 + t * 3) * 3.5);
    }
    ctx.lineTo(w, h * 0.62);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#78350f';
    ctx.font = '700 11px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OIL LAYER (Less Dense — Floats!)', w * 0.5, h * 0.5);
  } else if (reaction === 'fizz') {
    // Fizzy emerald-cyan CO2 eruption!
    ctx.fillStyle = 'rgba(0, 212, 170, 0.78)';
    ctx.fillRect(0, h * 0.52, w, h * 0.48);

    for (let i = 0; i < 18; i++) {
      const prog = (t * 1.4 + i / 18) % 1;
      const bx = 22 + ((i * 47) % (w - 44)) + Math.sin(prog * 8 + i) * 8;
      const by = h * 0.92 - prog * (h * 0.82);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
      ctx.beginPath();
      ctx.arc(bx, by, 4 + (i % 4) * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (ch.selectedIngredients.length > 0) {
    ctx.fillStyle = 'rgba(56, 178, 240, 0.55)';
    ctx.fillRect(0, h * 0.6, w, h * 0.4);
  }

  // Ingredient badges currently inside the beaker
  ctx.fillStyle = 'rgba(10, 25, 47, 0.82)';
  ctx.beginPath();
  ctx.roundRect(10, h - 28, w - 20, 22, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 11px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const label =
    ch.selectedIngredients.length === 0
      ? 'Beaker Empty — Tap 2 Ingredients Below!'
      : ch.selectedIngredients
          .map((id) => `${INGREDIENT_BY_ID[id]?.icon} ${INGREDIENT_BY_ID[id]?.name}`)
          .join('  +  ');
  ctx.fillText(label, w / 2, h - 17);
}

function drawMolecules(ctx, ch, w, h) {
  ctx.save();
  for (const m of ch.molecules) {
    const mx = m.x * (w - 44) + 10;
    const my = m.y * h;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.beginPath();
    ctx.arc(mx, my, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38e8ff';
    ctx.beginPath();
    ctx.arc(mx - 1, my - 1, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawChamberMiniBot(ctx, x, y, bot, rescued, t) {
  ctx.save();
  ctx.translate(x, y);

  if (rescued) {
    ctx.fillStyle = `rgba(0, 212, 170, ${0.28 + 0.14 * Math.sin(t * 7)})`;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(-16, -14, 32, 24, 10);
  ctx.fill();
  ctx.fillStyle = '#0a192f';
  ctx.beginPath();
  ctx.roundRect(-12, -10, 24, 15, 6);
  ctx.fill();

  ctx.fillStyle = rescued ? '#38e8ff' : '#94a3b8';
  ctx.beginPath();
  ctx.arc(-5, -3, 2.5, 0, Math.PI * 2);
  ctx.arc(5, -3, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = rescued ? '#00a88a' : 'rgba(10, 25, 47, 0.85)';
  ctx.beginPath();
  ctx.roundRect(-42, 13, 84, 17, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 10px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${bot.badge} ${bot.name}`, 0, 21.5);
  ctx.restore();
}
