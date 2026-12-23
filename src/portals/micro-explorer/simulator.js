/**
 * Real-Time Microscopic Submarine Simulation for Portal 6: Micro-Bot Explorer.
 * Supports smooth click/tap/drag pointer steering AND WASD/Arrow keyboard steering!
 */

export function createMicroState(mission) {
  const items = [];
  let idCounter = 1;

  // Deterministic well-spaced positions avoiding the delivery hub
  for (const spec of mission.spawnSpec) {
    for (let i = 0; i < spec.count; i++) {
      let x = 0.14 + ((idCounter * 0.23) % 0.72);
      let y = 0.16 + ((idCounter * 0.37) % 0.68);
      // Keep items cleanly away from center/right delivery hub at spawn
      if (mission.deliveryZone) {
        const d = Math.hypot(x - mission.deliveryZone.x, y - mission.deliveryZone.y);
        if (d < 0.2) {
          x = x < 0.5 ? 0.18 : 0.22;
          y = i % 2 === 0 ? 0.22 : 0.78;
        }
      }
      const angle = idCounter * 1.7;
      const spd = spec.speed || 0.035;
      items.push({
        id: idCounter++,
        kind: spec.kind,
        icon: spec.icon,
        label: spec.label,
        color: spec.color,
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        collected: false,
        delivered: false,
      });
    }
  }

  const progressByKind = {};
  for (const obj of mission.objectives) {
    progressByKind[obj.kind] = 0;
  }

  return {
    mission,
    time: 0,
    sub: {
      x: 0.14,
      y: 0.5,
      vx: 0,
      vy: 0,
      facing: 1,
      carrying: [], // items picked up awaiting delivery
      pulseTimer: 0,
    },
    pointerTarget: null, // { x, y } in normalized 0..1 coords
    keys: { left: false, right: false, up: false, down: false },
    items,
    progressByKind,
    particles: [],
    completed: false,
    dockHighlight: {
      icon: mission.icon,
      title: `${mission.name} — ${mission.conceptTag}`,
      message: mission.missionHint,
    },
  };
}

export function spawnMicroBurst(state, x, y, color, count = 10) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
    const sp = 0.08 + Math.random() * 0.14;
    state.particles.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: 0.45 + Math.random() * 0.25,
      maxLife: 0.7,
      size: 3 + Math.random() * 3.5,
      color,
    });
  }
}

export function stepMicroSimulation(state, dt) {
  const clamped = Math.min(dt, 0.05);
  state.time += clamped;

  const events = {
    pickedUp: null,
    zappedGerm: false,
    deliveredCount: 0,
    justCompleted: false,
  };

  const { sub, mission } = state;
  if (sub.pulseTimer > 0) sub.pulseTimer = Math.max(0, sub.pulseTimer - clamped);

  // 1. Steer Micro-Astro Submarine (Keyboard OR Click/Drag Pointer!)
  const kdx = (state.keys.right ? 1 : 0) - (state.keys.left ? 1 : 0);
  const kdy = (state.keys.down ? 1 : 0) - (state.keys.up ? 1 : 0);

  if (kdx !== 0 || kdy !== 0) {
    state.pointerTarget = null;
    const mag = Math.hypot(kdx, kdy) || 1;
    sub.vx = (kdx / mag) * 0.34;
    sub.vy = (kdy / mag) * 0.44;
  } else if (state.pointerTarget) {
    const dx = state.pointerTarget.x - sub.x;
    const dy = state.pointerTarget.y - sub.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 0.015) {
      const speed = Math.min(0.45, dist * 3.4);
      sub.vx = (dx / dist) * speed;
      sub.vy = (dy / dist) * speed;
    } else {
      sub.vx *= 0.8;
      sub.vy *= 0.8;
    }
  } else {
    sub.vx *= Math.pow(0.08, clamped);
    sub.vy *= Math.pow(0.08, clamped);
  }

  sub.x = Math.max(0.05, Math.min(0.95, sub.x + sub.vx * clamped));
  sub.y = Math.max(0.08, Math.min(0.92, sub.y + sub.vy * clamped));
  if (Math.abs(sub.vx) > 0.02) sub.facing = sub.vx > 0 ? 1 : -1;

  // Tiny propeller bubbles
  if (Math.hypot(sub.vx, sub.vy) > 0.06 && Math.random() < 0.4) {
    state.particles.push({
      x: sub.x - sub.facing * 0.032,
      y: sub.y + (Math.random() - 0.5) * 0.02,
      vx: -sub.facing * 0.05,
      vy: -0.04,
      life: 0.4,
      maxLife: 0.4,
      size: 2.5 + Math.random() * 2,
      color: 'rgba(214, 246, 255, 0.85)',
    });
  }

  // 2. Float items gently & check submarine pickup/zap collisions
  const objByKind = Object.fromEntries(mission.objectives.map((o) => [o.kind, o]));

  for (const item of state.items) {
    if (item.collected || item.delivered) continue;

    item.x += item.vx * clamped;
    item.y += item.vy * clamped;
    if (item.x < 0.07 || item.x > 0.93) item.vx *= -1;
    if (item.y < 0.1 || item.y > 0.9) item.vy *= -1;
    item.x = Math.max(0.07, Math.min(0.93, item.x));
    item.y = Math.max(0.1, Math.min(0.9, item.y));

    const dist = Math.hypot((sub.x - item.x) * 1.4, sub.y - item.y);
    if (dist < 0.095) {
      const obj = objByKind[item.kind];
      item.collected = true;
      sub.pulseTimer = 0.35;
      spawnMicroBurst(state, item.x, item.y, item.color, 12);

      if (obj && !obj.needsDelivery) {
        item.delivered = true;
        state.progressByKind[item.kind] = (state.progressByKind[item.kind] || 0) + 1;
        events.zappedGerm = true;
      } else {
        sub.carrying.push(item);
        events.pickedUp = item;
      }
    }
  }

  // 3. Check Delivery Zone drop-off (for Oxygen, Nerve Sparks, Photosynthesis, DNA/ATP!)
  if (mission.deliveryZone && sub.carrying.length > 0) {
    const dz = mission.deliveryZone;
    const dist = Math.hypot((sub.x - dz.x) * 1.3, sub.y - dz.y);
    if (dist < dz.r + 0.045) {
      for (const item of sub.carrying) {
        item.delivered = true;
        state.progressByKind[item.kind] = (state.progressByKind[item.kind] || 0) + 1;
        events.deliveredCount += 1;
      }
      sub.carrying = [];
      sub.pulseTimer = 0.5;
      spawnMicroBurst(state, dz.x, dz.y, '#00d4aa', 18);
    }
  }

  // 4. Update particles
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.x += pt.vx * clamped;
    pt.y += pt.vy * clamped;
    pt.life -= clamped;
    if (pt.life <= 0) state.particles.splice(i, 1);
  }

  // 5. Check mission completion!
  if (!state.completed) {
    const allDone = mission.objectives.every(
      (obj) => (state.progressByKind[obj.kind] || 0) >= obj.target
    );
    if (allDone) {
      state.completed = true;
      events.justCompleted = true;
    }
  }

  return events;
}
