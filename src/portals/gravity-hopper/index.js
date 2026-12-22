/**
 * Portal 1: Astro Gravity Hopper — Planet Map, Play Loop, Launch Cannon Aim UI,
 * Touch Controls, and Rocket Fuel Science Quiz Gates.
 */
import { PLANETS } from './planets.js';
import {
  WORLD_HEIGHT,
  createLevelState,
  stepLevel,
  launchFromCannon,
  exitCannon,
} from './physics.js';
import { renderGame } from './renderer.js';
import { InputController, isTouchDevice } from '../../core/input.js';
import {
  loadProgress,
  recordBotRescued,
  recordPlanetCompleted,
  setTouchControlsPref,
} from '../../core/storage.js';
import { sound } from '../../core/audio.js';

export function mountGravityHopper(container, { onExitToHub }) {
  const input = new InputController();
  let mode = 'map'; // 'map' | 'play'
  let activePlanet = null;
  let levelState = null;
  let rafId = null;
  let lastTs = 0;
  let toastTimeout = null;
  let lockedHintCooldown = 0;
  let quizState = null; // null | { qIndex, answeredCorrect, feedback, feedbackType, completed }
  let draggingCannon = false;
  const onWindowPointerUp = () => {
    draggingCannon = false;
  };

  function shouldShowTouch() {
    const pref = loadProgress().showTouchControls;
    return pref === null ? isTouchDevice() : Boolean(pref);
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    input.detach();
    window.removeEventListener('pointerup', onWindowPointerUp);
    draggingCannon = false;
    if (toastTimeout) {
      clearTimeout(toastTimeout);
      toastTimeout = null;
    }
  }

  /* ===================== PLANET SELECTION MAP ===================== */
  function renderPlanetMap() {
    stopLoop();
    mode = 'map';
    quizState = null;
    const progress = loadProgress();
    const rescuedSet = new Set(progress.rescuedBots);

    container.innerHTML = `
      <div class="portal-shell">
        <main class="planet-map-shell">
          <header class="planet-map-header">
            <div class="planet-map-title">
              <h1>🚀 Portal 1: Astro Gravity Hopper</h1>
              <p>Rescue all 3 Science Bots on each world and pass the Rocket Fuel Quiz to unlock the next planet!</p>
            </div>
            <div class="hub-actions">
              <button id="btn-back-hub" class="btn btn-white btn-sm" type="button">← Mothership Hub</button>
              <button id="btn-map-mute" class="btn btn-white btn-icon" type="button" aria-label="Toggle Sound">
                ${sound.isMuted() ? '🔇' : '🔊'}
              </button>
            </div>
          </header>

          <div id="planet-map-notice"></div>

          <section class="planet-cards" aria-label="Gravity Galaxy Worlds">
            ${PLANETS.map((planet) => {
              const unlocked = planet.index < progress.unlockedPlanetCount;
              const completed = progress.completedPlanets.includes(planet.id);
              const botsFound = planet.bots.filter((b) => rescuedSet.has(b.id)).length;
              const bestStars = progress.planetStars[planet.id] || 0;

              return `
                <article
                  class="planet-card ${unlocked ? 'unlocked' : 'locked'}"
                  data-card-planet-id="${planet.id}"
                  ${unlocked ? '' : 'tabindex="0" role="button"'}
                  aria-label="${planet.name}${unlocked ? '' : ' (Locked)'}"
                >
                  <div class="planet-card-head">
                    <div class="planet-orb" style="background:${planet.orbGradient};" aria-hidden="true">
                      ${planet.icon}
                    </div>
                    <div>
                      <span class="planet-gravity-pill">${planet.realGravityLabel}</span>
                      <h3>${planet.index + 1}. ${planet.name}</h3>
                      <p style="font-size:0.86rem;color:var(--text-muted);font-weight:700;">${planet.subtitle}</p>
                    </div>
                  </div>

                  <div class="planet-stats-row">
                    <span>🤖 ${botsFound} / ${planet.bots.length} Bots</span>
                    <span>⭐ ${bestStars} / ${planet.stars.length}</span>
                    <span>⚖️ ${planet.weightOnPlanetLbs} lbs</span>
                  </div>

                  <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:4px;">
                    ${
                      unlocked
                        ? `
                          <span style="font-size:0.84rem;font-weight:800;color:${completed ? 'var(--astro-mint-deep)' : 'var(--astro-blue)'};">
                            ${completed ? '✅ Rocket Fueled!' : '🌟 Ready to Explore'}
                          </span>
                          <button
                            id="btn-play-${planet.id}"
                            class="btn ${completed ? 'btn-mint' : 'btn-primary'} btn-sm"
                            data-planet-id="${planet.id}"
                            type="button"
                          >
                            ${completed ? 'Play Again' : 'Land Here →'}
                          </button>
                        `
                        : `
                          <span class="portal-status-tag">🔒 Pass ${PLANETS[planet.index - 1].name} Quiz to Unlock</span>
                        `
                    }
                  </div>
                </article>
              `;
            }).join('')}
          </section>
        </main>
      </div>
    `;

    const showMapNotice = (msg) => {
      const slot = container.querySelector('#planet-map-notice');
      if (!slot) return;
      slot.innerHTML = `
        <div class="hub-notice-banner" role="status" aria-live="polite">
          <span>${msg}</span>
          <button id="btn-dismiss-pmap-notice" class="btn btn-white btn-sm" type="button">Got it</button>
        </div>
      `;
      slot.querySelector('#btn-dismiss-pmap-notice')?.addEventListener('click', () => {
        slot.innerHTML = '';
      });
    };

    container.querySelector('#btn-back-hub')?.addEventListener('click', () => {
      sound.playClick();
      onExitToHub();
    });
    container.querySelector('#btn-map-mute')?.addEventListener('click', () => {
      sound.toggleMute();
      const btn = container.querySelector('#btn-map-mute');
      if (btn) btn.textContent = sound.isMuted() ? '🔇' : '🔊';
    });
    container.querySelectorAll('[data-card-planet-id]').forEach((card) => {
      const activate = () => {
        const planet = PLANETS.find((p) => p.id === card.dataset.cardPlanetId);
        if (!planet) return;
        const unlocked = planet.index < progress.unlockedPlanetCount;
        if (unlocked) {
          sound.playClick();
          startPlanet(planet);
        } else {
          sound.playQuizHint();
          showMapNotice(`🔒 Pass ${PLANETS[planet.index - 1].name}'s Rocket Quiz first to unlock ${planet.icon} ${planet.name}!`);
        }
      };
      card.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        activate();
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate();
        }
      });
    });
    container.querySelectorAll('[data-planet-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playClick();
        const planet = PLANETS.find((p) => p.id === btn.dataset.planetId);
        if (planet) startPlanet(planet);
      });
    });
  }

  /* ===================== ACTIVE PLANET PLAY STAGE ===================== */
  function startPlanet(planet) {
    stopLoop();
    mode = 'play';
    activePlanet = planet;
    quizState = null;
    lockedHintCooldown = 0;

    // Each run lets you rescue all 3 bots fresh on the planet to fuel the rocket,
    // while permanently saving newly rescued bots to your Mothership Crew Deck!
    levelState = createLevelState(planet, []);
    input.attach();

    const showTouch = shouldShowTouch();

    container.innerHTML = `
      <div class="game-stage-shell">
        <header class="game-hud">
          <div class="hud-group">
            <button id="btn-stage-map" class="btn btn-white btn-sm" type="button">← Planets</button>
            <div class="hud-pill" aria-label="Current Planet and Gravity">
              <span>${planet.icon} ${planet.name}</span>
              <span class="gravity-meter-wrap">
                <span style="color:var(--astro-blue);">${planet.realGravityLabel}</span>
                <span class="gravity-bar-track" aria-hidden="true">
                  <span class="gravity-bar-fill" style="width:${planet.gravityBarPct}%;"></span>
                </span>
              </span>
              <span class="gravity-weight-note">• Astro feels like ${planet.weightOnPlanetLbs} lbs</span>
            </div>
          </div>

          <div class="hud-group">
            <div id="hud-bots" class="hud-pill">🤖 0 / ${planet.bots.length}</div>
            <div id="hud-stars" class="hud-pill">⭐ 0</div>
            <button id="btn-toggle-touch" class="btn btn-white btn-sm" type="button" aria-pressed="${showTouch}" title="Show or hide on-screen touch pad">
              ${showTouch ? '📱 Pad: On' : '📱 Pad: Off'}
            </button>
            <button id="btn-stage-reset" class="btn btn-white btn-sm" type="button" title="Restart Planet (R)">↻ Reset</button>
            <button id="btn-stage-mute" class="btn btn-white btn-icon" type="button" aria-label="Toggle Sound">
              ${sound.isMuted() ? '🔇' : '🔊'}
            </button>
          </div>
        </header>

        <div class="canvas-wrap" id="canvas-wrap">
          <canvas id="game-canvas" class="game-canvas"></canvas>
          <div id="toast-root"></div>
          <div id="cannon-banner-root"></div>

          <div id="touch-controls" class="touch-controls ${showTouch ? '' : 'hidden'}" aria-label="Touch Controls">
            <div class="touch-cluster">
              <button class="touch-btn" data-touch="left" type="button" aria-label="Move Left">◀</button>
              <button class="touch-btn" data-touch="right" type="button" aria-label="Move Right">▶</button>
            </div>
            <div class="touch-cluster">
              ${
                planet.isZeroG
                  ? `
                    <div class="touch-pad-vertical">
                      <button class="touch-btn" data-touch="up" type="button" aria-label="Thruster Up">▲</button>
                      <button class="touch-btn" data-touch="down" type="button" aria-label="Thruster Down">▼</button>
                    </div>
                  `
                  : `
                    <button class="touch-btn touch-btn-jump" data-touch="jump" type="button" aria-label="Jump and Hover">
                      <span style="font-size:1.35rem;line-height:1;">▲</span>
                      <span>HOVER</span>
                    </button>
                  `
              }
            </div>
          </div>
        </div>

        <footer class="controls-bar">
          ${
            planet.isZeroG
              ? `
                <span><span class="kbd">WASD / Arrows</span> Fire Zero-G Thrusters</span>
                <span><span class="kbd">Space</span> Launch Cannon</span>
                <span><span class="kbd">R</span> Restart</span>
              `
              : `
                <span><span class="kbd">← → / A D</span> Move</span>
                <span><span class="kbd">Space / ↑ / W</span> Jump &amp; Hold for Laser-Hover Boots</span>
                <span><span class="kbd">In Cannon</span> Aim with Arrows or Drag, then Space to Launch!</span>
              `
          }
        </footer>
        <div id="quiz-modal-root"></div>
      </div>
    `;

    bindStageEvents();
    showFactToast(
      planet.icon,
      `Welcome to ${planet.name}! (${planet.realGravityLabel})`,
      planet.isZeroG
        ? 'You are weightless! Use thrusters to glide and watch the straight-line Zero-G cannon!'
        : `Astro weighs ${planet.weightOnPlanetLbs} lbs here (60 lbs on Earth). Rescue all 3 bots to fuel the Rocket!`
    );

    lastTs = performance.now();
    rafId = requestAnimationFrame(gameLoop);
  }

  function syncTouchControlsVisibility() {
    const pad = container.querySelector('#touch-controls');
    if (!pad) return;
    const hide = !shouldShowTouch() || Boolean(levelState && levelState.player.inCannon);
    pad.classList.toggle('hidden', hide);
  }

  function bindStageEvents() {
    container.querySelector('#btn-stage-map')?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      sound.playClick();
      renderPlanetMap();
    });
    container.querySelector('#btn-stage-reset')?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      sound.playTeleport();
      startPlanet(activePlanet);
    });
    container.querySelector('#btn-stage-mute')?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      sound.toggleMute();
      const btn = container.querySelector('#btn-stage-mute');
      if (btn) btn.textContent = sound.isMuted() ? '🔇' : '🔊';
    });
    container.querySelector('#btn-toggle-touch')?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      sound.playClick();
      const next = !shouldShowTouch();
      setTouchControlsPref(next);
      syncTouchControlsVisibility();
      const btn = container.querySelector('#btn-toggle-touch');
      if (btn) {
        btn.textContent = next ? '📱 Pad: On' : '📱 Pad: Off';
        btn.setAttribute('aria-pressed', String(next));
      }
    });

    // Multi-touch safe pointer bindings for touch buttons
    container.querySelectorAll('[data-touch]').forEach((btn) => {
      const action = btn.dataset.touch;
      const press = (e) => {
        e.preventDefault();
        btn.classList.add('active');
        input.setTouchAction(action, true);
      };
      const release = (e) => {
        e.preventDefault();
        btn.classList.remove('active');
        input.setTouchAction(action, false);
      };
      btn.addEventListener('pointerdown', press);
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
      btn.addEventListener('pointerleave', release);
    });

    // Direct drag-to-aim on canvas when Astro is inside a Launch Cannon!
    const canvas = container.querySelector('#game-canvas');
    if (canvas) {
      const aimFromPointer = (clientX, clientY) => {
        if (!levelState || !levelState.player.inCannon) return;
        const rect = canvas.getBoundingClientRect();
        const scale = rect.height / WORLD_HEIGHT;
        const worldX = (clientX - rect.left) / scale + levelState.cameraX;
        const worldY = (clientY - rect.top) / scale;
        const c = levelState.player.inCannon;
        const dx = worldX - c.x;
        const dy = (c.y - 16) - worldY;
        if (dx > 8) {
          const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
          c.angle = Math.max(c.minAngle, Math.min(c.maxAngle, deg));
          const dist = Math.hypot(dx, dy);
          const ratio = Math.max(0, Math.min(1, (dist - 60) / 280));
          c.speed = c.minSpeed + ratio * (c.maxSpeed - c.minSpeed);
          updateCannonBanner();
        }
      };

      canvas.addEventListener('pointerdown', (e) => {
        if (levelState && levelState.player.inCannon) {
          draggingCannon = true;
          aimFromPointer(e.clientX, e.clientY);
        }
      });
      canvas.addEventListener('pointermove', (e) => {
        if (draggingCannon) aimFromPointer(e.clientX, e.clientY);
      });
      window.addEventListener('pointerup', onWindowPointerUp);
    }
  }

  function showFactToast(icon, title, message) {
    const root = container.querySelector('#toast-root');
    if (!root) return;
    if (toastTimeout) clearTimeout(toastTimeout);

    root.innerHTML = `
      <div class="fact-toast" role="status" aria-live="polite">
        <span class="fact-toast-icon" aria-hidden="true">${icon}</span>
        <div class="fact-toast-body">
          <strong>${title}</strong>
          <p>${message}</p>
        </div>
      </div>
    `;

    toastTimeout = setTimeout(() => {
      if (root) root.innerHTML = '';
    }, 5200);
  }

  function updateHud() {
    if (!levelState) return;
    const rescued = levelState.bots.filter((b) => b.rescuedThisRun).length;
    const botsEl = container.querySelector('#hud-bots');
    const starsEl = container.querySelector('#hud-stars');
    if (botsEl) botsEl.textContent = `🤖 ${rescued} / ${levelState.bots.length}`;
    if (starsEl) starsEl.textContent = `⭐ ${levelState.starsCollected}`;
  }

  function updateCannonBanner() {
    const root = container.querySelector('#cannon-banner-root');
    if (!root || !levelState) return;

    syncTouchControlsVisibility();

    const c = levelState.player.inCannon;
    if (!c) {
      if (root.innerHTML !== '') root.innerHTML = '';
      return;
    }

    const powerPct = Math.round(((c.speed - c.minSpeed) / Math.max(1, c.maxSpeed - c.minSpeed)) * 100);
    const angleDeg = Math.round(c.angle);

    const existingReadout = root.querySelector('#cannon-readout-text');
    if (existingReadout) {
      existingReadout.textContent = `Angle: ${angleDeg}° • Power: ${powerPct}%`;
      return;
    }

    root.innerHTML = `
      <div class="cannon-banner" role="region" aria-label="Launch Cannon Controls">
        <div class="cannon-readout">
          <span>🎯</span>
          <span id="cannon-readout-text">Angle: ${angleDeg}° • Power: ${powerPct}%</span>
        </div>
        <div class="cannon-btn-row">
          <button id="btn-ang-up" class="btn btn-white btn-sm" type="button">Angle +</button>
          <button id="btn-ang-down" class="btn btn-white btn-sm" type="button">Angle -</button>
          <button id="btn-pow-up" class="btn btn-white btn-sm" type="button">Power +</button>
          <button id="btn-pow-down" class="btn btn-white btn-sm" type="button">Power -</button>
          <button id="btn-cannon-fire" class="btn btn-gold btn-sm" type="button">🚀 LAUNCH!</button>
          <button id="btn-cannon-exit" class="btn btn-white btn-sm" type="button">Hop Out</button>
        </div>
      </div>
    `;

    root.querySelector('#btn-ang-up')?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      c.angle = Math.min(c.maxAngle, c.angle + 5);
      sound.playClick();
      updateCannonBanner();
    });
    root.querySelector('#btn-ang-down')?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      c.angle = Math.max(c.minAngle, c.angle - 5);
      sound.playClick();
      updateCannonBanner();
    });
    root.querySelector('#btn-pow-up')?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      c.speed = Math.min(c.maxSpeed, c.speed + (c.maxSpeed - c.minSpeed) * 0.12);
      sound.playClick();
      updateCannonBanner();
    });
    root.querySelector('#btn-pow-down')?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      c.speed = Math.max(c.minSpeed, c.speed - (c.maxSpeed - c.minSpeed) * 0.12);
      sound.playClick();
      updateCannonBanner();
    });
    root.querySelector('#btn-cannon-fire')?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      const ev = {};
      if (launchFromCannon(levelState, ev)) {
        sound.playCannonLaunch();
        updateCannonBanner();
      }
    });
    root.querySelector('#btn-cannon-exit')?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      sound.playClick();
      exitCannon(levelState);
      updateCannonBanner();
    });
  }

  /* ===================== SCIENCE QUIZ GATE MODAL ===================== */
  function openQuizGate() {
    input.setPaused(true);
    quizState = {
      qIndex: 0,
      answeredCorrect: false,
      wrongIndices: new Set(),
      feedback: '',
      feedbackType: '',
      completed: false,
    };
    renderQuizModal();
  }

  function renderQuizModal() {
    const root = container.querySelector('#quiz-modal-root');
    if (!root) return;

    if (!quizState || !activePlanet) {
      input.setPaused(false);
      root.innerHTML = '';
      return;
    }

    // Reuse existing modal-backdrop and modal-card to avoid re-playing fadeIn/popUp on every click
    let card = root.querySelector('#p1-quiz-card');
    if (!card) {
      root.innerHTML = `
        <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="quiz-modal-title">
          <div class="modal-card" id="p1-quiz-card"></div>
        </div>
      `;
      card = root.querySelector('#p1-quiz-card');
    }

    const { quiz } = activePlanet;
    const totalQ = quiz.questions.length;

    if (quizState.completed) {
      const nextPlanet = PLANETS[activePlanet.index + 1] || null;
      card.innerHTML = `
        <div class="quiz-header">
          <div class="quiz-rocket-icon">🎉</div>
          <div>
            <h2 id="quiz-modal-title">${activePlanet.name} Complete!</h2>
            <p style="color:var(--text-muted);font-weight:700;margin-top:4px;">
              Rocket fueled to 100%! All 3 Science Bots are safely back on the Mothership!
            </p>
          </div>
        </div>

        <div class="quiz-fuel-bar">
          <div class="quiz-fuel-fill" style="width:100%;"></div>
        </div>

        <div class="quiz-feedback success">
          ${
            nextPlanet
              ? `🚀 Next World Unlocked: <strong>${nextPlanet.icon} ${nextPlanet.name}</strong> (${nextPlanet.realGravityLabel})!`
              : `🏆 AMAZING! You mastered every gravity world in Portal 1: Astro Gravity Hopper!`
          }
        </div>

        <div class="quiz-footer-actions">
          <button id="btn-win-map" class="btn btn-white btn-sm" type="button">Planet Map</button>
          <button id="btn-win-replay" class="btn btn-white btn-sm" type="button">Replay</button>
          ${
            nextPlanet
              ? `<button id="btn-win-next" class="btn btn-primary" type="button">Blast Off to ${nextPlanet.name} →</button>`
              : `<button id="btn-win-hub" class="btn btn-gold" type="button">Return to Mothership Hub →</button>`
          }
        </div>
      `;

      card.querySelector('#btn-win-map')?.addEventListener('click', () => {
        sound.playClick();
        input.setPaused(false);
        renderPlanetMap();
      });
      card.querySelector('#btn-win-replay')?.addEventListener('click', () => {
        sound.playClick();
        input.setPaused(false);
        startPlanet(activePlanet);
      });
      card.querySelector('#btn-win-next')?.addEventListener('click', () => {
        sound.playCannonLaunch();
        input.setPaused(false);
        startPlanet(nextPlanet);
      });
      card.querySelector('#btn-win-hub')?.addEventListener('click', () => {
        sound.playClick();
        input.setPaused(false);
        onExitToHub();
      });
      return;
    }

    const q = quiz.questions[quizState.qIndex];
    const fuelPct = Math.round(((quizState.qIndex + (quizState.answeredCorrect ? 1 : 0)) / totalQ) * 100);
    const letters = ['A', 'B', 'C'];

    card.innerHTML = `
      <div class="quiz-header">
        <div class="quiz-rocket-icon">🚀</div>
        <div>
          <h2 id="quiz-modal-title">Rocket Fuel Science Quiz</h2>
          <p style="color:var(--text-muted);font-weight:700;font-size:0.9rem;margin-top:3px;">
            Question ${quizState.qIndex + 1} of ${totalQ} • Fuel Gauge: ${fuelPct}%
          </p>
        </div>
      </div>

      <div class="quiz-fuel-bar">
        <div class="quiz-fuel-fill" style="width:${fuelPct}%;"></div>
      </div>

      <p class="quiz-question">${q.prompt}</p>

      <div class="quiz-options">
        ${q.options
          .map((opt, idx) => {
            const isRight = quizState.answeredCorrect && idx === q.correctIndex;
            const isWrong = quizState.wrongIndices.has(idx);
            const cls = isRight ? 'correct' : isWrong ? 'wrong' : '';
            return `
              <button
                id="quiz-opt-${idx}"
                class="quiz-option-btn ${cls}"
                data-opt-idx="${idx}"
                type="button"
                ${quizState.answeredCorrect || isWrong ? 'disabled' : ''}
              >
                <span class="quiz-option-letter">${letters[idx]}</span>
                <span>${opt}</span>
              </button>
            `;
          })
          .join('')}
      </div>

      ${
        quizState.feedback
          ? `<div class="quiz-feedback ${quizState.feedbackType}">${quizState.feedback}</div>`
          : ''
      }

      <div class="quiz-footer-actions">
        ${
          quizState.answeredCorrect
            ? `
              <button id="btn-quiz-next" class="btn btn-mint" type="button">
                ${quizState.qIndex + 1 < totalQ ? 'Next Question →' : '🚀 Launch Rocket!'}
              </button>
            `
            : ''
        }
      </div>
    `;

    card.querySelectorAll('[data-opt-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = Number(btn.dataset.optIdx);
        if (chosen === q.correctIndex) {
          sound.playQuizCorrect();
          quizState.answeredCorrect = true;
          quizState.feedback = `✅ ${q.successNote}`;
          quizState.feedbackType = 'success';
        } else {
          sound.playQuizHint();
          quizState.wrongIndices.add(chosen);
          quizState.feedback = `💡 Good try! Hint: ${q.hint}`;
          quizState.feedbackType = 'hint';
        }
        renderQuizModal();
      });
    });

    card.querySelector('#btn-quiz-next')?.addEventListener('click', () => {
      sound.playClick();
      if (quizState.qIndex + 1 < totalQ) {
        quizState.qIndex += 1;
        quizState.answeredCorrect = false;
        quizState.wrongIndices = new Set();
        quizState.feedback = '';
        quizState.feedbackType = '';
        renderQuizModal();
      } else {
        sound.playCannonLaunch();
        recordPlanetCompleted(activePlanet.id, activePlanet.index, levelState.starsCollected);
        quizState.completed = true;
        renderQuizModal();
      }
    });
  }

  /* ===================== 60FPS GAME LOOP ===================== */
  function gameLoop(now) {
    if (mode !== 'play' || !levelState) return;

    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    const canvas = container.querySelector('#game-canvas');
    const wrap = container.querySelector('#canvas-wrap');
    if (!canvas || !wrap) return;

    const rect = wrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const viewW = Math.max(320, Math.floor(rect.width));
    const viewH = Math.max(260, Math.floor(rect.height));

    if (canvas.width !== Math.floor(viewW * dpr) || canvas.height !== Math.floor(viewH * dpr)) {
      canvas.width = Math.floor(viewW * dpr);
      canvas.height = Math.floor(viewH * dpr);
    }

    const scale = viewH / WORLD_HEIGHT;
    const virtualViewW = viewW / scale;

    if (!quizState) {
      const sampled = input.sample(activePlanet.isZeroG, Boolean(levelState.player.inCannon));
      if (sampled.reset) {
        sound.playTeleport();
        startPlanet(activePlanet);
        return;
      }

      const events = stepLevel(levelState, sampled, dt, virtualViewW);

      if (events.jumped) sound.playJump(activePlanet.gravityPx / 1350);
      if (events.hovering) sound.playHoverTick();
      if (events.bounced) sound.playSpring();
      if (events.starCollected) {
        sound.playStar();
        updateHud();
      }
      if (events.teleported) {
        sound.playTeleport();
      }
      if (events.cannonEntered) {
        sound.playCannonEnter();
        showFactToast('🎯', 'Launch Cannon Ready!', levelState.player.inCannon.hint);
        updateCannonBanner();
      }
      if (events.cannonLaunched) {
        sound.playCannonLaunch();
        updateCannonBanner();
      }
      if (levelState.player.inCannon) {
        updateCannonBanner();
      }
      if (events.botRescued) {
        sound.playBotRescue();
        recordBotRescued(events.botRescued.id);
        updateHud();
        showFactToast(
          events.botRescued.badge,
          `Rescued ${events.botRescued.name}!`,
          events.botRescued.fact
        );
      }
      if (lockedHintCooldown > 0) lockedHintCooldown -= dt;
      if (events.rocketLockedHint && lockedHintCooldown <= 0) {
        lockedHintCooldown = 3.2;
        const left = levelState.bots.filter((b) => !b.rescuedThisRun).length;
        sound.playQuizHint();
        showFactToast(
          '🤖',
          `${left} Science Bot${left > 1 ? 's' : ''} Still Stranded!`,
          'Follow the edge radar arrows to rescue every bot before fueling the rocket!'
        );
      }
      if (events.rocketReached) {
        sound.playBotRescue();
        openQuizGate();
      }
    }

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);
    renderGame(ctx, levelState, viewW, viewH);
    ctx.restore();

    rafId = requestAnimationFrame(gameLoop);
  }

  renderPlanetMap();

  return {
    unmount() {
      stopLoop();
      container.innerHTML = '';
    },
  };
}
