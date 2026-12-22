/**
 * Simulation engine for Portal 3: Astro's Matter Lab.
 * Handles thermal phase transitions (solid/liquid/gas), saltwater density lifting,
 * and safe beaker chemistry reactions (Acid+Base fizz, Oil+Water density layers, Sugar dissolving).
 */
import { INGREDIENT_BY_ID } from './labs.js';

export function getThermalPhase(chamber) {
  if (chamber.temp <= chamber.meltPoint) return 'solid';
  if (chamber.temp >= chamber.boilPoint) return 'gas';
  return 'liquid';
}

export function evaluateBeakerMix(items) {
  if (items.length < 2) {
    return {
      reaction: 'incomplete',
      title: items.length === 1 ? `Added ${INGREDIENT_BY_ID[items[0]]?.name}!` : 'Empty Beaker',
      message: items.length === 1 ? 'Pick 1 more ingredient to mix and see what happens!' : 'Pick 2 ingredients below to test!',
    };
  }

  const kinds = items.map((id) => INGREDIENT_BY_ID[id]?.kind);
  const has = (k) => kinds.includes(k);

  if (has('acid') && has('base')) {
    return {
      reaction: 'fizz',
      title: '🫧 FIZZ REACTION! Chemical Change!',
      message: 'Acid + Baking Soda reacted to make brand-new CO₂ gas bubbles, blasting the rocket upward!',
    };
  }
  if (has('oil') && (has('neutral') || has('acid'))) {
    return {
      reaction: 'layers',
      title: '🛢️ Density Layers Formed!',
      message: 'Oil is less dense and does not mix with water—it floated right to the top in a golden layer!',
    };
  }
  if (has('solute') && (has('neutral') || has('acid'))) {
    return {
      reaction: 'dissolved',
      title: '🍬 Physical Change — Dissolved!',
      message: 'Sugar dissolved smoothly into the liquid, but no new gas or layers were created. Try another combo!',
    };
  }
  return {
    reaction: 'mixed',
    title: '🧪 Physical Mixture!',
    message: 'Those two ingredients mixed physically without fizzing or layering. Try a different pair!',
  };
}

export function createLabState(lab) {
  const chambers = lab.chambers.map((ch) => {
    const base = {
      ...ch,
      solved: false,
      bots: (ch.bots || []).map((b) => ({ ...b, rescued: false })),
      molecules: Array.from({ length: 24 }, (_, idx) => ({
        x: 0.14 + (idx % 6) * 0.144,
        y: 0.56 + Math.floor(idx / 6) * 0.095,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        phase: idx * 0.7,
      })),
      floatLevel: 0.15, // smooth visual animation 0..1
      fizzAnim: 0,
      rayFlash: null, // { type: 'freeze'|'heat', timer: 0.35 }
    };

    if (ch.kind === 'thermal') {
      base.temp = ch.startTemp;
      base.phase = getThermalPhase(base);
    } else if (ch.kind === 'saltwater') {
      base.salt = ch.startSalt || 0;
    } else if (ch.kind === 'beaker') {
      base.selectedIngredients = [];
      base.mixResult = evaluateBeakerMix([]);
    }
    return base;
  });

  return {
    lab,
    time: 0,
    showMolecules: true,
    chambers,
    actionsCount: 0,
    allSolved: false,
    dockHighlight: {
      icon: lab.icon,
      title: `${lab.name} — ${lab.conceptTag}`,
      message: lab.missionHint,
    },
  };
}

function checkChamberSolved(state, ch) {
  let isSolved = false;
  if (ch.kind === 'thermal') {
    ch.phase = getThermalPhase(ch);
    isSolved = ch.phase === ch.targetState;
  } else if (ch.kind === 'saltwater') {
    isSolved = ch.salt >= ch.targetSalt;
  } else if (ch.kind === 'beaker') {
    ch.mixResult = evaluateBeakerMix(ch.selectedIngredients);
    isSolved = ch.mixResult.reaction === ch.goalReaction;
  }

  const newlyRescuedBots = [];
  if (isSolved && !ch.solved) {
    ch.solved = true;
    for (const bot of ch.bots) {
      if (!bot.rescued) {
        bot.rescued = true;
        newlyRescuedBots.push(bot);
      }
    }
  } else if (!isSolved) {
    ch.solved = false;
  }

  state.allSolved = state.chambers.every((c) => c.solved);
  return { isSolved, newlyRescuedBots };
}

export function applyThermalRay(state, chamberId, direction) {
  const ch = state.chambers.find((c) => c.id === chamberId);
  if (!ch || ch.kind !== 'thermal') return null;

  const delta = direction === 'heat' ? ch.stepTemp : -ch.stepTemp;
  ch.temp = Math.max(ch.minTemp, Math.min(ch.maxTemp, ch.temp + delta));
  ch.rayFlash = { type: direction, timer: 0.4 };
  state.actionsCount += 1;

  const res = checkChamberSolved(state, ch);
  return { chamber: ch, phase: ch.phase, temp: ch.temp, ...res };
}

export function applySaltScoop(state, chamberId, delta) {
  const ch = state.chambers.find((c) => c.id === chamberId);
  if (!ch || ch.kind !== 'saltwater') return null;

  ch.salt = Math.max(0, Math.min(ch.maxSalt, ch.salt + delta));
  state.actionsCount += 1;

  const res = checkChamberSolved(state, ch);
  return { chamber: ch, salt: ch.salt, ...res };
}

export function toggleBeakerIngredient(state, chamberId, ingredientId) {
  const ch = state.chambers.find((c) => c.id === chamberId);
  if (!ch || ch.kind !== 'beaker') return null;

  const idx = ch.selectedIngredients.indexOf(ingredientId);
  if (idx >= 0) {
    ch.selectedIngredients.splice(idx, 1);
  } else {
    if (ch.selectedIngredients.length >= 2) {
      ch.selectedIngredients = [ch.selectedIngredients[1], ingredientId];
    } else {
      ch.selectedIngredients.push(ingredientId);
    }
  }

  state.actionsCount += 1;
  const res = checkChamberSolved(state, ch);
  if (ch.mixResult.reaction === 'fizz') {
    ch.fizzAnim = 1;
  }
  return { chamber: ch, mixResult: ch.mixResult, ...res };
}

export function stepMatterAnimations(state, dt) {
  const clamped = Math.min(dt, 0.05);
  state.time += clamped;

  for (const ch of state.chambers) {
    if (ch.rayFlash) {
      ch.rayFlash.timer -= clamped;
      if (ch.rayFlash.timer <= 0) ch.rayFlash = null;
    }

    // Smooth visual buoyancy / lift animation
    let targetFloat = 0.15;
    if (ch.kind === 'saltwater') {
      targetFloat = Math.min(1, 0.12 + (ch.salt / ch.targetSalt) * 0.82);
    } else if (ch.kind === 'thermal') {
      if (ch.visualStyle === 'balloon') {
        targetFloat = ch.phase === 'gas' ? 0.92 : Math.max(0.12, (ch.temp - ch.minTemp) / (ch.boilPoint - ch.minTemp) * 0.55);
      } else if (ch.visualStyle === 'iceberg') {
        targetFloat = ch.phase === 'solid' ? 0.88 : 0.25;
      } else {
        targetFloat = ch.solved ? 0.9 : 0.25;
      }
    } else if (ch.kind === 'beaker') {
      targetFloat = ch.solved ? 0.92 : 0.2;
    }
    ch.floatLevel += (targetFloat - ch.floatLevel) * Math.min(1, clamped * 6);

    // Animate Molecule Vision particles based on current physical state!
    const mode =
      ch.kind === 'thermal'
        ? ch.phase
        : ch.kind === 'beaker' && ch.mixResult.reaction === 'fizz'
          ? 'gas'
          : 'liquid';

    for (let i = 0; i < ch.molecules.length; i++) {
      const m = ch.molecules[i];
      if (mode === 'solid') {
        // Tidy vibrating crystal lattice
        const homeX = 0.18 + (i % 6) * 0.128;
        const homeY = 0.54 + Math.floor(i / 6) * 0.095;
        m.x += (homeX + Math.sin(state.time * 12 + m.phase) * 0.008 - m.x) * Math.min(1, clamped * 10);
        m.y += (homeY + Math.cos(state.time * 13 + m.phase) * 0.008 - m.y) * Math.min(1, clamped * 10);
      } else if (mode === 'liquid') {
        // Flowing cluster in lower half
        m.x += m.vx * clamped * 0.42;
        m.y += m.vy * clamped * 0.35;
        if (m.x < 0.12 || m.x > 0.88) m.vx *= -1;
        if (m.y < 0.52 || m.y > 0.88) m.vy *= -1;
        m.x = Math.max(0.12, Math.min(0.88, m.x));
        m.y = Math.max(0.52, Math.min(0.88, m.y));
      } else {
        // Fast zippy gas / fizz molecules filling the whole chamber!
        m.x += m.vx * clamped * 1.45;
        m.y += (m.vy - 0.18) * clamped * 1.45;
        if (m.x < 0.1 || m.x > 0.9) m.vx *= -1;
        if (m.y < 0.14) {
          m.y = 0.86;
          m.vy = -Math.abs(m.vy) - 0.2;
        }
        if (m.y > 0.9) m.vy = -Math.abs(m.vy);
        m.x = Math.max(0.1, Math.min(0.9, m.x));
      }
    }
  }
}
