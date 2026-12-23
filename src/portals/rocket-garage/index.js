/**
 * Portal 5: Rocket Garage & Launch Lab — Mission Map, Snap-Together Rocket Builder,
 * Live Animated Launch Simulator, and Engineering Flight Quiz Gates.
 */
import { ROCKET_PARTS, ROCKET_MISSIONS } from './missions.js';
import {
  createMissionState,
  computeRocketStats,
  startLaunchSimulation,
  stepRocketAnimation,
} from './simulator.js';
import { renderRocketLaunchpad } from './renderer.js';
import {
  loadProgress,
  recordBotRescued,
  recordRocketMissionCompleted,
} from '../../core/storage.js';
import { sound } from '../../core/audio.js';

export function mountRocketGarage(container, { onExitToHub }) {
  let mode = 'map';
  let activeMission = null;
  let missionState = null;
  let rafId = null;
  let lastTs = 0;
  let quizState = null;

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  /* ===================== MISSION SELECTION MAP ===================== */
  function renderMissionMap() {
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
              <h1>🛠️ Portal 5: Rocket Garage &amp; Launch Lab</h1>
              <p>Design custom Astro rockets, test aerodynamics &amp; thrust on the launchpad, and fly all the way to Saturn’s Rings!</p>
            </div>
            <div class="hub-actions">
              <button id="btn-rocket-hub" class="btn btn-white btn-sm" type="button">← Mothership Hub</button>
              <button id="btn-rocket-map-mute" class="btn btn-white btn-icon" type="button" aria-label="Toggle Sound">
                ${sound.isMuted() ? '🔇' : '🔊'}
              </button>
            </div>
          </header>

          <div id="rocket-map-notice"></div>

          <section class="planet-cards" aria-label="Rocket Launch Missions">
            ${ROCKET_MISSIONS.map((m) => {
              const unlocked = m.index < progress.unlockedRocketMissionCount;
              const completed = progress.completedRocketMissions.includes(m.id);
              const botsFound = m.bots.filter((b) => rescuedSet.has(b.id)).length;
              const bestStars = progress.rocketMissionStars[m.id] || 0;

              return `
                <article
                  class="planet-card ${unlocked ? 'unlocked' : 'locked'}"
                  data-card-mission-id="${m.id}"
                  ${unlocked ? '' : 'tabindex="0" role="button"'}
                  aria-label="${m.name}${unlocked ? '' : ' (Locked)'}"
                >
                  <div class="planet-card-head">
                    <div class="planet-orb" style="background:${m.orbGradient};" aria-hidden="true">
                      ${m.icon}
                    </div>
                    <div>
                      <span class="planet-gravity-pill">${m.conceptTag} • ${m.targetAltitudeKm} km</span>
                      <h3>${m.index + 1}. ${m.name}</h3>
                      <p style="font-size:0.86rem;color:var(--text-muted);font-weight:700;">${m.subtitle}</p>
                    </div>
                  </div>

                  <div class="planet-stats-row">
                    <span>🤖 ${botsFound} / ${m.bots.length} Bots</span>
                    <span>⭐ ${bestStars} / 3</span>
                  </div>

                  <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:4px;">
                    ${
                      unlocked
                        ? `
                          <span style="font-size:0.84rem;font-weight:800;color:${completed ? 'var(--astro-mint-deep)' : 'var(--astro-blue)'};">
                            ${completed ? '✅ Flight Complete!' : '🛠️ Ready to Build'}
                          </span>
                          <button
                            id="btn-mission-${m.id}"
                            class="btn ${completed ? 'btn-mint' : 'btn-primary'} btn-sm"
                            data-mission-id="${m.id}"
                            type="button"
                          >
                            ${completed ? 'Play Again' : 'Open Garage →'}
                          </button>
                        `
                        : `
                          <span class="portal-status-tag">🔒 Pass ${ROCKET_MISSIONS[m.index - 1].name} Quiz to Unlock</span>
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

    const showNotice = (msg) => {
      const slot = container.querySelector('#rocket-map-notice');
      if (!slot) return;
      slot.innerHTML = `
        <div class="hub-notice-banner" role="status" aria-live="polite">
          <span>${msg}</span>
          <button id="btn-dismiss-rkmap" class="btn btn-white btn-sm" type="button">Got it</button>
        </div>
      `;
      slot.querySelector('#btn-dismiss-rkmap')?.addEventListener('click', () => {
        slot.innerHTML = '';
      });
    };

    container.querySelector('#btn-rocket-hub')?.addEventListener('click', () => {
      sound.playClick();
      onExitToHub();
    });
    container.querySelector('#btn-rocket-map-mute')?.addEventListener('click', () => {
      sound.toggleMute();
      const btn = container.querySelector('#btn-rocket-map-mute');
      if (btn) btn.textContent = sound.isMuted() ? '🔇' : '🔊';
    });
    container.querySelectorAll('[data-card-mission-id]').forEach((card) => {
      const activate = () => {
        const m = ROCKET_MISSIONS.find((x) => x.id === card.dataset.cardMissionId);
        if (!m) return;
        if (m.index < progress.unlockedRocketMissionCount) {
          sound.playClick();
          startMission(m);
        } else {
          sound.playQuizHint();
          showNotice(`🔒 Pass ${ROCKET_MISSIONS[m.index - 1].name}'s Flight Quiz first to unlock ${m.icon} ${m.name}!`);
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
    container.querySelectorAll('[data-mission-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playClick();
        const m = ROCKET_MISSIONS.find((x) => x.id === btn.dataset.missionId);
        if (m) startMission(m);
      });
    });
  }

  /* ===================== ACTIVE GARAGE & LAUNCH STAGE ===================== */
  function startMission(mission) {
    stopLoop();
    mode = 'play';
    activeMission = mission;
    quizState = null;
    missionState = createMissionState(mission);

    container.innerHTML = `
      <div class="rocket-stage-shell">
        <header class="game-hud">
          <div class="hud-group">
            <button id="btn-rocket-map" class="btn btn-white btn-sm" type="button">← Missions</button>
            <div class="hud-pill">
              <span>${mission.icon} ${mission.name}</span>
              <span style="color:var(--astro-blue);">• Target: ${mission.targetAltitudeKm} km</span>
            </div>
          </div>

          <div class="hud-group">
            <div class="hud-pill">🌬️ ${mission.windLabel}</div>
            <button id="btn-rocket-reset" class="btn btn-white btn-sm" type="button">↻ Reset</button>
            <button id="btn-rocket-mute" class="btn btn-white btn-icon" type="button" aria-label="Toggle Sound">
              ${sound.isMuted() ? '🔇' : '🔊'}
            </button>
          </div>
        </header>

        <main class="rocket-main">
          <div class="rocket-workspace">
            <div class="rocket-launchpad-card" id="rocket-launchpad-card">
              <canvas id="rocket-canvas" class="rocket-canvas"></canvas>
            </div>

            <section class="rocket-builder-card" id="rocket-builder-card"></section>
          </div>

          <div class="rocket-dock" id="rocket-dock"></div>
        </main>

        <div id="rocket-quiz-root"></div>
      </div>
    `;

    container.querySelector('#btn-rocket-map')?.addEventListener('click', () => {
      sound.playClick();
      renderMissionMap();
    });
    container.querySelector('#btn-rocket-reset')?.addEventListener('click', () => {
      sound.playTeleport();
      startMission(activeMission);
    });
    container.querySelector('#btn-rocket-mute')?.addEventListener('click', () => {
      sound.toggleMute();
      const btn = container.querySelector('#btn-rocket-mute');
      if (btn) btn.textContent = sound.isMuted() ? '🔇' : '🔊';
    });

    renderBuilder();
    renderDock();

    lastTs = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  function renderBuilder() {
    const card = container.querySelector('#rocket-builder-card');
    if (!card || !missionState) return;

    const stats = computeRocketStats(missionState.config);
    const inFlight = missionState.phase === 'launching' || missionState.phase === 'descending';
    const aeroPct = Math.round(100 - stats.drag);

    const groups = [
      { key: 'nose', label: '1. Nose Cone (Aerodynamics)' },
      { key: 'fins', label: '2. Tail Fins (Flight Stability)' },
      { key: 'engine', label: '3. Booster Engine (Thrust Power)' },
      { key: 'payload', label: '4. Recovery / Payload Module' },
    ];

    card.innerHTML = `
      <div class="rocket-stats-grid">
        <div class="rocket-stat-box">
          <div class="rocket-stat-label"><span>💨 Aero</span><span>${aeroPct}%</span></div>
          <span class="rocket-meter-track">
            <span class="rocket-meter-fill" style="width:${aeroPct}%;background:var(--astro-mint);"></span>
          </span>
        </div>
        <div class="rocket-stat-box">
          <div class="rocket-stat-label"><span>📐 Stability</span><span>${stats.stability}%</span></div>
          <span class="rocket-meter-track">
            <span class="rocket-meter-fill" style="width:${stats.stability}%;background:var(--astro-blue);"></span>
          </span>
        </div>
        <div class="rocket-stat-box">
          <div class="rocket-stat-label"><span>🔥 Thrust</span><span>${stats.thrust}%</span></div>
          <span class="rocket-meter-track">
            <span class="rocket-meter-fill" style="width:${stats.thrust}%;background:var(--astro-coral);"></span>
          </span>
        </div>
      </div>

      ${groups
        .map(
          (g) => `
            <div class="part-group">
              <div class="part-group-label">${g.label}</div>
              <div class="part-options-row">
                ${ROCKET_PARTS[g.key]
                  .map((p) => {
                    const sel = missionState.config[g.key] === p.id;
                    return `
                      <button
                        type="button"
                        class="part-btn ${sel ? 'selected' : ''}"
                        data-part-cat="${g.key}"
                        data-part-id="${p.id}"
                        id="part-${g.key}-${p.id}"
                        ${inFlight ? 'disabled' : ''}
                      >
                        <span style="font-size:1.2rem;">${p.icon}</span>
                        <span class="part-btn-name">${p.name}</span>
                        <span class="part-btn-note">${p.note}</span>
                      </button>
                    `;
                  })
                  .join('')}
              </div>
            </div>
          `
        )
        .join('')}

      <div class="rocket-launch-row">
        <span style="font-family:var(--font-display);font-size:0.86rem;font-weight:700;color:var(--text-muted);">
          ${
            activeMission.requiresParachute
              ? '🎯 Requirement: Giant Parachute'
              : activeMission.requiresSatellite
                ? '🎯 Requirement: Solar Satellite'
                : `🎯 Reach ${activeMission.targetAltitudeKm} km!`
          }
        </span>
        <button id="btn-launch-rocket" class="btn btn-gold" type="button" ${inFlight ? 'disabled' : ''}>
          ${inFlight ? '🚀 Launching...' : '🚀 TEST LAUNCH!'}
        </button>
      </div>
    `;

    card.querySelectorAll('[data-part-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (inFlight) return;
        sound.playClick();
        missionState.config[btn.dataset.partCat] = btn.dataset.partId;
        missionState.phase = 'garage';
        missionState.currentAltitudeKm = 0;
        missionState.parachuteOpen = false;
        missionState.satelliteDeployed = false;
        renderBuilder();
      });
    });

    card.querySelector('#btn-launch-rocket')?.addEventListener('click', () => {
      if (inFlight) return;
      sound.playCannonLaunch();
      startLaunchSimulation(missionState);
      missionState.dockHighlight = {
        icon: '🔥',
        title: '3… 2… 1… LIFTOFF!',
        message: 'Watch your rocket climb, check stability & drag, and see how high it flies!',
      };
      renderBuilder();
      renderDock();
    });
  }

  function renderDock() {
    const dock = container.querySelector('#rocket-dock');
    if (!dock || !missionState) return;
    const info = missionState.dockHighlight;

    dock.innerHTML = `
      <div class="circuit-status-block">
        <div class="circuit-status-badge ${missionState.missionPassed ? 'powered' : ''}">${missionState.missionPassed ? '🎉' : info.icon}</div>
        <div class="circuit-status-text">
          <strong>${info.title}</strong>
          <p>${info.message}</p>
        </div>
      </div>

      ${
        missionState.missionPassed
          ? `<button id="btn-open-rocket-quiz" class="btn btn-gold" type="button">🛠️ Complete Mission &amp; Take Quiz →</button>`
          : ''
      }
    `;

    dock.querySelector('#btn-open-rocket-quiz')?.addEventListener('click', () => {
      sound.playBotRescue();
      openQuizGate();
    });
  }

  /* ===================== FLIGHT ENGINEERING QUIZ GATE ===================== */
  function openQuizGate() {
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
    const root = container.querySelector('#rocket-quiz-root');
    if (!root) return;
    if (!quizState || !activeMission) {
      root.innerHTML = '';
      return;
    }

    let card = root.querySelector('#p5-quiz-card');
    if (!card) {
      root.innerHTML = `
        <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="rquiz-title">
          <div class="modal-card" id="p5-quiz-card"></div>
        </div>
      `;
      card = root.querySelector('#p5-quiz-card');
    }

    const { quiz } = activeMission;
    const totalQ = quiz.questions.length;

    if (quizState.completed) {
      const nextMission = ROCKET_MISSIONS[activeMission.index + 1] || null;
      card.innerHTML = `
        <div class="quiz-header">
          <div class="quiz-rocket-icon">🛠️</div>
          <div>
            <h2 id="rquiz-title">${activeMission.name} Cleared!</h2>
            <p style="color:var(--text-muted);font-weight:700;margin-top:4px;">
              Flight Readiness 100%! Rescued Engineering Bots are now on the Mothership Crew Deck!
            </p>
          </div>
        </div>

        <div class="quiz-fuel-bar">
          <div class="quiz-fuel-fill" style="width:100%;"></div>
        </div>

        <div class="quiz-feedback success">
          ${
            nextMission
              ? `🔓 Next Launch Mission Unlocked: <strong>${nextMission.icon} ${nextMission.name}</strong> (${nextMission.targetAltitudeKm} km)!`
              : `🏆 MASTER FLIGHT ENGINEER! You reached Saturn’s Rings and completed Portal 5!`
          }
        </div>

        <div class="quiz-footer-actions">
          <button id="btn-rwin-map" class="btn btn-white btn-sm" type="button">Mission Map</button>
          <button id="btn-rwin-replay" class="btn btn-white btn-sm" type="button">Replay</button>
          ${
            nextMission
              ? `<button id="btn-rwin-next" class="btn btn-primary" type="button">Next Mission: ${nextMission.name} →</button>`
              : `<button id="btn-rwin-hub" class="btn btn-gold" type="button">Return to Mothership Hub →</button>`
          }
        </div>
      `;

      card.querySelector('#btn-rwin-map')?.addEventListener('click', () => {
        sound.playClick();
        renderMissionMap();
      });
      card.querySelector('#btn-rwin-replay')?.addEventListener('click', () => {
        sound.playClick();
        startMission(activeMission);
      });
      card.querySelector('#btn-rwin-next')?.addEventListener('click', () => {
        sound.playCannonLaunch();
        startMission(nextMission);
      });
      card.querySelector('#btn-rwin-hub')?.addEventListener('click', () => {
        sound.playClick();
        onExitToHub();
      });
      return;
    }

    const q = quiz.questions[quizState.qIndex];
    const pct = Math.round(((quizState.qIndex + (quizState.answeredCorrect ? 1 : 0)) / totalQ) * 100);
    const letters = ['A', 'B', 'C'];

    card.innerHTML = `
      <div class="quiz-header">
        <div class="quiz-rocket-icon">🛠️</div>
        <div>
          <h2 id="rquiz-title">Flight Engineering Quiz</h2>
          <p style="color:var(--text-muted);font-weight:700;font-size:0.9rem;margin-top:3px;">
            Question ${quizState.qIndex + 1} of ${totalQ} • Flight Score: ${pct}%
          </p>
        </div>
      </div>

      <div class="quiz-fuel-bar">
        <div class="quiz-fuel-fill" style="width:${pct}%;"></div>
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
                id="rquiz-opt-${idx}"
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

      ${quizState.feedback ? `<div class="quiz-feedback ${quizState.feedbackType}">${quizState.feedback}</div>` : ''}

      <div class="quiz-footer-actions">
        ${
          quizState.answeredCorrect
            ? `
              <button id="btn-rquiz-next" class="btn btn-mint" type="button">
                ${quizState.qIndex + 1 < totalQ ? 'Next Question →' : '🚀 Complete Mission!'}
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

    card.querySelector('#btn-rquiz-next')?.addEventListener('click', () => {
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
        const stars = missionState.attempts <= 3 ? 3 : 2;
        recordRocketMissionCompleted(activeMission.id, activeMission.index, stars);
        quizState.completed = true;
        renderQuizModal();
      }
    });
  }

  /* ===================== 60FPS LAUNCH LOOP ===================== */
  function loop(now) {
    if (mode !== 'play' || !missionState) return;
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    const stepRes = stepRocketAnimation(missionState, dt);
    if (stepRes.justFinished && stepRes.outcome) {
      const out = stepRes.outcome;
      if (out.success) {
        sound.playBotRescue();
        for (const bot of activeMission.bots) recordBotRescued(bot.id);
      } else {
        sound.playQuizHint();
      }
      missionState.dockHighlight = {
        icon: out.success ? '🎉' : '🔧',
        title: out.title,
        message: out.detail,
      };
      renderBuilder();
      renderDock();
    }

    const canvas = container.querySelector('#rocket-canvas');
    const wrap = container.querySelector('#rocket-launchpad-card');
    if (canvas && wrap) {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(240, Math.floor(rect.width));
      const h = Math.max(220, Math.floor(rect.height));

      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }

      const ctx = canvas.getContext('2d');
      ctx.save();
      ctx.scale(dpr, dpr);
      renderRocketLaunchpad(ctx, missionState, w, h);
      ctx.restore();
    }

    rafId = requestAnimationFrame(loop);
  }

  renderMissionMap();

  return {
    unmount() {
      stopLoop();
      container.innerHTML = '';
    },
  };
}
