/**
 * Portal 6: Micro-Bot Explorer — Mission Map, Real-Time Bot-Submarine Canvas,
 * Touch/Mouse/Keyboard Steering, Objective Tracker, and Micro-Science Quiz Gates.
 */
import { MICRO_MISSIONS } from './missions.js';
import { createMicroState, stepMicroSimulation } from './simulator.js';
import { renderMicroWorld } from './renderer.js';
import {
  loadProgress,
  recordBotRescued,
  recordMicroMissionCompleted,
} from '../../core/storage.js';
import { sound } from '../../core/audio.js';

export function mountMicroExplorer(container, { onExitToHub }) {
  let mode = 'map';
  let activeMission = null;
  let microState = null;
  let rafId = null;
  let lastTs = 0;
  let quizState = null;
  let pointerDown = false;

  const onKeyDown = (e) => {
    if (mode !== 'play' || !microState || quizState) return;
    if (['ArrowLeft', 'KeyA'].includes(e.code)) {
      e.preventDefault();
      microState.keys.left = true;
    } else if (['ArrowRight', 'KeyD'].includes(e.code)) {
      e.preventDefault();
      microState.keys.right = true;
    } else if (['ArrowUp', 'KeyW'].includes(e.code)) {
      e.preventDefault();
      microState.keys.up = true;
    } else if (['ArrowDown', 'KeyS'].includes(e.code)) {
      e.preventDefault();
      microState.keys.down = true;
    } else if (e.code === 'KeyR' && !e.metaKey && !e.ctrlKey) {
      sound.playTeleport();
      startMission(activeMission);
    }
  };

  const onKeyUp = (e) => {
    if (!microState) return;
    if (['ArrowLeft', 'KeyA'].includes(e.code)) microState.keys.left = false;
    else if (['ArrowRight', 'KeyD'].includes(e.code)) microState.keys.right = false;
    else if (['ArrowUp', 'KeyW'].includes(e.code)) microState.keys.up = false;
    else if (['ArrowDown', 'KeyS'].includes(e.code)) microState.keys.down = false;
  };

  const onWindowPointerUp = () => {
    pointerDown = false;
  };

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('pointerup', onWindowPointerUp);
    pointerDown = false;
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
              <h1>🔬 Portal 6: Micro-Bot Explorer</h1>
              <p>Shrink into Astro’s Bot-Submarine to explore bloodstreams, brain neurons, giant leaves, and living cells!</p>
            </div>
            <div class="hub-actions">
              <button id="btn-micro-hub" class="btn btn-white btn-sm" type="button">← Mothership Hub</button>
              <button id="btn-micro-map-mute" class="btn btn-white btn-icon" type="button" aria-label="Toggle Sound">
                ${sound.isMuted() ? '🔇' : '🔊'}
              </button>
            </div>
          </header>

          <div id="micro-map-notice"></div>

          <section class="planet-cards" aria-label="Micro-Bot Explorer Missions">
            ${MICRO_MISSIONS.map((m) => {
              const unlocked = m.index < progress.unlockedMicroMissionCount;
              const completed = progress.completedMicroMissions.includes(m.id);
              const botsFound = m.bots.filter((b) => rescuedSet.has(b.id)).length;
              const bestStars = progress.microMissionStars[m.id] || 0;

              return `
                <article
                  class="planet-card ${unlocked ? 'unlocked' : 'locked'}"
                  data-card-micro-id="${m.id}"
                  ${unlocked ? '' : 'tabindex="0" role="button"'}
                  aria-label="${m.name}${unlocked ? '' : ' (Locked)'}"
                >
                  <div class="planet-card-head">
                    <div class="planet-orb" style="background:${m.orbGradient};" aria-hidden="true">
                      ${m.icon}
                    </div>
                    <div>
                      <span class="planet-gravity-pill">${m.conceptTag}</span>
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
                            ${completed ? '✅ Micro-Mission Done!' : '🔬 Ready to Shrink'}
                          </span>
                          <button
                            id="btn-micro-${m.id}"
                            class="btn ${completed ? 'btn-mint' : 'btn-primary'} btn-sm"
                            data-micro-id="${m.id}"
                            type="button"
                          >
                            ${completed ? 'Play Again' : 'Dive In →'}
                          </button>
                        `
                        : `
                          <span class="portal-status-tag">🔒 Pass ${MICRO_MISSIONS[m.index - 1].name} Quiz to Unlock</span>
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
      const slot = container.querySelector('#micro-map-notice');
      if (!slot) return;
      slot.innerHTML = `
        <div class="hub-notice-banner" role="status" aria-live="polite">
          <span>${msg}</span>
          <button id="btn-dismiss-micmap" class="btn btn-white btn-sm" type="button">Got it</button>
        </div>
      `;
      slot.querySelector('#btn-dismiss-micmap')?.addEventListener('click', () => {
        slot.innerHTML = '';
      });
    };

    container.querySelector('#btn-micro-hub')?.addEventListener('click', () => {
      sound.playClick();
      onExitToHub();
    });
    container.querySelector('#btn-micro-map-mute')?.addEventListener('click', () => {
      sound.toggleMute();
      const btn = container.querySelector('#btn-micro-map-mute');
      if (btn) btn.textContent = sound.isMuted() ? '🔇' : '🔊';
    });
    container.querySelectorAll('[data-card-micro-id]').forEach((card) => {
      const activate = () => {
        const m = MICRO_MISSIONS.find((x) => x.id === card.dataset.cardMicroId);
        if (!m) return;
        if (m.index < progress.unlockedMicroMissionCount) {
          sound.playClick();
          startMission(m);
        } else {
          sound.playQuizHint();
          showNotice(`🔒 Pass ${MICRO_MISSIONS[m.index - 1].name}'s Micro-Science Quiz first to unlock ${m.icon} ${m.name}!`);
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
    container.querySelectorAll('[data-micro-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playClick();
        const m = MICRO_MISSIONS.find((x) => x.id === btn.dataset.microId);
        if (m) startMission(m);
      });
    });
  }

  /* ===================== ACTIVE MICRO-SUBMARINE STAGE ===================== */
  function startMission(mission) {
    stopLoop();
    mode = 'play';
    activeMission = mission;
    quizState = null;
    microState = createMicroState(mission);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointerup', onWindowPointerUp);

    container.innerHTML = `
      <div class="micro-stage-shell" data-zone="${mission.zone}">
        <header class="game-hud">
          <div class="hud-group">
            <button id="btn-micro-map" class="btn btn-white btn-sm" type="button">← Missions</button>
            <div class="hud-pill">
              <span>${mission.icon} ${mission.name}</span>
              <span style="color:var(--astro-blue);">• ${mission.conceptTag}</span>
            </div>
          </div>

          <div class="hud-group">
            <div id="hud-micro-carry" class="hud-pill">🚤 Tap/Drag or Arrows to Steer</div>
            <button id="btn-micro-reset" class="btn btn-white btn-sm" type="button">↻ Reset</button>
            <button id="btn-micro-mute" class="btn btn-white btn-icon" type="button" aria-label="Toggle Sound">
              ${sound.isMuted() ? '🔇' : '🔊'}
            </button>
          </div>
        </header>

        <main class="micro-main">
          <div class="micro-viewport" id="micro-viewport">
            <canvas id="micro-canvas" class="micro-canvas"></canvas>
          </div>

          <div class="micro-dock" id="micro-dock"></div>
        </main>

        <div id="micro-quiz-root"></div>
      </div>
    `;

    bindStageEvents();
    renderDock();

    lastTs = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  function bindStageEvents() {
    container.querySelector('#btn-micro-map')?.addEventListener('click', () => {
      sound.playClick();
      renderMissionMap();
    });
    container.querySelector('#btn-micro-reset')?.addEventListener('click', () => {
      sound.playTeleport();
      startMission(activeMission);
    });
    container.querySelector('#btn-micro-mute')?.addEventListener('click', () => {
      sound.toggleMute();
      const btn = container.querySelector('#btn-micro-mute');
      if (btn) btn.textContent = sound.isMuted() ? '🔇' : '🔊';
    });

    const canvas = container.querySelector('#micro-canvas');
    if (!canvas) return;

    const setTargetFromEvent = (e) => {
      if (!microState || quizState) return;
      const rect = canvas.getBoundingClientRect();
      const x = Math.max(0.05, Math.min(0.95, (e.clientX - rect.left) / Math.max(1, rect.width)));
      const y = Math.max(0.08, Math.min(0.92, (e.clientY - rect.top) / Math.max(1, rect.height)));
      microState.pointerTarget = { x, y };
    };

    canvas.addEventListener('pointerdown', (e) => {
      pointerDown = true;
      setTargetFromEvent(e);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (pointerDown) setTargetFromEvent(e);
    });
  }

  function renderDock() {
    const dock = container.querySelector('#micro-dock');
    if (!dock || !microState || !activeMission) return;
    const info = microState.dockHighlight;

    const pills = activeMission.objectives
      .map((obj) => {
        const cur = microState.progressByKind[obj.kind] || 0;
        const done = cur >= obj.target;
        return `
          <span class="micro-obj-pill ${done ? 'done' : ''}">
            ${done ? '✅' : obj.icon} ${obj.label}: ${cur} / ${obj.target}
          </span>
        `;
      })
      .join('');

    dock.innerHTML = `
      <div class="circuit-status-block">
        <div class="circuit-status-badge ${microState.completed ? 'powered' : ''}">${microState.completed ? '🎉' : info.icon}</div>
        <div class="circuit-status-text">
          <strong>${microState.completed ? 'Micro-Mission Complete!' : info.title}</strong>
          <p>${microState.completed ? 'All Micro-Science Bots rescued! Take the Micro-Science Quiz to unlock the next world!' : info.message}</p>
        </div>
      </div>

      ${
        microState.completed
          ? `<button id="btn-open-micro-quiz" class="btn btn-gold" type="button">🔬 Complete Mission &amp; Take Quiz →</button>`
          : `<div class="micro-objectives">${pills}</div>`
      }
    `;

    dock.querySelector('#btn-open-micro-quiz')?.addEventListener('click', () => {
      sound.playBotRescue();
      openQuizGate();
    });
  }

  /* ===================== MICRO-SCIENCE QUIZ GATE ===================== */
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
    const root = container.querySelector('#micro-quiz-root');
    if (!root) return;
    if (!quizState || !activeMission) {
      root.innerHTML = '';
      return;
    }

    let card = root.querySelector('#p6-quiz-card');
    if (!card) {
      root.innerHTML = `
        <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="micquiz-title">
          <div class="modal-card" id="p6-quiz-card"></div>
        </div>
      `;
      card = root.querySelector('#p6-quiz-card');
    }

    const { quiz } = activeMission;
    const totalQ = quiz.questions.length;

    if (quizState.completed) {
      const nextMission = MICRO_MISSIONS[activeMission.index + 1] || null;
      card.innerHTML = `
        <div class="quiz-header">
          <div class="quiz-rocket-icon">🔬</div>
          <div>
            <h2 id="micquiz-title">${activeMission.name} Complete!</h2>
            <p style="color:var(--text-muted);font-weight:700;margin-top:4px;">
              Micro-Scan 100%! Rescued Micro-Bots are safely back on the Mothership Crew Deck!
            </p>
          </div>
        </div>

        <div class="quiz-fuel-bar">
          <div class="quiz-fuel-fill" style="width:100%;"></div>
        </div>

        <div class="quiz-feedback success">
          ${
            nextMission
              ? `🔓 Next Micro-Mission Unlocked: <strong>${nextMission.icon} ${nextMission.name}</strong> (${nextMission.conceptTag})!`
              : `🏆 GRAND SCIENCE CHAMPION! You completed Portal 6 and conquered ALL 6 Science Portals!`
          }
        </div>

        <div class="quiz-footer-actions">
          <button id="btn-micwin-map" class="btn btn-white btn-sm" type="button">Mission Map</button>
          <button id="btn-micwin-replay" class="btn btn-white btn-sm" type="button">Replay</button>
          ${
            nextMission
              ? `<button id="btn-micwin-next" class="btn btn-primary" type="button">Next Mission: ${nextMission.name} →</button>`
              : `<button id="btn-micwin-hub" class="btn btn-gold" type="button">Return to Mothership Hub →</button>`
          }
        </div>
      `;

      card.querySelector('#btn-micwin-map')?.addEventListener('click', () => {
        sound.playClick();
        renderMissionMap();
      });
      card.querySelector('#btn-micwin-replay')?.addEventListener('click', () => {
        sound.playClick();
        startMission(activeMission);
      });
      card.querySelector('#btn-micwin-next')?.addEventListener('click', () => {
        sound.playCannonLaunch();
        startMission(nextMission);
      });
      card.querySelector('#btn-micwin-hub')?.addEventListener('click', () => {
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
        <div class="quiz-rocket-icon">🔬</div>
        <div>
          <h2 id="micquiz-title">Micro-Science Quiz</h2>
          <p style="color:var(--text-muted);font-weight:700;font-size:0.9rem;margin-top:3px;">
            Question ${quizState.qIndex + 1} of ${totalQ} • Scan Score: ${pct}%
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
                id="micquiz-opt-${idx}"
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
              <button id="btn-micquiz-next" class="btn btn-mint" type="button">
                ${quizState.qIndex + 1 < totalQ ? 'Next Question →' : '🔬 Complete Mission!'}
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

    card.querySelector('#btn-micquiz-next')?.addEventListener('click', () => {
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
        recordMicroMissionCompleted(activeMission.id, activeMission.index, 3);
        quizState.completed = true;
        renderQuizModal();
      }
    });
  }

  /* ===================== 60FPS MICRO-SUB LOOP ===================== */
  function loop(now) {
    if (mode !== 'play' || !microState) return;
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    if (!quizState) {
      const ev = stepMicroSimulation(microState, dt);
      if (ev.pickedUp) {
        sound.playStar();
        microState.dockHighlight = {
          icon: ev.pickedUp.icon,
          title: `Picked Up ${ev.pickedUp.label}!`,
          message: `Now steer to ${activeMission.deliveryZone.label} to drop off your cargo!`,
        };
        renderDock();
      }
      if (ev.zappedGerm) {
        sound.playSpring();
        microState.dockHighlight = {
          icon: '🛡️',
          title: 'Germ Zapped!',
          message: 'White Blood Cell Shield activated! Keep clearing the remaining germs!',
        };
        renderDock();
      }
      if (ev.deliveredCount > 0) {
        sound.playBotRescue();
        microState.dockHighlight = {
          icon: activeMission.deliveryZone.icon,
          title: `Delivered to ${activeMission.deliveryZone.label}!`,
          message: 'Awesome microscopic delivery!',
        };
        renderDock();
      }
      if (ev.justCompleted) {
        sound.playBotRescue();
        for (const bot of activeMission.bots) recordBotRescued(bot.id);
        const first = activeMission.bots[0];
        microState.dockHighlight = {
          icon: first ? first.badge : '🎉',
          title: `Mission Complete — Rescued ${activeMission.bots.map((b) => b.name).join(' & ')}!`,
          message: first ? first.fact : 'Take the Micro-Science Quiz to unlock the next adventure!',
        };
        renderDock();
      }
    }

    const canvas = container.querySelector('#micro-canvas');
    const viewport = container.querySelector('#micro-viewport');
    if (canvas && viewport) {
      const rect = viewport.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(280, Math.floor(rect.width));
      const h = Math.max(200, Math.floor(rect.height));

      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }

      const ctx = canvas.getContext('2d');
      ctx.save();
      ctx.scale(dpr, dpr);
      renderMicroWorld(ctx, microState, w, h);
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
