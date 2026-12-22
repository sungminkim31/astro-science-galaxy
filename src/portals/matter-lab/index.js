/**
 * Portal 3: Astro's Matter Lab — Lab Map, Multi-Chamber Interactive Stage,
 * Molecule Vision Toggle, Freeze/Heat Rays, Saltwater & Beaker Controls, and Quiz Gates.
 */
import { MATTER_LABS, INGREDIENT_BY_ID } from './labs.js';
import {
  createLabState,
  applyThermalRay,
  applySaltScoop,
  toggleBeakerIngredient,
  stepMatterAnimations,
} from './simulator.js';
import { renderMatterChamber } from './renderer.js';
import {
  loadProgress,
  recordBotRescued,
  recordMatterLabCompleted,
} from '../../core/storage.js';
import { sound } from '../../core/audio.js';

export function mountMatterLab(container, { onExitToHub }) {
  let mode = 'map'; // 'map' | 'play'
  let activeLab = null;
  let labState = null;
  let rafId = null;
  let lastTs = 0;
  let quizState = null;

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function getLabBots(lab) {
    return lab.chambers.flatMap((c) => c.bots || []);
  }

  /* ===================== LAB SELECTION MAP ===================== */
  function renderLabMap() {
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
              <h1>🧪 Portal 3: Astro's Matter Lab</h1>
              <p>Freeze, melt, boil, float, and mix safe chemical reactions to rescue all 12 Matter Science Bots!</p>
            </div>
            <div class="hub-actions">
              <button id="btn-matter-hub" class="btn btn-white btn-sm" type="button">← Mothership Hub</button>
              <button id="btn-matter-map-mute" class="btn btn-white btn-icon" type="button" aria-label="Toggle Sound">
                ${sound.isMuted() ? '🔇' : '🔊'}
              </button>
            </div>
          </header>

          <div id="matter-map-notice"></div>

          <section class="planet-cards" aria-label="Matter Labs">
            ${MATTER_LABS.map((lab) => {
              const unlocked = lab.index < progress.unlockedMatterLabCount;
              const completed = progress.completedMatterLabs.includes(lab.id);
              const bots = getLabBots(lab);
              const botsFound = bots.filter((b) => rescuedSet.has(b.id)).length;
              const bestStars = progress.matterLabStars[lab.id] || 0;

              return `
                <article
                  class="planet-card ${unlocked ? 'unlocked' : 'locked'}"
                  data-card-lab-id="${lab.id}"
                  ${unlocked ? '' : 'tabindex="0" role="button"'}
                  aria-label="${lab.name}${unlocked ? '' : ' (Locked)'}"
                >
                  <div class="planet-card-head">
                    <div class="planet-orb" style="background:${lab.orbGradient};" aria-hidden="true">
                      ${lab.icon}
                    </div>
                    <div>
                      <span class="planet-gravity-pill">${lab.conceptTag}</span>
                      <h3>${lab.index + 1}. ${lab.name}</h3>
                      <p style="font-size:0.86rem;color:var(--text-muted);font-weight:700;">${lab.subtitle}</p>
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
                            ${completed ? '✅ Lab Complete!' : '🧪 Ready to Experiment'}
                          </span>
                          <button
                            id="btn-lab-${lab.id}"
                            class="btn ${completed ? 'btn-mint' : 'btn-primary'} btn-sm"
                            data-lab-id="${lab.id}"
                            type="button"
                          >
                            ${completed ? 'Play Again' : 'Enter Lab →'}
                          </button>
                        `
                        : `
                          <span class="portal-status-tag">🔒 Pass ${MATTER_LABS[lab.index - 1].name} Quiz to Unlock</span>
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
      const slot = container.querySelector('#matter-map-notice');
      if (!slot) return;
      slot.innerHTML = `
        <div class="hub-notice-banner" role="status" aria-live="polite">
          <span>${msg}</span>
          <button id="btn-dismiss-mmap" class="btn btn-white btn-sm" type="button">Got it</button>
        </div>
      `;
      slot.querySelector('#btn-dismiss-mmap')?.addEventListener('click', () => {
        slot.innerHTML = '';
      });
    };

    container.querySelector('#btn-matter-hub')?.addEventListener('click', () => {
      sound.playClick();
      onExitToHub();
    });
    container.querySelector('#btn-matter-map-mute')?.addEventListener('click', () => {
      sound.toggleMute();
      const btn = container.querySelector('#btn-matter-map-mute');
      if (btn) btn.textContent = sound.isMuted() ? '🔇' : '🔊';
    });
    container.querySelectorAll('[data-card-lab-id]').forEach((card) => {
      const activate = () => {
        const lab = MATTER_LABS.find((l) => l.id === card.dataset.cardLabId);
        if (!lab) return;
        if (lab.index < progress.unlockedMatterLabCount) {
          sound.playClick();
          startLab(lab);
        } else {
          sound.playQuizHint();
          showNotice(`🔒 Pass ${MATTER_LABS[lab.index - 1].name}'s Chemistry Quiz first to unlock ${lab.icon} ${lab.name}!`);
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
    container.querySelectorAll('[data-lab-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playClick();
        const lab = MATTER_LABS.find((l) => l.id === btn.dataset.labId);
        if (lab) startLab(lab);
      });
    });
  }

  /* ===================== ACTIVE MATTER LAB STAGE ===================== */
  function startLab(lab) {
    stopLoop();
    mode = 'play';
    activeLab = lab;
    quizState = null;
    labState = createLabState(lab);

    container.innerHTML = `
      <div class="matter-stage-shell">
        <header class="game-hud">
          <div class="hud-group">
            <button id="btn-matter-map" class="btn btn-white btn-sm" type="button">← Labs</button>
            <div class="hud-pill">
              <span>${lab.icon} ${lab.name}</span>
              <span style="color:var(--astro-blue);">• ${lab.conceptTag}</span>
            </div>
          </div>

          <div class="hud-group">
            <div id="hud-matter-chambers" class="hud-pill">🧪 0 / ${lab.chambers.length} Solved</div>
            <button id="btn-toggle-molecules" class="btn btn-white btn-sm" type="button" aria-pressed="true">
              🔬 Molecules: On
            </button>
            <button id="btn-matter-reset" class="btn btn-white btn-sm" type="button">↻ Reset</button>
            <button id="btn-matter-mute" class="btn btn-white btn-icon" type="button" aria-label="Toggle Sound">
              ${sound.isMuted() ? '🔇' : '🔊'}
            </button>
          </div>
        </header>

        <main class="matter-main">
          <div class="matter-chambers-grid" id="matter-chambers-grid">
            ${labState.chambers
              .map(
                (ch) => `
                  <section class="matter-chamber-card" id="chamber-card-${ch.id}">
                    <div class="chamber-header">
                      <div class="chamber-title-group">
                        <h3>${ch.title}</h3>
                        <p>${ch.goalText}</p>
                      </div>
                      <span class="chamber-state-pill" id="pill-${ch.id}">Ready</span>
                    </div>
                    <div class="chamber-canvas-wrap">
                      <canvas class="chamber-canvas" id="canvas-${ch.id}"></canvas>
                    </div>
                    <div class="chamber-controls" id="controls-${ch.id}"></div>
                  </section>
                `
              )
              .join('')}
          </div>

          <div class="matter-dock" id="matter-dock"></div>
        </main>

        <div id="matter-quiz-root"></div>
      </div>
    `;

    bindStageHeaderEvents();
    renderAllChamberControls();
    renderDock();

    lastTs = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  function bindStageHeaderEvents() {
    container.querySelector('#btn-matter-map')?.addEventListener('click', () => {
      sound.playClick();
      renderLabMap();
    });
    container.querySelector('#btn-matter-reset')?.addEventListener('click', () => {
      sound.playTeleport();
      startLab(activeLab);
    });
    container.querySelector('#btn-matter-mute')?.addEventListener('click', () => {
      sound.toggleMute();
      const btn = container.querySelector('#btn-matter-mute');
      if (btn) btn.textContent = sound.isMuted() ? '🔇' : '🔊';
    });
    container.querySelector('#btn-toggle-molecules')?.addEventListener('click', (e) => {
      sound.playClick();
      labState.showMolecules = !labState.showMolecules;
      e.currentTarget.textContent = labState.showMolecules ? '🔬 Molecules: On' : '🔬 Molecules: Off';
      e.currentTarget.setAttribute('aria-pressed', String(labState.showMolecules));
    });
  }

  function renderChamberControls(ch) {
    const card = container.querySelector(`#chamber-card-${ch.id}`);
    const pill = container.querySelector(`#pill-${ch.id}`);
    const ctrl = container.querySelector(`#controls-${ch.id}`);
    if (!card || !pill || !ctrl) return;

    card.classList.toggle('solved', ch.solved);

    if (ch.kind === 'thermal') {
      const label =
        ch.substance === 'air'
          ? ch.phase === 'gas'
            ? '🎈 HOT AIR'
            : '🌬️ COOL AIR'
          : ch.phase === 'solid'
            ? '🧊 SOLID'
            : ch.phase === 'gas'
              ? '💨 STEAM'
              : '💧 LIQUID';
      pill.textContent = ch.solved ? `✅ ${label}` : `${label} (${ch.temp}°C)`;
      pill.className = `chamber-state-pill ${ch.solved ? 'solved' : ch.phase}`;

      ctrl.innerHTML = `
        <button class="ray-btn ray-btn-freeze" data-ray="freeze" data-ch="${ch.id}" id="btn-freeze-${ch.id}" type="button">
          ❄️ Freeze Ray (−${ch.stepTemp}°C)
        </button>
        <button class="ray-btn ray-btn-heat" data-ray="heat" data-ch="${ch.id}" id="btn-heat-${ch.id}" type="button">
          🔥 Heat Booster (+${ch.stepTemp}°C)
        </button>
      `;

      ctrl.querySelectorAll('[data-ray]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const dir = btn.dataset.ray;
          const res = applyThermalRay(labState, ch.id, dir);
          if (!res) return;
          sound.playJump(dir === 'heat' ? 0.5 : 1.1);

          if (res.newlyRescuedBots.length > 0) {
            sound.playBotRescue();
            for (const b of res.newlyRescuedBots) recordBotRescued(b.id);
            const first = res.newlyRescuedBots[0];
            labState.dockHighlight = {
              icon: first.badge,
              title: `Rescued ${first.name}!`,
              message: first.fact,
            };
          } else if (res.isSolved) {
            sound.playStar();
            labState.dockHighlight = {
              icon: '✅',
              title: `${ch.title} Complete!`,
              message: `Perfect! Reached ${res.temp}°C (${res.phase.toUpperCase()}).`,
            };
          } else {
            labState.dockHighlight = {
              icon: dir === 'heat' ? '🔥' : '❄️',
              title: `${ch.title}: ${res.temp}°C (${res.phase.toUpperCase()})`,
              message: ch.goalText,
            };
          }

          renderChamberControls(ch);
          updateHud();
          renderDock();
        });
      });
    } else if (ch.kind === 'saltwater') {
      pill.textContent = ch.solved ? '✅ FLOATING!' : `🧂 ${ch.salt} / ${ch.targetSalt} Scoops`;
      pill.className = `chamber-state-pill ${ch.solved ? 'solved' : 'liquid'}`;

      ctrl.innerHTML = `
        <button class="ray-btn ray-btn-salt" data-salt="-1" id="btn-salt-rem-${ch.id}" type="button" ${ch.salt <= 0 ? 'disabled' : ''}>
          💧 Fresh Water
        </button>
        <button class="ray-btn ray-btn-heat" data-salt="1" id="btn-salt-add-${ch.id}" type="button" ${ch.salt >= ch.maxSalt ? 'disabled' : ''}>
          🧂 Add Salt Scoop
        </button>
      `;

      ctrl.querySelectorAll('[data-salt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const res = applySaltScoop(labState, ch.id, Number(btn.dataset.salt));
          if (!res) return;
          sound.playClick();
          if (res.newlyRescuedBots.length > 0) {
            sound.playBotRescue();
            for (const b of res.newlyRescuedBots) recordBotRescued(b.id);
            const first = res.newlyRescuedBots[0];
            labState.dockHighlight = {
              icon: first.badge,
              title: `Rescued ${first.name}!`,
              message: first.fact,
            };
          } else {
            labState.dockHighlight = {
              icon: '🧂',
              title: `Saltwater Density: ${res.salt} / ${ch.targetSalt} Scoops`,
              message: res.isSolved
                ? 'Super dense saltwater! The Sub-Bot floated right up!'
                : 'Keep adding salt scoops to increase water density!',
            };
          }
          renderChamberControls(ch);
          updateHud();
          renderDock();
        });
      });
    } else if (ch.kind === 'beaker') {
      pill.textContent = ch.solved ? '✅ REACTION READY!' : `${ch.selectedIngredients.length} / 2 Mixed`;
      pill.className = `chamber-state-pill ${ch.solved ? 'solved' : 'gas'}`;

      ctrl.innerHTML = ch.allowedIngredients
        .map((id) => {
          const ing = INGREDIENT_BY_ID[id];
          const added = ch.selectedIngredients.includes(id);
          return `
            <button
              type="button"
              class="ing-chip ${added ? 'added' : ''}"
              data-ing="${id}"
              id="btn-ing-${ch.id}-${id}"
            >
              <span>${ing.icon}</span>
              <span>${ing.name}</span>
            </button>
          `;
        })
        .join('');

      ctrl.querySelectorAll('[data-ing]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const res = toggleBeakerIngredient(labState, ch.id, btn.dataset.ing);
          if (!res) return;

          if (res.newlyRescuedBots.length > 0) {
            sound.playBotRescue();
            for (const b of res.newlyRescuedBots) recordBotRescued(b.id);
            const first = res.newlyRescuedBots[0];
            labState.dockHighlight = {
              icon: first.badge,
              title: `${res.mixResult.title} — Rescued ${first.name}!`,
              message: first.fact,
            };
          } else if (res.isSolved) {
            sound.playCannonLaunch();
            labState.dockHighlight = {
              icon: '🧪',
              title: res.mixResult.title,
              message: res.mixResult.message,
            };
          } else {
            sound.playClick();
            labState.dockHighlight = {
              icon: '🧪',
              title: res.mixResult.title,
              message: res.mixResult.message,
            };
          }

          renderChamberControls(ch);
          updateHud();
          renderDock();
        });
      });
    }
  }

  function renderAllChamberControls() {
    for (const ch of labState.chambers) renderChamberControls(ch);
    updateHud();
  }

  function updateHud() {
    const solvedCount = labState.chambers.filter((c) => c.solved).length;
    const el = container.querySelector('#hud-matter-chambers');
    if (el) el.textContent = `🧪 ${solvedCount} / ${labState.chambers.length} Solved`;
  }

  function renderDock() {
    const dock = container.querySelector('#matter-dock');
    if (!dock || !labState) return;
    const info = labState.dockHighlight;

    dock.innerHTML = `
      <div class="circuit-status-block">
        <div class="circuit-status-badge ${labState.allSolved ? 'powered' : ''}">${labState.allSolved ? '🎉' : info.icon}</div>
        <div class="circuit-status-text">
          <strong>${labState.allSolved ? 'All Matter Chambers Complete!' : info.title}</strong>
          <p>${labState.allSolved ? 'Awesome chemistry! Click the button to pass the Chemistry Quiz and unlock the next lab!' : info.message}</p>
        </div>
      </div>

      ${
        labState.allSolved
          ? `<button id="btn-open-matter-quiz" class="btn btn-gold" type="button">🧪 Complete Lab &amp; Take Quiz →</button>`
          : `<span class="portal-status-tag">🔬 Toggle Molecule Vision to see atoms move!</span>`
      }
    `;

    dock.querySelector('#btn-open-matter-quiz')?.addEventListener('click', () => {
      sound.playBotRescue();
      openQuizGate();
    });
  }

  /* ===================== CHEMISTRY SCIENCE QUIZ GATE ===================== */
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
    const root = container.querySelector('#matter-quiz-root');
    if (!root) return;
    if (!quizState || !activeLab) {
      root.innerHTML = '';
      return;
    }

    let card = root.querySelector('#p3-quiz-card');
    if (!card) {
      root.innerHTML = `
        <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="mquiz-title">
          <div class="modal-card" id="p3-quiz-card"></div>
        </div>
      `;
      card = root.querySelector('#p3-quiz-card');
    }

    const { quiz } = activeLab;
    const totalQ = quiz.questions.length;

    if (quizState.completed) {
      const nextLab = MATTER_LABS[activeLab.index + 1] || null;
      card.innerHTML = `
        <div class="quiz-header">
          <div class="quiz-rocket-icon">🧪</div>
          <div>
            <h2 id="mquiz-title">${activeLab.name} Complete!</h2>
            <p style="color:var(--text-muted);font-weight:700;margin-top:4px;">
              Chemistry Core at 100%! Rescued Matter Bots are now on the Mothership Crew Deck!
            </p>
          </div>
        </div>

        <div class="quiz-fuel-bar">
          <div class="quiz-fuel-fill" style="width:100%;"></div>
        </div>

        <div class="quiz-feedback success">
          ${
            nextLab
              ? `🔓 Next Matter Lab Unlocked: <strong>${nextLab.icon} ${nextLab.name}</strong> (${nextLab.conceptTag})!`
              : `🏆 CHEMISTRY MASTER! You completed every lab in Portal 3: Astro's Matter Lab!`
          }
        </div>

        <div class="quiz-footer-actions">
          <button id="btn-mwin-map" class="btn btn-white btn-sm" type="button">Lab Map</button>
          <button id="btn-mwin-replay" class="btn btn-white btn-sm" type="button">Replay</button>
          ${
            nextLab
              ? `<button id="btn-mwin-next" class="btn btn-primary" type="button">Next Lab: ${nextLab.name} →</button>`
              : `<button id="btn-mwin-hub" class="btn btn-gold" type="button">Return to Mothership Hub →</button>`
          }
        </div>
      `;

      card.querySelector('#btn-mwin-map')?.addEventListener('click', () => {
        sound.playClick();
        renderLabMap();
      });
      card.querySelector('#btn-mwin-replay')?.addEventListener('click', () => {
        sound.playClick();
        startLab(activeLab);
      });
      card.querySelector('#btn-mwin-next')?.addEventListener('click', () => {
        sound.playCannonLaunch();
        startLab(nextLab);
      });
      card.querySelector('#btn-mwin-hub')?.addEventListener('click', () => {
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
        <div class="quiz-rocket-icon">🧪</div>
        <div>
          <h2 id="mquiz-title">Matter Lab Science Quiz</h2>
          <p style="color:var(--text-muted);font-weight:700;font-size:0.9rem;margin-top:3px;">
            Question ${quizState.qIndex + 1} of ${totalQ} • Lab Mastery: ${pct}%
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
                id="mquiz-opt-${idx}"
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
              <button id="btn-mquiz-next" class="btn btn-mint" type="button">
                ${quizState.qIndex + 1 < totalQ ? 'Next Question →' : '🧪 Complete Lab!'}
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

    card.querySelector('#btn-mquiz-next')?.addEventListener('click', () => {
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
        const stars = labState.actionsCount <= 18 ? 3 : 2;
        recordMatterLabCompleted(activeLab.id, activeLab.index, stars);
        quizState.completed = true;
        renderQuizModal();
      }
    });
  }

  /* ===================== 60FPS CHAMBER RENDER LOOP ===================== */
  function loop(now) {
    if (mode !== 'play' || !labState) return;
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    stepMatterAnimations(labState, dt);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    for (const ch of labState.chambers) {
      const canvas = container.querySelector(`#canvas-${ch.id}`);
      if (!canvas) continue;
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(180, Math.floor(rect.width));
      const h = Math.max(120, Math.floor(rect.height));

      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }

      const ctx = canvas.getContext('2d');
      ctx.save();
      ctx.scale(dpr, dpr);
      renderMatterChamber(ctx, ch, labState.showMolecules, labState.time, w, h);
      ctx.restore();
    }

    rafId = requestAnimationFrame(loop);
  }

  renderLabMap();

  return {
    unmount() {
      stopLoop();
      container.innerHTML = '';
    },
  };
}
