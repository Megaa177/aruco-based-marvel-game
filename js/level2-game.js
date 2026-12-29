/**
 * ============================================================================
 * LEVEL 2: TITAN — DOCTOR STRANGE SHOWDOWN CONTROLLER
 * ============================================================================
 * Continuous sequel to Level 1 (reads stones from InfinityQuest.loadState()).
 * Includes:
 *   - 90-second Time Stone countdown timer
 *   - Floating cross-legged Doctor Strange (2 hard MCU trials)
 *   - BIG POSE (12-armed Images of Ikonn):
 *       * Without Reality Stone -> Strange blasts & defeats Thanos -> Aether Rollback Clue!
 *       * With Reality Stone    -> Thanos shatters Strange's illusions -> Big Bazooka Question!
 *   - Victory -> Claim emerald Time Stone -> Space Stone Warp -> Handoff to Stage 3 (Vormir)
 */
(() => {
  const R = window.Level2Renderer;
  const DATA = window.LEVEL2_DATA;
  const AUDIO = window.AudioEngine;
  const ARUCO = window.ArucoTracker;
  const QUEST = window.InfinityQuest;

  const GRAVITY = 0.62;
  const STRANGE_X = 1545;

  // DOM References
  const canvas = document.getElementById('gameCanvas');
  const objectiveText = document.getElementById('objectiveText');
  const timerPill = document.getElementById('timerPill');
  const timerValue = document.getElementById('timerValue');

  const dialogueOverlay = document.getElementById('dialogueOverlay');
  const dialogueCard = document.getElementById('dialogueCard');
  const dialogueSpeaker = document.getElementById('dialogueSpeaker');
  const dialogueSubtitle = document.getElementById('dialogueSubtitle');
  const dialogueText = document.getElementById('dialogueText');
  const dialogueContinueBtn = document.getElementById('dialogueContinueBtn');

  const dockIdleHint = document.getElementById('dockIdleHint');
  const realityActionBanner = document.getElementById('realityActionBanner');
  const btnShatterIllusion = document.getElementById('btnShatterIllusion');

  const quizModal = document.getElementById('quizModal');
  const quizCard = document.getElementById('quizCard');
  const quizSpeakerTag = document.getElementById('quizSpeakerTag');
  const quizProgressTag = document.getElementById('quizProgressTag');
  const quizRewardTag = document.getElementById('quizRewardTag');
  const quizQuestionText = document.getElementById('quizQuestionText');
  const quizOptionsContainer = document.getElementById('quizOptionsContainer');
  const quizFeedbackText = document.getElementById('quizFeedbackText');
  const quizActionBtn = document.getElementById('quizActionBtn');

  const endOverlay = document.getElementById('endOverlay');
  const endBadge = document.getElementById('endBadge');
  const endTitle = document.getElementById('endTitle');
  const endSummaryText = document.getElementById('endSummaryText');
  const endStoneSummary = document.getElementById('endStoneSummary');
  const btnRestartLevel2 = document.getElementById('btnRestartLevel2');

  const settingsDrawer = document.getElementById('settingsDrawer');
  const btnToggleSimReality = document.getElementById('btnToggleSimReality');

  const keys = {};
  let tick = 0;

  function clampCamera(targetX) {
    const maxCam = Math.max(0, R.WORLD_W - R.getViewW());
    return Math.max(0, Math.min(maxCam, targetX));
  }

  // Load persisted stones from Level 1 (Power & Space always active entering Titan; Reality depends on Stage 1!)
  function loadInitialStones() {
    const saved = QUEST.loadState();
    return {
      power: true,
      space: true,
      reality: Boolean(saved.stones && saved.stones.reality),
      time: false
    };
  }

  const state = {
    phase: 'INTRO_DIALOGUE',
    introIndex: 0,
    victoryIndex: 0,
    strangeQIndex: 0,
    usedRollback: false,
    timeLeft: DATA.TIME_LIMIT_SECONDS,
    timerRunning: false,
    lastTimerMs: 0,
    cameraX: 0,
    cameraTargetX: 0,
    thanosPose: 'idle',
    blastProgress: 0,
    realityWaveProgress: 0,
    showAetherOrb: false,
    warpProgress: 0,
    warpPortalX: 400,
    rewindFlash: 0,
    shakeTimer: 0,
    stones: loadInitialStones(),
    particles: []
  };

  const thanos = {
    x: 195,
    y: R.GROUND_Y,
    vx: 0,
    vy: 0,
    speed: 4.5,
    jumpForce: -11.5,
    onGround: true,
    facing: 1
  };

  const strange = {
    x: STRANGE_X,
    y: R.GROUND_Y,
    pose: 'lotus', // 'lotus' | 'ikonn' | 'blast' | 'surrender'
    ikonnOpen: 0,
    illusionsShattered: false,
    stoneYielded: false
  };

  // --------------------------------------------------------------------------
  // PARTICLES, TIMER & HUD HELPERS
  // --------------------------------------------------------------------------
  function spawnBurst(worldX, worldY, colors, count = 28, speedScale = 1, gravity = 0.12) {
    const palette = Array.isArray(colors) ? colors : [colors];
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.45;
      const spd = (1.3 + Math.random() * 4.0) * speedScale;
      state.particles.push({
        x: worldX,
        y: worldY,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.2,
        size: Math.random() > 0.4 ? 4 : 3,
        color: palette[i % palette.length],
        life: 1,
        decay: 0.017 + Math.random() * 0.015,
        gravity
      });
    }
  }

  function formatTime(sec) {
    const clamped = Math.max(0, Math.ceil(sec));
    const m = Math.floor(clamped / 60);
    const s = clamped % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function updateTimerDisplay() {
    timerValue.textContent = formatTime(state.timeLeft);
    if (state.timeLeft <= 20) {
      timerPill.className = 'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border font-pixel text-[10px] text-rose-200 shadow-lg timer-danger';
    } else if (state.timeLeft <= 45) {
      timerPill.className = 'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-950/85 border border-amber-400/60 font-pixel text-[10px] text-amber-200 shadow-lg';
    } else {
      timerPill.className = 'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#090c14]/95 border border-emerald-400/45 font-pixel text-[10px] text-emerald-300 shadow-lg';
    }
  }

  function updateHUD() {
    const stoneMeta = {
      power: {
        el: 'stone-power',
        onCls: 'flex items-center gap-1 px-1.5 py-0.5 rounded bg-purple-600/40 border border-purple-400/80 text-[10px] font-pixel text-purple-200 stone-glow',
        dot: 'w-2 h-2 bg-[#c084fc] inline-block'
      },
      space: {
        el: 'stone-space',
        onCls: 'flex items-center gap-1 px-1.5 py-0.5 rounded bg-sky-600/40 border border-sky-400/80 text-[10px] font-pixel text-sky-200 stone-glow',
        dot: 'w-2 h-2 bg-[#38bdf8] inline-block'
      },
      reality: {
        el: 'stone-reality',
        onCls: 'flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-600/40 border border-rose-400/80 text-[10px] font-pixel text-rose-200 stone-glow',
        dot: 'w-2 h-2 bg-[#fb7185] inline-block'
      },
      time: {
        el: 'stone-time',
        onCls: 'flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-600/40 border border-emerald-400/80 text-[10px] font-pixel text-emerald-200 stone-glow',
        dot: 'w-2 h-2 bg-[#10b981] inline-block'
      }
    };

    for (const [key, m] of Object.entries(stoneMeta)) {
      const el = document.getElementById(m.el);
      if (!el) continue;
      const dot = el.querySelector('span');
      if (state.stones[key]) {
        el.className = m.onCls;
        dot.className = m.dot;
      } else {
        el.className = 'flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/5 border border-white/15 text-[10px] font-pixel text-white/35';
        dot.className = 'w-2 h-2 bg-white/20 inline-block';
      }
    }

    if (btnToggleSimReality) {
      btnToggleSimReality.textContent = state.stones.reality ? 'AETHER: HAVE' : 'AETHER: MISSING';
    }

    updateTimerDisplay();

    const objectives = {
      INTRO_DIALOGUE: 'LEVEL 2: TITAN — CONFRONTATION WITH DOCTOR STRANGE',
      EXPLORE_TITAN: 'LEVEL 2: TITAN — WALK RIGHT TO FACE FLOATING DOCTOR STRANGE',
      STRANGE_TRIAL: `DOCTOR STRANGE'S TRIAL — QUESTION ${state.strangeQIndex + 1} OF 3`,
      IKONN_POSE_INTRO: 'IMAGES OF IKONN! STRANGE UNLEASHES HIS MULTI-ARM ILLUSION!',
      STRANGE_BLAST_DEFEAT: 'NO REALITY STONE — STRANGE OVERWHELMS THANOS!',
      DEFEATED_DIALOGUE: 'DEFEATED BY ILLUSION — REALITY STONE REQUIRED!',
      AETHER_ROLLBACK_INTRO: 'ROLLBACK CLUE — RECLAIM THE REALITY STONE!',
      AETHER_ROLLBACK_QUIZ: 'AETHER ROLLBACK — ANSWER WITH THE CLUE TO UNLOCK REALITY STONE',
      READY_SHATTER_ILLUSION: 'UNLEASH REALITY STONE TO SHATTER STRANGE\'S ILLUSIONS!',
      SHATTERING_ILLUSION: 'REALITY STONE UNLEASHED — SHATTERING IMAGES OF IKONN!',
      SHATTER_DIALOGUE: 'ILLUSIONS SHATTERED — READY FOR THE FINAL BAZOOKA QUESTION!',
      BAZOOKA_QUESTION: 'FINAL BIG BAZOOKA QUESTION — CLAIM THE TIME STONE!',
      VICTORY_DIALOGUE: 'DOCTOR STRANGE YIELDS — CLAIM THE TIME STONE!',
      WARPING: 'TIME STONE ACQUIRED — WARPING TOWARD STAGE 3: VORMIR...',
      TIME_UP: 'TRAPPED IN STRANGE\'S TIME LOOP — TRY AGAIN!',
      LEVEL2_COMPLETE: 'LEVEL 2 COMPLETE — FOUR INFINITY STONES CLAIMED!'
    };
    objectiveText.textContent = objectives[state.phase] || 'LEVEL 2: TITAN';
  }

  // --------------------------------------------------------------------------
  // DIALOGUE PANEL CONTROLLER
  // --------------------------------------------------------------------------
  const DIALOGUE_THEMES = {
    thanos: {
      card: 'pixel-box-thanos',
      badge: 'bg-purple-500/25 border-purple-400/70 text-purple-200',
      btn: 'bg-purple-400 text-[#020306]'
    },
    strange: {
      card: 'pixel-box-strange',
      badge: 'bg-amber-500/25 border-amber-400/70 text-amber-200',
      btn: 'bg-amber-400 text-[#020306]'
    },
    aether: {
      card: 'pixel-box-aether',
      badge: 'bg-rose-500/25 border-rose-400/70 text-rose-200',
      btn: 'bg-rose-400 text-[#020306]'
    },
    time: {
      card: 'pixel-box-time',
      badge: 'bg-emerald-500/25 border-emerald-400/70 text-emerald-200',
      btn: 'bg-emerald-400 text-[#020306]'
    }
  };

  let activeDialogueHandler = null;

  function showDialogue(entry, onContinue, buttonDisabled = false) {
    const theme = DIALOGUE_THEMES[entry.theme] || DIALOGUE_THEMES.strange;
    dialogueCard.className = `pointer-events-auto ${theme.card} w-full max-w-3xl rounded-xl px-4 py-3 sm:px-5 sm:py-3.5 dialogue-enter`;
    dialogueSpeaker.className = `px-2.5 py-0.5 rounded border font-pixel text-[10px] sm:text-[11px] ${theme.badge}`;
    dialogueSpeaker.textContent = entry.speaker;
    dialogueSubtitle.textContent = entry.subtitle || '';
    dialogueText.textContent = entry.text;

    dialogueContinueBtn.className = `pointer-events-auto px-4 py-1.5 rounded-lg ${theme.btn} font-pixel text-[11px] font-bold hover:brightness-110 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed`;
    dialogueContinueBtn.textContent = entry.cta || 'CONTINUE →';
    dialogueContinueBtn.disabled = buttonDisabled;

    activeDialogueHandler = onContinue;
    dialogueContinueBtn.onclick = () => {
      if (dialogueContinueBtn.disabled) return;
      AUDIO.dialogueAdvance();
      const fn = activeDialogueHandler;
      activeDialogueHandler = null;
      if (fn) fn();
    };

    dockIdleHint.classList.add('hidden');
    realityActionBanner.classList.add('hidden');
    dialogueOverlay.classList.remove('hidden');
  }

  function hideDialogue() {
    dialogueOverlay.classList.add('hidden');
    activeDialogueHandler = null;
    if (state.phase !== 'READY_SHATTER_ILLUSION') {
      dockIdleHint.classList.remove('hidden');
    }
  }

  // --------------------------------------------------------------------------
  // PHASE TRANSITIONS
  // --------------------------------------------------------------------------
  function startIntroDialogue() {
    state.phase = 'INTRO_DIALOGUE';
    state.introIndex = 0;
    state.timerRunning = false;
    updateHUD();
    showCurrentIntroLine();
  }

  function showCurrentIntroLine() {
    const entry = DATA.INTRO_DIALOGUES[state.introIndex];
    if (!entry) {
      hideDialogue();
      state.phase = 'EXPLORE_TITAN';
      state.timerRunning = true;
      state.lastTimerMs = performance.now();
      updateHUD();
      return;
    }

    if (entry.cameraTarget === 'strange') {
      state.cameraTargetX = clampCamera(strange.x - R.getViewW() * 0.65);
    } else {
      state.cameraTargetX = clampCamera(thanos.x - R.getViewW() * 0.25);
    }

    showDialogue(entry, () => {
      state.introIndex++;
      showCurrentIntroLine();
    });
  }

  function openStrangeQuestion() {
    state.phase = 'STRANGE_TRIAL';
    thanos.vx = 0;
    state.cameraTargetX = clampCamera((thanos.x + strange.x) * 0.5 - R.getViewW() * 0.5);
    updateHUD();
    AUDIO.openModal();

    const q = DATA.STRANGE_QUESTIONS[state.strangeQIndex];
    quizCard.className = 'pixel-box-strange w-full max-w-xl rounded-xl p-5 sm:p-6 transition-all';
    quizSpeakerTag.className = `px-2 py-0.5 rounded border font-pixel text-[10px] ${q.badgeClass}`;
    quizSpeakerTag.textContent = q.speaker;
    quizProgressTag.textContent = q.progress;
    quizRewardTag.textContent = q.reward;
    quizQuestionText.textContent = q.prompt;
    quizFeedbackText.textContent = 'Click an option, press [1/2/3], or show ArUco Marker #1, #2, #3';
    quizActionBtn.classList.add('hidden');

    quizOptionsContainer.innerHTML = '';
    q.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.className = 'w-full text-left px-3.5 py-2.5 rounded-lg bg-white/[0.05] hover:bg-amber-400/15 border border-white/15 hover:border-amber-400 font-pixel text-xs text-white transition-all cursor-pointer flex items-center gap-2.5';
      btn.innerHTML = `<span class="px-2 py-0.5 rounded bg-white/10 text-amber-300 text-[10px]">${idx + 1}</span> <span>${optText}</span>`;
      btn.onclick = () => handleStrangeAnswer(idx, q);
      quizOptionsContainer.appendChild(btn);
    });

    quizModal.classList.remove('hidden');
  }

  function handleStrangeAnswer(selectedIdx, q) {
    const buttons = quizOptionsContainer.querySelectorAll('button');
    buttons.forEach((b, i) => {
      b.disabled = true;
      if (i === q.correctIndex) {
        b.className = 'w-full text-left px-3.5 py-2.5 rounded-lg bg-emerald-500/25 border border-emerald-400 font-pixel text-xs text-emerald-200 flex items-center gap-2.5';
      } else if (i === selectedIdx) {
        b.className = 'w-full text-left px-3.5 py-2.5 rounded-lg bg-rose-500/25 border border-rose-400 font-pixel text-xs text-rose-200 flex items-center gap-2.5';
      }
    });

    if (selectedIdx === q.correctIndex) {
      AUDIO.correct();
      state.strangeQIndex++;
      quizFeedbackText.textContent = q.onCorrectFeedback;
      quizActionBtn.classList.remove('hidden');

      if (state.strangeQIndex < DATA.STRANGE_QUESTIONS.length) {
        quizActionBtn.textContent = 'NEXT TRIAL →';
        quizActionBtn.onclick = () => {
          AUDIO.dialogueAdvance();
          openStrangeQuestion();
        };
      } else {
        quizActionBtn.textContent = 'FACE STRANGE\'S BIG POSE →';
        quizActionBtn.onclick = () => {
          quizModal.classList.add('hidden');
          triggerIkonnBigPose();
        };
      }
    } else {
      // Wrong answer: green Time Stone flash + -8s penalty + retry question!
      AUDIO.timeRewind();
      state.rewindFlash = 1;
      state.timeLeft = Math.max(1, state.timeLeft - 8);
      updateTimerDisplay();
      quizFeedbackText.textContent = q.onWrongFeedback;
      quizActionBtn.textContent = 'RETRY QUESTION (-8s)';
      quizActionBtn.classList.remove('hidden');
      quizActionBtn.onclick = () => {
        AUDIO.dialogueAdvance();
        openStrangeQuestion();
      };
    }
  }

  // --------------------------------------------------------------------------
  // THE BIG POSE (IMAGES OF IKONN) & REALITY STONE CHECK
  // --------------------------------------------------------------------------
  function triggerIkonnBigPose() {
    state.phase = 'IKONN_POSE_INTRO';
    thanos.x = STRANGE_X - 210;
    thanos.facing = 1;
    thanos.vx = 0;

    strange.pose = 'ikonn';
    strange.ikonnOpen = 0.05;
    strange.illusionsShattered = false;

    state.cameraTargetX = clampCamera((thanos.x + strange.x) * 0.5 - R.getViewW() * 0.5);
    state.shakeTimer = 14;
    AUDIO.ikonnPose();
    spawnBurst(strange.x, R.GROUND_Y - 82, ['#f59e0b', '#fef08a', '#ea580c', '#ffffff'], 44, 1.4, 0.02);
    updateHUD();

    showDialogue(DATA.IKONN_INTRO, () => {
      hideDialogue();
      if (state.stones.reality) {
        enterReadyShatterIllusion();
      } else {
        triggerStrangeDefeatBlast();
      }
    });
  }

  function triggerStrangeDefeatBlast() {
    state.phase = 'STRANGE_BLAST_DEFEAT';
    strange.pose = 'blast';
    state.blastProgress = 0.01;
    state.shakeTimer = 26;
    AUDIO.eldritchBlast();
    updateHUD();
  }

  function enterDefeatedDialogue() {
    state.phase = 'DEFEATED_DIALOGUE';
    strange.pose = 'ikonn';
    state.thanosPose = 'knockedDown';
    updateHUD();

    showDialogue(DATA.DEFEATED_NO_AETHER, () => {
      hideDialogue();
      startAetherRollbackIntro();
    });
  }

  function startAetherRollbackIntro() {
    state.phase = 'AETHER_ROLLBACK_INTRO';
    state.showAetherOrb = true;
    state.usedRollback = true;
    AUDIO.aetherPulse();
    spawnBurst(thanos.x + 56, R.GROUND_Y - 76, ['#ff3b5c', '#fda4af', '#e11d48'], 34, 1.0, 0.0);
    updateHUD();

    showDialogue(DATA.AETHER_ROLLBACK_INTRO, () => {
      hideDialogue();
      openAetherRollbackQuiz();
    });
  }

  function openAetherRollbackQuiz() {
    state.phase = 'AETHER_ROLLBACK_QUIZ';
    updateHUD();
    AUDIO.openModal();

    const q = DATA.AETHER_ROLLBACK_QUESTION;
    quizCard.className = 'pixel-box-aether w-full max-w-xl rounded-xl p-5 sm:p-6 transition-all';
    quizSpeakerTag.className = `px-2 py-0.5 rounded border font-pixel text-[10px] ${q.badgeClass}`;
    quizSpeakerTag.textContent = q.speaker;
    quizProgressTag.textContent = q.progress;
    quizRewardTag.textContent = q.reward;
    quizQuestionText.textContent = q.prompt;
    quizFeedbackText.textContent = 'Answer with the clue to claim the Reality Stone & continue!';
    quizActionBtn.classList.add('hidden');

    quizOptionsContainer.innerHTML = '';
    q.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.className = 'w-full text-left px-3.5 py-2.5 rounded-lg bg-white/[0.05] hover:bg-rose-500/20 border border-white/15 hover:border-rose-400 font-pixel text-xs text-white transition-all cursor-pointer flex items-center gap-2.5';
      btn.innerHTML = `<span class="px-2 py-0.5 rounded bg-white/10 text-rose-300 text-[10px]">${idx + 1}</span> <span>${optText}</span>`;
      btn.onclick = () => handleRollbackAnswer(idx, q);
      quizOptionsContainer.appendChild(btn);
    });

    quizModal.classList.remove('hidden');
  }

  function handleRollbackAnswer(selectedIdx, q) {
    const buttons = quizOptionsContainer.querySelectorAll('button');
    buttons.forEach((b, i) => {
      b.disabled = true;
      if (i === q.correctIndex) {
        b.className = 'w-full text-left px-3.5 py-2.5 rounded-lg bg-emerald-500/25 border border-emerald-400 font-pixel text-xs text-emerald-200 flex items-center gap-2.5';
      } else if (i === selectedIdx) {
        b.className = 'w-full text-left px-3.5 py-2.5 rounded-lg bg-rose-500/25 border border-rose-400 font-pixel text-xs text-rose-200 flex items-center gap-2.5';
      }
    });

    if (selectedIdx === q.correctIndex) {
      state.stones.reality = true;
      state.showAetherOrb = false;
      state.thanosPose = 'idle';
      AUDIO.stoneGet();
      spawnBurst(thanos.x + 20, R.GROUND_Y - 56, ['#ff3b5c', '#fda4af', '#ffffff', '#e11d48'], 48, 1.4, 0.0);
      updateHUD();
      quizFeedbackText.textContent = 'REALITY STONE CLAIMED! Now rise up and shatter Strange\'s illusions!';
      quizActionBtn.textContent = 'RISE UP →';
      quizActionBtn.classList.remove('hidden');
      quizActionBtn.onclick = () => {
        quizModal.classList.add('hidden');
        enterReadyShatterIllusion();
      };
    } else {
      AUDIO.wrong();
      state.timeLeft = Math.max(1, state.timeLeft - 6);
      updateTimerDisplay();
      quizFeedbackText.textContent = 'Wrong! Re-read the clue: "the hoarder of Knowhere" (-6s). Try again!';
      quizActionBtn.textContent = 'TRY AGAIN';
      quizActionBtn.classList.remove('hidden');
      quizActionBtn.onclick = () => {
        AUDIO.dialogueAdvance();
        openAetherRollbackQuiz();
      };
    }
  }

  function enterReadyShatterIllusion() {
    state.phase = 'READY_SHATTER_ILLUSION';
    state.thanosPose = 'idle';
    state.cameraTargetX = clampCamera((thanos.x + strange.x) * 0.5 - R.getViewW() * 0.5);
    dockIdleHint.classList.add('hidden');
    realityActionBanner.classList.remove('hidden');
    updateHUD();
  }

  function triggerRealityShatter() {
    if (state.phase !== 'READY_SHATTER_ILLUSION') return;
    realityActionBanner.classList.add('hidden');
    state.phase = 'SHATTERING_ILLUSION';
    state.thanosPose = 'channelReality';
    state.realityWaveProgress = 0.01;
    state.shakeTimer = 22;
    AUDIO.realityShatter();
    spawnBurst(thanos.x + 22, R.GROUND_Y - 76, ['#ff3b5c', '#fda4af', '#e11d48', '#ffffff'], 44, 1.5, 0.02);
    updateHUD();
  }

  function openBazookaQuestion() {
    state.phase = 'BAZOOKA_QUESTION';
    state.thanosPose = 'idle';
    updateHUD();
    AUDIO.openModal();

    const q = DATA.BAZOOKA_QUESTION;
    quizCard.className = 'pixel-box-strange w-full max-w-xl rounded-xl p-5 sm:p-6 transition-all';
    quizSpeakerTag.className = `px-2 py-0.5 rounded border font-pixel text-[10px] ${q.badgeClass}`;
    quizSpeakerTag.textContent = q.speaker;
    quizProgressTag.textContent = q.progress;
    quizRewardTag.textContent = q.reward;
    quizQuestionText.textContent = q.prompt;
    quizFeedbackText.textContent = 'Final Hard Question — Click, press [1/2/3], or show ArUco #1, #2, #3';
    quizActionBtn.classList.add('hidden');

    quizOptionsContainer.innerHTML = '';
    q.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.className = 'w-full text-left px-3.5 py-2.5 rounded-lg bg-white/[0.05] hover:bg-amber-400/20 border border-white/15 hover:border-amber-400 font-pixel text-xs text-white transition-all cursor-pointer flex items-center gap-2.5';
      btn.innerHTML = `<span class="px-2 py-0.5 rounded bg-white/10 text-amber-300 text-[10px]">${idx + 1}</span> <span>${optText}</span>`;
      btn.onclick = () => handleBazookaAnswer(idx, q);
      quizOptionsContainer.appendChild(btn);
    });

    quizModal.classList.remove('hidden');
  }

  function handleBazookaAnswer(selectedIdx, q) {
    const buttons = quizOptionsContainer.querySelectorAll('button');
    buttons.forEach((b, i) => {
      b.disabled = true;
      if (i === q.correctIndex) {
        b.className = 'w-full text-left px-3.5 py-2.5 rounded-lg bg-emerald-500/25 border border-emerald-400 font-pixel text-xs text-emerald-200 flex items-center gap-2.5';
      } else if (i === selectedIdx) {
        b.className = 'w-full text-left px-3.5 py-2.5 rounded-lg bg-rose-500/25 border border-rose-400 font-pixel text-xs text-rose-200 flex items-center gap-2.5';
      }
    });

    if (selectedIdx === q.correctIndex) {
      AUDIO.correct();
      state.timerRunning = false;
      quizFeedbackText.textContent = q.onCorrectFeedback;
      quizActionBtn.textContent = 'CONFRONT STRANGE →';
      quizActionBtn.classList.remove('hidden');
      quizActionBtn.onclick = () => {
        quizModal.classList.add('hidden');
        startVictorySequence();
      };
    } else {
      AUDIO.timeRewind();
      state.rewindFlash = 1;
      state.timeLeft = Math.max(1, state.timeLeft - 10);
      updateTimerDisplay();
      quizFeedbackText.textContent = q.onWrongFeedback;
      quizActionBtn.textContent = 'RETRY FINAL QUESTION (-10s)';
      quizActionBtn.classList.remove('hidden');
      quizActionBtn.onclick = () => {
        AUDIO.dialogueAdvance();
        openBazookaQuestion();
      };
    }
  }

  function startVictorySequence() {
    state.phase = 'VICTORY_DIALOGUE';
    state.victoryIndex = 0;
    strange.pose = 'surrender';
    state.cameraTargetX = clampCamera((thanos.x + strange.x) * 0.5 - R.getViewW() * 0.5);
    updateHUD();
    showCurrentVictoryLine();
  }

  function showCurrentVictoryLine() {
    const entry = DATA.VICTORY_DIALOGUES[state.victoryIndex];
    if (!entry) {
      hideDialogue();
      startSpaceWarp();
      return;
    }

    showDialogue(entry, () => {
      if (entry.triggerStoneOnExit) {
        strange.stoneYielded = true;
        state.stones.time = true;
        state.thanosPose = 'claimTime';
        state.shakeTimer = 14;
        AUDIO.stoneGet();
        spawnBurst(strange.x - 24, R.GROUND_Y - 56, ['#10b981', '#6ee7b7', '#ffffff'], 34, 1.2, 0.0);
        spawnBurst(thanos.x + 22, R.GROUND_Y - 82, ['#10b981', '#34d399', '#d1fae5', '#ffffff'], 46, 1.35, 0.02);
        updateHUD();
      }
      state.victoryIndex++;
      showCurrentVictoryLine();
    });
  }

  function startSpaceWarp() {
    state.phase = 'WARPING';
    state.warpProgress = 0.001;
    state.thanosPose = 'channelSpace';
    thanos.facing = 1;
    state.warpPortalX = Math.min(R.WORLD_W - 100, thanos.x + 92);
    AUDIO.spaceWarp();
    spawnBurst(state.warpPortalX, R.GROUND_Y - 52, ['#38bdf8', '#bae6fd', '#0284c7', '#ffffff'], 42, 1.3, 0.0);
    updateHUD();
  }

  function triggerTimeUp() {
    state.phase = 'TIME_UP';
    state.timerRunning = false;
    quizModal.classList.add('hidden');
    hideDialogue();
    realityActionBanner.classList.add('hidden');
    AUDIO.wrong();
    updateHUD();

    endBadge.className = 'inline-block px-2.5 py-1 rounded bg-rose-500/25 border border-rose-400/70 font-pixel text-[10px] text-rose-300 mb-3';
    endBadge.textContent = 'TIME LOOP ACTIVATED • 00:00';
    endTitle.textContent = 'TIME\'S UP!';
    endSummaryText.textContent = 'Doctor Strange trapped you inside an endless Time Loop before you could claim the Time Stone. Retry Titan and beat the clock!';
    endStoneSummary.innerHTML = `
      <div class="flex justify-between text-rose-300"><span>&bull; TIME REMAINING:</span><span>00:00</span></div>
      <div class="flex justify-between text-purple-300"><span>&bull; POWER &amp; SPACE:</span><span>EQUIPPED</span></div>
      <div class="flex justify-between ${state.stones.reality ? 'text-rose-300' : 'text-white/45'}"><span>&bull; REALITY STONE:</span><span>${state.stones.reality ? 'ACQUIRED' : 'MISSING'}</span></div>
      <div class="flex justify-between text-white/45"><span>&bull; TIME STONE:</span><span>NOT CLAIMED</span></div>
    `;
    endOverlay.classList.remove('hidden');
  }

  function completeLevel2() {
    state.phase = 'LEVEL2_COMPLETE';
    updateHUD();

    QUEST.completeStage2({
      stones: state.stones,
      usedRollback: state.usedRollback,
      timeRemaining: Math.ceil(state.timeLeft)
    });

    endBadge.className = 'inline-block px-2.5 py-1 rounded bg-emerald-500/25 border border-emerald-400/70 font-pixel text-[10px] text-emerald-300 mb-3';
    endBadge.textContent = `LEVEL 2 COMPLETE • TITAN CONQUERED (${formatTime(state.timeLeft)} LEFT)`;
    endTitle.textContent = 'TIME STONE CLAIMED!';
    endSummaryText.textContent = state.usedRollback
      ? 'Strange overwhelmed you at first without the Aether — but you solved the Reality Stone rollback clue, shattered his Images of Ikonn, and conquered his final trial with time to spare!'
      : 'Carrying the Reality Stone from Level 1, you shattered Doctor Strange\'s Images of Ikonn and conquered every mystic trial on Titan!';

    endStoneSummary.innerHTML = `
      <div class="flex justify-between text-purple-300"><span>&bull; POWER STONE:</span><span>EQUIPPED</span></div>
      <div class="flex justify-between text-sky-300"><span>&bull; SPACE STONE:</span><span>ACQUIRED (LEVEL 1)</span></div>
      <div class="flex justify-between text-rose-300"><span>&bull; REALITY STONE:</span><span>${state.usedRollback ? 'ACQUIRED (ROLLBACK CLUE)' : 'ACQUIRED (LEVEL 1)'}</span></div>
      <div class="flex justify-between text-emerald-300"><span>&bull; TIME STONE:</span><span>ACQUIRED (DOCTOR STRANGE)</span></div>
    `;

    endOverlay.classList.remove('hidden');
  }

  // --------------------------------------------------------------------------
  // UPDATE & RENDER LOOP
  // --------------------------------------------------------------------------
  function update() {
    const now = performance.now();
    const marker = ARUCO.detect();

    // Countdown Timer Logic
    if (state.timerRunning) {
      const dt = (now - state.lastTimerMs) / 1000;
      state.lastTimerMs = now;
      if (dt > 0 && dt < 1.5) {
        state.timeLeft -= dt;
        if (tick % 10 === 0) updateTimerDisplay();
        if (state.timeLeft <= 0) {
          state.timeLeft = 0;
          updateTimerDisplay();
          triggerTimeUp();
          return;
        }
      }
    } else {
      state.lastTimerMs = now;
    }

    // ArUco Marker Actions
    if (marker) {
      if (['STRANGE_TRIAL', 'AETHER_ROLLBACK_QUIZ', 'BAZOOKA_QUESTION'].includes(state.phase)) {
        if ([1, 2, 3].includes(marker.id) && ARUCO.canTriggerAction()) {
          const btns = quizOptionsContainer.querySelectorAll('button');
          const target = btns[marker.id - 1];
          if (target && !target.disabled) {
            target.click();
          } else if (!quizActionBtn.classList.contains('hidden') && marker.id === 1) {
            quizActionBtn.click();
          }
        }
      } else if (
        ['INTRO_DIALOGUE', 'IKONN_POSE_INTRO', 'DEFEATED_DIALOGUE', 'AETHER_ROLLBACK_INTRO', 'SHATTER_DIALOGUE', 'VICTORY_DIALOGUE'].includes(state.phase)
      ) {
        if (marker.id === 1 && !dialogueContinueBtn.disabled && ARUCO.canTriggerAction()) {
          dialogueContinueBtn.click();
        }
      } else if (state.phase === 'READY_SHATTER_ILLUSION') {
        if (marker.id === 1 && ARUCO.canTriggerAction()) {
          triggerRealityShatter();
        }
      }
    }

    if (state.shakeTimer > 0) state.shakeTimer--;
    if (state.rewindFlash > 0) state.rewindFlash = Math.max(0, state.rewindFlash - 0.045);

    // Smoothly fan out Strange's 12 arms in the Images of Ikonn pose
    if (strange.pose === 'ikonn' || strange.pose === 'blast') {
      strange.ikonnOpen += (1 - strange.ikonnOpen) * 0.1;
    }

    // Animate Strange's Golden Eldritch Bazooka Blast defeating Thanos (without Aether)
    if (state.phase === 'STRANGE_BLAST_DEFEAT') {
      state.blastProgress += 0.024;
      if (state.blastProgress >= 0.45 && state.thanosPose !== 'knockedDown') {
        state.thanosPose = 'knockedDown';
        thanos.x = Math.max(120, thanos.x - 55);
        spawnBurst(thanos.x, R.GROUND_Y - 46, ['#f59e0b', '#fef08a', '#ea580c', '#ffffff'], 42, 1.5, 0.14);
      }
      state.cameraX += (state.cameraTargetX - state.cameraX) * 0.09;
      if (state.blastProgress >= 1) {
        state.blastProgress = 0;
        enterDefeatedDialogue();
      }
      return;
    }

    // Animate Crimson Reality Stone Illusion-Shatter Wave
    if (state.phase === 'SHATTERING_ILLUSION') {
      state.realityWaveProgress += 0.022;
      if (state.realityWaveProgress >= 0.35 && !strange.illusionsShattered) {
        strange.illusionsShattered = true;
        spawnBurst(strange.x - 65, R.GROUND_Y - 76, ['#ff3b5c', '#f59e0b', '#fda4af', '#fef08a'], 34, 1.3, 0.06);
        spawnBurst(strange.x + 65, R.GROUND_Y - 76, ['#ff3b5c', '#f59e0b', '#fda4af', '#fef08a'], 34, 1.3, 0.06);
      }
      if (state.realityWaveProgress >= 1) {
        state.realityWaveProgress = 0;
        state.phase = 'SHATTER_DIALOGUE';
        state.thanosPose = 'idle';
        updateHUD();
        showDialogue(DATA.REALITY_SHATTER_DIALOGUE, () => {
          hideDialogue();
          openBazookaQuestion();
        });
      }
      return;
    }

    // Animate Space Stone Warp Out
    if (state.phase === 'WARPING') {
      state.warpProgress = Math.min(1, state.warpProgress + 0.01);
      thanos.x += (state.warpPortalX - thanos.x) * 0.055;
      if (tick % 4 === 0) {
        spawnBurst(state.warpPortalX, R.GROUND_Y - 52, ['#38bdf8', '#bae6fd', '#ffffff'], 4, 1.1, 0.0);
      }
      if (state.warpProgress >= 1) {
        completeLevel2();
      }
      return;
    }

    // Cinematic camera pan during dialogue/cutscene phases
    if ([
      'INTRO_DIALOGUE', 'IKONN_POSE_INTRO', 'DEFEATED_DIALOGUE',
      'AETHER_ROLLBACK_INTRO', 'READY_SHATTER_ILLUSION', 'SHATTER_DIALOGUE', 'VICTORY_DIALOGUE'
    ].includes(state.phase)) {
      state.cameraX += (state.cameraTargetX - state.cameraX) * 0.09;
      return;
    }

    // Interactive walking across Titan
    if (state.phase === 'EXPLORE_TITAN') {
      let moveDir = 0;
      if (keys['a'] || keys['arrowleft']) moveDir -= 1;
      if (keys['d'] || keys['arrowright']) moveDir += 1;
      let wantsJump = Boolean(keys['w'] || keys['arrowup'] || keys[' ']);

      if (marker && marker.id === 0) {
        if (marker.normX < 0.40) moveDir = -1;
        else if (marker.normX > 0.60) moveDir = 1;
        if (marker.normY < 0.26) wantsJump = true;
      }

      thanos.vx = moveDir * thanos.speed;
      if (moveDir !== 0) {
        thanos.facing = moveDir;
        if (thanos.onGround && tick % 14 === 0) AUDIO.step();
      }

      if (wantsJump && thanos.onGround) {
        thanos.vy = thanos.jumpForce;
        thanos.onGround = false;
        AUDIO.jump();
      }

      thanos.x = Math.max(45, Math.min(STRANGE_X - 110, thanos.x + thanos.vx));
      thanos.vy += GRAVITY;
      thanos.y += thanos.vy;

      if (thanos.y >= R.GROUND_Y) {
        thanos.y = R.GROUND_Y;
        thanos.vy = 0;
        thanos.onGround = true;
      }

      const desiredCamX = clampCamera(thanos.x - R.getViewW() * 0.35);
      state.cameraX += (desiredCamX - state.cameraX) * 0.14;

      if (Math.abs(thanos.x - strange.x) < 160) {
        openStrangeQuestion();
      }
    }
  }

  function render() {
    const shakeX = state.shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 8) : 0;
    const shakeY = state.shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 6) : 0;

    R.renderScene({
      camX: state.cameraX,
      tick,
      thanos,
      strange,
      stones: state.stones,
      particles: state.particles,
      thanosPose: state.thanosPose,
      blastProgress: state.blastProgress,
      realityWaveProgress: state.realityWaveProgress,
      showAetherOrb: state.showAetherOrb,
      warpProgress: state.warpProgress,
      warpPortalX: state.warpPortalX,
      rewindFlash: state.rewindFlash,
      shakeX,
      shakeY
    });
  }

  function loop() {
    tick++;
    update();
    render();
    requestAnimationFrame(loop);
  }

  // --------------------------------------------------------------------------
  // RESET & INPUT LISTENERS
  // --------------------------------------------------------------------------
  function resetLevel2(keepRealitySetting = false) {
    const currentReality = state.stones.reality;
    state.phase = 'INTRO_DIALOGUE';
    state.introIndex = 0;
    state.victoryIndex = 0;
    state.strangeQIndex = 0;
    state.usedRollback = false;
    state.timeLeft = DATA.TIME_LIMIT_SECONDS;
    state.timerRunning = false;
    state.cameraX = 0;
    state.cameraTargetX = 0;
    state.thanosPose = 'idle';
    state.blastProgress = 0;
    state.realityWaveProgress = 0;
    state.showAetherOrb = false;
    state.warpProgress = 0;
    state.rewindFlash = 0;
    state.shakeTimer = 0;
    state.particles = [];
    state.stones = keepRealitySetting
      ? { power: true, space: true, reality: currentReality, time: false }
      : loadInitialStones();

    thanos.x = 195;
    thanos.y = R.GROUND_Y;
    thanos.vx = 0;
    thanos.vy = 0;
    thanos.onGround = true;
    thanos.facing = 1;

    strange.x = STRANGE_X;
    strange.y = R.GROUND_Y;
    strange.pose = 'lotus';
    strange.ikonnOpen = 0;
    strange.illusionsShattered = false;
    strange.stoneYielded = false;

    quizModal.classList.add('hidden');
    realityActionBanner.classList.add('hidden');
    endOverlay.classList.add('hidden');

    startIntroDialogue();
  }

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    keys[k] = true;

    if (['STRANGE_TRIAL', 'AETHER_ROLLBACK_QUIZ', 'BAZOOKA_QUESTION'].includes(state.phase)) {
      if (['1', '2', '3'].includes(k)) {
        const idx = Number(k) - 1;
        const btns = quizOptionsContainer.querySelectorAll('button');
        if (btns[idx] && !btns[idx].disabled) btns[idx].click();
      } else if ((k === 'enter' || k === ' ') && !quizActionBtn.classList.contains('hidden')) {
        e.preventDefault();
        quizActionBtn.click();
      }
      return;
    }

    if ([
      'INTRO_DIALOGUE', 'IKONN_POSE_INTRO', 'DEFEATED_DIALOGUE',
      'AETHER_ROLLBACK_INTRO', 'SHATTER_DIALOGUE', 'VICTORY_DIALOGUE'
    ].includes(state.phase)) {
      if ((k === 'enter' || k === ' ') && !dialogueContinueBtn.disabled && !dialogueOverlay.classList.contains('hidden')) {
        e.preventDefault();
        dialogueContinueBtn.click();
      }
      return;
    }

    if (state.phase === 'READY_SHATTER_ILLUSION' && (k === 'e' || k === 'enter' || k === ' ')) {
      e.preventDefault();
      triggerRealityShatter();
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
  });

  const bindHold = (id, keyName) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('touchstart', (e) => { e.preventDefault(); keys[keyName] = true; });
    el.addEventListener('touchend', (e) => { e.preventDefault(); keys[keyName] = false; });
  };
  bindHold('btnTouchLeft', 'arrowleft');
  bindHold('btnTouchRight', 'arrowright');
  bindHold('btnTouchJump', ' ');

  btnShatterIllusion.addEventListener('click', triggerRealityShatter);
  btnRestartLevel2.addEventListener('click', () => resetLevel2(false));

  document.getElementById('btnGearSettings').addEventListener('click', () => {
    settingsDrawer.classList.toggle('hidden');
  });
  document.getElementById('btnCloseSettings').addEventListener('click', () => {
    settingsDrawer.classList.add('hidden');
  });
  document.getElementById('btnToggleAruco').addEventListener('click', async () => {
    const started = await ARUCO.toggle();
    if (started) settingsDrawer.classList.add('hidden');
  });
  document.getElementById('btnStopCamPip').addEventListener('click', () => {
    ARUCO.stop();
  });
  document.getElementById('btnSound').addEventListener('click', (e) => {
    const muted = AUDIO.toggleMute();
    e.target.textContent = muted ? 'AUDIO: OFF' : 'AUDIO: ON';
  });
  if (btnToggleSimReality) {
    btnToggleSimReality.addEventListener('click', () => {
      state.stones.reality = !state.stones.reality;
      updateHUD();
    });
  }
  document.getElementById('btnQuickRestart').addEventListener('click', () => {
    settingsDrawer.classList.add('hidden');
    resetLevel2(true);
  });

  window.addEventListener('load', () => {
    R.init(canvas);
    ARUCO.initMarkers();
    startIntroDialogue();
    loop();
  });
})();
