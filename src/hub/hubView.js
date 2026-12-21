/**
 * Mothership Portal Hub + Interactive Astro Mascot Stage + Rescued Crew Gallery
 */
import { PORTALS, getAllCollectibleBots } from '../core/portalRegistry.js';
import { loadProgress, getTotalStars, resetAllProgress } from '../core/storage.js';
import { sound } from '../core/audio.js';

function drawMiniAstro(ctx, x, y, scale, t, spinBoost = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (spinBoost > 0) {
    ctx.rotate(spinBoost * Math.PI * 2);
  }

  // Twin laser-hover beams under feet
  const beamFlicker = 0.78 + Math.sin(t * 14) * 0.22;
  for (const footX of [-11, 11]) {
    const grad = ctx.createLinearGradient(footX, 26, footX, 66);
    grad.addColorStop(0, `rgba(48, 224, 255, ${0.95 * beamFlicker})`);
    grad.addColorStop(0.6, `rgba(14, 148, 255, ${0.42 * beamFlicker})`);
    grad.addColorStop(1, 'rgba(14, 148, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(footX - 5, 25);
    ctx.lineTo(footX + 5, 25);
    ctx.lineTo(footX + 9, 64);
    ctx.lineTo(footX - 9, 64);
    ctx.closePath();
    ctx.fill();
  }

  // Tiny blue cape fluttering behind
  const capeWave = Math.sin(t * 7) * 4;
  ctx.fillStyle = '#0b74e8';
  ctx.beginPath();
  ctx.moveTo(-14, -4);
  ctx.quadraticCurveTo(-28, 12 + capeWave, -22, 24 + capeWave * 0.5);
  ctx.lineTo(-4, 16);
  ctx.closePath();
  ctx.fill();

  // Legs
  ctx.fillStyle = '#0b74e8';
  ctx.beginPath();
  ctx.roundRect(-16, 15, 10, 12, 5);
  ctx.roundRect(6, 15, 10, 12, 5);
  ctx.fill();

  // Feet (ceramic white with blue sole)
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(-18, 22, 13, 8, 4);
  ctx.roundRect(5, 22, 13, 8, 4);
  ctx.fill();

  // Torso (ceramic white + cobalt chest strip)
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(-17, -6, 34, 24, 10);
  ctx.fill();
  ctx.fillStyle = '#0b74e8';
  ctx.beginPath();
  ctx.roundRect(-12, 0, 24, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#38e8ff';
  ctx.beginPath();
  ctx.arc(0, 5, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Waving right arm + left arm
  const waveAngle = -0.7 + Math.sin(t * 6.5) * 0.42;
  ctx.save();
  ctx.translate(16, 0);
  ctx.rotate(waveAngle);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(0, -4, 15, 8, 4);
  ctx.fill();
  ctx.fillStyle = '#0b74e8';
  ctx.beginPath();
  ctx.arc(14, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(-16, 2);
  ctx.rotate(0.45);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(-14, -4, 14, 8, 4);
  ctx.fill();
  ctx.restore();

  // Antenna with glowing tip
  const antSwing = Math.sin(t * 5) * 3;
  ctx.strokeStyle = '#d9e8fa';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.quadraticCurveTo(antSwing, -44, antSwing * 1.4, -48);
  ctx.stroke();
  ctx.fillStyle = '#38e8ff';
  ctx.beginPath();
  ctx.arc(antSwing * 1.4, -49, 4.2, 0, Math.PI * 2);
  ctx.fill();

  // Head (glossy white helmet)
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(-24, -36, 48, 33, 15);
  ctx.fill();

  // Ear pods (cobalt blue)
  ctx.fillStyle = '#0b74e8';
  ctx.beginPath();
  ctx.roundRect(-28, -26, 6, 14, 3);
  ctx.roundRect(22, -26, 6, 14, 3);
  ctx.fill();

  // Dark visor face screen
  ctx.fillStyle = '#0a192f';
  ctx.beginPath();
  ctx.roundRect(-19, -30, 38, 22, 10);
  ctx.fill();

  // Happy blinking cyan LED eyes
  const blinkCycle = t % 3.6;
  const isBlinking = blinkCycle > 3.45;
  ctx.fillStyle = '#38e8ff';
  ctx.strokeStyle = '#38e8ff';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';

  if (isBlinking) {
    for (const ex of [-8, 8]) {
      ctx.beginPath();
      ctx.moveTo(ex - 4, -19);
      ctx.lineTo(ex + 4, -19);
      ctx.stroke();
    }
  } else {
    // Joyful curved happy eyes
    for (const ex of [-8, 8]) {
      ctx.beginPath();
      ctx.arc(ex, -17, 5, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    }
  }

  // Gloss highlight on helmet top
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.beginPath();
  ctx.ellipse(-8, -32, 9, 2.5, -0.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function mountHubView(container, { onOpenPortal }) {
  let rafId = null;
  let spinBoost = 0;
  let selectedBotId = null;
  let crewModalOpen = false;

  const progress = loadProgress();
  const allBots = getAllCollectibleBots();
  const rescuedCount = progress.rescuedBots.length;
  const totalStars = getTotalStars(progress);

  function render() {
    const currentProgress = loadProgress();
    const rescuedSet = new Set(currentProgress.rescuedBots);
    const currentRescued = currentProgress.rescuedBots.length;
    const currentStars = getTotalStars(currentProgress);
    const activePortalCount = PORTALS.filter((p) => p.unlocked).length;
    const lockedPortalCount = PORTALS.length - activePortalCount;

    container.innerHTML = `
      <main class="hub-shell">
        <header class="hub-topbar">
          <div class="hub-brand">
            <div class="hub-logo-badge" aria-hidden="true">
              <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
                <rect x="4" y="6" width="28" height="22" rx="10" fill="#0B74E8"/>
                <rect x="8" y="10" width="20" height="14" rx="6" fill="#0A192F"/>
                <circle cx="14" cy="17" r="2.7" fill="#38E8FF"/>
                <circle cx="22" cy="17" r="2.7" fill="#38E8FF"/>
                <circle cx="18" cy="3" r="2.5" fill="#38E8FF"/>
              </svg>
            </div>
            <div class="hub-title-wrap">
              <h1>Astro Science Galaxy</h1>
              <p class="hub-subtitle">Mothership Portal Deck</p>
            </div>
          </div>

          <div class="hub-actions">
            <span class="stat-chip" title="Rescued Science Bots">🤖 ${currentRescued} / ${allBots.length} Bots</span>
            <span class="stat-chip" title="Collected Star Bolts">⭐ ${currentStars} Stars</span>
            <button id="btn-open-crew" class="btn btn-white btn-sm" type="button">Crew Deck</button>
            <button id="btn-hub-mute" class="btn btn-white btn-icon" type="button" aria-label="Toggle Sound" title="Toggle Sound">
              ${sound.isMuted() ? '🔇' : '🔊'}
            </button>
          </div>
        </header>

        <section class="hub-hero" aria-label="Welcome Mission">
          <div class="hub-hero-copy">
            <h2>Ready to Explore Science Across the Galaxy?</h2>
            <p>
              Step into a glowing Science Portal to test real planetary gravity, wire up circuits &amp; magnets,
              and rescue stranded Science Bots across the solar system!
            </p>
            <div class="hub-hero-cta">
              <button id="btn-hero-play" class="btn btn-primary" type="button">
                🚀 Portal 1: Gravity Hopper
              </button>
              <button id="btn-hero-portal2" class="btn btn-gold" type="button">
                ⚡ Portal 2: Circuit Rescue
              </button>
            </div>
          </div>
          <div class="hub-mascot-stage" title="Tap Astro for a flip!">
            <canvas id="hub-mascot-canvas" class="hub-mascot-canvas"></canvas>
          </div>
        </section>

        <section aria-label="Science Portals">
          <div class="section-header">
            <h2>Science Portals</h2>
            <span>${activePortalCount} Active Portals • ${lockedPortalCount} More Portals Ready to Build</span>
          </div>

          <div class="portal-grid">
            ${PORTALS.map((portal) => {
              const botsFound = allBots.filter(
                (b) => b.portalId === portal.id && rescuedSet.has(b.id)
              ).length;
              return `
                <article class="portal-card ${portal.unlocked ? 'unlocked' : 'locked'}">
                  <div class="portal-card-top">
                    <div class="portal-emblem" style="background: ${portal.emblemBg};" aria-hidden="true">
                      ${portal.icon}
                    </div>
                    <div class="portal-meta">
                      <div class="portal-topic">Portal ${portal.number} • ${portal.topic}</div>
                      <h3>${portal.title}</h3>
                    </div>
                  </div>
                  <p class="portal-desc">${portal.description}</p>
                  <div class="portal-footer">
                    ${
                      portal.unlocked
                        ? `
                          <span class="portal-progress-text">🤖 ${botsFound} / ${portal.totalBots} Rescued</span>
                          <button class="btn btn-primary btn-sm" data-portal-id="${portal.id}" id="btn-enter-${portal.id}" type="button">
                            Enter Portal →
                          </button>
                        `
                        : `
                          <span class="portal-status-tag">🔒 Coming Next</span>
                        `
                    }
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        </section>
      </main>
      <div id="crew-modal-root"></div>
    `;

    bindEvents();
    startMascotLoop();
    if (crewModalOpen) renderCrewModal();
  }

  function renderCrewModal() {
    const root = container.querySelector('#crew-modal-root');
    if (!root) return;

    if (!crewModalOpen) {
      root.innerHTML = '';
      return;
    }

    const currentProgress = loadProgress();
    const rescuedSet = new Set(currentProgress.rescuedBots);
    const activeBot = allBots.find((b) => b.id === selectedBotId && rescuedSet.has(b.id)) || null;

    root.innerHTML = `
      <div class="modal-backdrop" id="crew-backdrop" role="dialog" aria-modal="true" aria-labelledby="crew-modal-title">
        <div class="modal-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
            <div>
              <h2 id="crew-modal-title">Mothership Crew Deck</h2>
              <p style="color:var(--text-muted);font-weight:700;font-size:0.92rem;margin-top:4px;">
                Tap any rescued Science Bot to read their discovery!
              </p>
            </div>
            <button id="btn-close-crew" class="btn btn-white btn-icon" type="button" aria-label="Close Crew Deck">✕</button>
          </div>

          ${
            activeBot
              ? `
                <div class="crew-fact-banner">
                  <strong>${activeBot.badge} ${activeBot.name} (${activeBot.planetName})</strong>
                  <p style="margin-top:4px;">${activeBot.fact}</p>
                </div>
              `
              : `
                <div class="crew-fact-banner">
                  <strong>${rescuedSet.size === 0 ? 'No Bots Rescued Yet!' : 'Tap a Rescued Bot Below!'}</strong>
                  <p style="margin-top:4px;">
                    ${
                      rescuedSet.size === 0
                        ? 'Jump into Portal 1: Astro Gravity Hopper to rescue your first stranded Science Bot!'
                        : `You have rescued ${rescuedSet.size} of ${allBots.length} Gravity Galaxy bots so far.`
                    }
                  </p>
                </div>
              `
          }

          <div class="crew-grid">
            ${allBots
              .map((bot) => {
                const rescued = rescuedSet.has(bot.id);
                return `
                  <button
                    type="button"
                    class="crew-bot-card ${rescued ? 'rescued' : 'missing'}"
                    data-bot-id="${bot.id}"
                    ${rescued ? '' : 'disabled'}
                  >
                    <div class="crew-bot-avatar">${rescued ? bot.badge : '❓'}</div>
                    <div class="crew-bot-name">${rescued ? bot.name : 'Stranded Bot'}</div>
                    <div class="crew-bot-world">${bot.planetName}</div>
                  </button>
                `;
              })
              .join('')}
          </div>

          <div class="quiz-footer-actions" style="justify-content:space-between;">
            <button id="btn-reset-save" class="btn btn-white btn-sm" type="button">Reset Progress</button>
            <button id="btn-done-crew" class="btn btn-primary btn-sm" type="button">Back to Hub</button>
          </div>
        </div>
      </div>
    `;

    root.querySelector('#btn-close-crew')?.addEventListener('click', () => {
      sound.playClick();
      crewModalOpen = false;
      renderCrewModal();
    });
    root.querySelector('#btn-done-crew')?.addEventListener('click', () => {
      sound.playClick();
      crewModalOpen = false;
      renderCrewModal();
    });
    root.querySelector('#crew-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'crew-backdrop') {
        crewModalOpen = false;
        renderCrewModal();
      }
    });
    root.querySelectorAll('.crew-bot-card.rescued').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playStar();
        selectedBotId = btn.dataset.botId;
        renderCrewModal();
      });
    });
    root.querySelector('#btn-reset-save')?.addEventListener('click', () => {
      if (window.confirm('Reset all rescued bots and unlocked planets to start fresh?')) {
        resetAllProgress();
        selectedBotId = null;
        crewModalOpen = false;
        render();
      }
    });
  }

  function bindEvents() {
    container.querySelector('#btn-hero-play')?.addEventListener('click', () => {
      sound.playClick();
      onOpenPortal('gravity-hopper');
    });
    container.querySelector('#btn-open-crew')?.addEventListener('click', () => {
      sound.playClick();
      crewModalOpen = true;
      renderCrewModal();
    });
    container.querySelector('#btn-hero-portal2')?.addEventListener('click', () => {
      sound.playClick();
      onOpenPortal('spark-circuit');
    });
    container.querySelector('#btn-hub-mute')?.addEventListener('click', () => {
      sound.toggleMute();
      const btn = container.querySelector('#btn-hub-mute');
      if (btn) btn.textContent = sound.isMuted() ? '🔇' : '🔊';
    });
    container.querySelectorAll('[data-portal-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playClick();
        onOpenPortal(btn.dataset.portalId);
      });
    });

    const mascotCanvas = container.querySelector('#hub-mascot-canvas');
    mascotCanvas?.addEventListener('click', () => {
      sound.playJump(0.3);
      spinBoost = 1;
    });
  }

  function startMascotLoop() {
    if (rafId) cancelAnimationFrame(rafId);
    const canvas = container.querySelector('#hub-mascot-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const stars = Array.from({ length: 34 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41) % 100) / 100,
      r: 1.1 + (i % 3) * 0.85,
      phase: i * 0.9,
    }));

    const startTime = performance.now();

    function frame(now) {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(100, Math.floor(rect.width));
      const h = Math.max(100, Math.floor(rect.height));

      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      const t = (now - startTime) / 1000;

      // Sky gradient
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 16, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      bg.addColorStop(0, '#1c63b8');
      bg.addColorStop(1, '#0b2247');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Twinkling stars
      for (const s of stars) {
        const alpha = 0.45 + 0.55 * Math.sin(t * 2.5 + s.phase);
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft decorative ringed planet in corner
      ctx.save();
      ctx.translate(w * 0.82, h * 0.28);
      ctx.fillStyle = '#ffbe3d';
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 238, 179, 0.78)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(0, 2, 36, 9, -0.25, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Orbiting mini rescued bots indicator dots
      const orbitCount = Math.min(rescuedCount, 6);
      for (let i = 0; i < orbitCount; i++) {
        const angle = t * 1.1 + (i * Math.PI * 2) / orbitCount;
        const ox = w * 0.5 + Math.cos(angle) * 86;
        const oy = h * 0.52 + Math.sin(angle) * 32;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ox, oy, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0b74e8';
        ctx.beginPath();
        ctx.arc(ox, oy, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Glowing portal platform ring under Astro
      ctx.fillStyle = 'rgba(56, 232, 255, 0.22)';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.84, 58, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8f4ff';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.84, 44, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      if (spinBoost > 0) {
        spinBoost = Math.max(0, spinBoost - 0.032);
      }

      const bobY = Math.sin(t * 2.8) * 7;
      drawMiniAstro(ctx, w * 0.5, h * 0.46 + bobY, 1.38, t, spinBoost);

      ctx.restore();
      rafId = requestAnimationFrame(frame);
    }

    rafId = requestAnimationFrame(frame);
  }

  render();

  return {
    unmount() {
      if (rafId) cancelAnimationFrame(rafId);
      container.innerHTML = '';
    },
  };
}
