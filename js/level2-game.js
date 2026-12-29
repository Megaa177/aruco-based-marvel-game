/**
 * ============================================================================
 * LEVEL 2: VORMIR — RED SKULL, GAMORA & THE SOUL STONE CONTROLLER
 * ============================================================================
 * Includes:
 *   - Alan Silvestri's "Even for You" via YouTube IFrame API (videoId: TXESYfjMGqc)
 *   - Thanos & Gamora warp onto Vormir -> Walk to Red Skull at the precipice
 *   - The single blank-option question: "Really? Tears?" (Thanos says nothing)
 *   - Timed reflex intercept: Stop Gamora's dagger (turns to BUBBLES if you have Reality Stone!)
 *   - Gamora's resistance: Drag her against her pull to the cliff edge
 *   - Hold to Sacrifice: Thanos says nothing and chucks her off -> Soul Stone mirror pool -> Level 3: Titan!
 */
(() => {
  const R = window.Level2Renderer;
  const DATA = window.LEVEL2_DATA;
  const AUDIO = window.AudioEngine;
  const ARUCO = window.ArucoTracker;
  const QUEST = window.InfinityQuest;

  const GRAVITY = 0.62;
  const SPAWN_PORTAL_X = 160;
  const REDSKULL_X = 1365;
  const CLIFF_EDGE_X = R.CLIFF_EDGE_X;
  const DAGGER_WINDOW_MS = 3200;
  const HOLD_SACRIFICE_MS = 2200;

  // DOM References
  const canvas = document.getElementById('gameCanvas');
  const objectiveText = document.getElementById('objectiveText');
  const btnMusicToggle = document.getElementById('btnMusicToggle');

  const dialogueOverlay = document.getElementById('dialogueOverlay');
  const dialogueCard = document.getElementById('dialogueCard');
  const dialogueSpeaker = document.getElementById('dialogueSpeaker');
  const dialogueSubtitle = document.getElementById('dialogueSubtitle');
  const dialogueText = document.getElementById('dialogueText');
  const dialogueContinueBtn = document.getElementById('dialogueContinueBtn');

  const dockIdleHint = document.getElementById('dockIdleHint');
  const daggerBanner = document.getElementById('daggerBanner');
  const daggerTimerBar = document.getElementById('daggerTimerBar');
  const btnStopDagger = document.getElementById('btnStopDagger');

  const sacrificeBanner = document.getElementById('sacrificeBanner');
  const sacrificeProgressBar = document.getElementById('sacrificeProgressBar');
  const btnHoldSacrifice = document.getElementById('btnHoldSacrifice');

  const quizModal = document.getElementById('quizModal');
  const quizQuestionText = document.getElementById('quizQuestionText');
  const quizOptionsContainer = document.getElementById('quizOptionsContainer');
  const quizFeedbackText = document.getElementById('quizFeedbackText');
  const quizActionBtn = document.getElementById('quizActionBtn');

  const endOverlay = document.getElementById('endOverlay');
  const endSummaryText = document.getElementById('endSummaryText');
  const endStoneSummary = document.getElementById('endStoneSummary');
  const btnEnterTitan = document.getElementById('btnEnterTitan');
  const btnRestartVormir = document.getElementById('btnRestartVormir');

  const settingsDrawer = document.getElementById('settingsDrawer');
  const btnToggleSimReality = document.getElementById('btnToggleSimReality');

  const keys = {};
  let tick = 0;

  // --------------------------------------------------------------------------
  // YOUTUBE MUSIC PLAYER — "Even for You" (TXESYfjMGqc)
  // --------------------------------------------------------------------------
  const VormirMusic = (() => {
    let ytPlayer = null;
    let ytReady = false;
    let wantPlaying = true;
    let userUnlocked = false;
    let isPlaying = false;

    function updateLabel() {
      if (!btnMusicToggle) return;
      if (!wantPlaying) {
        btnMusicToggle.textContent = '♪ MUSIC: OFF';
        btnMusicToggle.className = 'px-2.5 py-1.5 rounded-lg bg-[#090c14]/95 border border-white/15 font-pixel text-[10px] text-white/45 cursor-pointer shadow-lg';
      } else if (isPlaying) {
        btnMusicToggle.textContent = '♪ EVEN FOR YOU: ON';
        btnMusicToggle.className = 'px-2.5 py-1.5 rounded-lg bg-amber-950/75 border border-amber-400/55 font-pixel text-[10px] text-amber-200 cursor-pointer shadow-lg';
      } else {
        btnMusicToggle.textContent = '♪ PLAY MUSIC';
        btnMusicToggle.className = 'px-2.5 py-1.5 rounded-lg bg-purple-950/75 border border-purple-400/60 font-pixel text-[10px] text-purple-200 cursor-pointer shadow-lg';
      }
    }

    function tryPlay() {
      if (!wantPlaying || !ytReady || !ytPlayer) return;
      try {
        ytPlayer.unMute();
        ytPlayer.setVolume(58);
        const startSec = DATA.MUSIC_START_SEC || 0;
        const cur = ytPlayer.getCurrentTime ? ytPlayer.getCurrentTime() : 0;
        if (cur < startSec - 0.5) {
          ytPlayer.seekTo(startSec, true);
        }
        ytPlayer.playVideo();
      } catch (_) {}
    }

    function unlockFromGesture() {
      if (userUnlocked && isPlaying) return;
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

    function init() {
      updateLabel();
      window.onYouTubeIframeAPIReady = () => {
        if (!window.YT || !window.YT.Player) return;
        ytPlayer = new window.YT.Player('ytMusicMount', {
          height: '1',
          width: '1',
          videoId: DATA.YOUTUBE_VIDEO_ID,
          playerVars: {
            autoplay: 0,
            controls: 0,
            start: DATA.MUSIC_START_SEC || 0,
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            origin: window.location.origin
          },
          events: {
            onReady: () => {
              ytReady = true;
              try {
                ytPlayer.seekTo(DATA.MUSIC_START_SEC || 0, true);
                ytPlayer.pauseVideo();
              } catch (_) {}
              if (userUnlocked && wantPlaying) tryPlay();
            },
            onStateChange: (ev) => {
              if (ev.data === window.YT.PlayerState.PLAYING) {
                isPlaying = true;
                updateLabel();
              } else if (ev.data === window.YT.PlayerState.PAUSED) {
                isPlaying = false;
                updateLabel();
              } else if (ev.data === window.YT.PlayerState.ENDED && wantPlaying) {
                try {
                  ytPlayer.seekTo(DATA.MUSIC_START_SEC || 0, true);
                  ytPlayer.playVideo();
                } catch (_) {}
              }
            }
          }
        });
      };

      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(tag);
    }

    return { init, unlockFromGesture, toggle };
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
      soul: false
    };
  }

  const state = {
    phase: 'WARP_IN',
    spawnProgress: 0,
    introIndex: 0,
    sacrificeIndex: 0,
    daggerStartMs: 0,
    usedRealityBubbles: false,
    holdSacrificeMs: 0,
    isHoldingPointer: false,
    inSoulPool: false,
    eclipseFlash: 0,
    warpProgress: 0,
    warpPortalX: 400,
    cameraX: 0,
    cameraTargetX: 0,
    thanosPose: 'idle',
    shakeTimer: 0,
    stones: loadInitialStones(),
    particles: [],
    bubbles: []
  };

  const thanos = {
    x: SPAWN_PORTAL_X,
    y: R.GROUND_Y,
    vx: 0,
    vy: 0,
    speed: 4.3,
    jumpForce: -11.2,
    onGround: true,
    facing: 1,
    crying: false
  };

  const gamora = {
    x: SPAWN_PORTAL_X - 46,
    y: R.GROUND_Y,
    vx: 0,
    vy: 0,
    facing: 1,
    pose: 'follow', // 'follow' | 'dagger' | 'struggle' | 'falling'
    fallRotation: 0,
    gone: false
  };

  const redSkull = {
    x: REDSKULL_X,
    y: R.GROUND_Y
  };

  function spawnBurst(worldX, worldY, colors, count = 28, speedScale = 1, gravity = 0.12) {
    const palette = Array.isArray(colors) ? colors : [colors];
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.45;
      const spd = (1.2 + Math.random() * 3.8) * speedScale;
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

  function spawnRealityBubbles(worldX, worldY) {
    for (let i = 0; i < 24; i++) {
      state.bubbles.push({
        x: worldX + (Math.random() - 0.5) * 28,
        y: worldY + (Math.random() - 0.5) * 26,
        vx: (Math.random() - 0.5) * 1.1,
        vy: -0.7 - Math.random() * 1.1,
        r: 3 + Math.random() * 4.5,
        phase: Math.random() * 6,
        life: 1
      });
    }
  }

  function updateHUD() {
    const stoneMeta = {
      power: { el: 'stone-power', onCls: 'flex items-center gap-1 px-1.5 py-0.5 rounded bg-purple-600/40 border border-purple-400/80 text-[10px] font-pixel text-purple-200 stone-glow', dot: 'w-2 h-2 bg-[#c084fc] inline-block' },
      space: { el: 'stone-space', onCls: 'flex items-center gap-1 px-1.5 py-0.5 rounded bg-sky-600/40 border border-sky-400/80 text-[10px] font-pixel text-sky-200 stone-glow', dot: 'w-2 h-2 bg-[#38bdf8] inline-block' },
      reality: { el: 'stone-reality', onCls: 'flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-600/40 border border-rose-400/80 text-[10px] font-pixel text-rose-200 stone-glow', dot: 'w-2 h-2 bg-[#fb7185] inline-block' },
      soul: { el: 'stone-soul', onCls: 'flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-600/40 border border-amber-400/80 text-[10px] font-pixel text-amber-200 stone-glow', dot: 'w-2 h-2 bg-[#f59e0b] inline-block' }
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

    const objectives = {
      WARP_IN: 'LEVEL 2: VORMIR — ARRIVING WITH GAMORA...',
      INTRO_DIALOGUE: 'LEVEL 2: VORMIR — THE STONEKEEPER AWAITS',
      WALK_TO_CLIFF: 'WALK RIGHT WITH GAMORA TO THE PRECIPICE',
      SACRIFICE_REVEAL: 'RED SKULL REVEALS THE PRICE OF THE SOUL STONE',
      TEARS_QUESTION: '"REALLY? TEARS?" — THANOS HAS NO WORDS',
      DAGGER_INTERCEPT: 'STOP GAMORA\'S DAGGER BEFORE IT\'S TOO LATE!',
      DRAG_TO_CLIFF: 'GAMORA RESISTS! HOLD [D / →] OR ARUCO #0 RIGHT TO DRAG HER TO THE CLIFF',
      HOLD_TO_SACRIFICE: 'A SOUL FOR A SOUL — HOLD TO PUSH HER OFF',
      GAMORA_FALL: '...',
      SOUL_POOL: 'SOUL STONE ACQUIRED — PREPARE TO WARP TO LEVEL 3: TITAN',
      WARPING: 'WARPING THROUGH SPACE TO LEVEL 3: TITAN...',
      LEVEL2_COMPLETE: 'LEVEL 2 COMPLETE — ARRIVING AT TITAN'
    };
    objectiveText.textContent = objectives[state.phase] || 'LEVEL 2: VORMIR';
  }

  const DIALOGUE_THEMES = {
    thanos: { card: 'pixel-box-thanos', badge: 'bg-purple-500/25 border-purple-400/70 text-purple-200', btn: 'bg-purple-400 text-[#020306]' },
    loki: { card: 'pixel-box-loki', badge: 'bg-emerald-500/25 border-emerald-400/70 text-emerald-200', btn: 'bg-emerald-400 text-[#020306]' },
    aether: { card: 'pixel-box-aether', badge: 'bg-rose-500/25 border-rose-400/70 text-rose-200', btn: 'bg-rose-400 text-[#020306]' },
    strange: { card: 'pixel-box-strange', badge: 'bg-amber-500/25 border-amber-400/70 text-amber-200', btn: 'bg-amber-400 text-[#020306]' }
  };

  let activeDialogueHandler = null;

  function showDialogue(entry, onContinue) {
    const theme = DIALOGUE_THEMES[entry.theme] || DIALOGUE_THEMES.aether;
    dialogueCard.className = `pointer-events-auto ${theme.card} w-full max-w-3xl rounded-xl px-4 py-3 sm:px-5 sm:py-3.5 dialogue-enter`;
    dialogueSpeaker.className = `px-2.5 py-0.5 rounded border font-pixel text-[10px] sm:text-[11px] ${theme.badge}`;
    dialogueSpeaker.textContent = entry.speaker;
    dialogueSubtitle.textContent = entry.subtitle || '';
    dialogueText.textContent = entry.text;

    dialogueContinueBtn.className = `pointer-events-auto px-4 py-1.5 rounded-lg ${theme.btn} font-pixel text-[11px] font-bold hover:brightness-110 transition-all cursor-pointer`;
    dialogueContinueBtn.textContent = entry.cta || 'CONTINUE →';

    activeDialogueHandler = onContinue;
    dialogueContinueBtn.onclick = () => {
      VormirMusic.unlockFromGesture();
      AUDIO.dialogueAdvance();
      const fn = activeDialogueHandler;
      activeDialogueHandler = null;
      if (fn) fn();
    };

    dockIdleHint.classList.add('hidden');
    daggerBanner.classList.add('hidden');
    sacrificeBanner.classList.add('hidden');
    dialogueOverlay.classList.remove('hidden');
  }

  function hideDialogue() {
    dialogueOverlay.classList.add('hidden');
    activeDialogueHandler = null;
    if (!['DAGGER_INTERCEPT', 'HOLD_TO_SACRIFICE'].includes(state.phase)) {
      dockIdleHint.classList.remove('hidden');
    }
  }

  // --------------------------------------------------------------------------
  // VORMIR SEQUENCE FLOW
  // --------------------------------------------------------------------------
  function startWarpIn() {
    state.phase = 'WARP_IN';
    state.spawnProgress = 0.001;
    state.cameraX = 0;
    state.cameraTargetX = 0;
    thanos.x = SPAWN_PORTAL_X + 20;
    thanos.y = R.GROUND_Y;
    thanos.facing = 1;
    thanos.crying = false;
    gamora.x = SPAWN_PORTAL_X - 28;
    gamora.y = R.GROUND_Y;
    gamora.facing = 1;
    gamora.pose = 'follow';
    gamora.gone = false;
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
      state.phase = 'WALK_TO_CLIFF';
      updateHUD();
      return;
    }

    state.cameraTargetX = entry.cameraTarget === 'redskull'
      ? clampCamera(redSkull.x - R.getViewW() * 0.65)
      : clampCamera(thanos.x - R.getViewW() * 0.28);

    showDialogue(entry, () => {
      state.introIndex++;
      showNextIntroLine();
    });
  }

  function startSacrificeReveal() {
    state.phase = 'SACRIFICE_REVEAL';
    state.sacrificeIndex = 0;
    thanos.vx = 0;
    gamora.vx = 0;
    thanos.x = REDSKULL_X - 180;
    gamora.x = thanos.x - 62;
    gamora.facing = 1;
    thanos.facing = 1;
    state.cameraTargetX = clampCamera((thanos.x + redSkull.x) * 0.5 - R.getViewW() * 0.5);
    updateHUD();
    showNextSacrificeLine();
  }

  function showNextSacrificeLine() {
    const entry = DATA.SACRIFICE_DIALOGUES[state.sacrificeIndex];
    if (!entry) {
      hideDialogue();
      openTearsQuestion();
      return;
    }

    // On Gamora's disbelief speech, Thanos slowly turns toward her with tears!
    if (state.sacrificeIndex === 3) {
      thanos.facing = -1;
      thanos.crying = true;
    }

    showDialogue(entry, () => {
      state.sacrificeIndex++;
      showNextSacrificeLine();
    });
  }

  // THE SINGLE BLANK-OPTION QUESTION: "Really? Tears?" -> Thanos says NOTHING!
  function openTearsQuestion() {
    state.phase = 'TEARS_QUESTION';
    thanos.facing = -1;
    thanos.crying = true;
    updateHUD();
    AUDIO.openModal();

    const q = DATA.TEARS_QUESTION;
    quizQuestionText.textContent = q.prompt;
    quizFeedbackText.textContent = 'Select any blank choice... Thanos has no words.';
    quizActionBtn.classList.add('hidden');

    quizOptionsContainer.innerHTML = '';
    q.options.forEach((_, idx) => {
      const btn = document.createElement('button');
      btn.className = 'w-full h-11 px-4 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/15 hover:border-white/35 font-pixel text-xs text-white/30 transition-all cursor-pointer flex items-center justify-center';
      btn.setAttribute('aria-label', `Silent option ${idx + 1}`);
      // Intentionally BLANK option display!
      btn.innerHTML = '&nbsp;';
      btn.onclick = () => handleSilentChoice();
      quizOptionsContainer.appendChild(btn);
    });

    quizModal.classList.remove('hidden');
  }

  function handleSilentChoice() {
    const buttons = quizOptionsContainer.querySelectorAll('button');
    buttons.forEach((b) => { b.disabled = true; });
    quizFeedbackText.textContent = DATA.TEARS_QUESTION.afterSilentChoice;
    quizActionBtn.textContent = '...';
    quizActionBtn.classList.remove('hidden');
    quizActionBtn.onclick = () => {
      quizModal.classList.add('hidden');
      startDaggerIntercept();
    };
  }

  // TIMED REFLEX INTERCEPT: Stop Gamora's Dagger (Reality Stone turns it into BUBBLES!)
  function startDaggerIntercept() {
    state.phase = 'DAGGER_INTERCEPT';
    state.daggerStartMs = performance.now();
    gamora.x = thanos.x - 86;
    gamora.facing = 1;
    gamora.pose = 'dagger';
    thanos.facing = -1;
    state.cameraTargetX = clampCamera((thanos.x + gamora.x) * 0.5 - R.getViewW() * 0.5);

    daggerTimerBar.style.width = '100%';
    dockIdleHint.classList.add('hidden');
    daggerBanner.classList.remove('hidden');
    updateHUD();
  }

  function triggerStopDagger() {
    if (state.phase !== 'DAGGER_INTERCEPT') return;
    daggerBanner.classList.add('hidden');
    state.shakeTimer = 10;

    if (state.stones.reality) {
      // Movie Easter Egg: Reality Stone turns Gamora's dagger into shimmering bubbles!
      state.usedRealityBubbles = true;
      state.thanosPose = 'realityBubbles';
      AUDIO.bubblesPop();
      spawnRealityBubbles(gamora.x + 14, R.GROUND_Y - 64);
      spawnBurst(thanos.x - 20, R.GROUND_Y - 76, ['#ff3b5c', '#f9a8d4', '#ffffff'], 28, 1.1, 0.0);
    } else {
      AUDIO.lokiDefeat();
      spawnBurst(gamora.x + 14, R.GROUND_Y - 64, ['#e2e8f0', '#94a3b8', '#ffffff'], 22, 1.2, 0.14);
    }

    // Immediately transition into dragging resisting Gamora to the cliff edge (Thanos says nothing!)
    setTimeout(() => {
      startDragToCliff();
    }, 520);
  }

  // GAMORA'S RESISTANCE: Drag her step-by-step to the sheer cliff precipice!
  function startDragToCliff() {
    state.phase = 'DRAG_TO_CLIFF';
    thanos.facing = 1;
    state.thanosPose = 'grab';
    gamora.pose = 'struggle';
    gamora.facing = -1;
    gamora.x = thanos.x + 42;
    dockIdleHint.classList.remove('hidden');
    updateHUD();
  }

  // HOLD TO SACRIFICE: Thanos says NOTHING — hold to chuck her off!
  function startHoldToSacrifice() {
    state.phase = 'HOLD_TO_SACRIFICE';
    state.holdSacrificeMs = 0;
    state.isHoldingPointer = false;
    thanos.vx = 0;
    thanos.x = CLIFF_EDGE_X - 78;
    thanos.facing = 1;
    state.thanosPose = 'grab';
    gamora.x = CLIFF_EDGE_X - 28;
    gamora.pose = 'struggle';
    state.cameraTargetX = clampCamera(CLIFF_EDGE_X - R.getViewW() * 0.68);

    sacrificeProgressBar.style.width = '0%';
    dockIdleHint.classList.add('hidden');
    sacrificeBanner.classList.remove('hidden');
    updateHUD();
  }

  function triggerChuckGamoraOff() {
    state.phase = 'GAMORA_FALL';
    sacrificeBanner.classList.add('hidden');
    state.thanosPose = 'push';
    state.shakeTimer = 18;
    gamora.pose = 'falling';
    gamora.vx = 3.2;
    gamora.vy = -3.8;
    gamora.fallRotation = 0;
    AUDIO.soulEclipse();
    updateHUD();
  }

  function enterSoulPool() {
    state.phase = 'SOUL_POOL';
    state.inSoulPool = true;
    state.stones.soul = true;
    gamora.gone = true;
    thanos.x = Math.round(R.getViewW() * 0.36);
    thanos.y = R.GROUND_Y + 6;
    thanos.facing = 1;
    thanos.crying = false;
    state.thanosPose = 'channelSoul';
    state.cameraX = 0;
    state.cameraTargetX = 0;

    AUDIO.stoneGet();
    spawnBurst(thanos.x + 24, R.GROUND_Y - 76, ['#f59e0b', '#fde68a', '#fb923c', '#ffffff'], 50, 1.3, 0.02);
    updateHUD();

    showDialogue(DATA.SOUL_POOL_DIALOGUE, () => {
      hideDialogue();
      startSpaceWarpOut();
    });
  }

  function startSpaceWarpOut() {
    state.phase = 'WARPING';
    state.warpProgress = 0.001;
    state.thanosPose = 'channelSpace';
    state.warpPortalX = Math.min(R.getViewW() - 95, thanos.x + 96);
    AUDIO.spaceWarp();
    spawnBurst(state.warpPortalX, R.GROUND_Y - 52, ['#38bdf8', '#bae6fd', '#0284c7', '#ffffff'], 42, 1.3, 0.0);
    updateHUD();
  }

  function completeLevel2() {
    state.phase = 'LEVEL2_COMPLETE';
    updateHUD();

    const handoff = QUEST.completeStage2({
      stones: state.stones,
      usedRealityBubbles: state.usedRealityBubbles
    });

    endSummaryText.textContent = state.usedRealityBubbles
      ? 'You dissolved Gamora\'s dagger into bubbles with the Reality Stone, paid Vormir\'s ultimate price, and claimed the Soul Stone. Titan awaits.'
      : 'You paid Vormir\'s ultimate price and claimed the Soul Stone. Now warp to Titan to face Doctor Strange.';

    endStoneSummary.innerHTML = `
      <div class="flex justify-between text-purple-300"><span>&bull; POWER STONE:</span><span>EQUIPPED</span></div>
      <div class="flex justify-between text-sky-300"><span>&bull; SPACE STONE:</span><span>ACQUIRED (LEVEL 1)</span></div>
      <div class="flex justify-between ${state.stones.reality ? 'text-rose-300' : 'text-white/45'}"><span>&bull; REALITY STONE:</span><span>${state.stones.reality ? 'ACQUIRED (LEVEL 1)' : 'NOT ACQUIRED'}</span></div>
      <div class="flex justify-between text-amber-300"><span>&bull; SOUL STONE:</span><span>ACQUIRED (VORMIR)</span></div>
    `;

    btnEnterTitan.onclick = () => {
      window.location.href = handoff.nextStageUrl || 'level3.html';
    };
    endOverlay.classList.remove('hidden');
  }

  // --------------------------------------------------------------------------
  // UPDATE & RENDER LOOP
  // --------------------------------------------------------------------------
  function update() {
    const marker = ARUCO.detect();

    // ArUco Triggers
    if (marker) {
      if (state.phase === 'TEARS_QUESTION') {
        if ([1, 2, 3].includes(marker.id) && ARUCO.canTriggerAction()) {
          if (!quizActionBtn.classList.contains('hidden')) quizActionBtn.click();
          else handleSilentChoice();
        }
      } else if (['INTRO_DIALOGUE', 'SACRIFICE_REVEAL', 'SOUL_POOL'].includes(state.phase)) {
        if (marker.id === 1 && ARUCO.canTriggerAction()) {
          dialogueContinueBtn.click();
        }
      } else if (state.phase === 'DAGGER_INTERCEPT') {
        if (marker.id === 1 && ARUCO.canTriggerAction()) {
          triggerStopDagger();
        }
      }
    }

    if (state.shakeTimer > 0) state.shakeTimer--;
    if (state.eclipseFlash > 0 && state.phase === 'SOUL_POOL') {
      state.eclipseFlash = Math.max(0, state.eclipseFlash - 0.025);
    }

    // 1. Space Stone Arrival onto Vormir
    if (state.phase === 'WARP_IN') {
      state.spawnProgress = Math.min(1, state.spawnProgress + 0.015);
      if (state.spawnProgress > 0.35 && state.spawnProgress < 0.85) {
        thanos.x += (SPAWN_PORTAL_X + 75 - thanos.x) * 0.08;
        gamora.x = thanos.x - 58;
      }
      if (state.spawnProgress >= 1) {
        startIntroDialogue();
      }
      return;
    }

    // 2. Timed Dagger Reflex Window
    if (state.phase === 'DAGGER_INTERCEPT') {
      const elapsed = performance.now() - state.daggerStartMs;
      const pct = Math.max(0, 100 * (1 - elapsed / DAGGER_WINDOW_MS));
      daggerTimerBar.style.width = `${pct}%`;
      if (elapsed >= DAGGER_WINDOW_MS) {
        // Missed reflex -> reset lunge cleanly so player catches her
        state.daggerStartMs = performance.now();
        state.shakeTimer = 6;
        AUDIO.wrong();
      }
      return;
    }

    // 3. Hold to Sacrifice (Silent push off cliff!)
    if (state.phase === 'HOLD_TO_SACRIFICE') {
      state.cameraX += (state.cameraTargetX - state.cameraX) * 0.09;
      const holding = Boolean(
        state.isHoldingPointer || keys[' '] || keys['e'] || keys['enter'] || (marker && marker.id === 1)
      );
      if (holding) {
        VormirMusic.unlockFromGesture();
        state.holdSacrificeMs = Math.min(HOLD_SACRIFICE_MS, state.holdSacrificeMs + 16.6);
        if (tick % 6 === 0) state.shakeTimer = 3;
      } else {
        state.holdSacrificeMs = Math.max(0, state.holdSacrificeMs - 22);
      }
      const charge = state.holdSacrificeMs / HOLD_SACRIFICE_MS;
      sacrificeProgressBar.style.width = `${Math.round(charge * 100)}%`;

      if (charge >= 1) {
        triggerChuckGamoraOff();
      }
      return;
    }

    // 4. Gamora Falling into Abyss -> Blinding Amber Soul Eclipse Flash -> Mirror Pool!
    if (state.phase === 'GAMORA_FALL') {
      gamora.x += gamora.vx;
      gamora.y += gamora.vy;
      gamora.vy += 0.28;
      gamora.fallRotation += 0.09;

      if (gamora.y > R.VIEW_H + 55) {
        state.eclipseFlash = Math.min(1.2, state.eclipseFlash + 0.05);
        if (state.eclipseFlash >= 1.15) {
          enterSoulPool();
        }
      }
      return;
    }

    // 5. Space Stone Warp Out to Level 3: Titan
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

    // 6. Camera Pan for Dialogues
    if (['INTRO_DIALOGUE', 'SACRIFICE_REVEAL', 'TEARS_QUESTION', 'SOUL_POOL'].includes(state.phase)) {
      state.cameraX += (state.cameraTargetX - state.cameraX) * 0.09;
      return;
    }

    // 7. Walk with Gamora up to Red Skull
    if (state.phase === 'WALK_TO_CLIFF') {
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

      thanos.x = Math.max(85, Math.min(REDSKULL_X - 170, thanos.x + thanos.vx));
      thanos.vy += GRAVITY;
      thanos.y += thanos.vy;
      if (thanos.y >= R.GROUND_Y) {
        thanos.y = R.GROUND_Y;
        thanos.vy = 0;
        thanos.onGround = true;
      }

      // Gamora follows closely behind Thanos
      const targetGx = thanos.x - 58;
      const dx = targetGx - gamora.x;
      gamora.vx = Math.abs(dx) > 4 ? Math.max(-4.0, Math.min(4.0, dx * 0.14)) : 0;
      gamora.x += gamora.vx;
      gamora.facing = dx >= -2 ? 1 : -1;

      const desiredCam = clampCamera(thanos.x - R.getViewW() * 0.35);
      state.cameraX += (desiredCam - state.cameraX) * 0.14;

      if (thanos.x >= REDSKULL_X - 190) {
        startSacrificeReveal();
      }
      return;
    }

    // 8. DRAG RESISTING GAMORA TO THE CLIFF EDGE!
    if (state.phase === 'DRAG_TO_CLIFF') {
      let pushingRight = Boolean(keys['d'] || keys['arrowright']);
      if (marker && marker.id === 0 && marker.normX > 0.56) {
        pushingRight = true;
      }

      // Heavy movement: Gamora actively pulls back left whenever you hesitate!
      if (pushingRight) {
        thanos.vx = 2.05;
        if (tick % 18 === 0) AUDIO.step();
        if (tick % 12 === 0) {
          spawnBurst(gamora.x, R.GROUND_Y - 4, ['#94a3b8', '#475569'], 3, 0.5, 0.2);
        }
      } else {
        thanos.vx = thanos.x > REDSKULL_X - 210 ? -0.55 : 0;
      }

      thanos.x = Math.max(REDSKULL_X - 210, Math.min(CLIFF_EDGE_X - 76, thanos.x + thanos.vx));
      gamora.x = thanos.x + 48;

      const desiredCam = clampCamera(thanos.x - R.getViewW() * 0.42);
      state.cameraX += (desiredCam - state.cameraX) * 0.12;

      if (thanos.x >= CLIFF_EDGE_X - 80) {
        startHoldToSacrifice();
      }
    }
  }

  function render() {
    const shakeX = state.shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 6) : 0;
    const shakeY = state.shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 5) : 0;

    R.renderScene({
      camX: state.cameraX,
      tick,
      thanos,
      gamora,
      redSkull,
      stones: state.stones,
      particles: state.particles,
      bubbles: state.bubbles,
      thanosPose: state.thanosPose,
      inSoulPool: state.inSoulPool,
      sacrificeCharge: state.holdSacrificeMs / HOLD_SACRIFICE_MS,
      eclipseFlash: state.eclipseFlash,
      spawnProgress: state.spawnProgress,
      spawnPortalX: SPAWN_PORTAL_X,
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

  function resetVormir(keepRealitySetting = false) {
    const currentReality = state.stones.reality;
    state.introIndex = 0;
    state.sacrificeIndex = 0;
    state.usedRealityBubbles = false;
    state.holdSacrificeMs = 0;
    state.isHoldingPointer = false;
    state.inSoulPool = false;
    state.eclipseFlash = 0;
    state.warpProgress = 0;
    state.thanosPose = 'idle';
    state.shakeTimer = 0;
    state.particles = [];
    state.bubbles = [];
    state.stones = keepRealitySetting
      ? { power: true, space: true, reality: currentReality, soul: false }
      : loadInitialStones();

    quizModal.classList.add('hidden');
    daggerBanner.classList.add('hidden');
    sacrificeBanner.classList.add('hidden');
    endOverlay.classList.add('hidden');

    startWarpIn();
  }

  window.addEventListener('keydown', (e) => {
    VormirMusic.unlockFromGesture();
    const k = e.key.toLowerCase();
    keys[k] = true;

    if (state.phase === 'TEARS_QUESTION') {
      if (['1', '2', '3'].includes(k)) {
        if (quizActionBtn.classList.contains('hidden')) handleSilentChoice();
      } else if ((k === 'enter' || k === ' ') && !quizActionBtn.classList.contains('hidden')) {
        e.preventDefault();
        quizActionBtn.click();
      }
      return;
    }

    if (['INTRO_DIALOGUE', 'SACRIFICE_REVEAL', 'SOUL_POOL'].includes(state.phase)) {
      if ((k === 'enter' || k === ' ') && !dialogueOverlay.classList.contains('hidden')) {
        e.preventDefault();
        dialogueContinueBtn.click();
      }
      return;
    }

    if (state.phase === 'DAGGER_INTERCEPT' && (k === ' ' || k === 'enter' || k === 'e')) {
      e.preventDefault();
      triggerStopDagger();
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
  });

  window.addEventListener('pointerdown', () => VormirMusic.unlockFromGesture(), { once: true });

  btnStopDagger.addEventListener('click', triggerStopDagger);

  btnHoldSacrifice.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    state.isHoldingPointer = true;
  });
  window.addEventListener('pointerup', () => { state.isHoldingPointer = false; });
  window.addEventListener('pointercancel', () => { state.isHoldingPointer = false; });

  const bindHold = (id, keyName) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('touchstart', (e) => { e.preventDefault(); keys[keyName] = true; });
    el.addEventListener('touchend', (e) => { e.preventDefault(); keys[keyName] = false; });
  };
  bindHold('btnTouchLeft', 'arrowleft');
  bindHold('btnTouchRight', 'arrowright');
  bindHold('btnTouchJump', ' ');

  if (btnMusicToggle) btnMusicToggle.addEventListener('click', () => VormirMusic.toggle());
  btnRestartVormir.addEventListener('click', () => resetVormir(false));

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
  if (btnToggleSimReality) {
    btnToggleSimReality.addEventListener('click', () => {
      state.stones.reality = !state.stones.reality;
      updateHUD();
    });
  }
  document.getElementById('btnQuickRestart').addEventListener('click', () => {
    settingsDrawer.classList.add('hidden');
    resetVormir(true);
  });

  window.addEventListener('load', () => {
    R.init(canvas);
    ARUCO.initMarkers();
    VormirMusic.init();
    startWarpIn();
    loop();
  });
})();
