/**
 * Tactile 60fps HTML5 Canvas Renderer for Portal 2: Spark-Bot Circuit Rescue.
 * Computes responsive grid layout so click/tap hit-testing matches rendering pixel-for-pixel.
 */
import { MATERIAL_BY_ID } from './rooms.js';
import { cellKey, rotatePorts } from './simulator.js';

export function computeBoardLayout(room, viewW, viewH) {
  const padX = 28;
  const padY = 24;
  const availW = Math.max(200, viewW - padX * 2);
  const availH = Math.max(180, viewH - padY * 2);
  const cellSize = Math.floor(Math.min(availW / room.cols, availH / room.rows));
  const boardW = cellSize * room.cols;
  const boardH = cellSize * room.rows;
  const originX = Math.floor((viewW - boardW) / 2);
  const originY = Math.floor((viewH - boardH) / 2);

  return { cellSize, boardW, boardH, originX, originY };
}

export function pointToCell(room, viewW, viewH, px, py) {
  const layout = computeBoardLayout(room, viewW, viewH);
  const c = Math.floor((px - layout.originX) / layout.cellSize);
  const r = Math.floor((py - layout.originY) / layout.cellSize);
  if (r < 0 || r >= room.rows || c < 0 || c >= room.cols) return null;
  return { r, c };
}

export function renderCircuitBoard(ctx, state, viewW, viewH, hoverCell = null) {
  const { room, time } = state;
  const layout = computeBoardLayout(room, viewW, viewH);
  const { cellSize, originX, originY, boardW, boardH } = layout;

  // Clean ceramic workbench surface backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, viewH);
  bg.addColorStop(0, '#f8fbff');
  bg.addColorStop(1, '#e4effa');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, viewW, viewH);

  // Subtle rounded circuit board plate behind the tiles
  ctx.save();
  ctx.fillStyle = '#d4e4f5';
  ctx.beginPath();
  ctx.roundRect(originX - 10, originY - 10, boardW + 20, boardH + 20, 22);
  ctx.fill();
  ctx.fillStyle = '#eaf3fc';
  ctx.beginPath();
  ctx.roundRect(originX - 6, originY - 6, boardW + 12, boardH + 12, 18);
  ctx.fill();
  ctx.restore();

  // Draw battery housing bar connecting source (+) and sink (-) along column 0
  const sourceTile = state.tiles.find((t) => t.type === 'source');
  const sinkTile = state.tiles.find((t) => t.type === 'sink');
  if (sourceTile && sinkTile && sourceTile.c === sinkTile.c) {
    drawBatterySpine(ctx, layout, sourceTile, sinkTile, state.circuitClosed, time);
  }

  // Draw magnetic slide rails underneath sliding iron blocks
  for (const mb of state.magBlocks) {
    drawMagnetRail(ctx, layout, mb, time);
  }

  // Draw empty recessed grid wells first
  for (let r = 0; r < room.rows; r++) {
    for (let c = 0; c < room.cols; c++) {
      const x = originX + c * cellSize;
      const y = originY + r * cellSize;
      const hasTile = state.tiles.some((t) => t.r === r && t.c === c);
      const isRail = state.magBlocks.some(
        (mb) =>
          (mb.nearCell.r === r && mb.nearCell.c === c) ||
          (mb.farCell.r === r && mb.farCell.c === c)
      );
      if (!hasTile && !isRail) {
        ctx.fillStyle = 'rgba(182, 204, 228, 0.28)';
        ctx.beginPath();
        ctx.roundRect(x + 8, y + 8, cellSize - 16, cellSize - 16, 12);
        ctx.fill();
      }
    }
  }

  // Draw tiles
  for (const tile of state.tiles) {
    const k = cellKey(tile.r, tile.c);
    const isPowered = state.poweredCells.has(k);
    const isLive = state.liveCells.has(k);
    const isBlocked = state.insulatorBlockedCells.has(k);
    const isHover = hoverCell && hoverCell.r === tile.r && hoverCell.c === tile.c;
    const x = originX + tile.c * cellSize;
    const y = originY + tile.r * cellSize;

    switch (tile.type) {
      case 'source':
      case 'sink':
        drawTerminalTile(ctx, x, y, cellSize, tile, isPowered, isLive, time);
        break;
      case 'wire':
        drawWireTile(ctx, x, y, cellSize, tile, isPowered, isLive, isHover, time);
        break;
      case 'bot':
        drawBotTile(ctx, x, y, cellSize, tile, isPowered, isLive, time);
        break;
      case 'socket':
        drawSocketTile(ctx, x, y, cellSize, tile, isPowered, isLive, isBlocked, isHover, time);
        break;
      case 'switch':
        drawSwitchTile(ctx, x, y, cellSize, tile, isPowered, isLive, isHover, time);
        break;
      case 'magnet':
        drawMagnetTile(ctx, x, y, cellSize, tile, isHover, time);
        break;
      default:
        break;
    }
  }

  // Draw sliding magnetized iron wire blocks + animated magnetic field waves
  for (const mb of state.magBlocks) {
    const k = cellKey(mb.currentR, mb.currentC);
    const isPowered = state.poweredCells.has(k);
    const isLive = state.liveCells.has(k);
    drawMagneticWaves(ctx, layout, mb, time);
    drawMagBlock(ctx, layout, mb, isPowered, isLive, time);
  }

  // Draw spark particles
  for (const pt of state.particles) {
    const px = originX + pt.c * cellSize;
    const py = originY + pt.r * cellSize;
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(px, py, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawBatterySpine(ctx, layout, sourceTile, sinkTile, circuitClosed, t) {
  const { cellSize, originX, originY } = layout;
  const x = originX + sourceTile.c * cellSize + 10;
  const topY = originY + Math.min(sourceTile.r, sinkTile.r) * cellSize + 10;
  const botY = originY + (Math.max(sourceTile.r, sinkTile.r) + 1) * cellSize - 10;
  const w = cellSize - 20;
  const h = botY - topY;

  ctx.save();
  // Glossy Astro battery body
  ctx.fillStyle = '#0d2b57';
  ctx.beginPath();
  ctx.roundRect(x, topY, w, h, 18);
  ctx.fill();

  // Inner animated charge bar
  const innerMargin = Math.max(8, cellSize * 0.14);
  const barX = x + innerMargin;
  const barY = topY + cellSize * 0.72;
  const barW = w - innerMargin * 2;
  const barH = Math.max(24, h - cellSize * 1.44);

  ctx.fillStyle = '#193f75';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 10);
  ctx.fill();

  const pulse = circuitClosed ? 0.85 + 0.15 * Math.sin(t * 7) : 0.65;
  const chargeGrad = ctx.createLinearGradient(barX, barY, barX, barY + barH);
  chargeGrad.addColorStop(0, circuitClosed ? '#ffd44d' : '#38e8ff');
  chargeGrad.addColorStop(1, circuitClosed ? '#00d4aa' : '#0b74e8');
  ctx.globalAlpha = pulse;
  ctx.fillStyle = chargeGrad;
  ctx.beginPath();
  ctx.roundRect(barX + 3, barY + 3, barW - 6, barH - 6, 8);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Center lightning icon
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 ${Math.max(16, Math.floor(cellSize * 0.28))}px Fredoka, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('⚡', x + w / 2, topY + h / 2);
  ctx.restore();
}

function drawWireSegments(ctx, x, y, size, ports, isPowered, isLive, t) {
  const cx = x + size / 2;
  const cy = y + size / 2;
  const half = size / 2;

  const endpoints = {
    N: { x: cx, y: y },
    E: { x: x + size, y: cy },
    S: { x: cx, y: y + size },
    W: { x: x, y: cy },
  };

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Outer casing
  ctx.strokeStyle = isPowered ? '#0b74e8' : isLive ? '#1859a8' : '#7b92b0';
  ctx.lineWidth = Math.max(11, size * 0.21);
  for (const dir of ports) {
    const ep = endpoints[dir];
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(ep.x, ep.y);
    ctx.stroke();
  }

  // Inner conductive core
  ctx.strokeStyle = isPowered ? '#ffbc1f' : isLive ? '#4cc9ff' : '#c4d4e6';
  ctx.lineWidth = Math.max(6, size * 0.11);
  for (const dir of ports) {
    const ep = endpoints[dir];
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(ep.x, ep.y);
    ctx.stroke();
  }

  // Center junction hub
  ctx.fillStyle = isPowered ? '#fff0a6' : isLive ? '#8ae3ff' : '#dbe7f5';
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(5, size * 0.085), 0, Math.PI * 2);
  ctx.fill();

  // Animated glowing electron beads when closed-loop current is flowing!
  if (isPowered) {
    const phase = (t * 1.9) % 1;
    ctx.fillStyle = '#ffffff';
    for (const dir of ports) {
      const ep = endpoints[dir];
      const bx = cx + (ep.x - cx) * phase;
      const by = cy + (ep.y - cy) * phase;
      ctx.beginPath();
      ctx.arc(bx, by, Math.max(3.2, size * 0.05), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawTerminalTile(ctx, x, y, size, tile, isPowered, isLive, t) {
  const isSource = tile.type === 'source';
  drawWireSegments(ctx, x, y, size, tile.ports, isPowered, isLive || isSource, t);

  const cx = x + size / 2;
  const cy = y + size / 2;
  const r = size * 0.27;

  ctx.save();
  ctx.fillStyle = isSource ? '#ff6448' : '#0b74e8';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = `700 ${Math.floor(size * 0.3)}px Fredoka, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(isSource ? '+' : '−', cx, cy + 1);
  ctx.restore();
}

function drawWireTile(ctx, x, y, size, tile, isPowered, isLive, isHover, t) {
  const pad = 5;
  ctx.save();

  if (tile.locked) {
    // Bolted deck tile
    ctx.fillStyle = '#dfebf7';
    ctx.beginPath();
    ctx.roundRect(x + pad, y + pad, size - pad * 2, size - pad * 2, 13);
    ctx.fill();
    // Tiny corner bolts
    ctx.fillStyle = '#9bb3cf';
    for (const [bx, by] of [
      [x + 12, y + 12],
      [x + size - 12, y + 12],
      [x + 12, y + size - 12],
      [x + size - 12, y + size - 12],
    ]) {
      ctx.beginPath();
      ctx.arc(bx, by, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Tactile clickable white ceramic tile
    ctx.fillStyle = isHover ? '#ffffff' : '#f9fcff';
    ctx.shadowColor = 'rgba(11, 56, 118, 0.16)';
    ctx.shadowBlur = isHover ? 12 : 6;
    ctx.shadowOffsetY = isHover ? 4 : 3;
    ctx.beginPath();
    ctx.roundRect(x + pad, y + pad, size - pad * 2, size - pad * 2, 15);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    ctx.strokeStyle = isHover ? '#0b74e8' : '#c6dbf0';
    ctx.lineWidth = isHover ? 2.5 : 1.5;
    ctx.stroke();

    // Subtle rotate icon in top-right corner
    ctx.fillStyle = isHover ? '#0b74e8' : '#7a96b8';
    ctx.font = `700 ${Math.max(11, Math.floor(size * 0.16))}px Fredoka, sans-serif`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText('↻', x + size - 10, y + 8);
  }

  ctx.restore();

  const ports = rotatePorts(tile.shape, tile.rot);
  drawWireSegments(ctx, x, y, size, ports, isPowered, isLive, t);
}

function drawBotTile(ctx, x, y, size, tile, isPowered, isLive, t) {
  const pad = 4;
  const cx = x + size / 2;
  const cy = y + size / 2;
  const awake = tile.bot && tile.bot.awake;

  // Pod base
  ctx.save();
  ctx.fillStyle = awake ? '#d9fbf0' : '#dbe8f7';
  ctx.beginPath();
  ctx.roundRect(x + pad, y + pad, size - pad * 2, size - pad * 2, 16);
  ctx.fill();
  ctx.restore();

  drawWireSegments(ctx, x, y, size, tile.ports, isPowered, isLive, t);

  // Mini Astro Bot in the center!
  const hop = awake ? Math.abs(Math.sin(t * 7 + tile.c)) * 7 : 0;
  ctx.save();
  ctx.translate(cx, cy - hop);

  // Power halo when awake
  if (awake) {
    ctx.fillStyle = `rgba(0, 212, 170, ${0.22 + 0.14 * Math.sin(t * 6)})`;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.34, 0, Math.PI * 2);
    ctx.fill();
  }

  const s = size / 92;
  ctx.scale(s, s);

  // Waving arms when awake
  if (awake) {
    const wave = Math.sin(t * 11) * 8;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, 4);
    ctx.lineTo(-26, -8 + wave);
    ctx.moveTo(14, 4);
    ctx.lineTo(26, -8 - wave);
    ctx.stroke();
  }

  // Helmet
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(-22, -22, 44, 34, 14);
  ctx.fill();
  ctx.strokeStyle = awake ? '#00c2a0' : '#94a3b8';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Visor
  ctx.fillStyle = '#0a192f';
  ctx.beginPath();
  ctx.roundRect(-16, -16, 32, 22, 9);
  ctx.fill();

  if (awake) {
    // Happy glowing cyan ^ ^ eyes!
    ctx.strokeStyle = '#38e8ff';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (const ex of [-7, 7]) {
      ctx.beginPath();
      ctx.arc(ex, -4, 4.5, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
  } else {
    // Sleepy closed eyes + floating Zzz
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-11, -5);
    ctx.lineTo(-3, -5);
    ctx.moveTo(3, -5);
    ctx.lineTo(11, -5);
    ctx.stroke();

    const zBob = Math.sin(t * 3 + tile.c) * 3;
    ctx.fillStyle = '#0b74e8';
    ctx.font = '700 11px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('zZz', 18, -24 + zBob);
  }

  // Name badge pill at bottom of pod
  ctx.fillStyle = awake ? '#00a88a' : '#475569';
  ctx.beginPath();
  ctx.roundRect(-34, 15, 68, 17, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 10px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tile.bot ? tile.bot.name : 'Bot', 0, 24);

  ctx.restore();
}

function drawSocketTile(ctx, x, y, size, tile, isPowered, isLive, isBlocked, isHover, t) {
  const pad = 5;
  const cx = x + size / 2;
  const cy = y + size / 2;
  const mat = tile.material ? MATERIAL_BY_ID[tile.material] : null;

  ctx.save();
  ctx.fillStyle = isBlocked ? '#fff0ec' : isHover ? '#ffffff' : '#f4f9ff';
  ctx.beginPath();
  ctx.roundRect(x + pad, y + pad, size - pad * 2, size - pad * 2, 15);
  ctx.fill();
  ctx.strokeStyle = isBlocked ? '#ff6448' : isHover ? '#ffbc1f' : '#0b74e8';
  ctx.lineWidth = 2.5;
  ctx.setLineDash(mat ? [] : [6, 4]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Stub wires entering the socket clips
  drawWireSegments(ctx, x, y, size, tile.ports, isPowered, isLive && Boolean(mat && mat.conductor), t);

  // Socket cradle center
  ctx.save();
  const boxW = size * 0.62;
  const boxH = size * 0.56;
  ctx.fillStyle = mat ? '#ffffff' : '#dceaf8';
  ctx.beginPath();
  ctx.roundRect(cx - boxW / 2, cy - boxH / 2, boxW, boxH, 12);
  ctx.fill();
  ctx.strokeStyle = mat ? (mat.conductor ? '#00c2a0' : '#ff6448') : '#94b2d4';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  if (mat) {
    ctx.font = `${Math.floor(size * 0.28)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(mat.icon, cx, cy - size * 0.05);

    ctx.fillStyle = mat.conductor ? '#08634e' : '#b42318';
    ctx.font = `700 ${Math.max(9, Math.floor(size * 0.115))}px Fredoka, sans-serif`;
    ctx.fillText(mat.conductor ? 'CONDUCTS!' : 'BLOCKED!', cx, cy + size * 0.17);
  } else {
    ctx.fillStyle = '#0b74e8';
    ctx.font = `700 ${Math.max(9, Math.floor(size * 0.125))}px Fredoka, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TAP TO', cx, cy - 6);
    ctx.fillText('TEST', cx, cy + 8);
  }
  ctx.restore();
}

function drawSwitchTile(ctx, x, y, size, tile, isPowered, isLive, isHover, t) {
  const pad = 5;
  const cx = x + size / 2;
  const cy = y + size / 2;
  const isHoriz = tile.ports.includes('E') && tile.ports.includes('W');

  ctx.save();
  ctx.fillStyle = isHover ? '#ffffff' : '#f7fbff';
  ctx.beginPath();
  ctx.roundRect(x + pad, y + pad, size - pad * 2, size - pad * 2, 15);
  ctx.fill();
  ctx.strokeStyle = tile.closed ? '#00c2a0' : '#f59e0b';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  if (tile.closed) {
    drawWireSegments(ctx, x, y, size, tile.ports, isPowered, isLive, t);
  }

  // Draw mechanical lever bridge
  ctx.save();
  ctx.translate(cx, cy);
  if (!isHoriz) ctx.rotate(Math.PI / 2);

  // Two brass terminal posts
  ctx.fillStyle = '#0b74e8';
  ctx.beginPath();
  ctx.arc(-size * 0.24, 0, 6, 0, Math.PI * 2);
  ctx.arc(size * 0.24, 0, 6, 0, Math.PI * 2);
  ctx.fill();

  // Lever arm (snapped flat if ON, tilted up 36° if OFF)
  ctx.strokeStyle = tile.closed ? '#00c2a0' : '#ff6448';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-size * 0.24, 0);
  if (tile.closed) {
    ctx.lineTo(size * 0.24, 0);
  } else {
    ctx.lineTo(size * 0.16, -size * 0.22);
  }
  ctx.stroke();

  // Handle knob
  ctx.fillStyle = '#ffbc1f';
  ctx.beginPath();
  ctx.arc(tile.closed ? size * 0.24 : size * 0.16, tile.closed ? 0 : -size * 0.22, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // ON / OFF pill
  ctx.save();
  ctx.fillStyle = tile.closed ? '#00a88a' : '#e64a2e';
  ctx.beginPath();
  ctx.roundRect(cx - 22, y + size - 22, 44, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 10px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tile.closed ? 'ON' : 'OFF', cx, y + size - 14);
  ctx.restore();
}

function drawMagnetTile(ctx, x, y, size, tile, isHover, t) {
  const pad = 6;
  const cx = x + size / 2;
  const cy = y + size / 2;
  const isNorth = tile.pole === 'N';

  ctx.save();
  ctx.fillStyle = isHover ? '#ffffff' : '#f4f8fd';
  ctx.beginPath();
  ctx.roundRect(x + pad, y + pad, size - pad * 2, size - pad * 2, 16);
  ctx.fill();
  ctx.strokeStyle = isNorth ? '#ff6448' : '#0b74e8';
  ctx.lineWidth = isHover ? 3 : 2;
  ctx.stroke();

  // Rotate bar magnet to face the sliding iron block
  ctx.translate(cx, cy);
  const angleMap = { E: 0, S: Math.PI / 2, W: Math.PI, N: -Math.PI / 2 };
  ctx.rotate(angleMap[tile.facing] || 0);

  const bw = size * 0.64;
  const bh = size * 0.36;
  // Back half (opposite pole)
  ctx.fillStyle = isNorth ? '#0b74e8' : '#ff6448';
  ctx.beginPath();
  ctx.roundRect(-bw / 2, -bh / 2, bw / 2, bh, [8, 0, 0, 8]);
  ctx.fill();
  // Front facing half (active pole!)
  ctx.fillStyle = isNorth ? '#ff6448' : '#0b74e8';
  ctx.beginPath();
  ctx.roundRect(0, -bh / 2, bw / 2, bh, [0, 8, 8, 0]);
  ctx.fill();

  ctx.restore();

  // Unrotated crisp N / S pole badge
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 ${Math.max(14, Math.floor(size * 0.22))}px Fredoka, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tile.pole, cx, cy);

  const pulse = 0.78 + 0.22 * Math.sin(t * 5);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#0d2b57';
  ctx.font = `700 ${Math.max(9, Math.floor(size * 0.11))}px Fredoka, sans-serif`;
  ctx.fillText('TAP FLIP', cx, y + size - 12);
  ctx.restore();
}

function drawMagnetRail(ctx, layout, mb, t) {
  const { cellSize, originX, originY } = layout;
  const x1 = originX + mb.nearCell.c * cellSize + cellSize / 2;
  const y1 = originY + mb.nearCell.r * cellSize + cellSize / 2;
  const x2 = originX + mb.farCell.c * cellSize + cellSize / 2;
  const y2 = originY + mb.farCell.r * cellSize + cellSize / 2;

  ctx.save();
  ctx.strokeStyle = '#9db5d1';
  ctx.lineWidth = Math.max(14, cellSize * 0.22);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.strokeStyle = '#d8e6f5';
  ctx.lineWidth = Math.max(6, cellSize * 0.09);
  ctx.setLineDash([6, 6]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Subtle highlight on both rail slots
  for (const slot of [mb.nearCell, mb.farCell]) {
    const sx = originX + slot.c * cellSize;
    const sy = originY + slot.r * cellSize;
    ctx.strokeStyle = `rgba(11, 116, 232, ${0.22 + 0.08 * Math.sin(t * 4)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(sx + 8, sy + 8, cellSize - 16, cellSize - 16, 12);
    ctx.stroke();
  }
  ctx.restore();
}

function drawMagneticWaves(ctx, layout, mb, t) {
  const { cellSize, originX, originY } = layout;
  const mx = originX + (mb.magnetCell.c + 0.5) * cellSize;
  const my = originY + (mb.magnetCell.r + 0.5) * cellSize;
  const bx = originX + (mb.animC + 0.5) * cellSize;
  const by = originY + (mb.animR + 0.5) * cellSize;

  const isAttract = mb.forceType === 'attract';
  const color = isAttract ? 'rgba(11, 116, 232, 0.55)' : 'rgba(255, 100, 72, 0.58)';

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const raw = (t * 1.4 + i / 3) % 1;
    // Attract waves flow from block -> magnet; Repel waves push magnet -> block!
    const frac = isAttract ? 1 - raw : raw;
    const px = mx + (bx - mx) * (0.25 + frac * 0.55);
    const py = my + (by - my) * (0.25 + frac * 0.55);
    ctx.globalAlpha = Math.sin(raw * Math.PI);
    ctx.beginPath();
    ctx.arc(px, py, 8 + raw * 8, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawMagBlock(ctx, layout, mb, isPowered, isLive, t) {
  const { cellSize, originX, originY } = layout;
  const x = originX + mb.animC * cellSize;
  const y = originY + mb.animR * cellSize;
  const pad = 6;
  const isNorth = mb.blockPole === 'N';

  ctx.save();
  // Metallic sliding iron chassis
  ctx.fillStyle = '#e2ecf7';
  ctx.shadowColor = 'rgba(10, 36, 76, 0.24)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  ctx.beginPath();
  ctx.roundRect(x + pad, y + pad, cellSize - pad * 2, cellSize - pad * 2, 14);
  ctx.fill();
  ctx.shadowColor = 'transparent';

  ctx.strokeStyle = isNorth ? '#ff6448' : '#0b74e8';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  drawWireSegments(ctx, x, y, cellSize, mb.ports, isPowered, isLive, t);

  // Magnetic pole badge on the iron block so kids clearly compare N vs S!
  ctx.save();
  const badgeX = x + cellSize - 17;
  const badgeY = y + 17;
  ctx.fillStyle = isNorth ? '#ff6448' : '#0b74e8';
  ctx.beginPath();
  ctx.arc(badgeX, badgeY, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 11px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(mb.blockPole, badgeX, badgeY + 0.5);
  ctx.restore();
}
