/**
 * ============================================================================
 * LEVEL 4: WAKANDA (FINAL LEVEL) — WANDA + VISION DUAL-BEAM QTE, QUIZ & DOOM END
 * ============================================================================
 * Sequence:
 *   1. Bright sunlit Wakanda clearing + full Vormir OST (TXESYfjMGqc from 0:00)
 *   2. Space Stone Warp-In -> Intro Dialogue (Vision & Wanda between Thanos & Vision)
 *   3. Walk right into Wanda's dual scarlet beams (blasting Thanos left & Vision right)
 *   4. For EACH of the 3 questions:
 *        - Continuous Push-Forward QTE: rapidly mash to walk forward through Wanda's
 *          crimson beam (pausing lets Wanda push your progress bar back!)
 *        - Wanda asks Question #N (wrong = STRONG blast on Vision, right = LIGHT blast!)
 *   5. Even after all 3 questions, Wanda overloads & shatters Vision's Mind Stone:
 *        "You could never."
 *   6. Thanos uses the Time Stone to reverse time (QTE) -> extracts Mind Stone -> SNAPS!
 *   7. Victory Screen ("I AM INEVITABLE") -> Post-Credits Iron Man / Doom End Screen
 *        with typed text "DOOM WILL RETURN in ...." / "avengers will not" + OST _e2zsZGYQ_g
 */
(() => {
  const R = window.Level4Renderer;
  const DATA = window.LEVEL4_DATA;
  const AUDIO = window.AudioEngine;
  const ARUCO = window.ArucoTracker;
  const QUEST = window.InfinityQuest;

  const GRAVITY = 0.62;
  const SPAWN_PORTAL_X = 155;
  const ENGAGE_X = 870;
  const WANDA_X = 1350;
  const VISION_X = 1525;

  // Thanos physically marches closer through Wanda's beam with each QTE stage!
  const PUSH_CHECKPOINTS = [870, 995, 1115, 1230];

  // DOM References
  const canvas = document.getElementById('gameCanvas');
  const objectiveText = document.getElementById('objectiveText');
  const btnMusicToggle = document.getElementById('btnMusicToggle');
  const btnEndScreenAudio = document.getElementById('btnEndScreenAudio');

  const dialogueOverlay = document.getElementById('dialogueOverlay');
  const dialogueCard = document.getElementById('dialogueCard');
  const dialogueSpeaker = document.getElementById('dialogueSpeaker');
  const dialogueSubtitle = document.getElementById('dialogueSubtitle');
  const dialogueText = document.getElementById('dialogueText');
  const dialogueContinueBtn = document.getElementById('dialogueContinueBtn');

  const dockIdleHint = document.getElementById('dockIdleHint');
  const qteBanner = document.getElementById('qteBanner');
  const qteCard = document.getElementById('qteCard');
  const qteLabel = document.getElementById('qteLabel');
  const qteCounterText = document.getElementById('qteCounterText');
  const qteProgressBar = document.getElementById('qteProgressBar');
  const qteHintText = document.getElementById('qteHintText');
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

  const victoryOverlay = document.getElementById('victoryOverlay');
  const victorySummaryText = document.getElementById('victorySummaryText');
  const victoryStoneSummary = document.getElementById('victoryStoneSummary');
  const btnEnterEndScreen = document.getElementById('btnEnterEndScreen');

  const doomEndScreen = document.getElementById('doomEndScreen');
  const doomLine1 = document.getElementById('doomLine1');
  const doomLine2 = document.getElementById('doomLine2');
  const doomReplayBar = document.getElementById('doomReplayBar');
  const btnRestartLevel4 = document.getElementById('btnRestartLevel4');

  const settingsDrawer = document.getElementById('settingsDrawer');

  const keys = {};
  let tick = 0;
  let typewriterTimers = [];

  // --------------------------------------------------------------------------
  // DUAL-TRACK YOUTUBE OST ENGINE
  //   - Gameplay: Full Vormir OST (TXESYfjMGqc from 0:00)
  //   - End Screen: Avengers: Doomsday OST (_e2zsZGYQ_g from 0:00)
  // --------------------------------------------------------------------------
  const Level4Music = (() => {
    let player = null;
    let isReady = false;
    let isPlaying = false;
    let userMuted = false;
    let pendingAutoPlay = true;
    let currentVideoId = DATA.GAMEPLAY_OST_ID;

    function updateButtons() {
      if (btnMusicToggle) {
        if (isPlaying && !userMuted) {
          btnMusicToggle.textContent = '♪ OST: PLAYING';
          btnMusicToggle.className = 'px-2.5 py-2 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-400 font-pixel text-[10px] text-emerald-200 transition-all cursor-pointer shadow-lg';
        } else {
          btnMusicToggle.textContent = '♪ PLAY OST';
          btnMusicToggle.className = 'px-2.5 py-2 rounded-lg bg-[#090c14]/90 hover:bg-[#111726] border border-emerald-400/40 hover:border-emerald-300 font-pixel text-[10px] text-emerald-200 transition-all cursor-pointer shadow-lg';
        }
      }
      if (btnEndScreenAudio) {
        btnEndScreenAudio.textContent = (isPlaying && !userMuted) ? '♪ OST: PLAYING' : '♪ PLAY OST';
      }
    }

    function play() {
      userMuted = false;
      pendingAutoPlay = false;
      if (!isReady || !player) return;
      try {
        player.unMute();
        player.setVolume(72);
        player.playVideo();
        isPlaying = true;
      } catch {
        // Ignore browser autoplay guards until gesture
      }
      updateButtons();
    }

    function pause() {
      userMuted = true;
      pendingAutoPlay = false;
      if (isReady && player) {
        try { player.pauseVideo(); } catch {}
      }
      isPlaying = false;
      updateButtons();
    }

    function toggle() {
      if (isPlaying && !userMuted) pause();
      else play();
    }

    function switchTrack(videoId) {
      currentVideoId = videoId;
      userMuted = false;
      pendingAutoPlay = false;
      if (isReady && player) {
        try {
          player.unMute();
          player.setVolume(78);
          player.loadVideoById({ videoId, startSeconds: 0 });
          player.playVideo();
          isPlaying = true;
        } catch {}
      } else {
        pendingAutoPlay = true;
      }
      updateButtons();
    }

    function unlockOnFirstGesture() {
      if (pendingAutoPlay && !userMuted && isReady && !isPlaying) {
        play();
      }
    }

    function init() {
      window.addEventListener('pointerdown', unlockOnFirstGesture, { passive: true });
      window.addEventListener('keydown', unlockOnFirstGesture, { passive: true });
      if (btnMusicToggle) btnMusicToggle.addEventListener('click', toggle);
      if (btnEndScreenAudio) btnEndScreenAudio.addEventListener('click', toggle);

      window.onYouTubeIframeAPIReady = () => {
        if (!window.YT || !window.YT.Player) return;
        player = new window.YT.Player('ytMusicMount', {
          width: '1',
          height: '1',
          videoId: currentVideoId,
          playerVars: {
            autoplay: 0,
            controls: 0,
            start: DATA.GAMEPLAY_OST_START || 0,
            loop: 1,
            playlist: currentVideoId,
            playsinline: 1,
            rel: 0,
            modestbranding: 1
          },
          events: {
            onReady: () => {
              isReady = true;
              try { player.setVolume(72); } catch {}
              if (pendingAutoPlay && !userMuted) play();
            },
            onStateChange: (ev) => {
              if (ev.data === window.YT.PlayerState.PLAYING) {
                isPlaying = true;
                pendingAutoPlay = false;
                updateButtons();
              } else if (ev.data === window.YT.PlayerState.ENDED) {
                if (!userMuted && player) {
                  try {
                    player.seekTo(0, true);
                    player.playVideo();
                  } catch {}
                }
              } else if (ev.data === window.YT.PlayerState.PAUSED) {
                isPlaying = false;
                updateButtons();
              }
            }
          }
        });
      };

      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(tag);
      updateButtons();
    }

    return { init, play, pause, toggle, switchTrack };
  })();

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
    wandaQIndex: 0,
    correctCount: 0,
    wrongCount: 0,
    // Continuous Push-Forward QTE state (for each question!)
    pushProgress: 0,
    pushStepGain: 12,
    pushDecayPerFrame: 0.20,
    // Wanda simultaneous dual beams & Vision crack state
    thanosBeamOn: false,
    visionBlastStrength: 0, // 0 = off, 0.45 = steady, 0.9 = light blast, 1.85 = STRONG blast
    visionBlastPulseTimer: 0,
    visionCrackLevel: 0,
    // Time Stone Rewind QTE state
    rewindTarget: 12,
    rewindClicks: 0,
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
    speed: 4.6,
    jumpForce: -11.5,
    onGround: true,
    facing: 1
  };

  const wanda = {
    x: WANDA_X,
    y: R.GROUND_Y,
    pose: 'idle' // 'idle' | 'dualBeam' | 'overload' | 'kneeling' | 'pushed'
  };

  const vision = {
    x: VISION_X,
    y: R.GROUND_Y,
    pose: 'kneeling' // 'kneeling' | 'shattered' | 'drained'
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
      INTRO_DIALOGUE: 'FINAL LEVEL: WAKANDA — WANDA STANDS BETWEEN YOU AND VISION',
      EXPLORE_WAKANDA: 'MARCH RIGHT THROUGH SUNLIT WAKANDA TOWARD WANDA & VISION',
      QTE_PUSH: `QTE STEP ${state.wandaQIndex + 1} OF 3 — PUSH THROUGH WANDA'S SCARLET BEAM!`,
      WANDA_QUIZ: `WANDA'S TRIAL ${state.wandaQIndex + 1} OF 3 — WRONG = STRONG BLAST ON VISION`,
      WANDA_SHATTER_DIALOGUE: 'WANDA SHATTERED THE MIND STONE — "YOU COULD NEVER."',
      THANOS_TIME_DIALOGUE: 'NOW IS NO TIME AT ALL — IGNITE THE TIME STONE!',
      QTE_REWIND: 'TIME STONE QTE — REVERSE TIME TO RESTORE VISION!',
      MIND_CLAIMED_DIALOGUE: 'ALL SIX INFINITY STONES ASSEMBLED!',
      SNAP_READY: 'ALL SIX STONES READY — SNAP YOUR FINGERS!',
      SNAPPING: 'I AM INEVITABLE...',
      VICTORY_SCREEN: 'I AM INEVITABLE',
      DOOM_END_SCREEN: 'DOOM WILL RETURN...'
    };
    objectiveText.textContent = objectives[state.phase] || 'FINAL LEVEL: WAKANDA';
  }

  const DIALOGUE_THEMES = {
    thanos: { card: 'pixel-box-thanos', badge: 'bg-purple-500/25 border-purple-400/70 text-purple-200', btn: 'bg-purple-400 text-[#020306]' },
    wanda: { card: 'pixel-box-aether', badge: 'bg-rose-500/25 border-rose-400/70 text-rose-200', btn: 'bg-rose-400 text-[#020306]' },
    vision: { card: 'pixel-box-strange', badge: 'bg-yellow-500/25 border-yellow-400/60 text-yellow-200', btn: 'bg-yellow-400 text-[#020306]' },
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
    if (!['QTE_PUSH', 'QTE_REWIND', 'SNAP_READY'].includes(state.phase)) {
      dockIdleHint.classList.remove('hidden');
    }
  }

  // --------------------------------------------------------------------------
  // LEVEL 4 SEQUENCE:
  //   WARP -> WALK -> [QTE_PUSH -> WANDA_QUIZ] x3 -> SHATTER ("You could never.")
  //   -> TIME REWIND QTE -> EXTRACT MIND STONE -> SNAP -> "I AM INEVITABLE" -> DOOM END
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
    wanda.pose = 'idle';
    vision.pose = 'kneeling';
    state.thanosBeamOn = false;
    state.visionBlastStrength = 0;
    state.visionCrackLevel = 0;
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
      wanda.pose = 'dualBeam';
      state.visionBlastStrength = 0.40; // Wanda already slowly channeling into Vision!
      updateHUD();
      return;
    }

    if (entry.cameraTarget === 'vision') {
      state.cameraTargetX = clampCamera(vision.x - R.getViewW() * 0.72);
    } else if (entry.cameraTarget === 'wanda') {
      state.cameraTargetX = clampCamera(wanda.x - R.getViewW() * 0.55);
      wanda.pose = 'dualBeam';
    } else {
      state.cameraTargetX = clampCamera(thanos.x - R.getViewW() * 0.25);
    }

    showDialogue(entry, () => {
      state.introIndex++;
      showNextIntroLine();
    });
  }

  // CONTINUOUS PUSH-FORWARD QTE FOR EACH QUESTION (Q1, Q2, Q3)
  function startPushForwardQte() {
    state.phase = 'QTE_PUSH';
    state.pushProgress = 0;
    // Slightly stiffer resistance if player answered previous questions wrong!
    state.pushStepGain = state.wrongCount > 0 ? 10 : 12.5;
    state.pushDecayPerFrame = 0.20 + state.wandaQIndex * 0.05;

    wanda.pose = 'dualBeam';
    state.thanosBeamOn = true;
    state.visionBlastStrength = 0.50 + state.wandaQIndex * 0.12;
    state.thanosPose = 'pushForward';
    thanos.vx = 0;
    thanos.facing = 1;
    thanos.x = PUSH_CHECKPOINTS[state.wandaQIndex];
    state.cameraTargetX = clampCamera((thanos.x + vision.x) * 0.5 - R.getViewW() * 0.5);
    state.shakeTimer = 10;
    AUDIO.mindBeam();

    qteCard.className = 'pixel-box-aether rounded-xl px-4 py-3 sm:px-5 sm:py-3.5';
    qteLabel.className = 'font-pixel text-[11px] sm:text-xs text-rose-200 font-bold';
    qteLabel.textContent = `QTE STEP ${state.wandaQIndex + 1}/3: PUSH THROUGH WANDA'S BEAM!`;
    qteCounterText.textContent = '0%';
    qteProgressBar.style.width = '0%';
    qteProgressBar.className = 'h-full bg-gradient-to-r from-rose-600 via-purple-500 to-sky-400 transition-all duration-75';
    qteHintText.textContent = 'Wanda is blasting Thanos & Vision! Keep mashing [CLICK / SPACE / E / ArUco #1] to advance!';
    btnQteMash.className = 'px-5 py-2 rounded-lg bg-gradient-to-r from-rose-500 to-purple-500 text-white font-pixel text-xs font-bold hover:brightness-115 active:scale-95 transition-transform cursor-pointer shrink-0 shadow-lg';
    btnQteMash.textContent = 'PUSH FORWARD! [MASH]';

    dockIdleHint.classList.add('hidden');
    qteBanner.classList.remove('hidden');
    updateHUD();
  }

  function startWandaQuestion() {
    state.phase = 'WANDA_QUIZ';
    qteBanner.classList.add('hidden');
    // Wanda continues simultaneously blasting Thanos AND Vision during the question!
    state.thanosBeamOn = true;
    state.visionBlastStrength = 0.55;
    state.thanosPose = 'pushForward';
    updateHUD();
    AUDIO.openModal();

    const q = DATA.WANDA_QUESTIONS[state.wandaQIndex];
    quizSpeakerTag.className = `px-2 py-0.5 rounded border font-pixel text-[10px] ${q.badgeClass}`;
    quizSpeakerTag.textContent = q.speaker;
    quizProgressTag.textContent = q.progress;
    quizRewardTag.textContent = q.reward;
    quizQuestionText.textContent = q.prompt;
    quizFeedbackText.textContent = 'Wrong = STRONG blast on Vision | Right = LIGHT blast! Press [1/2/3] or ArUco #1/#2/#3';
    quizActionBtn.classList.add('hidden');

    quizOptionsContainer.innerHTML = '';
    q.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.className = 'w-full text-left px-3.5 py-2.5 rounded-lg bg-white/[0.06] hover:bg-rose-400/20 border border-white/15 hover:border-rose-400 font-pixel text-xs text-white transition-all cursor-pointer flex items-center gap-2.5';
      btn.innerHTML = `<span class="px-2 py-0.5 rounded bg-white/10 text-rose-300 text-[10px]">${idx + 1}</span> <span>${optText}</span>`;
      btn.onclick = () => handleWandaAnswer(idx, q);
      quizOptionsContainer.appendChild(btn);
    });

    quizModal.classList.remove('hidden');
  }

  function handleWandaAnswer(selectedIdx, q) {
    const isCorrect = selectedIdx === q.correctIndex;
    const buttons = quizOptionsContainer.querySelectorAll('button');
    buttons.forEach((b, i) => {
      b.disabled = true;
      // Never reveal the right answer when wrong — only color the selected button!
      if (i === selectedIdx) {
        b.className = isCorrect
          ? 'w-full text-left px-3.5 py-2.5 rounded-lg bg-emerald-500/25 border border-emerald-400 font-pixel text-xs text-emerald-200 flex items-center gap-2.5'
          : 'w-full text-left px-3.5 py-2.5 rounded-lg bg-rose-500/30 border border-rose-400 font-pixel text-xs text-rose-200 flex items-center gap-2.5';
      }
    });

    if (isCorrect) {
      // RIGHT ANSWER -> LIGHT BLAST hits Vision!
      AUDIO.correct();
      state.correctCount++;
      state.visionBlastStrength = 0.85;
      state.visionBlastPulseTimer = 42;
      state.visionCrackLevel = Math.min(0.88, state.visionCrackLevel + 0.14);
      state.shakeTimer = 6;
      spawnBurst(vision.x - 4, R.GROUND_Y - 64, ['#fda4af', '#facc15', '#ffffff'], 16, 1.0, 0.05);
      quizFeedbackText.textContent = `LIGHT BLAST ON VISION — ${q.onCorrectFeedback}`;
    } else {
      // WRONG ANSWER -> STRONG SCARLET BLAST hits Vision!
      AUDIO.wrong();
      AUDIO.mindBeam();
      state.wrongCount++;
      state.visionBlastStrength = 1.95;
      state.visionBlastPulseTimer = 60;
      state.visionCrackLevel = Math.min(0.95, state.visionCrackLevel + 0.30);
      state.shakeTimer = 22;
      spawnBurst(vision.x - 4, R.GROUND_Y - 64, ['#ff2d55', '#e11d48', '#facc15', '#ffffff'], 46, 1.7, 0.05);
      quizFeedbackText.textContent = `STRONG BLAST ON VISION! — ${q.onWrongFeedback}`;
    }

    state.wandaQIndex++;
    updateHUD();
    quizActionBtn.classList.remove('hidden');

    if (state.wandaQIndex < DATA.WANDA_QUESTIONS.length) {
      quizActionBtn.textContent = `PUSH CLOSER (STEP ${state.wandaQIndex + 1}/3) →`;
      quizActionBtn.onclick = () => {
        AUDIO.dialogueAdvance();
        quizModal.classList.add('hidden');
        startPushForwardQte();
      };
    } else {
      quizActionBtn.textContent = 'REACH VISION →';
      quizActionBtn.onclick = () => {
        AUDIO.dialogueAdvance();
        quizModal.classList.add('hidden');
        triggerWandaShatterMindStone();
      };
    }
  }

  // EVEN AFTER ALL 3 QUESTIONS: WANDA BLOWS THE MIND STONE & SAYS "YOU COULD NEVER."
  function triggerWandaShatterMindStone() {
    state.phase = 'WANDA_SHATTER_DIALOGUE';
    wanda.pose = 'kneeling';
    vision.pose = 'shattered';
    state.thanosBeamOn = false;
    state.visionBlastStrength = 0;
    state.visionCrackLevel = 1;
    state.thanosPose = 'idle';
    state.rewindProgress = 0;
    state.shakeTimer = 30;
    AUDIO.eldritchBlast();
    spawnBurst(vision.x, R.GROUND_Y - 52, ['#facc15', '#fef08a', '#ff2d55', '#ffffff'], 70, 1.9, 0.05);
    state.cameraTargetX = clampCamera((wanda.x + vision.x) * 0.5 - R.getViewW() * 0.55);
    updateHUD();

    showDialogue(DATA.WANDA_SHATTER_DIALOGUE, () => {
      state.phase = 'THANOS_TIME_DIALOGUE';
      state.thanosPose = 'channelTime';
      updateHUD();
      showDialogue(DATA.THANOS_TIME_DIALOGUE, () => {
        hideDialogue();
        startTimeStoneRewindQte();
      });
    });
  }

  // THANOS USES THE TIME STONE TO REVERSE TIME!
  function startTimeStoneRewindQte() {
    state.phase = 'QTE_REWIND';
    state.rewindTarget = 12;
    state.rewindClicks = 0;
    state.rewindProgress = 0.03;
    state.thanosPose = 'channelTime';
    AUDIO.timeRewind();

    qteCard.className = 'pixel-box-time rounded-xl px-4 py-3 sm:px-5 sm:py-3.5';
    qteLabel.className = 'font-pixel text-[11px] sm:text-xs text-emerald-200 font-bold';
    qteLabel.textContent = 'TIME STONE QTE: REVERSE TIME TO RESTORE VISION!';
    qteCounterText.textContent = `0 / ${state.rewindTarget}`;
    qteProgressBar.style.width = '0%';
    qteProgressBar.className = 'h-full bg-gradient-to-r from-emerald-600 via-emerald-400 to-yellow-200 transition-all duration-75';
    qteHintText.textContent = 'Rapidly CLICK, mash [SPACE / E], or hold ArUco #1 to turn back time!';
    btnQteMash.className = 'px-5 py-2 rounded-lg bg-gradient-to-r from-emerald-400 to-yellow-300 text-[#020306] font-pixel text-xs font-bold hover:brightness-115 active:scale-95 transition-transform cursor-pointer shrink-0 shadow-lg';
    btnQteMash.textContent = 'REVERSE TIME! [MASH]';

    dockIdleHint.classList.add('hidden');
    qteBanner.classList.remove('hidden');
    updateHUD();
  }

  function handleQteMash() {
    if (state.phase === 'QTE_PUSH') {
      state.pushProgress = Math.min(100, state.pushProgress + state.pushStepGain);
      state.shakeTimer = 4;
      AUDIO.step();
      spawnBurst(thanos.x + 26, R.GROUND_Y - 62, ['#ff2d55', '#38bdf8', '#ffffff'], 8, 1.1, 0.05);

      const startX = PUSH_CHECKPOINTS[state.wandaQIndex];
      const endX = PUSH_CHECKPOINTS[state.wandaQIndex + 1];
      thanos.x = startX + (endX - startX) * (state.pushProgress / 100);

      const pct = Math.round(state.pushProgress);
      qteCounterText.textContent = `${pct}%`;
      qteProgressBar.style.width = `${pct}%`;

      if (state.pushProgress >= 100) {
        thanos.x = endX;
        startWandaQuestion();
      }
      return;
    }

    if (state.phase === 'QTE_REWIND') {
      state.rewindClicks++;
      state.rewindProgress = Math.min(1, state.rewindClicks / state.rewindTarget);
      state.shakeTimer = 5;
      AUDIO.step();
      spawnBurst(vision.x, R.GROUND_Y - 46, ['#10b981', '#a7f3d0', '#facc15'], 12, 1.1, 0.0);

      const pct = Math.min(100, Math.round(state.rewindProgress * 100));
      qteCounterText.textContent = `${state.rewindClicks} / ${state.rewindTarget}`;
      qteProgressBar.style.width = `${pct}%`;

      if (state.rewindClicks >= state.rewindTarget) {
        qteBanner.classList.add('hidden');
        extractMindStoneAndPrepareSnap();
      }
    }
  }

  function extractMindStoneAndPrepareSnap() {
    // Wanda knocked aside, Vision restored & drained pale grey-white, all 6 Stones seated!
    wanda.pose = 'pushed';
    vision.pose = 'drained';
    state.rewindProgress = 0;
    state.stones.mind = true;
    state.thanosPose = 'sixStoneSurge';
    thanos.x = WANDA_X + 60;
    state.shakeTimer = 26;
    AUDIO.stoneGet();
    spawnBurst(thanos.x + 24, R.GROUND_Y - 82, ['#c084fc', '#38bdf8', '#ff3b5c', '#f59e0b', '#10b981', '#facc15'], 68, 1.65, 0.02);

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
    state.shakeTimer = 22;
    AUDIO.theSnap();
    spawnBurst(thanos.x + 24, R.GROUND_Y - 82, ['#ffffff', '#facc15', '#c084fc', '#38bdf8', '#ff3b5c', '#10b981'], 80, 2.0, 0.0);
    updateHUD();
  }

  function showVictoryScreen() {
    state.phase = 'VICTORY_SCREEN';
    updateHUD();

    QUEST.completeStage4({ stones: state.stones });

    victorySummaryText.textContent = `You pushed through Wanda's chaos magic across all 3 trials (${state.correctCount} / 3 correct), reversed the shattered Mind Stone with the Time Stone, and snapped your fingers with all six Infinity Stones.`;

    victoryStoneSummary.innerHTML = `
      <div class="flex justify-between text-purple-300"><span>&bull; POWER STONE:</span><span>SEATED</span></div>
      <div class="flex justify-between text-sky-300"><span>&bull; SPACE STONE:</span><span>SEATED (LEVEL 1)</span></div>
      <div class="flex justify-between text-rose-300"><span>&bull; REALITY STONE:</span><span>SEATED</span></div>
      <div class="flex justify-between text-amber-300"><span>&bull; SOUL STONE:</span><span>SEATED (LEVEL 2: VORMIR)</span></div>
      <div class="flex justify-between text-emerald-300"><span>&bull; TIME STONE:</span><span>SEATED (LEVEL 3: TITAN)</span></div>
      <div class="flex justify-between text-yellow-200 font-bold"><span>&bull; MIND STONE:</span><span>SEATED (LEVEL 4: WAKANDA)</span></div>
    `;

    victoryOverlay.classList.remove('hidden');
  }

  // POST-CREDITS IRON MAN / DOOM END SCREEN + TYPEWRITER + AVENGERS DOOMSDAY OST!
  function clearTypewriterTimers() {
    typewriterTimers.forEach((id) => clearTimeout(id));
    typewriterTimers = [];
  }

  function enterDoomEndScreen() {
    state.phase = 'DOOM_END_SCREEN';
    updateHUD();
    victoryOverlay.classList.add('hidden');
    doomEndScreen.classList.remove('hidden');

    // Switch OST immediately to Avengers: Doomsday (_e2zsZGYQ_g) on this click gesture!
    Level4Music.switchTrack(DATA.END_SCREEN_OST_ID);

    clearTypewriterTimers();
    doomLine1.innerHTML = '';
    doomLine2.innerHTML = '';
    doomReplayBar.classList.add('opacity-0', 'pointer-events-none');

    const text1 = 'DOOM WILL RETURN in ....';
    const text2 = 'avengers will not';

    let t = 650;
    for (let i = 1; i <= text1.length; i++) {
      const slice = text1.slice(0, i);
      typewriterTimers.push(setTimeout(() => {
        doomLine1.innerHTML = `${slice}<span class="doom-cursor"></span>`;
      }, t));
      t += (text1[i - 1] === '.' ? 260 : 95);
    }

    // Pause dramatically before typing line 2!
    t += 1100;
    typewriterTimers.push(setTimeout(() => {
      doomLine1.textContent = text1;
    }, t - 100));

    for (let j = 1; j <= text2.length; j++) {
      const slice2 = text2.slice(0, j);
      typewriterTimers.push(setTimeout(() => {
        doomLine2.innerHTML = `${slice2}<span class="doom-cursor" style="background:#fb7185;"></span>`;
      }, t));
      t += 115;
    }

    // Gently fade in replay controls once the chills settle
    t += 1400;
    typewriterTimers.push(setTimeout(() => {
      doomReplayBar.classList.remove('opacity-0', 'pointer-events-none');
    }, t));
  }

  // --------------------------------------------------------------------------
  // UPDATE & RENDER LOOP
  // --------------------------------------------------------------------------
  function update() {
    const marker = ARUCO.detect();

    if (marker) {
      if (state.phase === 'WANDA_QUIZ') {
        if ([1, 2, 3].includes(marker.id) && ARUCO.canTriggerAction()) {
          const btns = quizOptionsContainer.querySelectorAll('button');
          const target = btns[marker.id - 1];
          if (target && !target.disabled) target.click();
          else if (!quizActionBtn.classList.contains('hidden') && marker.id === 1) quizActionBtn.click();
        }
      } else if (['INTRO_DIALOGUE', 'WANDA_SHATTER_DIALOGUE', 'THANOS_TIME_DIALOGUE', 'MIND_CLAIMED_DIALOGUE'].includes(state.phase)) {
        if (marker.id === 1 && ARUCO.canTriggerAction()) dialogueContinueBtn.click();
      } else if (['QTE_PUSH', 'QTE_REWIND'].includes(state.phase)) {
        if (marker.id === 1 && tick % 7 === 0) handleQteMash();
      } else if (state.phase === 'SNAP_READY') {
        if (marker.id === 1 && ARUCO.canTriggerAction()) triggerTheSnap();
      } else if (state.phase === 'VICTORY_SCREEN') {
        if (marker.id === 1 && ARUCO.canTriggerAction()) enterDoomEndScreen();
      }
    }

    if (state.shakeTimer > 0) state.shakeTimer--;

    // Settle temporary blast intensity spike back down to steady trickle
    if (state.visionBlastPulseTimer > 0) {
      state.visionBlastPulseTimer--;
      if (state.visionBlastPulseTimer === 0 && (state.phase === 'WANDA_QUIZ' || state.phase === 'QTE_PUSH')) {
        state.visionBlastStrength = 0.55;
      }
    }

    if (state.phase === 'WARP_IN') {
      state.spawnProgress = Math.min(1, state.spawnProgress + 0.015);
      if (state.spawnProgress > 0.35 && state.spawnProgress < 0.85) {
        thanos.x += (SPAWN_PORTAL_X + 75 - thanos.x) * 0.08;
      }
      if (state.spawnProgress >= 1) startIntroDialogue();
      return;
    }

    if (state.phase === 'QTE_PUSH') {
      state.cameraTargetX = clampCamera((thanos.x + vision.x) * 0.5 - R.getViewW() * 0.5);
      state.cameraX += (state.cameraTargetX - state.cameraX) * 0.09;

      // Wanda's simultaneous beam continuously pushes back if you stop mashing!
      if (state.pushProgress > 0) {
        state.pushProgress = Math.max(0, state.pushProgress - state.pushDecayPerFrame);
        const startX = PUSH_CHECKPOINTS[state.wandaQIndex];
        const endX = PUSH_CHECKPOINTS[state.wandaQIndex + 1];
        thanos.x = startX + (endX - startX) * (state.pushProgress / 100);
        const pct = Math.round(state.pushProgress);
        qteCounterText.textContent = `${pct}%`;
        qteProgressBar.style.width = `${pct}%`;
      }

      // Steady crack particles on Vision & pushback sparks on Thanos!
      if (tick % 6 === 0) {
        spawnBurst(thanos.x + 26, R.GROUND_Y - 62, ['#ff2d55', '#fda4af'], 2, 0.8, 0.06);
        spawnBurst(vision.x - 4, R.GROUND_Y - 64, ['#ff2d55', '#facc15'], 2, 0.7, 0.05);
      }
      return;
    }

    if (state.phase === 'WANDA_QUIZ') {
      state.cameraTargetX = clampCamera((thanos.x + vision.x) * 0.5 - R.getViewW() * 0.5);
      state.cameraX += (state.cameraTargetX - state.cameraX) * 0.09;
      if (tick % 7 === 0) {
        spawnBurst(vision.x - 4, R.GROUND_Y - 64, ['#ff2d55', '#facc15'], 2, 0.7, 0.05);
      }
      return;
    }

    if (state.phase === 'QTE_REWIND') {
      state.cameraX += (state.cameraTargetX - state.cameraX) * 0.09;
      return;
    }

    if (state.phase === 'SNAPPING') {
      state.snapFlash = Math.min(1.25, state.snapFlash + 0.032);
      if (state.snapFlash >= 1.2) {
        showVictoryScreen();
      }
      return;
    }

    if (['INTRO_DIALOGUE', 'WANDA_SHATTER_DIALOGUE', 'THANOS_TIME_DIALOGUE', 'MIND_CLAIMED_DIALOGUE', 'SNAP_READY'].includes(state.phase)) {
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

      thanos.x = Math.max(45, Math.min(ENGAGE_X + 10, thanos.x + thanos.vx));
      thanos.vy += GRAVITY;
      thanos.y += thanos.vy;
      if (thanos.y >= R.GROUND_Y) {
        thanos.y = R.GROUND_Y;
        thanos.vy = 0;
        thanos.onGround = true;
      }

      const desiredCam = clampCamera(thanos.x - R.getViewW() * 0.35);
      state.cameraX += (desiredCam - state.cameraX) * 0.14;

      if (thanos.x >= ENGAGE_X) {
        startPushForwardQte();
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
      wanda,
      vision,
      stones: state.stones,
      particles: state.particles,
      thanosPose: state.thanosPose,
      spawnProgress: state.spawnProgress,
      spawnPortalX: SPAWN_PORTAL_X,
      thanosBeamOn: state.thanosBeamOn,
      visionBlastStrength: state.visionBlastStrength,
      visionCrackLevel: state.visionCrackLevel,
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
    clearTypewriterTimers();
    state.introIndex = 0;
    state.wandaQIndex = 0;
    state.correctCount = 0;
    state.wrongCount = 0;
    state.pushProgress = 0;
    state.thanosBeamOn = false;
    state.visionBlastStrength = 0;
    state.visionBlastPulseTimer = 0;
    state.visionCrackLevel = 0;
    state.rewindClicks = 0;
    state.rewindProgress = 0;
    state.snapFlash = 0;
    state.thanosPose = 'idle';
    state.shakeTimer = 0;
    state.particles = [];
    state.stones = loadInitialStones();
    wanda.pose = 'idle';
    vision.pose = 'kneeling';

    quizModal.classList.add('hidden');
    qteBanner.classList.add('hidden');
    snapBanner.classList.add('hidden');
    victoryOverlay.classList.add('hidden');
    doomEndScreen.classList.add('hidden');

    Level4Music.switchTrack(DATA.GAMEPLAY_OST_ID);
    startWarpIn();
  }

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    keys[k] = true;

    if (['QTE_PUSH', 'QTE_REWIND'].includes(state.phase)) {
      if ((k === ' ' || k === 'enter' || k === 'e') && !e.repeat) {
        e.preventDefault();
        handleQteMash();
      }
      return;
    }

    if (state.phase === 'WANDA_QUIZ') {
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

    if (['INTRO_DIALOGUE', 'WANDA_SHATTER_DIALOGUE', 'THANOS_TIME_DIALOGUE', 'MIND_CLAIMED_DIALOGUE'].includes(state.phase)) {
      if ((k === 'enter' || k === ' ') && !dialogueOverlay.classList.contains('hidden')) {
        e.preventDefault();
        dialogueContinueBtn.click();
      }
      return;
    }

    if (state.phase === 'SNAP_READY' && (k === ' ' || k === 'enter' || k === 'e')) {
      e.preventDefault();
      triggerTheSnap();
      return;
    }

    if (state.phase === 'VICTORY_SCREEN' && (k === ' ' || k === 'enter')) {
      e.preventDefault();
      enterDoomEndScreen();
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
  btnEnterEndScreen.addEventListener('click', enterDoomEndScreen);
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
    e.target.textContent = muted ? 'SFX: OFF' : 'SFX: ON';
  });
  document.getElementById('btnQuickRestart').addEventListener('click', () => {
    settingsDrawer.classList.add('hidden');
    resetLevel4();
  });

  window.addEventListener('load', () => {
    R.init(canvas);
    ARUCO.initMarkers();
    Level4Music.init();
    startWarpIn();
    loop();
  });
})();
