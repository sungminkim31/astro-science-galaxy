/**
 * Portal 4: Bio-Bot Animal Suits — Bio-Dome Map, Living Habitat Canvas,
 * Animal Suit Adaptation Belt, Food Chain Builder, and Biology Quiz Gates.
 */
import { BIO_DOMES, ANIMAL_SUITS } from './domes.js';
import {
  createDomeState,
  selectObstacle,
  tryEquipSuit,
  placeOrganismInSlot,
  stepDomeAnimations,
} from './simulator.js';
import { renderBioDome } from './renderer.js';
import {
  loadProgress,
  recordBotRescued,
  recordBioDomeCompleted,
} from '../../core/storage.js';
import { sound } from '../../core/audio.js';

export function mountBioDomes(container, { onExitToHub }) {
  let mode = 'map';
  let activeDome = null;
  let domeState = null;
  let rafId = null;
  let lastTs = 0;
  let quizState = null;

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function getDomeBots(dome) {
    const list = dome.obstacles.filter((o) => o.bot).map((o) => o.bot);
    if (dome.foodChain.bot) list.push(dome.foodChain.bot);
    return list;
  }

  /* ===================== BIO-DOME SELECTION MAP ===================== */
  function renderDomeMap() {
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
              <h1>🦎 Portal 4: Bio-Bot Animal Suits</h1>
              <p>Equip Animal Bot Suits to explore 5 living habitats and rebuild glowing Food Chains to rescue 12 Bio-Bots!</p>
            </div>
            <div class="hub-actions">
              <button id="btn-bio-hub" class="btn btn-white btn-sm" type="button">← Mothership Hub</button>
              <button id="btn-bio-map-mute" class="btn btn-white btn-icon" type="button" aria-label="Toggle Sound">
                ${sound.isMuted() ? '🔇' : '🔊'}
              </button>
            </div>
          </header>

          <div id="bio-map-notice"></div>

          <section class="planet-cards" aria-label="Bio-Domes">
            ${BIO_DOMES.map((dome) => {
              const unlocked = dome.index < progress.unlockedBioDomeCount;
              const completed = progress.completedBioDomes.includes(dome.id);
              const bots = getDomeBots(dome);
              const botsFound = bots.filter((b) => rescuedSet.has(b.id)).length;
              const bestStars = progress.bioDomeStars[dome.id] || 0;

              return `
                <article
                  class="planet-card ${unlocked ? 'unlocked' : 'locked'}"
                  data-card-dome-id="${dome.id}"
                  ${unlocked ? '' : 'tabindex="0" role="button"'}
                  aria-label="${dome.name}${unlocked ? '' : ' (Locked)'}"
                >
                  <div class="planet-card-head">
                    <div class="planet-orb" style="background:${dome.orbGradient};" aria-hidden="true">
                      ${dome.icon}
                    </div>
                    <div>
                      <span class="planet-gravity-pill">${dome.conceptTag}</span>
                      <h3>${dome.index + 1}. ${dome.name}</h3>
                      <p style="font-size:0.86rem;color:var(--text-muted);font-weight:700;">${dome.subtitle}</p>
                    </div>
                  </div>

                  <div class="planet-stats-row">
                    <span>🤖 ${botsFound} / ${bots.length} Bots</span>
                    <span>⭐ ${bestStars} / 3</span>
                  </div>

                  <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:4px;">
                    ${
                      unlocked
                        ? `
                          <span style="font-size:0.84rem;font-weight:800;color:${completed ? 'var(--astro-mint-deep)' : 'var(--astro-blue)'};">
                            ${completed ? '✅ Ecosystem Balanced!' : '🌿 Ready to Explore'}
                          </span>
                          <button
                            id="btn-dome-${dome.id}"
                            class="btn ${completed ? 'btn-mint' : 'btn-primary'} btn-sm"
                            data-dome-id="${dome.id}"
                            type="button"
                          >
                            ${completed ? 'Play Again' : 'Enter Dome →'}
                          </button>
                        `
                        : `
                          <span class="portal-status-tag">🔒 Pass ${BIO_DOMES[dome.index - 1].name} Quiz to Unlock</span>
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
      const slot = container.querySelector('#bio-map-notice');
      if (!slot) return;
      slot.innerHTML = `
        <div class="hub-notice-banner" role="status" aria-live="polite">
          <span>${msg}</span>
          <button id="btn-dismiss-bmap" class="btn btn-white btn-sm" type="button">Got it</button>
        </div>
      `;
      slot.querySelector('#btn-dismiss-bmap')?.addEventListener('click', () => {
        slot.innerHTML = '';
      });
    };

    container.querySelector('#btn-bio-hub')?.addEventListener('click', () => {
      sound.playClick();
      onExitToHub();
    });
    container.querySelector('#btn-bio-map-mute')?.addEventListener('click', () => {
      sound.toggleMute();
      const btn = container.querySelector('#btn-bio-map-mute');
      if (btn) btn.textContent = sound.isMuted() ? '🔇' : '🔊';
    });
    container.querySelectorAll('[data-card-dome-id]').forEach((card) => {
      const activate = () => {
        const dome = BIO_DOMES.find((d) => d.id === card.dataset.cardDomeId);
        if (!dome) return;
        if (dome.index < progress.unlockedBioDomeCount) {
          sound.playClick();
          startDome(dome);
        } else {
          sound.playQuizHint();
          showNotice(`🔒 Pass ${BIO_DOMES[dome.index - 1].name}'s Bio-Check Quiz first to unlock ${dome.icon} ${dome.name}!`);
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
    container.querySelectorAll('[data-dome-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playClick();
        const dome = BIO_DOMES.find((d) => d.id === btn.dataset.domeId);
        if (dome) startDome(dome);
      });
    });
  }

  /* ===================== ACTIVE BIO-DOME STAGE ===================== */
  function startDome(dome) {
    stopLoop();
    mode = 'play';
    activeDome = dome;
    quizState = null;
    domeState = createDomeState(dome);

    container.innerHTML = `
      <div class="biodome-stage-shell" data-biome="${dome.biomeType}">
        <header class="game-hud">
          <div class="hud-group">
            <button id="btn-bio-map" class="btn btn-white btn-sm" type="button">← Domes</button>
            <div class="hud-pill">
              <span>${dome.icon} ${dome.name}</span>
              <span style="color:var(--astro-mint-deep);">• ${dome.conceptTag}</span>
            </div>
          </div>

          <div class="hud-group">
            <div id="hud-bio-progress" class="hud-pill">🌿 0 / ${dome.obstacles.length + 1} Tasks</div>
            <button id="btn-bio-reset" class="btn btn-white btn-sm" type="button">↻ Reset</button>
            <button id="btn-bio-mute" class="btn btn-white btn-icon" type="button" aria-label="Toggle Sound">
              ${sound.isMuted() ? '🔇' : '🔊'}
            </button>
          </div>
        </header>

        <main class="biodome-main">
          <div class="biodome-viewport" id="biodome-viewport">
            <canvas id="biodome-canvas" class="biodome-canvas"></canvas>
          </div>

          <div class="biodome-panels">
            <section class="biodome-panel" id="panel-suits"></section>
            <section class="biodome-panel" id="panel-foodchain"></section>
          </div>

          <div class="biodome-dock" id="biodome-dock"></div>
        </main>

        <div id="bio-quiz-root"></div>
      </div>
    `;

    container.querySelector('#btn-bio-map')?.addEventListener('click', () => {
      sound.playClick();
      renderDomeMap();
    });
    container.querySelector('#btn-bio-reset')?.addEventListener('click', () => {
      sound.playTeleport();
      startDome(activeDome);
    });
    container.querySelector('#btn-bio-mute')?.addEventListener('click', () => {
      sound.toggleMute();
      const btn = container.querySelector('#btn-bio-mute');
      if (btn) btn.textContent = sound.isMuted() ? '🔇' : '🔊';
    });

    renderPanels();
    renderDock();
    updateHud();

    lastTs = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  function updateHud() {
    if (!domeState) return;
    const doneObs = domeState.obstacles.filter((o) => o.cleared).length;
    const totalTasks = domeState.obstacles.length + 1;
    const doneTotal = doneObs + (domeState.foodChainSolved ? 1 : 0);
    const el = container.querySelector('#hud-bio-progress');
    if (el) el.textContent = `🌿 ${doneTotal} / ${totalTasks} Tasks`;
  }

  function renderPanels() {
    renderSuitsPanel();
    renderFoodChainPanel();
  }

  function renderSuitsPanel() {
    const panel = container.querySelector('#panel-suits');
    if (!panel || !domeState) return;

    const activeObs = domeState.obstacles[domeState.activeObstacleIdx];
    const allObsCleared = domeState.obstacles.every((o) => o.cleared);

    panel.innerHTML = `
      <h3>🐾 1. Animal Adaptation Suits</h3>
      <p class="biodome-panel-sub">
        ${
          allObsCleared
            ? '✅ All biome obstacles cleared! Now finish the Food Chain →'
            : `Active Challenge: <strong>${activeObs.title}</strong> — ${activeObs.clue}`
        }
      </p>

      <div class="obstacle-chips">
        ${domeState.obstacles
          .map((o, idx) => {
            const isActive = !o.cleared && domeState.activeObstacleIdx === idx;
            return `
              <button
                type="button"
                class="obstacle-row ${o.cleared ? 'cleared' : isActive ? 'active-target' : ''}"
                data-obs-idx="${idx}"
                ${o.cleared ? 'disabled' : ''}
              >
                <span>${o.cleared ? '✅' : isActive ? '🎯' : '🚧'} ${o.title}</span>
                <span style="font-size:0.78rem;opacity:0.85;">${o.cleared ? 'Cleared!' : isActive ? 'Equip Suit Below' : 'Tap to Target'}</span>
              </button>
            `;
          })
          .join('')}
      </div>

      <div class="suit-grid">
        ${activeDome.availableSuits
          .map((suitId) => {
            const s = ANIMAL_SUITS[suitId];
            const isEq = domeState.equippedSuit === suitId;
            return `
              <button
                type="button"
                class="suit-card-btn ${isEq ? 'equipped' : ''}"
                data-suit-id="${suitId}"
                id="btn-suit-${suitId}"
              >
                <span class="suit-icon">${s.icon}</span>
                <span class="suit-name">${s.name}</span>
                <span class="suit-trait">${s.trait}</span>
              </button>
            `;
          })
          .join('')}
      </div>
    `;

    panel.querySelectorAll('[data-obs-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playClick();
        selectObstacle(domeState, Number(btn.dataset.obsIdx));
        renderSuitsPanel();
      });
    });

    panel.querySelectorAll('[data-suit-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = tryEquipSuit(domeState, btn.dataset.suitId);
        if (!res) return;

        if (res.matched) {
          sound.playBotRescue();
          if (res.rescuedBot) {
            recordBotRescued(res.rescuedBot.id);
            domeState.dockHighlight = {
              icon: res.rescuedBot.badge,
              title: `${res.suit.name} Success — Rescued ${res.rescuedBot.name}!`,
              message: res.rescuedBot.fact,
            };
          } else {
            domeState.dockHighlight = {
              icon: res.suit.icon,
              title: `${res.suit.name} Cleared ${res.obstacle.title}!`,
              message: res.suit.fact,
            };
          }
        } else if (res.allObstaclesAlreadyCleared) {
          sound.playClick();
          domeState.dockHighlight = {
            icon: res.suit.icon,
            title: `Equipped ${res.suit.name}!`,
            message: 'All obstacles here are cleared—complete the Food Chain to unlock the Bio-Check Quiz!',
          };
        } else {
          sound.playQuizHint();
          domeState.dockHighlight = {
            icon: '💡',
            title: 'Try a Different Adaptation!',
            message: res.hint,
          };
        }

        renderSuitsPanel();
        updateHud();
        renderDock();
      });
    });
  }

  function renderFoodChainPanel() {
    const panel = container.querySelector('#panel-foodchain');
    if (!panel || !domeState) return;

    const orgMap = Object.fromEntries(activeDome.foodChain.organisms.map((o) => [o.id, o]));

    panel.innerHTML = `
      <h3>☀️ 2. Living Food Chain Builder</h3>
      <p class="biodome-panel-sub">
        ${
          domeState.foodChainSolved
            ? '✅ Energy is flowing smoothly through the whole habitat!'
            : 'Pick a creature below, then tap the right slot in order from Sun → Producer → Consumers!'
        }
      </p>

      <div class="food-chain-row">
        ${activeDome.foodChain.roles
          .map((roleLabel, idx) => {
            const placedId = domeState.chainSlots[idx];
            const org = placedId ? orgMap[placedId] : null;
            const cls = domeState.foodChainSolved ? 'correct' : org ? 'filled' : '';
            return `
              ${idx > 0 ? '<span class="chain-arrow" aria-hidden="true">→</span>' : ''}
              <button
                type="button"
                class="chain-slot ${cls}"
                data-slot-idx="${idx}"
                id="chain-slot-${idx}"
              >
                <span style="font-size:1.4rem;">${org ? org.icon : '➕'}</span>
                <span style="font-family:var(--font-display);font-weight:700;font-size:0.84rem;">
                  ${org ? org.name : 'Tap Slot'}
                </span>
                <span class="chain-role-label">${roleLabel}</span>
              </button>
            `;
          })
          .join('')}
      </div>

      ${
        domeState.foodChainSolved
          ? ''
          : `
            <div class="organism-tray" role="group" aria-label="Biome Organisms">
              ${domeState.shuffledOrganisms
                .map((org) => {
                  const isSel = domeState.selectedOrganismId === org.id;
                  return `
                    <button
                      type="button"
                      class="organism-chip ${isSel ? 'selected' : ''}"
                      data-org-id="${org.id}"
                      id="org-${org.id}"
                    >
                      <span>${org.icon}</span>
                      <span>${org.name}</span>
                    </button>
                  `;
                })
                .join('')}
            </div>
          `
      }
    `;

    panel.querySelectorAll('[data-org-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playClick();
        domeState.selectedOrganismId = btn.dataset.orgId;
        renderFoodChainPanel();
      });
    });

    panel.querySelectorAll('[data-slot-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = placeOrganismInSlot(domeState, Number(btn.dataset.slotIdx));
        if (!res) return;

        if (res.status === 'solved') {
          sound.playBotRescue();
          if (res.rescuedBot) {
            recordBotRescued(res.rescuedBot.id);
            domeState.dockHighlight = {
              icon: res.rescuedBot.badge,
              title: `Food Chain Restored — Rescued ${res.rescuedBot.name}!`,
              message: res.rescuedBot.fact,
            };
          } else {
            domeState.dockHighlight = {
              icon: '🌿',
              title: 'Food Chain Restored!',
              message: 'Sunlight energy now flows smoothly from producer to consumer!',
            };
          }
        } else if (res.status === 'wrong_order') {
          sound.playQuizHint();
          domeState.dockHighlight = {
            icon: '💡',
            title: 'Check the Energy Flow Order!',
            message: res.hint,
          };
        } else {
          sound.playClick();
        }

        renderFoodChainPanel();
        updateHud();
        renderDock();
      });
    });
  }

  function renderDock() {
    const dock = container.querySelector('#biodome-dock');
    if (!dock || !domeState) return;
    const info = domeState.dockHighlight;

    dock.innerHTML = `
      <div class="circuit-status-block">
        <div class="circuit-status-badge ${domeState.allComplete ? 'powered' : ''}">${domeState.allComplete ? '🎉' : info.icon}</div>
        <div class="circuit-status-text">
          <strong>${domeState.allComplete ? 'Bio-Dome 100% Restored!' : info.title}</strong>
          <p>${domeState.allComplete ? 'Every adaptation cleared and the Food Chain is thriving! Take the Bio-Check Quiz to unlock the next dome!' : info.message}</p>
        </div>
      </div>

      ${
        domeState.allComplete
          ? `<button id="btn-open-bio-quiz" class="btn btn-gold" type="button">🦎 Complete Dome &amp; Take Quiz →</button>`
          : ''
      }
    `;

    dock.querySelector('#btn-open-bio-quiz')?.addEventListener('click', () => {
      sound.playBotRescue();
      openQuizGate();
    });
  }

  /* ===================== BIO-DOME SCIENCE QUIZ GATE ===================== */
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
    const root = container.querySelector('#bio-quiz-root');
    if (!root) return;
    if (!quizState || !activeDome) {
      root.innerHTML = '';
      return;
    }

    let card = root.querySelector('#p4-quiz-card');
    if (!card) {
      root.innerHTML = `
        <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="bquiz-title">
          <div class="modal-card" id="p4-quiz-card"></div>
        </div>
      `;
      card = root.querySelector('#p4-quiz-card');
    }

    const { quiz } = activeDome;
    const totalQ = quiz.questions.length;

    if (quizState.completed) {
      const nextDome = BIO_DOMES[activeDome.index + 1] || null;
      card.innerHTML = `
        <div class="quiz-header">
          <div class="quiz-rocket-icon">🦎</div>
          <div>
            <h2 id="bquiz-title">${activeDome.name} Balanced!</h2>
            <p style="color:var(--text-muted);font-weight:700;margin-top:4px;">
              Ecosystem at 100%! Your rescued Bio-Bots are safely in the Mothership Crew Deck!
            </p>
          </div>
        </div>

        <div class="quiz-fuel-bar">
          <div class="quiz-fuel-fill" style="width:100%;"></div>
        </div>

        <div class="quiz-feedback success">
          ${
            nextDome
              ? `🔓 Next Bio-Dome Unlocked: <strong>${nextDome.icon} ${nextDome.name}</strong> (${nextDome.conceptTag})!`
              : `🏆 ECO-MASTER! You balanced every Bio-Dome in Portal 4: Bio-Bot Animal Suits!`
          }
        </div>

        <div class="quiz-footer-actions">
          <button id="btn-bwin-map" class="btn btn-white btn-sm" type="button">Dome Map</button>
          <button id="btn-bwin-replay" class="btn btn-white btn-sm" type="button">Replay</button>
          ${
            nextDome
              ? `<button id="btn-bwin-next" class="btn btn-primary" type="button">Next Dome: ${nextDome.name} →</button>`
              : `<button id="btn-bwin-hub" class="btn btn-gold" type="button">Return to Mothership Hub →</button>`
          }
        </div>
      `;

      card.querySelector('#btn-bwin-map')?.addEventListener('click', () => {
        sound.playClick();
        renderDomeMap();
      });
      card.querySelector('#btn-bwin-replay')?.addEventListener('click', () => {
        sound.playClick();
        startDome(activeDome);
      });
      card.querySelector('#btn-bwin-next')?.addEventListener('click', () => {
        sound.playCannonLaunch();
        startDome(nextDome);
      });
      card.querySelector('#btn-bwin-hub')?.addEventListener('click', () => {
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
        <div class="quiz-rocket-icon">🦎</div>
        <div>
          <h2 id="bquiz-title">Bio-Dome Science Quiz</h2>
          <p style="color:var(--text-muted);font-weight:700;font-size:0.9rem;margin-top:3px;">
            Question ${quizState.qIndex + 1} of ${totalQ} • Ecosystem Balance: ${pct}%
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
                id="bquiz-opt-${idx}"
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
              <button id="btn-bquiz-next" class="btn btn-mint" type="button">
                ${quizState.qIndex + 1 < totalQ ? 'Next Question →' : '🦎 Complete Dome!'}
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

    card.querySelector('#btn-bquiz-next')?.addEventListener('click', () => {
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
        const stars = domeState.moves <= 12 ? 3 : 2;
        recordBioDomeCompleted(activeDome.id, activeDome.index, stars);
        quizState.completed = true;
        renderQuizModal();
      }
    });
  }

  /* ===================== 60FPS BIO-DOME RENDER LOOP ===================== */
  function loop(now) {
    if (mode !== 'play' || !domeState) return;
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    stepDomeAnimations(domeState, dt);

    const canvas = container.querySelector('#biodome-canvas');
    const viewport = container.querySelector('#biodome-viewport');
    if (canvas && viewport) {
      const rect = viewport.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(280, Math.floor(rect.width));
      const h = Math.max(180, Math.floor(rect.height));

      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }

      const ctx = canvas.getContext('2d');
      ctx.save();
      ctx.scale(dpr, dpr);
      renderBioDome(ctx, domeState, w, h);
      ctx.restore();
    }

    rafId = requestAnimationFrame(loop);
  }

  renderDomeMap();

  return {
    unmount() {
      stopLoop();
      container.innerHTML = '';
    },
  };
}
