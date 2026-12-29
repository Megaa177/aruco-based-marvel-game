/**
 * ============================================================================
 * THE FIRST CONQUER — GAMEPLAY CONTROLLER & STATE MACHINE
 * ============================================================================
 * Phases:
 *   INTRO_DIALOGUE       -> Thanos cool intro -> Loki taunt -> Thanos reply
 *   EXPLORE_SHIP         -> Walk across wrecked ship to Loki
 *   LOKI_TRIAL           -> Loki's 2 MCU fan questions
 *   LOKI_DEFEAT_DIALOGUE -> Thanos lifts Loki by the neck & chokes him -> Drops him & claims Space Stone
 *   READY_TO_BURN        -> Player triggers Power Stone purple fire
 *   BURNING_SHIP         -> Purple fire wall incinerates the ship into Black Space
 *   BLACK_SPACE          -> Walk in pitch-black space to the Red Light (Aether)
 *   AETHER_INTRO         -> Aether bonus intro dialogue
 *   AETHER_QUIZ          -> Aether bonus trick question (Reality Stone)
 *   AETHER_OUTCOME       -> Correct or wrong Aether dialogue
 *   WARPING              -> Space Stone portal opens & Thanos warps out
 *   STAGE_COMPLETE       -> Open-ended handoff to Vormir
 */
(() => {
  const R = window.Stage1Renderer;
  const DATA = window.STAGE1_DATA;
  const AUDIO = window.AudioEngine;
  const ARUCO = window.ArucoTracker;
  const QUEST = window.InfinityQuest;

  const GRAVITY = 0.62;
  const LOKI_X = 1560;

  // DOM References
  const canvas = document.getElementById('gameCanvas');
  const objectiveText = document.getElementById('objectiveText');
  const btnMusicToggle = document.getElementById('btnMusicToggle');

  const launchGateOverlay = document.getElementById('launchGateOverlay');
  const startScreenOverlay = document.getElementById('startScreenOverlay');
  const btnStartNewGame = document.getElementById('btnStartNewGame');
  const btnStartOptions = document.getElementById('btnStartOptions');
  const btnStartGear = document.getElementById('btnStartGear');
  const startGearMenu = document.getElementById('startGearMenu');
  const btnCloseStartGear = document.getElementById('btnCloseStartGear');
  const btnStartDownloadAruco = document.getElementById('btnStartDownloadAruco');
  const btnStartGearSfx = document.getElementById('btnStartGearSfx');
  const btnStartGearHowTo = document.getElementById('btnStartGearHowTo');
  const startOptionsModal = document.getElementById('startOptionsModal');
  const btnCloseStartOptions = document.getElementById('btnCloseStartOptions');
  const btnCloseStartOptionsBottom = document.getElementById('btnCloseStartOptionsBottom');
  const btnOptionsSfx = document.getElementById('btnOptionsSfx');
  const btnOptionsDownloadAruco = document.getElementById('btnOptionsDownloadAruco');

  const dialogueOverlay = document.getElementById('dialogueOverlay');
  const dialogueCard = document.getElementById('dialogueCard');
  const dialogueSpeaker = document.getElementById('dialogueSpeaker');
  const dialogueSubtitle = document.getElementById('dialogueSubtitle');
  const dialogueText = document.getElementById('dialogueText');
  const dialogueContinueBtn = document.getElementById('dialogueContinueBtn');

  const dockIdleHint = document.getElementById('dockIdleHint');
  const burnActionBanner = document.getElementById('burnActionBanner');
  const btnIgnitePowerStone = document.getElementById('btnIgnitePowerStone');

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
  const endSummaryText = document.getElementById('endSummaryText');
  const endStoneSummary = document.getElementById('endStoneSummary');
  const btnNextStage = document.getElementById('btnNextStage');
  const btnRestartGame = document.getElementById('btnRestartGame');

  const settingsDrawer = document.getElementById('settingsDrawer');

  const keys = {};
  let tick = 0;

  // --------------------------------------------------------------------------
  // YOUTUBE OST PLAYER
  //   - Start Screen: "It's Been A Long, Long Time" (9-qHDpwrsoI)
  //   - Level 1 Gameplay: Alan Silvestri - Infinity War (a10dXUS3ch0)
  // --------------------------------------------------------------------------
  const START_SCREEN_VIDEO_ID = '9-qHDpwrsoI';

  const Level1Music = (() => {
    let ytPlayer = null;
    let ytReady = false;
    let wantPlaying = true;
    let userUnlocked = false;
    let isPlaying = false;
    let currentVideoId = START_SCREEN_VIDEO_ID;
    let startScreenRevealed = false;
    let pendingEnterOnReady = false;

    function revealStartScreenTogether() {
      if (startScreenRevealed) return;
      startScreenRevealed = true;
      if (startScreenOverlay) {
        startScreenOverlay.classList.remove('opacity-0');
        startScreenOverlay.classList.add('opacity-100');
      }
      if (launchGateOverlay) {
        launchGateOverlay.classList.add('opacity-0', 'pointer-events-none');
        setTimeout(() => launchGateOverlay.classList.add('hidden'), 520);
      }
    }

    function updateLabel() {
      if (!btnMusicToggle) return;
      if (!wantPlaying) {
        btnMusicToggle.textContent = '♪ OST: OFF';
        btnMusicToggle.className = 'px-2.5 py-1.5 rounded-lg bg-[#090c14]/95 border border-white/15 font-pixel text-[10px] text-white/45 cursor-pointer shadow-lg';
      } else if (isPlaying) {
        btnMusicToggle.textContent = '♪ INFINITY WAR: ON';
        btnMusicToggle.className = 'px-2.5 py-1.5 rounded-lg bg-purple-950/75 border border-purple-400/70 font-pixel text-[10px] text-purple-200 cursor-pointer shadow-lg';
      } else {
        btnMusicToggle.textContent = '♪ PLAY OST';
        btnMusicToggle.className = 'px-2.5 py-1.5 rounded-lg bg-purple-950/75 border border-purple-400/60 font-pixel text-[10px] text-purple-200 cursor-pointer shadow-lg';
      }
    }

    function tryPlay() {
      if (!wantPlaying || !ytReady || !ytPlayer || isPlaying) return;
      try {
        ytPlayer.unMute();
        ytPlayer.setVolume(66);
        ytPlayer.playVideo();
      } catch (_) {}
    }

    function enterStartScreenWithAudio() {
      userUnlocked = true;
      wantPlaying = true;
      if (ytReady && ytPlayer) {
        try {
          ytPlayer.unMute();
          ytPlayer.setVolume(66);
          ytPlayer.seekTo(0, true);
          ytPlayer.playVideo();
        } catch (_) {}
        revealStartScreenTogether();
      } else {
        pendingEnterOnReady = true;
        revealStartScreenTogether();
      }
    }

    function switchTrack(videoId) {
      currentVideoId = videoId;
      wantPlaying = true;
      userUnlocked = true;
      isPlaying = false;
      if (ytReady && ytPlayer) {
        try {
          ytPlayer.unMute();
          ytPlayer.setVolume(60);
          ytPlayer.loadVideoById({ videoId, startSeconds: 0 });
          ytPlayer.playVideo();
        } catch (_) {}
      }
      updateLabel();
    }

    function unlockFromGesture() {
      if (state.phase === 'START_SCREEN' && !startScreenRevealed) {
        enterStartScreenWithAudio();
        return;
      }
      if (isPlaying || !wantPlaying) return;
      userUnlocked = true;
      tryPlay();
    }

    function toggle() {
      wantPlaying = !wantPlaying;
      userUnlocked = true;
      if (!wantPlaying && ytReady && ytPlayer) {
        try { ytPlayer.pauseVideo(); } catch (_) {}
        isPlaying = false;
      } else if (wantPlaying) {
        tryPlay();
      }
      updateLabel();
    }

    function init(initialVideoId = START_SCREEN_VIDEO_ID) {
      currentVideoId = initialVideoId;
      updateLabel();
      window.onYouTubeIframeAPIReady = () => {
        if (!window.YT || !window.YT.Player) return;
        ytPlayer = new window.YT.Player('ytMusicMount', {
          height: '200',
          width: '200',
          videoId: currentVideoId,
          playerVars: {
            autoplay: 1,
            controls: 0,
            enablejsapi: 1,
            loop: 1,
            playlist: currentVideoId,
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            origin: window.location.origin
          },
          events: {
            onReady: () => {
              ytReady = true;
              if (wantPlaying) {
                try {
                  ytPlayer.unMute();
                  ytPlayer.setVolume(66);
                  ytPlayer.playVideo();
                } catch (_) {}
                if (pendingEnterOnReady) {
                  pendingEnterOnReady = false;
                  revealStartScreenTogether();
                }
              }
            },
            onStateChange: (ev) => {
              if (ev.data === window.YT.PlayerState.PLAYING) {
                isPlaying = true;
                // Audio actually started playing -> reveal Start Screen AT THE EXACT SAME MOMENT!
                if (state.phase === 'START_SCREEN') {
                  revealStartScreenTogether();
                }
                updateLabel();
              } else if (ev.data === window.YT.PlayerState.CUED && wantPlaying && userUnlocked) {
                tryPlay();
              } else if (ev.data === window.YT.PlayerState.PAUSED) {
                isPlaying = false;
                updateLabel();
              } else if (ev.data === window.YT.PlayerState.ENDED && wantPlaying) {
                isPlaying = false;
                tryPlay();
              }
            }
          }
        });
      };
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(tag);
    }

    return { init, unlockFromGesture, enterStartScreenWithAudio, toggle, switchTrack };
  })();

  function getVoidAetherX() {
    return Math.round(R.getViewW() * 0.78);
  }

  function clampCamera(targetX) {
    const maxCam = Math.max(0, R.WORLD_W - R.getViewW());
    return Math.max(0, Math.min(maxCam, targetX));
  }

  // Mutable Runtime State
  const state = {
    phase: 'INTRO_DIALOGUE',
    introIndex: 0,
    defeatIndex: 0,
    lokiQIndex: 0,
    aetherCorrect: false,
    aetherClaimed: false,
    cameraX: 0,
    cameraTargetX: 0,
    burnProgress: 0,
    warpProgress: 0,
    warpPortalX: 400,
    thanosPose: 'idle',
    lungeTimer: 0,
    shakeTimer: 0,
    stones: {
      power: true,
      space: false,
      reality: false
    },
    particles: []
  };

  const thanos = {
    x: 185,
    y: R.GROUND_Y,
    vx: 0,
    vy: 0,
    speed: 4.5,
    jumpForce: -11.5,
    onGround: true,
    facing: 1
  };

  const loki = {
    x: LOKI_X,
    y: R.GROUND_Y,
    state: 'standing', // 'standing' | 'choked' | 'dead'
    chokeLift: 0,
    targetLift: 0
  };

  // --------------------------------------------------------------------------
  // PARTICLES & HUD HELPERS
  // --------------------------------------------------------------------------
  function spawnBurst(worldX, worldY, colors, count = 28, speedScale = 1, gravity = 0.12) {
    const palette = Array.isArray(colors) ? colors : [colors];
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.45;
      const spd = (1.3 + Math.random() * 3.8) * speedScale;
      state.particles.push({
        x: worldX,
        y: worldY,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.2,
        size: Math.random() > 0.45 ? 4 : 3,
        color: palette[i % palette.length],
        life: 1,
        decay: 0.018 + Math.random() * 0.015,
        gravity
      });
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
      }
    };

    for (const [key, m] of Object.entries(stoneMeta)) {
      const el = document.getElementById(m.el);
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
      INTRO_DIALOGUE: 'THE FIRST CONQUER — OPENING CONFRONTATION',
      EXPLORE_SHIP: 'THE FIRST CONQUER — WALK RIGHT TO CONFRONT LOKI',
      LOKI_TRIAL: `THE FIRST CONQUER — LOKI'S TRIAL (${state.lokiQIndex}/2)`,
      LOKI_DEFEAT_DIALOGUE: 'LOKI DEFEATED — CLAIM THE SPACE STONE',
      READY_TO_BURN: 'SPACE STONE ACQUIRED — IGNITE POWER STONE TO BURN THE SHIP',
      BURNING_SHIP: 'POWER STONE UNLEASHED — BURNING THE WRECK TO ASH...',
      BLACK_SPACE: 'BLACK SPACE VOID — APPROACH THE RED LIGHT (AETHER)',
      AETHER_INTRO: 'THE AETHER — LISTEN TO THE CRIMSON LIGHT',
      AETHER_QUIZ: 'AETHER BONUS — ANSWER THE TRICK QUESTION FOR THE REALITY STONE',
      AETHER_OUTCOME: 'SPACE STONE READY — PREPARE TO WARP TO VORMIR',
      WARPING: 'WARPING THROUGH SPACE TO VORMIR...',
      STAGE_COMPLETE: 'THE FIRST CONQUER COMPLETE — ARRIVING AT VORMIR'
    };
    objectiveText.textContent = objectives[state.phase] || 'THE FIRST CONQUER';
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
    loki: {
      card: 'pixel-box-loki',
      badge: 'bg-emerald-500/25 border-emerald-400/70 text-emerald-200',
      btn: 'bg-emerald-400 text-[#020306]'
    },
    space: {
      card: 'pixel-box-space',
      badge: 'bg-sky-500/25 border-sky-400/70 text-sky-200',
      btn: 'bg-sky-400 text-[#020306]'
    },
    aether: {
      card: 'pixel-box-aether',
      badge: 'bg-rose-500/25 border-rose-400/70 text-rose-200',
      btn: 'bg-rose-400 text-[#020306]'
    }
  };

  let activeDialogueHandler = null;

  function showDialogue(entry, onContinue, buttonDisabled = false) {
    const theme = DIALOGUE_THEMES[entry.theme] || DIALOGUE_THEMES.thanos;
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
      Level1Music.unlockFromGesture();
      AUDIO.dialogueAdvance();
      const fn = activeDialogueHandler;
      activeDialogueHandler = null;
      if (fn) fn();
    };

    dockIdleHint.classList.add('hidden');
    burnActionBanner.classList.add('hidden');
    dialogueOverlay.classList.remove('hidden');
  }

  function hideDialogue() {
    dialogueOverlay.classList.add('hidden');
    activeDialogueHandler = null;
    if (state.phase !== 'READY_TO_BURN') {
      dockIdleHint.classList.remove('hidden');
    }
  }

  // --------------------------------------------------------------------------
  // PHASE TRANSITIONS
  // --------------------------------------------------------------------------
  function startIntroDialogue() {
    state.phase = 'INTRO_DIALOGUE';
    state.introIndex = 0;
    updateHUD();
    showCurrentIntroLine();
  }

  function showCurrentIntroLine() {
    const entry = DATA.INTRO_DIALOGUES[state.introIndex];
    if (!entry) {
      hideDialogue();
      state.phase = 'EXPLORE_SHIP';
      updateHUD();
      return;
    }

    if (entry.cameraTarget === 'loki') {
      state.cameraTargetX = clampCamera(loki.x - R.getViewW() * 0.65);
    } else {
      state.cameraTargetX = clampCamera(thanos.x - R.getViewW() * 0.25);
    }

    showDialogue(entry, () => {
      state.introIndex++;
      showCurrentIntroLine();
    });
  }

  function openLokiQuestion() {
    state.phase = 'LOKI_TRIAL';
    thanos.vx = 0;
    updateHUD();
    AUDIO.openModal();

    const q = DATA.LOKI_QUESTIONS[state.lokiQIndex];
    quizCard.className = 'pixel-box-loki w-full max-w-xl rounded-xl p-5 sm:p-6 transition-all';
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
      btn.className = 'w-full text-left px-3.5 py-2.5 rounded-lg bg-white/[0.05] hover:bg-emerald-400/15 border border-white/15 hover:border-emerald-400 font-pixel text-xs text-white transition-all cursor-pointer flex items-center gap-2.5';
      btn.innerHTML = `<span class="px-2 py-0.5 rounded bg-white/10 text-[#f7d58b] text-[10px]">${idx + 1}</span> <span>${optText}</span>`;
      btn.onclick = () => handleLokiAnswer(idx, q);
      quizOptionsContainer.appendChild(btn);
    });

    quizModal.classList.remove('hidden');
  }

  function handleLokiAnswer(selectedIdx, q) {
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
      state.lokiQIndex++;
      updateHUD();
      quizFeedbackText.textContent = q.onCorrectFeedback;
      quizActionBtn.classList.remove('hidden');

      if (state.lokiQIndex < DATA.LOKI_QUESTIONS.length) {
        quizActionBtn.textContent = 'NEXT QUESTION →';
        quizActionBtn.onclick = () => {
          AUDIO.dialogueAdvance();
          openLokiQuestion();
        };
      } else {
        quizActionBtn.textContent = 'FINISH LOKI →';
        quizActionBtn.onclick = () => {
          quizModal.classList.add('hidden');
          startLokiDefeatSequence();
        };
      }
    } else {
      AUDIO.wrong();
      state.lokiQIndex = 0;
      updateHUD();
      quizFeedbackText.textContent = q.onWrongFeedback;
      quizActionBtn.textContent = 'RETRY TRIAL';
      quizActionBtn.classList.remove('hidden');
      quizActionBtn.onclick = () => {
        quizModal.classList.add('hidden');
        thanos.x = Math.max(80, loki.x - 165);
        state.phase = 'EXPLORE_SHIP';
        updateHUD();
      };
    }
  }

  function startLokiDefeatSequence() {
    state.phase = 'LOKI_DEFEAT_DIALOGUE';
    state.defeatIndex = 0;

    // Position Thanos directly in front of Loki, grabbing Loki by the neck & lifting him off the ground!
    thanos.x = LOKI_X - 42;
    thanos.y = R.GROUND_Y;
    thanos.vx = 0;
    thanos.vy = 0;
    thanos.facing = 1;
    state.thanosPose = 'choking';

    loki.x = LOKI_X;
    loki.state = 'choked';
    loki.chokeLift = 4;
    loki.targetLift = 34;

    // Lock camera centered right on Thanos & Loki — NEVER pan sideways away!
    state.cameraTargetX = clampCamera((thanos.x + loki.x) * 0.5 - R.getViewW() * 0.5);
    state.shakeTimer = 10;

    updateHUD();
    showCurrentDefeatLine();
  }

  function showCurrentDefeatLine() {
    const entry = DATA.DEFEAT_DIALOGUES[state.defeatIndex];
    if (!entry) {
      hideDialogue();
      enterReadyToBurn();
      return;
    }

    // Keep camera locked dead-center on Thanos & Loki for both beats
    state.cameraTargetX = clampCamera((thanos.x + loki.x) * 0.5 - R.getViewW() * 0.5);

    showDialogue(entry, () => {
      if (entry.triggerKillOnExit) {
        // Snap & drop Loki onto the scorched deck floor, crush Tesseract, seat Space Stone!
        loki.state = 'dead';
        loki.chokeLift = 0;
        loki.targetLift = 0;
        loki.x = thanos.x + 52;

        state.stones.space = true;
        state.thanosPose = 'channelSpace';
        state.lungeTimer = 42;
        state.shakeTimer = 16;

        AUDIO.lokiDefeat();
        setTimeout(() => AUDIO.stoneGet(), 220);
        // Dust impact burst where Loki drops + cyan Tesseract shatter burst into Thanos's gauntlet
        spawnBurst(loki.x, R.GROUND_Y - 12, ['#475569', '#065f46', '#94a3b8'], 18, 0.85, 0.22);
        spawnBurst(thanos.x + 28, R.GROUND_Y - 58, ['#38bdf8', '#bae6fd', '#ffffff', '#0284c7'], 44, 1.35, 0.04);
        updateHUD();
      }
      state.defeatIndex++;
      showCurrentDefeatLine();
    });
  }

  function enterReadyToBurn() {
    state.phase = 'READY_TO_BURN';
    state.thanosPose = 'idle';
    dockIdleHint.classList.add('hidden');
    burnActionBanner.classList.remove('hidden');
    updateHUD();
  }

  function triggerPowerStoneBurn() {
    if (state.phase !== 'READY_TO_BURN') return;
    burnActionBanner.classList.add('hidden');
    state.phase = 'BURNING_SHIP';
    state.burnProgress = 0.001;
    state.thanosPose = 'channelPower';
    state.shakeTimer = 28;
    thanos.vx = 0;
    updateHUD();

    AUDIO.powerStoneBurn();
    spawnBurst(thanos.x + thanos.facing * 20, thanos.y - 62, ['#a855f7', '#c084fc', '#e879f9', '#fdf4ff'], 52, 1.65, 0.02);

    // Show Thanos's cool burn dialogue while the purple fire wall consumes the ship
    showDialogue(DATA.BURN_DIALOGUE, () => {
      hideDialogue();
      enterBlackSpace();
    }, true);
  }

  function enterBlackSpace() {
    state.phase = 'BLACK_SPACE';
    state.burnProgress = 1;
    state.thanosPose = 'idle';

    thanos.x = Math.round(R.getViewW() * 0.2);
    thanos.y = R.GROUND_Y;
    thanos.vx = 0;
    thanos.vy = 0;
    thanos.facing = 1;
    state.cameraX = 0;
    state.cameraTargetX = 0;

    AUDIO.aetherPulse();
    spawnBurst(getVoidAetherX(), R.GROUND_Y - 58, ['#ff3b5c', '#e11d48', '#fda4af'], 30, 1.0, 0.0);
    updateHUD();
  }

  function startAetherIntro() {
    state.phase = 'AETHER_INTRO';
    thanos.vx = 0;
    AUDIO.aetherPulse();
    updateHUD();

    showDialogue(DATA.AETHER_INTRO, () => {
      hideDialogue();
      openAetherQuestion();
    });
  }

  function openAetherQuestion() {
    state.phase = 'AETHER_QUIZ';
    updateHUD();
    AUDIO.openModal();

    const q = DATA.AETHER_QUESTION;
    quizCard.className = 'pixel-box-aether w-full max-w-xl rounded-xl p-5 sm:p-6 transition-all';
    quizSpeakerTag.className = `px-2 py-0.5 rounded border font-pixel text-[10px] ${q.badgeClass}`;
    quizSpeakerTag.textContent = q.speaker;
    quizProgressTag.textContent = q.progress;
    quizRewardTag.textContent = q.reward;
    quizQuestionText.textContent = q.prompt;
    quizFeedbackText.textContent = 'Bonus Trick Question — Click, press [1/2/3], or show ArUco #1, #2, #3';
    quizActionBtn.classList.add('hidden');

    quizOptionsContainer.innerHTML = '';
    q.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.className = 'w-full text-left px-3.5 py-2.5 rounded-lg bg-white/[0.05] hover:bg-rose-500/20 border border-white/15 hover:border-rose-400 font-pixel text-xs text-white transition-all cursor-pointer flex items-center gap-2.5';
      btn.innerHTML = `<span class="px-2 py-0.5 rounded bg-white/10 text-rose-300 text-[10px]">${idx + 1}</span> <span>${optText}</span>`;
      btn.onclick = () => handleAetherAnswer(idx, q);
      quizOptionsContainer.appendChild(btn);
    });

    quizModal.classList.remove('hidden');
  }

  function handleAetherAnswer(selectedIdx, q) {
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
    state.aetherCorrect = isCorrect;
    state.aetherClaimed = true;
    const ax = getVoidAetherX();

    if (isCorrect) {
      state.stones.reality = true;
      AUDIO.stoneGet();
      spawnBurst(ax, R.GROUND_Y - 58, ['#ff3b5c', '#fda4af', '#ffffff', '#e11d48'], 46, 1.4, 0.0);
      quizFeedbackText.textContent = 'CORRECT! The Reality Stone fuses into your Infinity Gauntlet!';
    } else {
      AUDIO.wrong();
      spawnBurst(ax, R.GROUND_Y - 58, ['#9f1239', '#4c0519', '#ff3b5c'], 24, 0.9, 0.02);
      quizFeedbackText.textContent = 'MISSED THE TRICK! The Aether slips away — yet you may still warp onward.';
    }

    updateHUD();
    quizActionBtn.textContent = 'HEAR THE AETHER →';
    quizActionBtn.classList.remove('hidden');
    quizActionBtn.onclick = () => {
      quizModal.classList.add('hidden');
      showAetherOutcomeDialogue(isCorrect);
    };
  }

  function showAetherOutcomeDialogue(isCorrect) {
    state.phase = 'AETHER_OUTCOME';
    updateHUD();

    const entry = isCorrect ? DATA.AETHER_OUTCOME.correct : DATA.AETHER_OUTCOME.wrong;
    showDialogue(entry, () => {
      hideDialogue();
      startSpaceWarp();
    });
  }

  function startSpaceWarp() {
    state.phase = 'WARPING';
    state.warpProgress = 0.001;
    state.thanosPose = 'channelSpace';
    thanos.facing = 1;
    state.warpPortalX = Math.min(R.getViewW() - 95, thanos.x + 88);
    AUDIO.spaceWarp();
    spawnBurst(state.warpPortalX, R.GROUND_Y - 48, ['#38bdf8', '#bae6fd', '#0284c7', '#ffffff'], 42, 1.3, 0.0);
    updateHUD();
  }

  function completeStage1() {
    state.phase = 'STAGE_COMPLETE';
    updateHUD();

    const handoff = QUEST.completeStage1({
      stones: state.stones,
      aetherCorrect: state.aetherCorrect
    });

    endSummaryText.textContent = state.stones.reality
      ? 'You conquered Loki\'s trial for the Space Stone, burned the wreckage to ash with the Power Stone, AND outsmarted the Aether to claim the bonus Reality Stone before warping to Vormir!'
      : 'You conquered Loki\'s trial for the Space Stone and burned the wreckage to ash with the Power Stone! You missed the Aether\'s trick, so you warp into Vormir without the Reality Stone.';

    endStoneSummary.innerHTML = `
      <div class="flex justify-between text-purple-300"><span>&bull; POWER STONE:</span><span>EQUIPPED (START)</span></div>
      <div class="flex justify-between text-sky-300"><span>&bull; SPACE STONE:</span><span>ACQUIRED (LOKI)</span></div>
      <div class="flex justify-between ${state.stones.reality ? 'text-rose-300' : 'text-white/50'}">
        <span>&bull; REALITY STONE (BONUS):</span>
        <span>${state.stones.reality ? 'ACQUIRED (AETHER)' : 'NOT ACQUIRED'}</span>
      </div>
    `;

    if (handoff.nextStageUrl) {
      btnNextStage.classList.remove('hidden');
      btnNextStage.onclick = () => {
        window.location.href = handoff.nextStageUrl;
      };
    } else {
      btnNextStage.classList.add('hidden');
    }

    endOverlay.classList.remove('hidden');
  }

  // --------------------------------------------------------------------------
  // UPDATE & RENDER LOOP
  // --------------------------------------------------------------------------
  function update() {
    const marker = ARUCO.detect();

    if (marker) {
      if (state.phase === 'LOKI_TRIAL' || state.phase === 'AETHER_QUIZ') {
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
        ['INTRO_DIALOGUE', 'LOKI_DEFEAT_DIALOGUE', 'AETHER_INTRO', 'AETHER_OUTCOME', 'BURNING_SHIP'].includes(state.phase)
      ) {
        if (marker.id === 1 && !dialogueContinueBtn.disabled && ARUCO.canTriggerAction()) {
          dialogueContinueBtn.click();
        }
      } else if (state.phase === 'READY_TO_BURN') {
        if (marker.id === 1 && ARUCO.canTriggerAction()) {
          triggerPowerStoneBurn();
        }
      }
    }

    // Smoothly lift Loki upward when Thanos grabs him by the neck
    if (loki.state === 'choked') {
      loki.chokeLift += (loki.targetLift - loki.chokeLift) * 0.14;
    }

    if (state.shakeTimer > 0) {
      state.shakeTimer--;
    }

    if (state.lungeTimer > 0) {
      state.lungeTimer--;
      if (state.lungeTimer === 0 && !['BURNING_SHIP', 'WARPING'].includes(state.phase) && state.thanosPose !== 'choking') {
        state.thanosPose = 'idle';
      }
    }

    // Animate Purple Power Stone Fire Wipe across the ship
    if (state.phase === 'BURNING_SHIP') {
      if (state.burnProgress < 1) {
        state.burnProgress = Math.min(1, state.burnProgress + 0.0085);
        if (tick % 3 === 0) {
          const burnEdgeWorldX = state.cameraX + state.burnProgress * (R.getViewW() + 160) - 80;
          spawnBurst(burnEdgeWorldX, 60 + Math.random() * 250, ['#a855f7', '#e879f9', '#7e22ce', '#fdf4ff'], 4, 0.9, -0.04);
        }
        if (state.burnProgress >= 1) {
          dialogueContinueBtn.disabled = false;
        }
      }
      return;
    }

    // Animate Space Stone Warp Portal into Vormir
    if (state.phase === 'WARPING') {
      state.warpProgress = Math.min(1, state.warpProgress + 0.01);
      thanos.x += (state.warpPortalX - thanos.x) * 0.055;
      if (tick % 4 === 0) {
        spawnBurst(state.warpPortalX, R.GROUND_Y - 46, ['#38bdf8', '#bae6fd', '#ffffff'], 4, 1.1, 0.0);
      }
      if (state.warpProgress >= 1) {
        completeStage1();
      }
      return;
    }

    // Smooth cinematic camera pan during dialogues
    if (state.phase === 'INTRO_DIALOGUE' || state.phase === 'LOKI_DEFEAT_DIALOGUE') {
      state.cameraX += (state.cameraTargetX - state.cameraX) * 0.09;
      return;
    }

    // Interactive walking phases
    if (['EXPLORE_SHIP', 'READY_TO_BURN', 'BLACK_SPACE'].includes(state.phase)) {
      let moveDir = 0;
      if (keys['a'] || keys['arrowleft']) moveDir -= 1;
      if (keys['d'] || keys['arrowright']) moveDir += 1;
      let wantsJump = Boolean(keys['w'] || keys['arrowup'] || keys[' ']);

      if (state.phase === 'READY_TO_BURN' && keys[' ']) {
        wantsJump = false;
      }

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

      const maxX = state.phase === 'BLACK_SPACE' ? R.getViewW() - 55 : R.WORLD_W - 60;
      thanos.x = Math.max(45, Math.min(maxX, thanos.x + thanos.vx));
      thanos.vy += GRAVITY;
      thanos.y += thanos.vy;

      if (thanos.y >= R.GROUND_Y) {
        thanos.y = R.GROUND_Y;
        thanos.vy = 0;
        thanos.onGround = true;
      }

      if (state.phase === 'BLACK_SPACE') {
        state.cameraX = 0;
      } else {
        const desiredCamX = clampCamera(thanos.x - R.getViewW() * 0.35);
        state.cameraX += (desiredCamX - state.cameraX) * 0.14;
      }

      if (state.phase === 'EXPLORE_SHIP' && loki.state === 'standing' && Math.abs(thanos.x - loki.x) < 76) {
        openLokiQuestion();
      }

      if (state.phase === 'BLACK_SPACE' && Math.abs(thanos.x - getVoidAetherX()) < 76) {
        startAetherIntro();
      }
    }
  }

  function render() {
    const shakeX = state.shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 7) : 0;
    const shakeY = state.shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 5) : 0;

    R.renderScene({
      camX: state.cameraX,
      tick,
      thanos,
      loki,
      stones: state.stones,
      particles: state.particles,
      burnProgress: state.burnProgress,
      aetherX: getVoidAetherX(),
      showAether: state.burnProgress >= 0.95,
      aetherClaimed: state.aetherClaimed,
      thanosPose: state.thanosPose,
      warpProgress: state.warpProgress,
      warpPortalX: state.warpPortalX,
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
  function resetStage1() {
    state.phase = 'INTRO_DIALOGUE';
    state.introIndex = 0;
    state.defeatIndex = 0;
    state.lokiQIndex = 0;
    state.aetherCorrect = false;
    state.aetherClaimed = false;
    state.cameraX = 0;
    state.cameraTargetX = 0;
    state.burnProgress = 0;
    state.warpProgress = 0;
    state.thanosPose = 'idle';
    state.lungeTimer = 0;
    state.shakeTimer = 0;
    state.stones = { power: true, space: false, reality: false };
    state.particles = [];

    thanos.x = 185;
    thanos.y = R.GROUND_Y;
    thanos.vx = 0;
    thanos.vy = 0;
    thanos.onGround = true;
    thanos.facing = 1;

    loki.x = LOKI_X;
    loki.y = R.GROUND_Y;
    loki.state = 'standing';
    loki.chokeLift = 0;
    loki.targetLift = 0;

    quizModal.classList.add('hidden');
    burnActionBanner.classList.add('hidden');
    endOverlay.classList.add('hidden');

    startIntroDialogue();
  }

  window.addEventListener('keydown', (e) => {
    Level1Music.unlockFromGesture();
    const k = e.key.toLowerCase();
    keys[k] = true;

    if (state.phase === 'LOKI_TRIAL' || state.phase === 'AETHER_QUIZ') {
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

    if (['INTRO_DIALOGUE', 'LOKI_DEFEAT_DIALOGUE', 'AETHER_INTRO', 'AETHER_OUTCOME', 'BURNING_SHIP'].includes(state.phase)) {
      if ((k === 'enter' || k === ' ') && !dialogueContinueBtn.disabled) {
        e.preventDefault();
        dialogueContinueBtn.click();
      }
      return;
    }

    if (state.phase === 'READY_TO_BURN' && (k === 'e' || k === 'enter' || k === ' ')) {
      e.preventDefault();
      triggerPowerStoneBurn();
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

  if (launchGateOverlay) {
    launchGateOverlay.addEventListener('click', () => Level1Music.enterStartScreenWithAudio());
  }
  window.addEventListener('pointerdown', () => Level1Music.unlockFromGesture(), { passive: true });
  if (btnMusicToggle) btnMusicToggle.addEventListener('click', () => Level1Music.toggle());

  function beginNewGameFromStartScreen() {
    if (launchGateOverlay) launchGateOverlay.classList.add('hidden');
    if (startScreenOverlay) startScreenOverlay.classList.add('hidden');
    if (startOptionsModal) startOptionsModal.classList.add('hidden');
    if (startGearMenu) startGearMenu.classList.add('hidden');
    Level1Music.switchTrack(DATA.YOUTUBE_VIDEO_ID);
    resetStage1();
  }

  function downloadArucoSheetNow() {
    const dlBtn = document.getElementById('btnDownloadSheet');
    if (dlBtn) {
      dlBtn.click();
    } else {
      const a = document.createElement('a');
      a.href = '/api/markers-sheet';
      a.download = 'aruco_markers_0_to_3.png';
      a.click();
    }
  }

  function toggleSfxAcrossUi() {
    const muted = AUDIO.toggleMute();
    if (btnOptionsSfx) btnOptionsSfx.textContent = muted ? 'SFX: OFF' : 'SFX: ON';
    if (btnStartGearSfx) btnStartGearSfx.textContent = muted ? 'SFX: OFF' : 'SFX: ON';
    const soundBtn = document.getElementById('btnSound');
    if (soundBtn) soundBtn.textContent = muted ? 'AUDIO: OFF' : 'AUDIO: ON';
  }

  if (btnStartNewGame) btnStartNewGame.addEventListener('click', beginNewGameFromStartScreen);
  if (btnStartOptions) {
    btnStartOptions.addEventListener('click', () => {
      if (startGearMenu) startGearMenu.classList.add('hidden');
      if (startOptionsModal) startOptionsModal.classList.remove('hidden');
    });
  }
  if (btnStartGear) {
    btnStartGear.addEventListener('click', () => {
      if (startGearMenu) startGearMenu.classList.toggle('hidden');
    });
  }
  if (btnCloseStartGear) {
    btnCloseStartGear.addEventListener('click', () => {
      if (startGearMenu) startGearMenu.classList.add('hidden');
    });
  }
  if (btnStartDownloadAruco) {
    btnStartDownloadAruco.addEventListener('click', () => {
      downloadArucoSheetNow();
      if (startGearMenu) startGearMenu.classList.add('hidden');
    });
  }
  if (btnOptionsDownloadAruco) btnOptionsDownloadAruco.addEventListener('click', downloadArucoSheetNow);
  if (btnStartGearSfx) btnStartGearSfx.addEventListener('click', toggleSfxAcrossUi);
  if (btnStartGearHowTo) {
    btnStartGearHowTo.addEventListener('click', () => {
      if (startGearMenu) startGearMenu.classList.add('hidden');
      if (startOptionsModal) startOptionsModal.classList.remove('hidden');
    });
  }
  const closeStartOpts = () => { if (startOptionsModal) startOptionsModal.classList.add('hidden'); };
  if (btnCloseStartOptions) btnCloseStartOptions.addEventListener('click', closeStartOpts);
  if (btnCloseStartOptionsBottom) btnCloseStartOptionsBottom.addEventListener('click', closeStartOpts);
  if (btnOptionsSfx) btnOptionsSfx.addEventListener('click', toggleSfxAcrossUi);

  btnIgnitePowerStone.addEventListener('click', triggerPowerStoneBurn);
  btnRestartGame.addEventListener('click', resetStage1);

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
  document.getElementById('btnQuickRestart').addEventListener('click', () => {
    settingsDrawer.classList.add('hidden');
    resetStage1();
  });

  window.addEventListener('load', () => {
    R.init(canvas);
    ARUCO.initMarkers();
    const skipStart = new URLSearchParams(window.location.search).get('skipStart') === '1';
    if (skipStart && startScreenOverlay) {
      if (launchGateOverlay) launchGateOverlay.classList.add('hidden');
      startScreenOverlay.classList.add('hidden');
      Level1Music.init(DATA.YOUTUBE_VIDEO_ID);
      startIntroDialogue();
    } else {
      state.phase = 'START_SCREEN';
      Level1Music.init(START_SCREEN_VIDEO_ID);
    }
    loop();
  });
})();
