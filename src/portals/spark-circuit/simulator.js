/**
 * Exact Graph-Based Circuit & Magnetism Physics Simulator for Portal 2.
 *
 * Computes:
 * 1. Sliding magnetized iron wire block positions (Opposite poles ATTRACT -> nearCell; Same poles REPEL -> farCell)
 * 2. Live Voltage Reach (`liveCells`): every conductive cell reachable from Battery + (so kids see where power stops!)
 * 3. Active Closed-Loop Current (`poweredCells`): exact cells on complete closed loops from Battery + to Battery −
 *    (supports parallel branches while pruning open dead-end spurs!)
 * 4. Insulator Bounce Detection: identifies sockets filled with an insulator touched by live voltage!
 */
import { MATERIAL_BY_ID } from './rooms.js';

const DIRS = ['N', 'E', 'S', 'W'];
const DELTA = {
  N: { dr: -1, dc: 0, opp: 'S' },
  E: { dr: 0, dc: 1, opp: 'W' },
  S: { dr: 1, dc: 0, opp: 'N' },
  W: { dr: 0, dc: -1, opp: 'E' },
};

const BASE_PORTS = {
  straight: ['E', 'W'],
  corner: ['E', 'S'],
  tee: ['E', 'S', 'W'],
  cross: ['N', 'E', 'S', 'W'],
};

export function cellKey(r, c) {
  return `${r},${c}`;
}

export function rotatePorts(shape, rot) {
  const base = BASE_PORTS[shape] || [];
  const shift = ((rot % 4) + 4) % 4;
  return base.map((d) => DIRS[(DIRS.indexOf(d) + shift) % 4]);
}

export function createRoomState(room) {
  const tiles = room.tiles.map((t) => ({
    ...t,
    bot: t.bot ? { ...t.bot, awake: false, wakeAnim: 0 } : undefined,
  }));

  const magBlocks = (room.magBlocks || []).map((mb) => {
    const magnet = tiles.find((t) => t.type === 'magnet' && t.pairId === mb.pairId);
    const attracted = magnet ? magnet.pole !== mb.blockPole : false;
    const target = attracted ? mb.nearCell : mb.farCell;
    return {
      ...mb,
      currentR: target.r,
      currentC: target.c,
      animR: target.r,
      animC: target.c,
      forceType: attracted ? 'attract' : 'repel',
      pulseAnim: 0,
    };
  });

  const state = {
    room,
    time: 0,
    tiles,
    magBlocks,
    selectedMaterial: room.hasMaterialTray ? 'copper' : null,
    liveCells: new Set(),
    poweredCells: new Set(),
    insulatorBlockedCells: new Set(),
    circuitClosed: false,
    allBotsAwake: false,
    moves: 0,
    particles: [],
    lastEventText: room.missionHint,
    quizOpened: false,
  };

  evaluateCircuit(state);
  return state;
}

/**
 * Returns the active conductive ports for a cell (r, c), considering fixed tiles and sliding magnet blocks.
 */
export function getCellConductiveInfo(state, r, c) {
  const tile = state.tiles.find((t) => t.r === r && t.c === c);
  if (tile) {
    if (tile.type === 'source' || tile.type === 'sink' || tile.type === 'bot') {
      return { conductive: true, ports: tile.ports, tile };
    }
    if (tile.type === 'wire') {
      return { conductive: true, ports: rotatePorts(tile.shape, tile.rot), tile };
    }
    if (tile.type === 'switch') {
      return { conductive: Boolean(tile.closed), ports: tile.ports, tile };
    }
    if (tile.type === 'socket') {
      const mat = tile.material ? MATERIAL_BY_ID[tile.material] : null;
      return {
        conductive: Boolean(mat && mat.conductor),
        blockedByInsulator: Boolean(mat && !mat.conductor),
        ports: tile.ports,
        tile,
      };
    }
    return { conductive: false, ports: [], tile };
  }

  // Check if a sliding Magnetized Iron Wire Block currently occupies (r, c)
  const mb = state.magBlocks.find((b) => b.currentR === r && b.currentC === c);
  if (mb) {
    return { conductive: true, ports: mb.ports, magBlock: mb };
  }

  return { conductive: false, ports: [] };
}

/**
 * Recomputes magnetism positions, live voltage reach, active closed-loop current, and awakened bots.
 */
export function evaluateCircuit(state) {
  // 1. Update magnetized iron wire blocks from their paired magnets
  for (const mb of state.magBlocks) {
    const magnet = state.tiles.find((t) => t.type === 'magnet' && t.pairId === mb.pairId);
    if (!magnet) continue;
    const attracted = magnet.pole !== mb.blockPole;
    const target = attracted ? mb.nearCell : mb.farCell;
    if (mb.currentR !== target.r || mb.currentC !== target.c) {
      mb.currentR = target.r;
      mb.currentC = target.c;
      mb.pulseAnim = 1;
    }
    mb.forceType = attracted ? 'attract' : 'repel';
  }

  // 2. Build conductive adjacency graph
  const sourceTile = state.tiles.find((t) => t.type === 'source');
  const sinkTile = state.tiles.find((t) => t.type === 'sink');
  const adj = new Map();
  const infoMap = new Map();

  for (let r = 0; r < state.room.rows; r++) {
    for (let c = 0; c < state.room.cols; c++) {
      const info = getCellConductiveInfo(state, r, c);
      const k = cellKey(r, c);
      infoMap.set(k, info);
      if (info.conductive) adj.set(k, new Set());
    }
  }

  for (let r = 0; r < state.room.rows; r++) {
    for (let c = 0; c < state.room.cols; c++) {
      const k = cellKey(r, c);
      const info = infoMap.get(k);
      if (!info || !info.conductive) continue;

      for (const dir of info.ports) {
        const d = DELTA[dir];
        const nr = r + d.dr;
        const nc = c + d.dc;
        const nk = cellKey(nr, nc);
        const nInfo = infoMap.get(nk);
        if (nInfo && nInfo.conductive && nInfo.ports.includes(d.opp)) {
          adj.get(k).add(nk);
          adj.get(nk).add(k);
        }
      }
    }
  }

  // 3. BFS from Battery + (`source`) to find `liveCells`
  const liveCells = new Set();
  const sourceKey = sourceTile ? cellKey(sourceTile.r, sourceTile.c) : null;
  const sinkKey = sinkTile ? cellKey(sinkTile.r, sinkTile.c) : null;

  if (sourceKey && adj.has(sourceKey)) {
    const queue = [sourceKey];
    liveCells.add(sourceKey);
    while (queue.length > 0) {
      const curr = queue.shift();
      for (const next of adj.get(curr) || []) {
        if (!liveCells.has(next)) {
          liveCells.add(next);
          queue.push(next);
        }
      }
    }
  }

  // 4. Detect insulator sockets touched by live voltage (for clear visual bounce feedback)
  const insulatorBlockedCells = new Set();
  for (const k of liveCells) {
    const [r, c] = k.split(',').map(Number);
    const info = infoMap.get(k);
    if (!info) continue;
    for (const dir of info.ports) {
      const d = DELTA[dir];
      const nk = cellKey(r + d.dr, c + d.dc);
      const nInfo = infoMap.get(nk);
      if (nInfo && nInfo.blockedByInsulator && nInfo.ports.includes(d.opp)) {
        insulatorBlockedCells.add(nk);
      }
    }
  }

  // 5. Compute exact closed-loop current-carrying cells (`poweredCells`) via dead-end pruning
  const circuitClosed = Boolean(sinkKey && liveCells.has(sinkKey));
  const poweredCells = new Set();

  if (circuitClosed) {
    // Copy subgraph induced by liveCells
    const subAdj = new Map();
    for (const k of liveCells) {
      const neighbors = new Set();
      for (const nk of adj.get(k) || []) {
        if (liveCells.has(nk)) neighbors.add(nk);
      }
      subAdj.set(k, neighbors);
    }

    // Iteratively prune any non-terminal dead-end node (degree < 2)
    let changed = true;
    while (changed) {
      changed = false;
      for (const [k, nbrs] of subAdj.entries()) {
        if (k === sourceKey || k === sinkKey) continue;
        if (nbrs.size < 2) {
          for (const n of nbrs) {
            subAdj.get(n)?.delete(k);
          }
          subAdj.delete(k);
          changed = true;
        }
      }
    }

    // Keep only cells still connected to sourceKey in the pruned graph
    if (subAdj.has(sourceKey)) {
      const q = [sourceKey];
      poweredCells.add(sourceKey);
      while (q.length > 0) {
        const curr = q.shift();
        for (const next of subAdj.get(curr) || []) {
          if (!poweredCells.has(next)) {
            poweredCells.add(next);
            q.push(next);
          }
        }
      }
    }
  }

  state.liveCells = liveCells;
  state.poweredCells = poweredCells;
  state.insulatorBlockedCells = insulatorBlockedCells;
  state.circuitClosed = circuitClosed;

  // 6. Check newly awakened Science Bots!
  const newlyAwakenedBots = [];
  const botTiles = state.tiles.filter((t) => t.type === 'bot' && t.bot);
  for (const bt of botTiles) {
    const isPowered = poweredCells.has(cellKey(bt.r, bt.c));
    if (isPowered && !bt.bot.awake) {
      bt.bot.awake = true;
      bt.bot.wakeAnim = 1;
      newlyAwakenedBots.push(bt.bot);
    } else if (!isPowered) {
      bt.bot.awake = false;
    }
  }

  state.allBotsAwake = botTiles.length > 0 && botTiles.every((bt) => bt.bot.awake);

  return {
    newlyAwakenedBots,
    circuitClosed,
    allBotsAwake: state.allBotsAwake,
  };
}

export function spawnCircuitSparks(state, r, c, count, color) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 0.7 + Math.random() * 1.4;
    state.particles.push({
      r: r + 0.5,
      c: c + 0.5,
      vr: Math.sin(a) * sp,
      vc: Math.cos(a) * sp,
      life: 0.4 + Math.random() * 0.3,
      maxLife: 0.7,
      size: 3 + Math.random() * 3.5,
      color,
    });
  }
}

/**
 * Handles player tapping/clicking cell (r, c) on the circuit board.
 */
export function interactWithCell(state, r, c) {
  const tile = state.tiles.find((t) => t.r === r && t.c === c);

  if (!tile) {
    const mb = state.magBlocks.find((b) => b.currentR === r && b.currentC === c);
    if (mb) {
      return { action: 'inspect_magblock', magBlock: mb };
    }
    return { action: 'none' };
  }

  if (tile.type === 'wire' && !tile.locked) {
    tile.rot = (tile.rot + 1) % 4;
    state.moves += 1;
    spawnCircuitSparks(state, r, c, 6, '#38e8ff');
    const evalRes = evaluateCircuit(state);
    return { action: 'rotate', tile, ...evalRes };
  }

  if (tile.type === 'wire' && tile.locked) {
    return { action: 'inspect_locked', tile };
  }

  if (tile.type === 'bot' && tile.bot) {
    return { action: 'inspect_bot', bot: tile.bot, tile };
  }

  if (tile.type === 'source' || tile.type === 'sink') {
    return { action: 'inspect_battery', tile };
  }

  if (tile.type === 'switch') {
    tile.closed = !tile.closed;
    state.moves += 1;
    spawnCircuitSparks(state, r, c, 8, tile.closed ? '#00d4aa' : '#94a3b8');
    const evalRes = evaluateCircuit(state);
    return { action: 'switch', closed: tile.closed, tile, ...evalRes };
  }

  if (tile.type === 'socket') {
    if (!state.selectedMaterial) {
      return { action: 'need_material', tile };
    }
    // Tap with same material removes it; otherwise swaps in selected material
    if (tile.material === state.selectedMaterial) {
      tile.material = null;
    } else {
      tile.material = state.selectedMaterial;
    }
    state.moves += 1;
    const mat = tile.material ? MATERIAL_BY_ID[tile.material] : null;
    const evalRes = evaluateCircuit(state);
    if (mat) {
      spawnCircuitSparks(state, r, c, 12, mat.conductor ? '#ffbc1f' : '#ff6448');
    }
    return {
      action: 'socket',
      material: mat,
      tile,
      ...evalRes,
    };
  }

  if (tile.type === 'magnet') {
    tile.pole = tile.pole === 'N' ? 'S' : 'N';
    state.moves += 1;
    const pairedBlock = state.magBlocks.find((b) => b.pairId === tile.pairId);
    const attracted = pairedBlock ? tile.pole !== pairedBlock.blockPole : false;
    spawnCircuitSparks(state, r, c, 12, tile.pole === 'N' ? '#ff6448' : '#2ea8ff');
    const evalRes = evaluateCircuit(state);
    return {
      action: 'magnet',
      pole: tile.pole,
      attracted,
      tile,
      ...evalRes,
    };
  }

  return { action: 'none' };
}

export function stepCircuitAnimations(state, dt) {
  const clamped = Math.min(dt, 0.05);
  state.time += clamped;

  // Smooth magnetic block sliding animation
  for (const mb of state.magBlocks) {
    mb.animR += (mb.currentR - mb.animR) * Math.min(1, clamped * 11);
    mb.animC += (mb.currentC - mb.animC) * Math.min(1, clamped * 11);
    if (mb.pulseAnim > 0) mb.pulseAnim = Math.max(0, mb.pulseAnim - clamped * 2.2);
  }

  // Bot wake celebration decay
  for (const t of state.tiles) {
    if (t.bot && t.bot.wakeAnim > 0) {
      t.bot.wakeAnim = Math.max(0, t.bot.wakeAnim - clamped * 1.8);
    }
  }

  // Spark particles
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.r += pt.vr * clamped;
    pt.c += pt.vc * clamped;
    pt.life -= clamped;
    if (pt.life <= 0) state.particles.splice(i, 1);
  }
}
