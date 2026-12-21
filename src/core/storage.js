/**
 * Persistent browser storage for Astro Science Galaxy progress.
 */
const STORAGE_KEY = 'astro_science_galaxy_v1';

const DEFAULT_STATE = {
  rescuedBots: [],
  completedPlanets: [],
  unlockedPlanetCount: 1,
  planetStars: {},
  completedCircuitRooms: [],
  unlockedCircuitRoomCount: 1,
  circuitRoomStars: {},
  muted: false,
  showTouchControls: null, // null = auto-detect touch device
};

export function loadProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      rescuedBots: Array.isArray(parsed.rescuedBots) ? parsed.rescuedBots : [],
      completedPlanets: Array.isArray(parsed.completedPlanets) ? parsed.completedPlanets : [],
      planetStars: parsed.planetStars && typeof parsed.planetStars === 'object' ? parsed.planetStars : {},
      completedCircuitRooms: Array.isArray(parsed.completedCircuitRooms) ? parsed.completedCircuitRooms : [],
      circuitRoomStars:
        parsed.circuitRoomStars && typeof parsed.circuitRoomStars === 'object' ? parsed.circuitRoomStars : {},
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

export function saveProgress(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function recordBotRescued(botId) {
  const state = loadProgress();
  if (!state.rescuedBots.includes(botId)) {
    state.rescuedBots.push(botId);
    saveProgress(state);
  }
  return state;
}

export function recordPlanetCompleted(planetId, planetIndex, starsCollected) {
  const state = loadProgress();
  if (!state.completedPlanets.includes(planetId)) {
    state.completedPlanets.push(planetId);
  }
  state.unlockedPlanetCount = Math.max(state.unlockedPlanetCount, planetIndex + 2);
  const prevStars = state.planetStars[planetId] || 0;
  state.planetStars[planetId] = Math.max(prevStars, starsCollected);
  saveProgress(state);
  return state;
}

export function recordCircuitRoomCompleted(roomId, roomIndex, starsCollected) {
  const state = loadProgress();
  if (!state.completedCircuitRooms.includes(roomId)) {
    state.completedCircuitRooms.push(roomId);
  }
  state.unlockedCircuitRoomCount = Math.max(state.unlockedCircuitRoomCount, roomIndex + 2);
  const prevStars = state.circuitRoomStars[roomId] || 0;
  state.circuitRoomStars[roomId] = Math.max(prevStars, starsCollected);
  saveProgress(state);
  return state;
}

export function getTotalStars(state = loadProgress()) {
  const p1 = Object.values(state.planetStars || {}).reduce((sum, n) => sum + Number(n || 0), 0);
  const p2 = Object.values(state.circuitRoomStars || {}).reduce((sum, n) => sum + Number(n || 0), 0);
  return p1 + p2;
}

export function setMuted(muted) {
  const state = loadProgress();
  state.muted = Boolean(muted);
  saveProgress(state);
  return state;
}

export function setTouchControlsPref(show) {
  const state = loadProgress();
  state.showTouchControls = show;
  saveProgress(state);
  return state;
}

export function resetAllProgress() {
  const fresh = structuredClone(DEFAULT_STATE);
  saveProgress(fresh);
  return fresh;
}
