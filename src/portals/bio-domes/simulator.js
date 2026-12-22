/**
 * State & Biology Logic Engine for Portal 4: Bio-Bot Animal Suits.
 * Handles Animal Suit adaptation matching, Astro action animations, and Food Chain energy-flow validation.
 */
import { ANIMAL_SUITS } from './domes.js';

export function createDomeState(dome) {
  // Shuffle organism tray deterministically so it is never pre-solved in order
  const organisms = [...dome.foodChain.organisms].reverse();

  return {
    dome,
    time: 0,
    equippedSuit: null,
    activeObstacleIdx: 0,
    obstacles: dome.obstacles.map((o) => ({ ...o, cleared: false })),
    selectedOrganismId: organisms[0]?.id || null,
    chainSlots: Array(dome.foodChain.roles.length).fill(null),
    foodChainSolved: false,
    allComplete: false,
    moves: 0,
    astroX: 0.16,
    targetAstroX: 0.16,
    actionPulse: 0,
    bounceShake: 0,
    shuffledOrganisms: organisms,
    dockHighlight: {
      icon: dome.icon,
      title: `${dome.name} — ${dome.conceptTag}`,
      message: dome.missionHint,
    },
  };
}

export function selectObstacle(state, idx) {
  if (idx < 0 || idx >= state.obstacles.length) return;
  if (state.obstacles[idx].cleared) return;
  state.activeObstacleIdx = idx;
}

export function tryEquipSuit(state, suitId) {
  const suit = ANIMAL_SUITS[suitId];
  if (!suit) return null;

  state.equippedSuit = suitId;
  state.moves += 1;

  // Find current active uncleared obstacle (or first uncleared obstacle)
  let targetIdx = state.activeObstacleIdx;
  if (!state.obstacles[targetIdx] || state.obstacles[targetIdx].cleared) {
    targetIdx = state.obstacles.findIndex((o) => !o.cleared);
  }
  if (targetIdx === -1) {
    return {
      matched: false,
      allObstaclesAlreadyCleared: true,
      suit,
    };
  }

  state.activeObstacleIdx = targetIdx;
  const obs = state.obstacles[targetIdx];

  if (obs.requiredSuit === suitId) {
    obs.cleared = true;
    state.actionPulse = 1;
    const clearedCount = state.obstacles.filter((o) => o.cleared).length;
    state.targetAstroX = 0.18 + (clearedCount / state.obstacles.length) * 0.64;

    // Advance focus to next uncleared obstacle if any
    const nextIdx = state.obstacles.findIndex((o) => !o.cleared);
    if (nextIdx !== -1) state.activeObstacleIdx = nextIdx;

    updateDomeCompletion(state);

    return {
      matched: true,
      suit,
      obstacle: obs,
      rescuedBot: obs.bot || null,
      allComplete: state.allComplete,
    };
  }

  state.bounceShake = 1;
  return {
    matched: false,
    suit,
    obstacle: obs,
    hint: `${suit.name} (${suit.trait}) doesn’t fit "${obs.title}"! Hint: ${obs.clue}`,
  };
}

export function placeOrganismInSlot(state, slotIdx) {
  if (state.foodChainSolved) return null;
  if (slotIdx < 0 || slotIdx >= state.chainSlots.length) return null;

  const orgId = state.selectedOrganismId;
  // If tapping a filled slot with the same organism or no selection, clear it
  if (state.chainSlots[slotIdx] && (!orgId || state.chainSlots[slotIdx] === orgId)) {
    state.chainSlots[slotIdx] = null;
    return { status: 'cleared' };
  }

  if (!orgId) return { status: 'need_selection' };

  // Remove orgId from any other slot to avoid duplicates
  for (let i = 0; i < state.chainSlots.length; i++) {
    if (state.chainSlots[i] === orgId) state.chainSlots[i] = null;
  }

  state.chainSlots[slotIdx] = orgId;
  state.moves += 1;

  // Check if all slots are filled
  const allFilled = state.chainSlots.every(Boolean);
  if (!allFilled) {
    // Auto-select next unplaced organism for smooth kid UX!
    const placedSet = new Set(state.chainSlots.filter(Boolean));
    const nextUnplaced = state.shuffledOrganisms.find((o) => !placedSet.has(o.id));
    if (nextUnplaced) state.selectedOrganismId = nextUnplaced.id;
    return { status: 'placed' };
  }

  // Validate exact energy flow order!
  const orgMap = Object.fromEntries(state.dome.foodChain.organisms.map((o) => [o.id, o]));
  const isCorrect = state.chainSlots.every((id, idx) => orgMap[id] && orgMap[id].roleIndex === idx);

  if (isCorrect) {
    state.foodChainSolved = true;
    state.actionPulse = 1;
    updateDomeCompletion(state);
    return {
      status: 'solved',
      rescuedBot: state.dome.foodChain.bot || null,
      allComplete: state.allComplete,
    };
  }

  return {
    status: 'wrong_order',
    hint: 'Almost! Remember: Energy flows from 1. Producer (plant/algae) → 2. Plant-eater → 3. Predator (→ 4. Decomposer)! Tap a slot to swap!',
  };
}

function updateDomeCompletion(state) {
  const obsDone = state.obstacles.every((o) => o.cleared);
  state.allComplete = obsDone && state.foodChainSolved;
}

export function stepDomeAnimations(state, dt) {
  const clamped = Math.min(dt, 0.05);
  state.time += clamped;
  state.astroX += (state.targetAstroX - state.astroX) * Math.min(1, clamped * 5);
  if (state.actionPulse > 0) state.actionPulse = Math.max(0, state.actionPulse - clamped * 1.8);
  if (state.bounceShake > 0) state.bounceShake = Math.max(0, state.bounceShake - clamped * 3.2);
}
