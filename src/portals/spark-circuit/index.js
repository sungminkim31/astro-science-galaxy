/**
 * Portal 2: Spark-Bot Circuit Rescue — Lab Room Map, Interactive Circuit Workbench,
 * Material Tray, Magnet Flip Controls, and Core Science Quiz Gates.
 */
import { CIRCUIT_ROOMS, MATERIALS } from './rooms.js';
import {
  createRoomState,
  interactWithCell,
  stepCircuitAnimations,
} from './simulator.js';
import { renderCircuitBoard, pointToCell } from './renderer.js';
import {
  loadProgress,
  recordBotRescued,
  recordCircuitRoomCompleted,
} from '../../core/storage.js';
import { sound } from '../../core/audio.js';

export function mountSparkCircuit(container, { onExitToHub }) {
  let mode = 'map'; // 'map' | 'play'
  let activeRoom = null;
  let roomState = null;
  let rafId = null;
  let lastTs = 0;
  let hoverCell = null;
  let toastTimeout = null;
  let quizState = null;
  let dockHighlight = null;

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (toastTimeout) {
      clearTimeout(toastTimeout);
      toastTimeout = null;
    }
    hoverCell = null;
  }

  function getRoomBots(room) {
    return room.tiles.filter((t) => t.type === 'bot' && t.bot).map((t) => t.bot);
  }

  /* ===================== LAB ROOM SELECTION MAP ===================== */
  function renderRoomMap() {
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
              <h1>⚡ Portal 2: Spark-Bot Circuit Rescue</h1>
              <p>Complete closed circuits, test conductors vs. insulators, and flip magnetic poles to wake up sleeping Science Bots!</p>
            </div>
            <div class="hub-actions">
              <button id="btn-circuit-hub" class="btn btn-white btn-sm" type="button">← Mothership Hub</button>
              <button id="btn-circuit-map-mute" class="btn btn-white btn-icon" type="button" aria-label="Toggle Sound">
                ${sound.isMuted() ? '🔇' : '🔊'}
              </button>
            </div>
          </header>

          <div id="room-map-notice"></div>

          <section class="planet-cards" aria-label="Circuit Rescue Labs">
            ${CIRCUIT_ROOMS.map((room) => {
              const unlocked = room.index < progress.unlockedCircuitRoomCount;
              const completed = progress.completedCircuitRooms.includes(room.id);
              const bots = getRoomBots(room);
              const botsFound = bots.filter((b) => rescuedSet.has(b.id)).length;
              const bestStars = progress.circuitRoomStars[room.id] || 0;

              return `
                <article
                  class="planet-card ${unlocked ? 'unlocked' : 'locked'}"
                  data-card-room-id="${room.id}"
                  ${unlocked ? '' : 'tabindex="0" role="button"'}
                  aria-label="${room.name}${unlocked ? '' : ' (Locked)'}"
                >
                  <div class="planet-card-head">
                    <div class="planet-orb" style="background:${room.orbGradient};" aria-hidden="true">
                      ${room.icon}
                    </div>
                    <div>
                      <span class="planet-gravity-pill">${room.conceptTag}</span>
                      <h3>${room.index + 1}. ${room.name}</h3>
                      <p style="font-size:0.86rem;color:var(--text-muted);font-weight:700;">${room.subtitle}</p>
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
                            ${completed ? '✅ Lab Powered!' : '⚡ Ready to Wire'}
                          </span>
                          <button
                            id="btn-room-${room.id}"
                            class="btn ${completed ? 'btn-mint' : 'btn-primary'} btn-sm"
                            data-room-id="${room.id}"
                            type="button"
                          >
                            ${completed ? 'Play Again' : 'Enter Lab →'}
                          </button>
                        `
                        : `
                          <span class="portal-status-tag">🔒 Pass ${CIRCUIT_ROOMS[room.index - 1].name} Quiz to Unlock</span>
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
      const slot = container.querySelector('#room-map-notice');
      if (!slot) return;
      slot.innerHTML = `
        <div class="hub-notice-banner" role="status" aria-live="polite">
          <span>${msg}</span>
          <button id="btn-dismiss-rmap-notice" class="btn btn-white btn-sm" type="button">Got it</button>
        </div>
      `;
      slot.querySelector('#btn-dismiss-rmap-notice')?.addEventListener('click', () => {
        slot.innerHTML = '';
      });
    };

    container.querySelector('#btn-circuit-hub')?.addEventListener('click', () => {
      sound.playClick();
      onExitToHub();
    });
    container.querySelector('#btn-circuit-map-mute')?.addEventListener('click', () => {
      sound.toggleMute();
      const btn = container.querySelector('#btn-circuit-map-mute');
      if (btn) btn.textContent = sound.isMuted() ? '🔇' : '🔊';
    });
    container.querySelectorAll('[data-card-room-id]').forEach((card) => {
      const activate = () => {
        const room = CIRCUIT_ROOMS.find((r) => r.id === card.dataset.cardRoomId);
        if (!room) return;
        const unlocked = room.index < progress.unlockedCircuitRoomCount;
        if (unlocked) {
          sound.playClick();
          startRoom(room);
        } else {
          sound.playQuizHint();
          showMapNotice(`🔒 Pass ${CIRCUIT_ROOMS[room.index - 1].name}'s Core Quiz first to unlock ${room.icon} ${room.name}!`);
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
    container.querySelectorAll('[data-room-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playClick();
        const room = CIRCUIT_ROOMS.find((r) => r.id === btn.dataset.roomId);
        if (room) startRoom(room);
      });
    });
  }

  /* ===================== ACTIVE CIRCUIT WORKBENCH STAGE ===================== */
  function startRoom(room) {
    stopLoop();
    mode = 'play';
    activeRoom = room;
    quizState = null;
    roomState = createRoomState(room);
    const totalBots = getRoomBots(room).length;

    container.innerHTML = `
      <div class="circuit-stage-shell">
        <header class="game-hud">
          <div class="hud-group">
            <button id="btn-room-map" class="btn btn-white btn-sm" type="button">← Labs</button>
            <div class="hud-pill">
              <span>${room.icon} ${room.name}</span>
              <span style="color:var(--astro-blue);">• ${room.conceptTag}</span>
            </div>
          </div>

          <div class="hud-group">
            <div id="hud-circuit-state" class="hud-pill">🔌 Open Circuit</div>
            <div id="hud-circuit-bots" class="hud-pill">🤖 0 / ${totalBots} Awake</div>
            <button id="btn-room-reset" class="btn btn-white btn-sm" type="button">↻ Reset</button>
            <button id="btn-room-mute" class="btn btn-white btn-icon" type="button" aria-label="Toggle Sound">
              ${sound.isMuted() ? '🔇' : '🔊'}
            </button>
          </div>
        </header>

        <main class="circuit-main">
          <div class="circuit-board-frame" id="circuit-board-frame">
            <canvas id="circuit-canvas" class="circuit-canvas"></canvas>
            <div id="circuit-toast-root"></div>
          </div>

          <div class="circuit-dock" id="circuit-dock"></div>

          <div class="circuit-legend-row" aria-label="Wire Color Guide">
            <span><span class="legend-dot" style="background:#9eb4ce;"></span>Unpowered Wire</span>
            <span><span class="legend-dot" style="background:#38b6ff;"></span>Live Voltage (Open Gap Ahead)</span>
            <span><span class="legend-dot" style="background:#ffbc1f;"></span>Closed Loop Current Flowing!</span>
          </div>
        </main>

        <div id="circuit-quiz-root"></div>
      </div>
    `;

    renderDock();
    bindStageEvents();
    showToast(room.icon, `${room.name} — ${room.conceptTag}`, room.missionHint);

    lastTs = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  function renderDock() {
    const dock = container.querySelector('#circuit-dock');
    if (!dock || !roomState || !activeRoom) return;

    const totalBots = getRoomBots(activeRoom).length;
    const awakeBots = roomState.tiles.filter((t) => t.type === 'bot' && t.bot && t.bot.awake).length;

    const statusBadge = roomState.allBotsAwake
      ? '🎉'
      : dockHighlight
        ? dockHighlight.icon
        : roomState.circuitClosed
          ? '⚡'
          : '🔌';
    const statusTitle = roomState.allBotsAwake
      ? 'All Science Bots Awake!'
      : dockHighlight
        ? dockHighlight.title
        : roomState.circuitClosed
          ? 'Closed Loop Active — Check Remaining Bots!'
          : 'Circuit Is Open — Complete the Loop!';
    const statusDesc = roomState.allBotsAwake
      ? 'Awesome wiring! Click the glowing button to power the Core Quiz and unlock the next lab!'
      : dockHighlight
        ? dockHighlight.message
        : roomState.lastEventText;

    dock.innerHTML = `
      <div class="circuit-status-block">
        <div class="circuit-status-badge ${roomState.allBotsAwake ? 'powered' : ''}">${statusBadge}</div>
        <div class="circuit-status-text">
          <strong>${statusTitle}</strong>
          <p>${statusDesc}</p>
        </div>
      </div>

      ${
        roomState.allBotsAwake
          ? `
            <button id="btn-open-circuit-quiz" class="btn btn-gold" type="button">
              ⚡ Power Up Core &amp; Take Quiz →
            </button>
          `
          : activeRoom.hasMaterialTray
            ? `
              <div class="material-tray" role="group" aria-label="Material Test Tray">
                ${MATERIALS.map((m) => `
                  <button
                    type="button"
                    class="material-chip ${roomState.selectedMaterial === m.id ? 'selected' : ''}"
                    data-material-id="${m.id}"
                    id="mat-${m.id}"
                  >
                    <span>${m.icon}</span>
                    <span>${m.name}</span>
                  </button>
                `).join('')}
              </div>
            `
            : `
              <span class="portal-status-tag">🤖 ${awakeBots} / ${totalBots} Bots Awake</span>
            `
      }
    `;

    dock.querySelectorAll('[data-material-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playClick();
        roomState.selectedMaterial = btn.dataset.materialId;
        renderDock();
      });
    });

    dock.querySelector('#btn-open-circuit-quiz')?.addEventListener('click', () => {
      sound.playBotRescue();
      openQuizGate();
    });
  }

  function updateHud() {
    if (!roomState || !activeRoom) return;
    const totalBots = getRoomBots(activeRoom).length;
    const awakeBots = roomState.tiles.filter((t) => t.type === 'bot' && t.bot && t.bot.awake).length;

    const stateEl = container.querySelector('#hud-circuit-state');
    const botsEl = container.querySelector('#hud-circuit-bots');
    if (stateEl) {
      stateEl.textContent = roomState.circuitClosed ? '⚡ Closed Loop!' : '🔌 Open Circuit';
    }
    if (botsEl) {
      botsEl.textContent = `🤖 ${awakeBots} / ${totalBots} Awake`;
    }
  }

  function showToast(icon, title, message) {
    dockHighlight = { icon, title, message };
    renderDock();
  }

  function bindStageEvents() {
    container.querySelector('#btn-room-map')?.addEventListener('click', () => {
      sound.playClick();
      renderRoomMap();
    });
    container.querySelector('#btn-room-reset')?.addEventListener('click', () => {
      sound.playTeleport();
      startRoom(activeRoom);
    });
    container.querySelector('#btn-room-mute')?.addEventListener('click', () => {
      sound.toggleMute();
      const btn = container.querySelector('#btn-room-mute');
      if (btn) btn.textContent = sound.isMuted() ? '🔇' : '🔊';
    });

    const canvas = container.querySelector('#circuit-canvas');
    if (!canvas) return;

    canvas.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      hoverCell = pointToCell(activeRoom, rect.width, rect.height, e.clientX - rect.left, e.clientY - rect.top);
    });
    canvas.addEventListener('pointerleave', () => {
      hoverCell = null;
    });

    canvas.addEventListener('click', (e) => {
      if (quizState || !roomState) return;
      const rect = canvas.getBoundingClientRect();
      const cell = pointToCell(activeRoom, rect.width, rect.height, e.clientX - rect.left, e.clientY - rect.top);
      if (!cell) return;

      const res = interactWithCell(roomState, cell.r, cell.c);
      if (res.action === 'none') return;

      if (res.action === 'rotate') {
        sound.playClick();
        dockHighlight = null;
        roomState.lastEventText = res.circuitClosed
          ? 'Zap! Electricity is flowing through the closed circuit!'
          : 'Rotated wire! Keep connecting a full loop from + back to −.';
      } else if (res.action === 'inspect_bot') {
        if (res.bot.awake) {
          sound.playStar();
          showToast(res.bot.badge, `${res.bot.name} Is Awake!`, res.bot.fact);
        } else {
          sound.playClick();
          showToast(
            '😴',
            `${res.bot.name} Is Asleep!`,
            `Connect an unbroken glowing loop from Battery + through ${res.bot.name} back to − to wake it up!`
          );
        }
        return;
      } else if (res.action === 'inspect_locked') {
        sound.playClick();
        showToast(
          '🔩',
          'Bolted Deck Wire',
          'This wire is bolted in place! Tap the raised white tiles with ↻ arrows, switches, sockets, or magnets instead.'
        );
        return;
      } else if (res.action === 'inspect_battery') {
        sound.playClick();
        showToast(
          '⚡',
          res.tile.type === 'source' ? 'Battery + Output' : 'Battery − Return',
          'Electricity flows out of + (Red) and must travel all the way around a closed loop back to − (Blue)!'
        );
        return;
      } else if (res.action === 'inspect_magblock') {
        sound.playClick();
        showToast(
          '🧲',
          `Magnetized Iron Wire (${res.magBlock.blockPole} Pole)`,
          'This sliding iron block moves with magnetic force! Tap the Red/Blue Bar Magnet to ATTRACT (pull) or REPEL (push) it!'
        );
        return;
      } else if (res.action === 'switch') {
        sound.playSpring();
        dockHighlight = null;
        roomState.lastEventText = res.closed
          ? 'Switch flipped ON! The metal bridge closed so current can pass!'
          : 'Switch flipped OFF! That opens a gap in this branch.';
      } else if (res.action === 'socket') {
        if (res.material) {
          if (res.material.conductor) {
            sound.playStar();
            roomState.lastEventText = `${res.material.name} CONDUCTS electricity!`;
            showToast(res.material.icon, `${res.material.name} = Conductor!`, res.material.fact);
          } else {
            sound.playQuizHint();
            roomState.lastEventText = `${res.material.name} is an insulator—electricity bounces off! Try a metal!`;
            showToast(res.material.icon, `${res.material.name} = Insulator!`, res.material.fact);
          }
        } else {
          sound.playClick();
          dockHighlight = null;
          roomState.lastEventText = 'Socket cleared! Pick a material below and tap the socket.';
        }
      } else if (res.action === 'magnet') {
        sound.playJump(res.attracted ? 0.8 : 0.35);
        const msg = res.attracted
          ? `Flipped to ${res.pole}! Opposite poles ATTRACT — pulling the iron wire block closer!`
          : `Flipped to ${res.pole}! Matching poles REPEL — pushing the iron wire block away!`;
        roomState.lastEventText = msg;
        showToast('🧲', res.attracted ? 'Opposite Poles ATTRACT!' : 'Same Poles REPEL!', msg);
      }

      if (res.newlyAwakenedBots && res.newlyAwakenedBots.length > 0) {
        sound.playBotRescue();
        for (const bot of res.newlyAwakenedBots) {
          recordBotRescued(bot.id);
        }
        const first = res.newlyAwakenedBots[0];
        showToast(first.badge, `Woke Up ${first.name}!`, first.fact);
      }

      updateHud();
      renderDock();
    });
  }

  /* ===================== CORE SCIENCE QUIZ GATE ===================== */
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
    const root = container.querySelector('#circuit-quiz-root');
    if (!root) return;

    if (!quizState || !activeRoom) {
      root.innerHTML = '';
      return;
    }

    let card = root.querySelector('#p2-quiz-card');
    if (!card) {
      root.innerHTML = `
        <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="cquiz-title">
          <div class="modal-card" id="p2-quiz-card"></div>
        </div>
      `;
      card = root.querySelector('#p2-quiz-card');
    }

    const { quiz } = activeRoom;
    const totalQ = quiz.questions.length;

    if (quizState.completed) {
      const nextRoom = CIRCUIT_ROOMS[activeRoom.index + 1] || null;
      card.innerHTML = `
        <div class="quiz-header">
          <div class="quiz-rocket-icon">⚡</div>
          <div>
            <h2 id="cquiz-title">${activeRoom.name} Powered Up!</h2>
            <p style="color:var(--text-muted);font-weight:700;margin-top:4px;">
              Lab Core at 100%! Your rescued Spark Bots are safely in the Mothership Crew Deck!
            </p>
          </div>
        </div>

        <div class="quiz-fuel-bar">
          <div class="quiz-fuel-fill" style="width:100%;"></div>
        </div>

        <div class="quiz-feedback success">
          ${
            nextRoom
              ? `🔓 Next Lab Unlocked: <strong>${nextRoom.icon} ${nextRoom.name}</strong> (${nextRoom.conceptTag})!`
              : `🏆 INCREDIBLE! You restored full power to the Mothership and completed Portal 2!`
          }
        </div>

        <div class="quiz-footer-actions">
          <button id="btn-cwin-map" class="btn btn-white btn-sm" type="button">Lab Map</button>
          <button id="btn-cwin-replay" class="btn btn-white btn-sm" type="button">Replay</button>
          ${
            nextRoom
              ? `<button id="btn-cwin-next" class="btn btn-primary" type="button">Next Lab: ${nextRoom.name} →</button>`
              : `<button id="btn-cwin-hub" class="btn btn-gold" type="button">Return to Mothership Hub →</button>`
          }
        </div>
      `;

      card.querySelector('#btn-cwin-map')?.addEventListener('click', () => {
        sound.playClick();
        renderRoomMap();
      });
      card.querySelector('#btn-cwin-replay')?.addEventListener('click', () => {
        sound.playClick();
        startRoom(activeRoom);
      });
      card.querySelector('#btn-cwin-next')?.addEventListener('click', () => {
        sound.playCannonLaunch();
        startRoom(nextRoom);
      });
      card.querySelector('#btn-cwin-hub')?.addEventListener('click', () => {
        sound.playClick();
        onExitToHub();
      });
      return;
    }

    const q = quiz.questions[quizState.qIndex];
    const chargePct = Math.round(((quizState.qIndex + (quizState.answeredCorrect ? 1 : 0)) / totalQ) * 100);
    const letters = ['A', 'B', 'C'];

    card.innerHTML = `
      <div class="quiz-header">
        <div class="quiz-rocket-icon">⚡</div>
        <div>
          <h2 id="cquiz-title">Power Core Science Quiz</h2>
          <p style="color:var(--text-muted);font-weight:700;font-size:0.9rem;margin-top:3px;">
            Question ${quizState.qIndex + 1} of ${totalQ} • Core Charge: ${chargePct}%
          </p>
        </div>
      </div>

      <div class="quiz-fuel-bar">
        <div class="quiz-fuel-fill" style="width:${chargePct}%;"></div>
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
                id="cquiz-opt-${idx}"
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
              <button id="btn-cquiz-next" class="btn btn-mint" type="button">
                ${quizState.qIndex + 1 < totalQ ? 'Next Question →' : '⚡ Complete Lab!'}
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

    card.querySelector('#btn-cquiz-next')?.addEventListener('click', () => {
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
        const stars = roomState.moves <= 14 ? 3 : 2;
        recordCircuitRoomCompleted(activeRoom.id, activeRoom.index, stars);
        quizState.completed = true;
        renderQuizModal();
      }
    });
  }

  /* ===================== 60FPS ANIMATION LOOP ===================== */
  function loop(now) {
    if (mode !== 'play' || !roomState) return;
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    stepCircuitAnimations(roomState, dt);

    const canvas = container.querySelector('#circuit-canvas');
    const frame = container.querySelector('#circuit-board-frame');
    if (canvas && frame) {
      const rect = frame.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const viewW = Math.max(280, Math.floor(rect.width));
      const viewH = Math.max(220, Math.floor(rect.height));

      if (canvas.width !== Math.floor(viewW * dpr) || canvas.height !== Math.floor(viewH * dpr)) {
        canvas.width = Math.floor(viewW * dpr);
        canvas.height = Math.floor(viewH * dpr);
      }

      const ctx = canvas.getContext('2d');
      ctx.save();
      ctx.scale(dpr, dpr);
      renderCircuitBoard(ctx, roomState, viewW, viewH, hoverCell);
      ctx.restore();
    }

    rafId = requestAnimationFrame(loop);
  }

  renderRoomMap();

  return {
    unmount() {
      stopLoop();
      container.innerHTML = '';
    },
  };
}
