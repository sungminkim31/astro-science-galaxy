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
  completedMatterLabs: [],
  unlockedMatterLabCount: 1,
  matterLabStars: {},
  completedBioDomes: [],
  unlockedBioDomeCount: 1,
  bioDomeStars: {},
  completedRocketMissions: [],
  unlockedRocketMissionCount: 1,
  rocketMissionStars: {},
  completedMicroMissions: [],
  unlockedMicroMissionCount: 1,
  microMissionStars: {},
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
      completedMatterLabs: Array.isArray(parsed.completedMatterLabs) ? parsed.completedMatterLabs : [],
      matterLabStars:
        parsed.matterLabStars && typeof parsed.matterLabStars === 'object' ? parsed.matterLabStars : {},
      completedBioDomes: Array.isArray(parsed.completedBioDomes) ? parsed.completedBioDomes : [],
      bioDomeStars:
        parsed.bioDomeStars && typeof parsed.bioDomeStars === 'object' ? parsed.bioDomeStars : {},
      completedRocketMissions: Array.isArray(parsed.completedRocketMissions) ? parsed.completedRocketMissions : [],
      rocketMissionStars:
        parsed.rocketMissionStars && typeof parsed.rocketMissionStars === 'object' ? parsed.rocketMissionStars : {},
      completedMicroMissions: Array.isArray(parsed.completedMicroMissions) ? parsed.completedMicroMissions : [],
      microMissionStars:
        parsed.microMissionStars && typeof parsed.microMissionStars === 'object' ? parsed.microMissionStars : {},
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

export function recordMatterLabCompleted(labId, labIndex, starsCollected) {
  const state = loadProgress();
  if (!state.completedMatterLabs.includes(labId)) {
    state.completedMatterLabs.push(labId);
  }
  state.unlockedMatterLabCount = Math.max(state.unlockedMatterLabCount, labIndex + 2);
  const prevStars = state.matterLabStars[labId] || 0;
  state.matterLabStars[labId] = Math.max(prevStars, starsCollected);
  saveProgress(state);
  return state;
}

export function recordBioDomeCompleted(domeId, domeIndex, starsCollected) {
  const state = loadProgress();
  if (!state.completedBioDomes.includes(domeId)) {
    state.completedBioDomes.push(domeId);
  }
  state.unlockedBioDomeCount = Math.max(state.unlockedBioDomeCount, domeIndex + 2);
  const prevStars = state.bioDomeStars[domeId] || 0;
  state.bioDomeStars[domeId] = Math.max(prevStars, starsCollected);
  saveProgress(state);
  return state;
}

export function recordRocketMissionCompleted(missionId, missionIndex, starsCollected) {
  const state = loadProgress();
  if (!state.completedRocketMissions.includes(missionId)) {
    state.completedRocketMissions.push(missionId);
  }
  state.unlockedRocketMissionCount = Math.max(state.unlockedRocketMissionCount, missionIndex + 2);
  const prevStars = state.rocketMissionStars[missionId] || 0;
  state.rocketMissionStars[missionId] = Math.max(prevStars, starsCollected);
  saveProgress(state);
  return state;
}

export function recordMicroMissionCompleted(missionId, missionIndex, starsCollected) {
  const state = loadProgress();
  if (!state.completedMicroMissions.includes(missionId)) {
    state.completedMicroMissions.push(missionId);
  }
  state.unlockedMicroMissionCount = Math.max(state.unlockedMicroMissionCount, missionIndex + 2);
  const prevStars = state.microMissionStars[missionId] || 0;
  state.microMissionStars[missionId] = Math.max(prevStars, starsCollected);
  saveProgress(state);
  return state;
}

export function getTotalStars(state = loadProgress()) {
  const sum = (obj) => Object.values(obj || {}).reduce((acc, n) => acc + Number(n || 0), 0);
  return (
    sum(state.planetStars) +
    sum(state.circuitRoomStars) +
    sum(state.matterLabStars) +
    sum(state.bioDomeStars) +
    sum(state.rocketMissionStars) +
    sum(state.microMissionStars)
  );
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
