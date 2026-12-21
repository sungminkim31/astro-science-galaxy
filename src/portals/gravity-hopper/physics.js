/**
 * 2D Physics Engine for Astro Gravity Hopper:
 * - Planet-scaled gravity + Coyote Time + Jump Buffering
 * - Astro's signature Laser-Hover Boots (mid-air glide/slow-fall)
 * - Spring Pads, Mars Dust Devil Updrafts, Zero-G RCS Thrusters (Newton's 3rd Law)
 * - Aimable Launch Cannons with exact physics-matched trajectory arc prediction
 */

export const WORLD_HEIGHT = 720;
export const PLAYER_W = 34;
export const PLAYER_H = 46;

const RUN_SPEED = 295;
const RUN_ACCEL = 2300;
const AIR_ACCEL = 1450;
const JUMP_SPEED = 510;
const COYOTE_TIME = 0.13;
const JUMP_BUFFER_TIME = 0.13;
const MAX_HOVER_FUEL = 1.05;
const ZEROG_THRUST = 620;
const ZEROG_MAX_SPEED = 360;

export function createLevelState(planet, rescuedBotIds = []) {
  const rescuedSet = new Set(rescuedBotIds);
  return {
    planet,
    time: 0,
    cameraX: 0,
    player: {
      x: planet.spawn.x,
      y: planet.spawn.y,
      vx: 0,
      vy: 0,
      w: PLAYER_W,
      h: PLAYER_H,
      facing: 1,
      grounded: false,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      hoverFuel: MAX_HOVER_FUEL,
      hovering: false,
      spinTimer: 0,
      teleportTimer: 0,
      inCannon: null, // active cannon state reference
      cannonCooldown: 0,
      lastSafeX: planet.spawn.x,
      lastSafeY: planet.spawn.y,
      thrustDir: { x: 0, y: 0 }, // for Zero-G visual RCS puffs
    },
    cannons: planet.cannons.map((c) => ({
      ...c,
      angle: c.defaultAngle,
      speed: c.defaultSpeed,
    })),
    springs: planet.springs.map((s) => ({
      ...s,
      bounceAnim: 0,
    })),
    stars: planet.stars.map((st, idx) => ({
      id: idx,
      x: st.x,
      y: st.y,
      collected: false,
    })),
    bots: planet.bots.map((b) => ({
      ...b,
      rescued: rescuedSet.has(b.id),
      rescuedThisRun: rescuedSet.has(b.id),
      celebrateTimer: 0,
    })),
    particles: [],
    rocketTriggered: false,
    starsCollected: 0,
  };
}

/**
 * Computes exact physics trajectory dots for an aimable Launch Cannon.
 */
export function computeCannonTrajectory(cannon, gravityPx, steps = 28, stepDt = 0.065) {
  const rad = (cannon.angle * Math.PI) / 180;
  let x = cannon.x;
  let y = cannon.y - 16;
  const vx = Math.cos(rad) * cannon.speed;
  let vy = -Math.sin(rad) * cannon.speed;

  const points = [];
  for (let i = 0; i < steps; i++) {
    x += vx * stepDt;
    vy += gravityPx * stepDt;
    y += vy * stepDt;
    points.push({ x, y });
    if (y > WORLD_HEIGHT + 60) break;
  }
  return points;
}

export function spawnParticles(state, x, y, count, color, speed = 150, spread = Math.PI * 2, baseAngle = 0) {
  for (let i = 0; i < count; i++) {
    const a = baseAngle + (Math.random() - 0.5) * spread;
    const sp = speed * (0.45 + Math.random() * 0.75);
    state.particles.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: 0.35 + Math.random() * 0.35,
      maxLife: 0.7,
      size: 3 + Math.random() * 4,
      color,
    });
  }
}

export function launchFromCannon(state, events) {
  const p = state.player;
  const cannon = p.inCannon;
  if (!cannon) return false;

  const rad = (cannon.angle * Math.PI) / 180;
  p.x = cannon.x - p.w / 2;
  p.y = cannon.y - p.h - 10;
  p.vx = Math.cos(rad) * cannon.speed;
  p.vy = -Math.sin(rad) * cannon.speed;
  p.facing = Math.cos(rad) >= 0 ? 1 : -1;
  p.grounded = false;
  p.hoverFuel = MAX_HOVER_FUEL;
  p.spinTimer = 0.55;
  p.inCannon = null;
  p.cannonCooldown = 0.55;

  spawnParticles(state, cannon.x, cannon.y - 16, 20, '#38e8ff', 240, 1.1, -rad);
  spawnParticles(state, cannon.x, cannon.y - 16, 12, '#ffbc1f', 190, 0.9, -rad);
  events.cannonLaunched = true;
  return true;
}

export function exitCannon(state) {
  const p = state.player;
  const cannon = p.inCannon;
  if (!cannon) return;
  p.x = cannon.x - p.w / 2 - 42;
  p.y = cannon.y - p.h;
  p.vx = -60;
  p.vy = -120;
  p.inCannon = null;
  p.cannonCooldown = 0.65;
}

function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

/**
 * Advances simulation by dt seconds and returns event flags for audio/UI.
 */
export function stepLevel(state, input, dt, viewportWidth) {
  const events = {
    jumped: false,
    hovering: false,
    bounced: false,
    starCollected: false,
    botRescued: null,
    teleported: false,
    cannonEntered: false,
    cannonLaunched: false,
    rocketReached: false,
    rocketLockedHint: false,
  };

  const clampedDt = Math.min(dt, 0.04);
  state.time += clampedDt;
  const { planet, player: p } = state;

  if (p.spinTimer > 0) p.spinTimer = Math.max(0, p.spinTimer - clampedDt);
  if (p.teleportTimer > 0) p.teleportTimer = Math.max(0, p.teleportTimer - clampedDt);
  if (p.cannonCooldown > 0) p.cannonCooldown = Math.max(0, p.cannonCooldown - clampedDt);

  // Spring recoil animation decay
  for (const s of state.springs) {
    if (s.bounceAnim > 0) s.bounceAnim = Math.max(0, s.bounceAnim - clampedDt * 3.5);
  }

  // Update particles
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.x += pt.vx * clampedDt;
    pt.y += pt.vy * clampedDt;
    pt.life -= clampedDt;
    if (pt.life <= 0) state.particles.splice(i, 1);
  }

  // Handle Launch Cannon aim mode
  if (p.inCannon) {
    const c = p.inCannon;
    const angleRate = 55;
    const speedRate = (c.maxSpeed - c.minSpeed) * 0.75;

    if (input.left) c.angle = Math.min(c.maxAngle, c.angle + angleRate * clampedDt);
    if (input.right) c.angle = Math.max(c.minAngle, c.angle - angleRate * clampedDt);
    if (input.up) c.speed = Math.min(c.maxSpeed, c.speed + speedRate * clampedDt);
    if (input.down) c.speed = Math.max(c.minSpeed, c.speed - speedRate * clampedDt);

    p.x = c.x - p.w / 2;
    p.y = c.y - p.h - 2;
    p.vx = 0;
    p.vy = 0;

    if (input.jumpPressed) {
      launchFromCannon(state, events);
    }

    updateCamera(state, viewportWidth, clampedDt);
    return events;
  }

  // Zero-G vs Planetary Gravity movement
  if (planet.isZeroG) {
    let tx = 0;
    let ty = 0;
    if (input.left) tx -= 1;
    if (input.right) tx += 1;
    if (input.up || input.jumpHeld) ty -= 1;
    if (input.down) ty += 1;

    p.thrustDir = { x: tx, y: ty };
    if (tx !== 0) p.facing = tx > 0 ? 1 : -1;

    if (tx !== 0 || ty !== 0) {
      const mag = Math.hypot(tx, ty) || 1;
      const nx = tx / mag;
      const ny = ty / mag;
      p.vx += nx * ZEROG_THRUST * clampedDt;
      p.vy += ny * ZEROG_THRUST * clampedDt;
      events.hovering = true;

      // Newton's 3rd Law visual RCS puff shooting in the OPPOSITE direction!
      if (Math.random() < 0.55) {
        spawnParticles(
          state,
          p.x + p.w / 2 - nx * 16,
          p.y + p.h / 2 - ny * 16,
          1,
          '#c7f4ff',
          140,
          0.4,
          Math.atan2(-ny, -nx)
        );
      }
    }

    // Gentle orbital air-brake damping so an 8-year-old has comfy control
    const damping = Math.pow(0.45, clampedDt);
    p.vx *= damping;
    p.vy *= damping;

    const speed = Math.hypot(p.vx, p.vy);
    if (speed > ZEROG_MAX_SPEED) {
      p.vx = (p.vx / speed) * ZEROG_MAX_SPEED;
      p.vy = (p.vy / speed) * ZEROG_MAX_SPEED;
    }
    p.hovering = false;
  } else {
    // Horizontal movement
    const targetDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (targetDir !== 0) p.facing = targetDir;

    const accel = p.grounded ? RUN_ACCEL : AIR_ACCEL;
    const targetVx = targetDir * RUN_SPEED;

    // Preserve fast cannon flight momentum unless player actively reverses or lands
    if (p.grounded || Math.abs(p.vx) <= RUN_SPEED + 20 || (targetDir !== 0 && Math.sign(targetDir) !== Math.sign(p.vx))) {
      if (p.vx < targetVx) {
        p.vx = Math.min(targetVx, p.vx + accel * clampedDt);
      } else if (p.vx > targetVx) {
        p.vx = Math.max(targetVx, p.vx - accel * clampedDt);
      }
    }

    // Timers for forgiving platforming
    if (p.grounded) {
      p.coyoteTimer = COYOTE_TIME;
      p.hoverFuel = MAX_HOVER_FUEL;
    } else {
      p.coyoteTimer = Math.max(0, p.coyoteTimer - clampedDt);
    }

    if (input.jumpPressed) {
      p.jumpBufferTimer = JUMP_BUFFER_TIME;
    } else {
      p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - clampedDt);
    }

    // Execute Jump
    if (p.jumpBufferTimer > 0 && p.coyoteTimer > 0) {
      p.vy = -JUMP_SPEED;
      p.grounded = false;
      p.coyoteTimer = 0;
      p.jumpBufferTimer = 0;
      events.jumped = true;
      spawnParticles(state, p.x + p.w / 2, p.y + p.h, 6, '#dff6ff', 100, Math.PI, -Math.PI / 2);
    }

    // Astro's signature Laser-Hover Boots!
    const wantsHover = !p.grounded && input.jumpHeld && p.vy > -35 && p.hoverFuel > 0;
    if (wantsHover) {
      p.hovering = true;
      p.hoverFuel = Math.max(0, p.hoverFuel - clampedDt);
      // Smoothly counteract gravity for floaty laser-boot hover
      const hoverTargetVy = planet.gravityPx > 1800 ? 75 : 22;
      if (p.vy > hoverTargetVy) {
        p.vy = Math.max(hoverTargetVy, p.vy - Math.max(planet.gravityPx * 1.4, 1500) * clampedDt);
      } else {
        p.vy += planet.gravityPx * 0.18 * clampedDt;
      }
      events.hovering = true;
      if (Math.random() < 0.65) {
        spawnParticles(state, p.x + 8, p.y + p.h + 4, 1, '#38e8ff', 90, 0.3, Math.PI / 2);
        spawnParticles(state, p.x + p.w - 8, p.y + p.h + 4, 1, '#38e8ff', 90, 0.3, Math.PI / 2);
      }
    } else {
      p.hovering = false;
      p.vy += planet.gravityPx * clampedDt;
    }

    // Mars Dust Devil Updrafts
    for (const wz of planet.windZones) {
      if (rectsOverlap(p.x, p.y, p.w, p.h, wz.x, wz.y, wz.w, wz.h)) {
        p.vy -= wz.liftAccel * clampedDt;
        p.vy = Math.max(p.vy, -440);
        p.hoverFuel = Math.min(MAX_HOVER_FUEL, p.hoverFuel + clampedDt * 0.7);
      }
    }

    // Clamp terminal velocity
    p.vy = Math.min(p.vy, 980);
  }

  // Axis-separated AABB collision resolution against platforms
  p.x += p.vx * clampedDt;
  p.x = Math.max(12, Math.min(planet.worldWidth - p.w - 12, p.x));

  for (const plat of planet.platforms) {
    if (rectsOverlap(p.x, p.y, p.w, p.h, plat.x, plat.y, plat.w, plat.h)) {
      if (p.vx > 0) {
        p.x = plat.x - p.w;
        p.vx = planet.isZeroG ? -p.vx * 0.35 : 0;
      } else if (p.vx < 0) {
        p.x = plat.x + plat.w;
        p.vx = planet.isZeroG ? -p.vx * 0.35 : 0;
      }
    }
  }

  p.y += p.vy * clampedDt;
  p.grounded = false;

  for (const plat of planet.platforms) {
    if (rectsOverlap(p.x, p.y, p.w, p.h, plat.x, plat.y, plat.w, plat.h)) {
      if (p.vy > 0) {
        p.y = plat.y - p.h;
        p.vy = planet.isZeroG ? -p.vy * 0.35 : 0;
        if (!planet.isZeroG) {
          p.grounded = true;
          p.lastSafeX = Math.max(plat.x + 12, Math.min(plat.x + plat.w - p.w - 12, p.x));
          p.lastSafeY = plat.y - p.h - 4;
        }
      } else if (p.vy < 0) {
        p.y = plat.y + plat.h;
        p.vy = planet.isZeroG ? -p.vy * 0.35 : 0;
      }
    }
  }

  // Zero-G safe vertical clamp
  if (planet.isZeroG) {
    p.y = Math.max(48, Math.min(WORLD_HEIGHT - 72 - p.h, p.y));
  }

  // Safe teleport back if Astro falls off a crater (zero frustration!)
  if (p.y > WORLD_HEIGHT + 90) {
    p.x = p.lastSafeX;
    p.y = p.lastSafeY - 12;
    p.vx = 0;
    p.vy = 0;
    p.hoverFuel = MAX_HOVER_FUEL;
    p.teleportTimer = 0.45;
    events.teleported = true;
    spawnParticles(state, p.x + p.w / 2, p.y + p.h / 2, 16, '#38e8ff', 170);
  }

  // Spring Pads
  for (const sp of state.springs) {
    if (rectsOverlap(p.x, p.y, p.w, p.h, sp.x, sp.y - 6, sp.w, sp.h + 10) && p.vy >= -40) {
      p.vy = -sp.power;
      p.grounded = false;
      p.hoverFuel = MAX_HOVER_FUEL;
      p.spinTimer = 0.4;
      sp.bounceAnim = 1;
      events.bounced = true;
      spawnParticles(state, sp.x + sp.w / 2, sp.y, 14, '#ffbc1f', 200, Math.PI, -Math.PI / 2);
    }
  }

  // Launch Cannons entry
  if (p.cannonCooldown <= 0) {
    for (const c of state.cannons) {
      const dist = Math.hypot(p.x + p.w / 2 - c.x, p.y + p.h / 2 - (c.y - 12));
      if (dist < 42) {
        p.inCannon = c;
        p.vx = 0;
        p.vy = 0;
        events.cannonEntered = true;
        spawnParticles(state, c.x, c.y - 16, 12, '#38e8ff', 130);
        break;
      }
    }
  }

  // Star Bolts collection
  for (const st of state.stars) {
    if (st.collected) continue;
    const dist = Math.hypot(p.x + p.w / 2 - st.x, p.y + p.h / 2 - st.y);
    if (dist < 32) {
      st.collected = true;
      state.starsCollected += 1;
      events.starCollected = true;
      spawnParticles(state, st.x, st.y, 10, '#ffbc1f', 150);
    }
  }

  // Stranded Science Bots rescue!
  for (const bot of state.bots) {
    if (bot.celebrateTimer > 0) bot.celebrateTimer = Math.max(0, bot.celebrateTimer - clampedDt);
    if (bot.rescuedThisRun) continue;
    const dist = Math.hypot(p.x + p.w / 2 - bot.x, p.y + p.h / 2 - (bot.y + 18));
    if (dist < 46) {
      bot.rescued = true;
      bot.rescuedThisRun = true;
      bot.celebrateTimer = 1.4;
      p.spinTimer = 0.65;
      events.botRescued = bot;
      spawnParticles(state, bot.x, bot.y + 10, 22, '#38e8ff', 220);
      spawnParticles(state, bot.x, bot.y + 10, 14, '#ffbc1f', 180);
    }
  }

  // Rocket Pad check (all 3 bots rescued -> launch Science Quiz Gate!)
  const rx = planet.rocket.x;
  const ry = planet.rocket.y;
  const distToRocket = Math.hypot(p.x + p.w / 2 - rx, p.y + p.h / 2 - (ry - 48));
  if (distToRocket < 64 && !state.rocketTriggered) {
    const allRescued = state.bots.every((b) => b.rescuedThisRun);
    if (allRescued) {
      state.rocketTriggered = true;
      events.rocketReached = true;
    } else {
      events.rocketLockedHint = true;
    }
  }

  updateCamera(state, viewportWidth, clampedDt);
  return events;
}

function updateCamera(state, viewportWidth, dt) {
  const { planet, player: p } = state;
  const lookAhead = p.inCannon ? 180 : p.facing * 90;
  const targetX = p.x + p.w / 2 + lookAhead - viewportWidth * 0.42;
  const maxCam = Math.max(0, planet.worldWidth - viewportWidth);
  const clampedTarget = Math.max(0, Math.min(maxCam, targetX));
  state.cameraX += (clampedTarget - state.cameraX) * Math.min(1, dt * 6.5);
}
