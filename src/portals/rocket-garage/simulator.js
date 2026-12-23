/**
 * Flight Physics & Engineering Evaluation Engine for Portal 5: Rocket Garage & Launch Lab.
 */
import { ROCKET_PARTS } from './missions.js';

export function getPart(category, id) {
  return ROCKET_PARTS[category].find((p) => p.id === id) || ROCKET_PARTS[category][0];
}

export function computeRocketStats(config) {
  const nose = getPart('nose', config.nose);
  const fins = getPart('fins', config.fins);
  const engine = getPart('engine', config.engine);
  const payload = getPart('payload', config.payload);

  const totalMass = nose.mass + fins.mass + engine.mass + payload.mass;
  const maxAltitudeKm = Math.max(
    45,
    Math.round(engine.thrust * 12.6 * (1 - nose.drag / 145) - totalMass * 1.9)
  );

  return {
    nose,
    fins,
    engine,
    payload,
    totalMass,
    drag: nose.drag,
    stability: fins.stability,
    thrust: engine.thrust,
    maxAltitudeKm,
  };
}

export function createMissionState(mission) {
  return {
    mission,
    time: 0,
    config: { ...mission.startConfig },
    phase: 'garage', // 'garage' | 'launching' | 'descending' | 'done'
    flightTime: 0,
    currentAltitudeKm: 0,
    targetFlightPeakKm: 0,
    wobbleAmount: 0,
    parachuteOpen: false,
    satelliteDeployed: false,
    lastOutcome: null, // { success, reason, title, detail }
    missionPassed: false,
    attempts: 0,
    particles: [],
    dockHighlight: {
      icon: mission.icon,
      title: `${mission.name} — Goal: ${mission.targetAltitudeKm} km`,
      message: mission.missionHint,
    },
  };
}

export function evaluateLaunchOutcome(mission, config) {
  const stats = computeRocketStats(config);

  // 1. Stability check (wobbly flight!)
  if (stats.stability < mission.minStability) {
    return {
      success: false,
      failureType: 'wobble',
      peakKm: Math.min(stats.maxAltitudeKm, Math.round(mission.targetAltitudeKm * 0.42)),
      stats,
      title: '🌀 Wobbly Flight — Needs Better Fins!',
      detail:
        stats.fins.id === 'none'
          ? 'Without fins, rushing air pushed your rocket sideways! Snap on Delta Fins or 4 Aero Fins to fly straight.'
          : `${mission.windLabel} pushed your rocket off course! Upgrade to 4 Aero Fins for maximum storm-proof stability!`,
    };
  }

  // 2. Altitude check (drag or thrust!)
  if (stats.maxAltitudeKm < mission.targetAltitudeKm) {
    const highDrag = stats.nose.id !== 'sleek';
    return {
      success: false,
      failureType: 'short',
      peakKm: stats.maxAltitudeKm,
      stats,
      title: `📉 Reached ${stats.maxAltitudeKm} km (Goal: ${mission.targetAltitudeKm} km)`,
      detail: highDrag
        ? 'Too much air drag slowed your climb! Switch to a Sleek Pointy Cone (or upgrade your Booster) to fly higher!'
        : 'Your rocket was sleek and steady, but needs more engine thrust! Upgrade to a stronger Booster stage!',
    };
  }

  // 3. Payload / Recovery requirement check
  if (mission.requiresParachute && !stats.payload.parachute) {
    return {
      success: false,
      failureType: 'hard_landing',
      peakKm: stats.maxAltitudeKm,
      stats,
      title: '💥 Bumpy Landing — Add a Parachute!',
      detail: `Awesome ${stats.maxAltitudeKm} km climb! Now snap on the Giant Parachute so air drag slows your capsule down gently!`,
    };
  }

  if (mission.requiresSatellite && !stats.payload.satellite) {
    return {
      success: false,
      failureType: 'no_satellite',
      peakKm: stats.maxAltitudeKm,
      stats,
      title: '🛰️ Forgot the Solar Satellite!',
      detail: `Your rocket soared to ${stats.maxAltitudeKm} km, but you need the Solar Satellite payload onboard to complete this mission!`,
    };
  }

  return {
    success: true,
    failureType: null,
    peakKm: stats.maxAltitudeKm,
    stats,
    title: `🎉 Mission Success! Reached ${stats.maxAltitudeKm} km!`,
    detail: mission.requiresSatellite
      ? 'Solar Satellite deployed cleanly in space! All Engineering Science Bots rescued!'
      : mission.requiresParachute
        ? 'Giant Parachute opened smoothly for a soft splashdown! All Engineering Bots rescued!'
        : 'Sleek, steady, and sky-high! All Engineering Science Bots rescued!',
  };
}

export function startLaunchSimulation(state) {
  const outcome = evaluateLaunchOutcome(state.mission, state.config);
  state.attempts += 1;
  state.phase = 'launching';
  state.flightTime = 0;
  state.currentAltitudeKm = 0;
  state.targetFlightPeakKm = outcome.peakKm;
  state.wobbleAmount = outcome.failureType === 'wobble' ? 1 : 0;
  state.parachuteOpen = false;
  state.satelliteDeployed = false;
  state.lastOutcome = outcome;
  state.particles = [];
  return outcome;
}

export function stepRocketAnimation(state, dt) {
  const clamped = Math.min(dt, 0.05);
  state.time += clamped;

  // Update exhaust / sparkle particles
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x += p.vx * clamped;
    p.y += p.vy * clamped;
    p.life -= clamped;
    if (p.life <= 0) state.particles.splice(i, 1);
  }

  if (state.phase === 'launching') {
    state.flightTime += clamped;
    const climbDuration = 2.4;
    const progress = Math.min(1, state.flightTime / climbDuration);
    // Ease-out climb curve
    const eased = 1 - Math.pow(1 - progress, 2.2);
    state.currentAltitudeKm = Math.round(state.targetFlightPeakKm * eased);

    // Exhaust particles
    if (Math.random() < 0.85) {
      state.particles.push({
        x: 0.5 + (Math.random() - 0.5) * 0.05,
        y: 0.65,
        vx: (Math.random() - 0.5) * 0.14,
        vy: 0.45 + Math.random() * 0.35,
        life: 0.45,
        maxLife: 0.45,
        size: 4 + Math.random() * 5,
        color: Math.random() < 0.5 ? '#ff9933' : '#ffe066',
      });
    }

    if (progress >= 1) {
      const outcome = state.lastOutcome;
      if (outcome.stats.payload.parachute && outcome.failureType !== 'wobble') {
        state.parachuteOpen = true;
        state.phase = 'descending';
        state.flightTime = 0;
      } else {
        if (outcome.success && outcome.stats.payload.satellite) {
          state.satelliteDeployed = true;
        }
        state.phase = 'done';
        if (outcome.success) state.missionPassed = true;
        return { justFinished: true, outcome };
      }
    }
  } else if (state.phase === 'descending') {
    state.flightTime += clamped;
    const descDuration = 1.4;
    const progress = Math.min(1, state.flightTime / descDuration);
    if (progress >= 1) {
      state.phase = 'done';
      if (state.lastOutcome.success) state.missionPassed = true;
      return { justFinished: true, outcome: state.lastOutcome };
    }
  }

  return { justFinished: false };
}
