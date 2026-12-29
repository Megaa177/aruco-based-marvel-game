/**
 * ============================================================================
 * LEVEL 4: WAKANDA (FINAL LEVEL) — VISION QTE + QUIZ + THE SNAP CONTROLLER
 * ============================================================================
 * Sequence:
 *   1. Space Stone Warp-In -> Intro Dialogue -> Walk through Wakanda Forest to Vision
 *   2. QTE #1: Block Vision's Golden Mind Stone Beam (10 rapid mashes in 4.5s!)
 *   3. Vision's 3 MCU Quiz Questions (no-retry progression; wrong answers hidden;
 *      2+ wrongs makes QTE #2 harder!)
 *   4. Vision shatters the Mind Stone -> QTE #2: Rewind Time with the Time Stone!
 *   5. Extract Mind Stone (all 6 Stones seated!) -> SNAP YOUR FINGERS -> Grand Finale!
 */
(() => {
  const R = window.Level4Renderer;
  const DATA = window.LEVEL4_DATA;
  const AUDIO = window.AudioEngine;
  const ARUCO = window.ArucoTracker;
  const QUEST = window.InfinityQuest;

  const GRAVITY = 0.62;
  const SPAWN_PORTAL_X = 155;
  const VISION_X = 1480;

  // DOM References
  const canvas = document.getElementById('gameCanvas');
  const objectiveText = document.getElementById('objectiveText');

  const dialogueOverlay = document.getElementById('dialogueOverlay');
  const dialogueCard = document.getElementById('dialogueCard');
  const dialogueSpeaker = document.getElementById('dialogueSpeaker');
  const dialogueSubtitle = document.getElementById('dialogueSubtitle');
  const dialogueText = document.getElementById('dialogueText');
  const dialogueContinueBtn = document.getElementById('dialogueContinueBtn');

  const dockIdleHint = document.getElementById('dockIdleHint');
  const qteBanner = document.getElementById('qteBanner');
  const qteLabel = document.getElementById('qteLabel');
  const qteCounterText = document.getElementById('qteCounterText');
  const qteProgressBar = document.getElementById('qteProgressBar');
  const qteTimerBar = document.getElementById('qteTimerBar');
  const btnQteMash = document.getElementById('btnQteMash');

  const snapBanner = document.getElementById('snapBanner');
  const btnTheSnap = document.getElementById('btnTheSnap');

  const quizModal = document.getElementById('quizModal');
  const quizSpeakerTag = document.getElementById('quizSpeakerTag');
  const quizProgressTag = document.getElementById('quizProgressTag');
  const quizRewardTag = document.getElementById('quizRewardTag');
  const quizQuestionText = document.getElementById('quizQuestionText');
  const quizOptionsContainer = document.getElementById('quizOptionsContainer');
  const quizFeedbackText = document.getElementById('quizFeedbackText');
  const quizActionBtn = document.getElementById('quizActionBtn');

  const endOverlay = document.getElementById('endOverlay');
  const endSummaryText = document.getElementById('endSummaryText');
  const endStoneSummary = document.getElementById('endStoneSummary');
  const btnRestartLevel4 = document.getElementById('btnRestartLevel4');

  const settingsDrawer = document.getElementById('settingsDrawer');

  const keys = {};
  let tick = 0;

  function clampCamera(targetX) {
    const maxCam = Math.max(0, R.WORLD_W - R.getViewW());
    return Math.max(0, Math.min(maxCam, targetX));
  }

  function loadInitialStones() {
    const saved = QUEST.loadState();
    return {
      power: true,
      space: true,
      reality: Boolean(saved.stones && saved.stones.reality),
      soul: true,
      time: true,
      mind: false
    };
  }

  const state = {
    phase: 'WARP_IN',
    spawnProgress: 0,
    introIndex: 0,
    visionQIndex: 0,
    correctCount: 0,
    wrongCount: 0,
    qteTarget: 10,
    qteDurationMs: 4500,
    qteClicks: 0,
    qteStartMs: 0,
    beamActive: false,
    rewindProgress: 0,
    snapFlash: 0,
    cameraX: 0,
    cameraTargetX: 0,
    thanosPose: 'idle',
    shakeTimer: 0,
    stones: loadInitialStones(),
    particles: []
  };

  const thanos = {
    x: SPAWN_PORTAL_X,
    y: R.GROUND_Y,
    vx: 0,
    vy: 0,
    speed: 4.5,
    jumpForce: -11.5,
    onGround: true,
    facing: 1
  };

  const vision = {
    x: VISION_X,
    y: R.GROUND_Y,
    pose: 'floating' // 'floating' | 'beam' | 'shattered' | 'lifted' | 'drained'
  };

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

  function updateHUD() {
    const stoneMeta = {
      power: { el: 'stone-power', onCls: 'flex items-center gap-1 px-1.5 py-0.5 rounded bg-purple-600/40 border border-purple-400/80 text-[10px] font-pixel text-purple-200 stone-glow', dot: 'w-2 h-2 bg-[#c084fc] inline-block' },
      space: { el: 'stone-space', onCls: 'flex items-center gap-1 px-1.5 py-0.5 rounded bg-sky-600/40 border border-sky-400/80 text-[10px] font-pixel text-sky-200 stone-glow', dot: 'w-2 h-2 bg-[#38bdf8] inline-block' },
      reality: { el: 'stone-reality', onCls: 'flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-600/40 border border-rose-400/80 text-[10px] font-pixel text-rose-200 stone-glow', dot: 'w-2 h-2 bg-[#fb7185] inline-block' },
      soul: { el: 'stone-soul', onCls: 'flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-600/40 border border-amber-400/80 text-[10px] font-pixel text-amber-200 stone-glow', dot: 'w-2 h-2 bg-[#f59e0b] inline-block' },
      time: { el: 'stone-time', onCls: 'flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-600/40 border border-emerald-400/80 text-[10px] font-pixel text-emerald-200 stone-glow', dot: 'w-2 h-2 bg-[#10b981] inline-block' },
      mind: { el: 'stone-mind', onCls: 'flex items-center gap-1 px-1.5 py-0.5 rounded bg-yellow-500/40 border border-yellow-300/90 text-[10px] font-pixel text-yellow-100 stone-glow', dot: 'w-2 h-2 bg-[#facc15] inline-block' }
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

    const objectives = {
      WARP_IN: 'FINAL LEVEL: WAKANDA — ARRIVING VIA THE SPACE STONE...',
      INTRO_DIALOGUE: 'FINAL LEVEL: WAKANDA — CONFRONT VISION FOR THE MIND STONE',
      EXPLORE_WAKANDA: 'WALK RIGHT THROUGH WAKANDA FOREST TO CONFRONT VISION',
      QTE_BEAM: 'QTE #1 — MASH TO DEFLECT VISION\'S MIND STONE BEAM!',
      POST_BEAM_DIALOGUE: 'BEAM DEFLECTED — FACE VISION\'S MIND STONE TRIALS',
      VISION_QUIZ: `VISION'S FINAL QUIZ — QUESTION ${state.visionQIndex + 1} OF 3`,
      SHATTER_DIALOGUE: 'MIND STONE SHATTERED — USE THE TIME STONE TO REWIND!',
      QTE_REWIND: 'QTE #2 — MASH TO TURN BACK TIME AND RESTORE VISION!',
      MIND_CLAIMED_DIALOGUE: 'ALL SIX INFINITY STONES ASSEMBLED!',
      SNAP_READY: 'ALL SIX STONES READY — SNAP YOUR FINGERS!',
      SNAPPING: 'INEVITABLE...',
      GAME_COMPLETE: 'INFINITY QUEST COMPLETE — ALL SIX STONES CLAIMED!'
    };
    objectiveText.textContent = objectives[state.phase] || 'FINAL LEVEL: WAKANDA';
  }

  const DIALOGUE_THEMES = {
    thanos: { card: 'pixel-box-thanos', badge: 'bg-purple-500/25 border-purple-400/70 text-purple-200', btn: 'bg-purple-400 text-[#020306]' },
    strange: { card: 'pixel-box-strange', badge: 'bg-yellow-500/25 border-yellow-400/70 text-yellow-200', btn: 'bg-yellow-400 text-[#020306]' },
    time: { card: 'pixel-box-time', badge: 'bg-emerald-500/25 border-emerald-400/70 text-emerald-200', btn: 'bg-emerald-400 text-[#020306]' }
  };

  let activeDialogueHandler = null;

  function showDialogue(entry, onContinue) {
    const theme = DIALOGUE_THEMES[entry.theme] || DIALOGUE_THEMES.thanos;
    dialogueCard.className = `pointer-events-auto ${theme.card} w-full max-w-3xl rounded-xl px-4 py-3 sm:px-5 sm:py-3.5 dialogue-enter`;
    dialogueSpeaker.className = `px-2.5 py-0.5 rounded border font-pixel text-[10px] sm:text-[11px] ${theme.badge}`;
    dialogueSpeaker.textContent = entry.speaker;
    dialogueSubtitle.textContent = entry.subtitle || '';
    dialogueText.textContent = entry.text;

    dialogueContinueBtn.className = `pointer-events-auto px-4 py-1.5 rounded-lg ${theme.btn} font-pixel text-[11px] font-bold hover:brightness-110 transition-all cursor-pointer`;
    dialogueContinueBtn.textContent = entry.cta || 'CONTINUE →';

    activeDialogueHandler = onContinue;
    dialogueContinueBtn.onclick = () => {
      AUDIO.dialogueAdvance();
      const fn = activeDialogueHandler;
      activeDialogueHandler = null;
      if (fn) fn();
    };

    dockIdleHint.classList.add('hidden');
    qteBanner.classList.add('hidden');
    snapBanner.classList.add('hidden');
    dialogueOverlay.classList.remove('hidden');
  }

  function hideDialogue() {
    dialogueOverlay.classList.add('hidden');
    activeDialogueHandler = null;
    if (!['QTE_BEAM', 'QTE_REWIND', 'SNAP_READY'].includes(state.phase)) {
      dockIdleHint.classList.remove('hidden');
    }
  }

  // --------------------------------------------------------------------------
  // LEVEL 4 SEQUENCE: WARP -> WALK -> QTE #1 -> QUIZ -> QTE #2 -> THE SNAP!
  // --------------------------------------------------------------------------
  function startWarpIn() {
    state.phase = 'WARP_IN';
    state.spawnProgress = 0.001;
    state.cameraX = 0;
    state.cameraTargetX = 0;
    thanos.x = SPAWN_PORTAL_X;
    thanos.y = R.GROUND_Y;
    thanos.facing = 1;
    state.thanosPose = 'idle';
    hideDialogue();
    spawnBurst(SPAWN_PORTAL_X, R.GROUND_Y - 52, ['#38bdf8', '#bae6fd', '#0284c7', '#ffffff'], 34, 1.2, 0.0);
    updateHUD();
  }

  function startIntroDialogue() {
    state.phase = 'INTRO_DIALOGUE';
    state.introIndex = 0;
    updateHUD();
    showNextIntroLine();
  }

  function showNextIntroLine() {
    const entry = DATA.INTRO_DIALOGUES[state.introIndex];
    if (!entry) {
      hideDialogue();
      state.phase = 'EXPLORE_WAKANDA';
      updateHUD();
      return;
    }

    state.cameraTargetX = entry.cameraTarget === 'vision'
      ? clampCamera(vision.x - R.getViewW() * 0.65)
      : clampCamera(thanos.x - R.getViewW() * 0.25);

    showDialogue(entry, () => {
      state.introIndex++;
      showNextIntroLine();
    });
  }

  // QTE #1: DEFLECT VISION'S GOLDEN MIND STONE BEAM!
  function startQteBeam() {
    state.phase = 'QTE_BEAM';
    state.qteTarget = 10;
    state.qteDurationMs = 4800;
    state.qteClicks = 0;
    state.qteStartMs = performance.now();
    state.beamActive = true;
    state.thanosPose = 'blockBeam';
    thanos.vx = 0;
    thanos.x = VISION_X - 210;
    thanos.facing = 1;
    vision.pose = 'beam';
    state.cameraTargetX = clampCamera((thanos.x + vision.x) * 0.5 - R.getViewW() * 0.5);
    state.shakeTimer = 20;
    AUDIO.mindBeam();

    qteLabel.textContent = 'QTE #1: BLOCK VISION\'S MIND STONE BEAM!';
    qteCounterText.textContent = `0 / ${state.qteTarget}`;
    qteProgressBar.style.width = '0%';
    qteProgressBar.className = 'h-full bg-gradient-to-r from-purple-600 via-fuchsia-400 to-yellow-300 transition-all duration-75';
    qteTimerBar.style.width = '100%';
    btnQteMash.textContent = 'DEFLECT BEAM! [MASH]';
    dockIdleHint.classList.add('hidden');
    qteBanner.classList.remove('hidden');
    updateHUD();
  }

  function startVisionQuiz() {
    state.phase = 'VISION_QUIZ';
    updateHUD();
    AUDIO.openModal();

    const q = DATA.VISION_QUESTIONS[state.visionQIndex];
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
      btn.className = 'w-full text-left px-3.5 py-2.5 rounded-lg bg-white/[0.05] hover:bg-yellow-400/15 border border-white/15 hover:border-yellow-400 font-pixel text-xs text-white transition-all cursor-pointer flex items-center gap-2.5';
      btn.innerHTML = `<span class="px-2 py-0.5 rounded bg-white/10 text-yellow-300 text-[10px]">${idx + 1}</span> <span>${optText}</span>`;
      btn.onclick = () => handleVisionAnswer(idx, q);
      quizOptionsContainer.appendChild(btn);
    });

    quizModal.classList.remove('hidden');
  }

  function handleVisionAnswer(selectedIdx, q) {
    const isCorrect = selectedIdx === q.correctIndex;
    const buttons = quizOptionsContainer.querySelectorAll('button');
    buttons.forEach((b, i) => {
      b.disabled = true;
      if (i === selectedIdx) {
        b.className = isCorrect
          ? 'w-full text-left px-3.5 py-2.5 rounded-lg bg-emerald-500/25 border border-emerald-400 font-pixel text-xs text-emerald-200 flex items-center gap-2.5'
          : 'w-full text-left px-3.5 py-2.5 rounded-lg bg-rose-500/25 border border-rose-400 font-pixel text-xs text-rose-200 flex items-center gap-2.5';
      }
    });

    if (isCorrect) {
      AUDIO.correct();
      state.correctCount++;
      quizFeedbackText.textContent = `CORRECT! ${q.onCorrectFeedback}`;
    } else {
      AUDIO.wrong();
      state.wrongCount++;
      quizFeedbackText.textContent = q.onWrongFeedback;
    }

    state.visionQIndex++;
    updateHUD();
    quizActionBtn.classList.remove('hidden');

    if (state.visionQIndex < DATA.VISION_QUESTIONS.length) {
      quizActionBtn.textContent = 'NEXT QUESTION →';
      quizActionBtn.onclick = () => {
        AUDIO.dialogueAdvance();
        startVisionQuiz();
      };
    } else {
      quizActionBtn.textContent = 'CONFRONT VISION →';
      quizActionBtn.onclick = () => {
        quizModal.classList.add('hidden');
        triggerVisionShatter();
      };
    }
  }

  // VISION SHATTERS MIND STONE -> QTE #2: REWIND TIME WITH THE TIME STONE!
  function triggerVisionShatter() {
    state.phase = 'SHATTER_DIALOGUE';
    vision.pose = 'shattered';
    state.rewindProgress = 0;
    state.shakeTimer = 24;
    AUDIO.eldritchBlast();
    spawnBurst(vision.x, R.GROUND_Y - 52, ['#facc15', '#fef08a', '#ffffff', '#f59e0b'], 56, 1.7, 0.06);
    updateHUD();

    showDialogue(DATA.SHATTER_DIALOGUE, () => {
      hideDialogue();
      startQteTimeRewind();
    });
  }

  function startQteTimeRewind() {
    state.phase = 'QTE_REWIND';
    // Extra challenge if player got 2+ quiz answers wrong!
    state.qteTarget = state.wrongCount >= 2 ? 15 : 12;
    state.qteDurationMs = 5400;
    state.qteClicks = 0;
    state.qteStartMs = performance.now();
    state.rewindProgress = 0.02;
    state.thanosPose = 'channelTime';
    AUDIO.timeRewind();

    qteLabel.textContent = 'QTE #2: TURN BACK TIME TO RESTORE THE MIND STONE!';
    qteCounterText.textContent = `0 / ${state.qteTarget}`;
    qteProgressBar.style.width = '0%';
    qteProgressBar.className = 'h-full bg-gradient-to-r from-emerald-600 via-emerald-400 to-yellow-200 transition-all duration-75';
    qteTimerBar.style.width = '100%';
    btnQteMash.textContent = 'REWIND TIME! [MASH]';
    dockIdleHint.classList.add('hidden');
    qteBanner.classList.remove('hidden');
    updateHUD();
  }

  function handleQteMash() {
    if (!['QTE_BEAM', 'QTE_REWIND'].includes(state.phase)) return;
    state.qteClicks++;
    state.shakeTimer = 5;
    AUDIO.step();

    const pct = Math.min(100, Math.round((state.qteClicks / state.qteTarget) * 100));
    qteCounterText.textContent = `${state.qteClicks} / ${state.qteTarget}`;
    qteProgressBar.style.width = `${pct}%`;

    if (state.phase === 'QTE_BEAM') {
      spawnBurst(thanos.x + 28, R.GROUND_Y - 76, ['#c084fc', '#facc15', '#ffffff'], 9, 1.2, 0.05);
      if (state.qteClicks >= state.qteTarget) {
        qteBanner.classList.add('hidden');
        state.beamActive = false;
        vision.pose = 'floating';
        state.thanosPose = 'idle';
        state.shakeTimer = 18;
        AUDIO.powerStoneBurn();
        spawnBurst(vision.x, R.GROUND_Y - 62, ['#c084fc', '#facc15', '#ffffff'], 42, 1.5, 0.05);
        state.phase = 'POST_BEAM_DIALOGUE';
        updateHUD();
        showDialogue(DATA.POST_BEAM_DIALOGUE, () => {
          hideDialogue();
          startVisionQuiz();
        });
      }
    } else if (state.phase === 'QTE_REWIND') {
      state.rewindProgress = Math.min(1, state.qteClicks / state.qteTarget);
      spawnBurst(vision.x, R.GROUND_Y - 46, ['#10b981', '#a7f3d0', '#facc15'], 10, 1.1, 0.0);
      if (state.qteClicks >= state.qteTarget) {
        qteBanner.classList.add('hidden');
        extractMindStoneAndPrepareSnap();
      }
    }
  }

  function extractMindStoneAndPrepareSnap() {
    // Vision restored, drained pale grey-white onto forest floor, 6th Mind Stone seated!
    vision.pose = 'drained';
    state.rewindProgress = 0;
    state.stones.mind = true;
    state.thanosPose = 'sixStoneSurge';
    state.shakeTimer = 26;
    AUDIO.stoneGet();
    spawnBurst(thanos.x + 24, R.GROUND_Y - 82, ['#c084fc', '#38bdf8', '#ff3b5c', '#f59e0b', '#10b981', '#facc15'], 64, 1.6, 0.02);

    state.phase = 'MIND_CLAIMED_DIALOGUE';
    updateHUD();
    showDialogue(DATA.MIND_CLAIMED_DIALOGUE, () => {
      hideDialogue();
      enterSnapReady();
    });
  }

  function enterSnapReady() {
    state.phase = 'SNAP_READY';
    state.thanosPose = 'sixStoneSurge';
    dockIdleHint.classList.add('hidden');
    snapBanner.classList.remove('hidden');
    updateHUD();
  }

  function triggerTheSnap() {
    if (state.phase !== 'SNAP_READY') return;
    snapBanner.classList.add('hidden');
    state.phase = 'SNAPPING';
    state.snapFlash = 0.01;
    state.shakeTimer = 20;
    AUDIO.theSnap();
    spawnBurst(thanos.x + 24, R.GROUND_Y - 82, ['#ffffff', '#facc15', '#c084fc', '#38bdf8', '#ff3b5c', '#10b981'], 75, 2.0, 0.0);
    updateHUD();
  }

  function completeGameFinale() {
    state.phase = 'GAME_COMPLETE';
    updateHUD();

    QUEST.completeStage4({ stones: state.stones });

    endSummaryText.textContent = `You deflected Vision's Mind Stone beam, answered ${state.correctCount} / 3 final trials, reversed time itself to claim the Mind Stone, and snapped your fingers with all six Infinity Stones!`;

    endStoneSummary.innerHTML = `
      <div class="flex justify-between text-purple-300"><span>&bull; POWER STONE:</span><span>SEATED</span></div>
      <div class="flex justify-between text-sky-300"><span>&bull; SPACE STONE:</span><span>SEATED (LEVEL 1)</span></div>
      <div class="flex justify-between text-rose-300"><span>&bull; REALITY STONE:</span><span>SEATED</span></div>
      <div class="flex justify-between text-amber-300"><span>&bull; SOUL STONE:</span><span>SEATED (LEVEL 2: VORMIR)</span></div>
      <div class="flex justify-between text-emerald-300"><span>&bull; TIME STONE:</span><span>SEATED (LEVEL 3: TITAN)</span></div>
      <div class="flex justify-between text-yellow-200 font-bold"><span>&bull; MIND STONE:</span><span>SEATED (LEVEL 4: WAKANDA)</span></div>
    `;

    endOverlay.classList.remove('hidden');
  }

  // --------------------------------------------------------------------------
  // UPDATE & RENDER LOOP
  // --------------------------------------------------------------------------
  function update() {
    const marker = ARUCO.detect();

    if (marker) {
      if (state.phase === 'VISION_QUIZ') {
        if ([1, 2, 3].includes(marker.id) && ARUCO.canTriggerAction()) {
          const btns = quizOptionsContainer.querySelectorAll('button');
          const target = btns[marker.id - 1];
          if (target && !target.disabled) target.click();
          else if (!quizActionBtn.classList.contains('hidden') && marker.id === 1) quizActionBtn.click();
        }
      } else if (['INTRO_DIALOGUE', 'POST_BEAM_DIALOGUE', 'SHATTER_DIALOGUE', 'MIND_CLAIMED_DIALOGUE'].includes(state.phase)) {
        if (marker.id === 1 && ARUCO.canTriggerAction()) dialogueContinueBtn.click();
      } else if (['QTE_BEAM', 'QTE_REWIND'].includes(state.phase)) {
        if (marker.id === 1 && tick % 8 === 0) handleQteMash();
      } else if (state.phase === 'SNAP_READY') {
        if (marker.id === 1 && ARUCO.canTriggerAction()) triggerTheSnap();
      }
    }

    if (state.shakeTimer > 0) state.shakeTimer--;

    if (state.phase === 'WARP_IN') {
      state.spawnProgress = Math.min(1, state.spawnProgress + 0.015);
      if (state.spawnProgress > 0.35 && state.spawnProgress < 0.85) {
        thanos.x += (SPAWN_PORTAL_X + 75 - thanos.x) * 0.08;
      }
      if (state.spawnProgress >= 1) startIntroDialogue();
      return;
    }

    if (state.phase === 'QTE_BEAM' || state.phase === 'QTE_REWIND') {
      state.cameraX += (state.cameraTargetX - state.cameraX) * 0.09;
      const elapsed = performance.now() - state.qteStartMs;
      const remainPct = Math.max(0, 100 * (1 - elapsed / state.qteDurationMs));
      qteTimerBar.style.width = `${remainPct}%`;

      if (state.phase === 'QTE_BEAM' && tick % 4 === 0) {
        spawnBurst(thanos.x + 28, R.GROUND_Y - 76, ['#facc15', '#fef08a'], 2, 0.9, 0.06);
      }
      if (elapsed >= state.qteDurationMs) {
        // Missed QTE -> push back slightly and immediately retry that QTE cleanly!
        AUDIO.wrong();
        state.shakeTimer = 14;
        if (state.phase === 'QTE_BEAM') startQteBeam();
        else startQteTimeRewind();
      }
      return;
    }

    if (state.phase === 'SNAPPING') {
      state.snapFlash = Math.min(1.25, state.snapFlash + 0.032);
      if (state.snapFlash >= 1.2) {
        completeGameFinale();
      }
      return;
    }

    if (['INTRO_DIALOGUE', 'POST_BEAM_DIALOGUE', 'SHATTER_DIALOGUE', 'MIND_CLAIMED_DIALOGUE', 'SNAP_READY'].includes(state.phase)) {
      state.cameraX += (state.cameraTargetX - state.cameraX) * 0.09;
      return;
    }

    if (state.phase === 'EXPLORE_WAKANDA') {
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

      thanos.x = Math.max(45, Math.min(VISION_X - 160, thanos.x + thanos.vx));
      thanos.vy += GRAVITY;
      thanos.y += thanos.vy;
      if (thanos.y >= R.GROUND_Y) {
        thanos.y = R.GROUND_Y;
        thanos.vy = 0;
        thanos.onGround = true;
      }

      const desiredCam = clampCamera(thanos.x - R.getViewW() * 0.35);
      state.cameraX += (desiredCam - state.cameraX) * 0.14;

      if (Math.abs(thanos.x - vision.x) < 220) {
        startQteBeam();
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
      vision,
      stones: state.stones,
      particles: state.particles,
      thanosPose: state.thanosPose,
      spawnProgress: state.spawnProgress,
      spawnPortalX: SPAWN_PORTAL_X,
      beamActive: state.beamActive,
      rewindProgress: state.rewindProgress,
      snapFlash: state.snapFlash,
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

  function resetLevel4() {
    state.introIndex = 0;
    state.visionQIndex = 0;
    state.correctCount = 0;
    state.wrongCount = 0;
    state.beamActive = false;
    state.rewindProgress = 0;
    state.snapFlash = 0;
    state.thanosPose = 'idle';
    state.shakeTimer = 0;
    state.particles = [];
    state.stones = loadInitialStones();
    vision.pose = 'floating';

    quizModal.classList.add('hidden');
    qteBanner.classList.add('hidden');
    snapBanner.classList.add('hidden');
    endOverlay.classList.add('hidden');

    startWarpIn();
  }

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    keys[k] = true;

    if (['QTE_BEAM', 'QTE_REWIND'].includes(state.phase)) {
      if ((k === ' ' || k === 'enter' || k === 'e') && !e.repeat) {
        e.preventDefault();
        handleQteMash();
      }
      return;
    }

    if (state.phase === 'VISION_QUIZ') {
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

    if (['INTRO_DIALOGUE', 'POST_BEAM_DIALOGUE', 'SHATTER_DIALOGUE', 'MIND_CLAIMED_DIALOGUE'].includes(state.phase)) {
      if ((k === 'enter' || k === ' ') && !dialogueOverlay.classList.contains('hidden')) {
        e.preventDefault();
        dialogueContinueBtn.click();
      }
      return;
    }

    if (state.phase === 'SNAP_READY' && (k === ' ' || k === 'enter' || k === 'e')) {
      e.preventDefault();
      triggerTheSnap();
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

  btnQteMash.addEventListener('click', handleQteMash);
  btnTheSnap.addEventListener('click', triggerTheSnap);
  btnRestartLevel4.addEventListener('click', resetLevel4);

  document.getElementById('btnGearSettings').addEventListener('click', () => settingsDrawer.classList.toggle('hidden'));
  document.getElementById('btnCloseSettings').addEventListener('click', () => settingsDrawer.classList.add('hidden'));
  document.getElementById('btnToggleAruco').addEventListener('click', async () => {
    const started = await ARUCO.toggle();
    if (started) settingsDrawer.classList.add('hidden');
  });
  document.getElementById('btnStopCamPip').addEventListener('click', () => ARUCO.stop());
  document.getElementById('btnSound').addEventListener('click', (e) => {
    const muted = AUDIO.toggleMute();
    e.target.textContent = muted ? 'AUDIO: OFF' : 'AUDIO: ON';
  });
  document.getElementById('btnQuickRestart').addEventListener('click', () => {
    settingsDrawer.classList.add('hidden');
    resetLevel4();
  });

  window.addEventListener('load', () => {
    R.init(canvas);
    ARUCO.initMarkers();
    startWarpIn();
    loop();
  });
})();
