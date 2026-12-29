/**
 * ============================================================================
 * LEVEL 3: TITAN — DOCTOR STRANGE SHOWDOWN CONTROLLER
 * ============================================================================
 * Starts with Thanos spawning in via a blue Space Stone warp portal FIRST,
 * stepping onto Titan, and THEN Doctor Strange's dialogue begins!
 */
(() => {
  const R = window.Level3Renderer;
  const DATA = window.LEVEL3_DATA;
  const AUDIO = window.AudioEngine;
  const ARUCO = window.ArucoTracker;
  const QUEST = window.InfinityQuest;

  const GRAVITY = 0.62;
  const STRANGE_X = 1545;
  const SPAWN_PORTAL_X = 155;
  const SPAWN_LAND_X = 230;
  const QTE_TARGET_CLICKS = 12;
  const QTE_DURATION_MS = 5000;

  // DOM References
  const canvas = document.getElementById('gameCanvas');
  const objectiveText = document.getElementById('objectiveText');
  const strikePill = document.getElementById('strikePill');
  const strikeValue = document.getElementById('strikeValue');
  const btnMusicToggle = document.getElementById('btnMusicToggle');

  const dialogueOverlay = document.getElementById('dialogueOverlay');
  const dialogueCard = document.getElementById('dialogueCard');
  const dialogueSpeaker = document.getElementById('dialogueSpeaker');
  const dialogueSubtitle = document.getElementById('dialogueSubtitle');
  const dialogueText = document.getElementById('dialogueText');
  const dialogueContinueBtn = document.getElementById('dialogueContinueBtn');

  const dockIdleHint = document.getElementById('dockIdleHint');
  const realityActionBanner = document.getElementById('realityActionBanner');
  const btnShatterIllusion = document.getElementById('btnShatterIllusion');

  const qteBanner = document.getElementById('qteBanner');
  const qteCounterText = document.getElementById('qteCounterText');
  const qteProgressBar = document.getElementById('qteProgressBar');
  const qteTimerBar = document.getElementById('qteTimerBar');
  const btnQteMash = document.getElementById('btnQteMash');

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
  const btnEnterWakanda = document.getElementById('btnEnterWakanda');
  const btnRestartLevel3 = document.getElementById('btnRestartLevel3');

  const settingsDrawer = document.getElementById('settingsDrawer');
  const btnToggleSimReality = document.getElementById('btnToggleSimReality');

  const keys = {};
  let tick = 0;

  // --------------------------------------------------------------------------
  // YOUTUBE OST PLAYER — Battle On TITAN (_YgMsoLNWSA) STRICTLY 6:18 -> 7:29
  // --------------------------------------------------------------------------
  const TitanMusic = (() => {
    const START = DATA.MUSIC_START_SEC; // 378s (6:18)
    const END = DATA.MUSIC_END_SEC;     // 449s (7:29)

    let ytPlayer = null;
    let ytReady = false;
    let wantPlaying = true;
    let userUnlocked = false;
    let isPlaying = false;

    function updateLabel() {
      if (!btnMusicToggle) return;
      if (!wantPlaying) {
        btnMusicToggle.textContent = '♪ OST: OFF';
        btnMusicToggle.className = 'px-2.5 py-1.5 rounded-lg bg-[#090c14]/95 border border-white/15 font-pixel text-[10px] text-white/45 cursor-pointer shadow-lg';
      } else if (isPlaying) {
        btnMusicToggle.textContent = '♪ TITAN OST: ON';
        btnMusicToggle.className = 'px-2.5 py-1.5 rounded-lg bg-amber-950/75 border border-amber-400/60 font-pixel text-[10px] text-amber-200 cursor-pointer shadow-lg';
      } else {
        btnMusicToggle.textContent = '♪ PLAY OST';
        btnMusicToggle.className = 'px-2.5 py-1.5 rounded-lg bg-purple-950/75 border border-purple-400/60 font-pixel text-[10px] text-purple-200 cursor-pointer shadow-lg';
      }
    }

    function playClip() {
      if (!wantPlaying || !ytReady || !ytPlayer) return;
      try {
        ytPlayer.unMute();
        ytPlayer.setVolume(60);
        const cur = ytPlayer.getCurrentTime ? ytPlayer.getCurrentTime() : 0;
        if (cur < START - 0.5 || cur >= END - 0.5) {
          ytPlayer.seekTo(START, true);
        }
        ytPlayer.playVideo();
      } catch (_) {}
    }

    function unlockFromGesture() {
      if (userUnlocked && isPlaying) return;
      userUnlocked = true;
      playClip();
    }

    function toggle() {
      wantPlaying = !wantPlaying;
      userUnlocked = true;
      if (!wantPlaying && ytReady && ytPlayer) {
        try { ytPlayer.pauseVideo(); } catch (_) {}
        isPlaying = false;
      } else if (wantPlaying) {
        playClip();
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
            start: START,
            end: END,
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            origin: window.location.origin
          },
          events: {
            onReady: () => {
              ytReady = true;
              try { ytPlayer.seekTo(START, true); ytPlayer.pauseVideo(); } catch (_) {}
              if (userUnlocked && wantPlaying) playClip();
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
                  ytPlayer.seekTo(START, true);
                  ytPlayer.playVideo();
                } catch (_) {}
              }
            }
          }
        });
      };

      // Strictly enforce the 6:18 (378s) -> 7:29 (449s) loop window
      setInterval(() => {
        if (!ytReady || !ytPlayer || !wantPlaying || !isPlaying) return;
        try {
          const t = ytPlayer.getCurrentTime();
          if (t >= END || t < START - 1) {
            ytPlayer.seekTo(START, true);
            ytPlayer.playVideo();
          }
        } catch (_) {}
      }, 250);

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
      soul: true,
      time: false
    };
  }

  const state = {
    phase: 'WARP_IN',
    spawnProgress: 0,
    introIndex: 0,
    victoryIndex: 0,
    strangeQIndex: 0,
    wrongCount: 0,
    correctCount: 0,
    qteClicks: 0,
    qteStartMs: 0,
    qteSurvived: false,
    usedRollback: false,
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
    x: SPAWN_PORTAL_X,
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
    pose: 'lotus',
    ikonnOpen: 0,
    illusionsShattered: false,
    stoneYielded: false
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
      soul: {
        el: 'stone-soul',
        onCls: 'flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-600/40 border border-amber-400/80 text-[10px] font-pixel text-amber-200 stone-glow',
        dot: 'w-2 h-2 bg-[#f59e0b] inline-block'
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

    if (strikeValue && strikePill) {
      strikeValue.textContent = `${state.wrongCount} / 2`;
      strikePill.className = state.wrongCount >= 2
        ? 'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border font-pixel text-[10px] text-rose-200 shadow-lg timer-danger'
        : 'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#090c14]/95 border border-amber-400/40 font-pixel text-[10px] text-amber-200 shadow-lg';
    }

    const objectives = {
      WARP_IN: 'LEVEL 3: TITAN — THANOS ARRIVES VIA THE SPACE STONE...',
      INTRO_DIALOGUE: 'LEVEL 3: TITAN — CONFRONTATION WITH DOCTOR STRANGE',
      EXPLORE_TITAN: 'LEVEL 3: TITAN — WALK RIGHT TO FACE FLOATING DOCTOR STRANGE',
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
      ONESHOT_INTRO: '2+ WRONGS! DOCTOR STRANGE PREPARES A ONE-SHOT MYSTIC BLAST!',
      QTE_ESCAPE: 'QUICK-TIME EVENT! MASH TO BREAK FREE FROM STRANGE\'S ONE-SHOT!',
      QTE_SURVIVED_DIALOGUE: 'BROKE FREE! CLAIM THE TIME STONE!',
      ONESHOT_FAILED: 'OBLITERATED BY DOCTOR STRANGE — START OVER!',
      VICTORY_DIALOGUE: 'DOCTOR STRANGE YIELDS — CLAIM THE TIME STONE!',
      WARPING: 'TIME STONE ACQUIRED — WARPING TOWARD STAGE 4: WAKANDA...',
      LEVEL3_COMPLETE: 'LEVEL 3 COMPLETE — FIVE INFINITY STONES CLAIMED!'
    };
    objectiveText.textContent = objectives[state.phase] || 'LEVEL 3: TITAN';
  }

  const DIALOGUE_THEMES = {
    thanos: { card: 'pixel-box-thanos', badge: 'bg-purple-500/25 border-purple-400/70 text-purple-200', btn: 'bg-purple-400 text-[#020306]' },
    strange: { card: 'pixel-box-strange', badge: 'bg-amber-500/25 border-amber-400/70 text-amber-200', btn: 'bg-amber-400 text-[#020306]' },
    aether: { card: 'pixel-box-aether', badge: 'bg-rose-500/25 border-rose-400/70 text-rose-200', btn: 'bg-rose-400 text-[#020306]' },
    time: { card: 'pixel-box-time', badge: 'bg-emerald-500/25 border-emerald-400/70 text-emerald-200', btn: 'bg-emerald-400 text-[#020306]' }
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
      TitanMusic.unlockFromGesture();
      AUDIO.dialogueAdvance();
      const fn = activeDialogueHandler;
      activeDialogueHandler = null;
      if (fn) fn();
    };

    dockIdleHint.classList.add('hidden');
    realityActionBanner.classList.add('hidden');
    qteBanner.classList.add('hidden');
    dialogueOverlay.classList.remove('hidden');
  }

  function hideDialogue() {
    dialogueOverlay.classList.add('hidden');
    activeDialogueHandler = null;
    if (!['READY_SHATTER_ILLUSION', 'QTE_ESCAPE'].includes(state.phase)) {
      dockIdleHint.classList.remove('hidden');
    }
  }

  // --------------------------------------------------------------------------
  // SPACE STONE SPAWN-IN -> INTRO DIALOGUE -> TRIALS -> IKONN -> QTE -> VICTORY
  // --------------------------------------------------------------------------
  function startSpaceStoneSpawn() {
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
    showCurrentIntroLine();
  }

  function showCurrentIntroLine() {
    const entry = DATA.INTRO_DIALOGUES[state.introIndex];
    if (!entry) {
      hideDialogue();
      state.phase = 'EXPLORE_TITAN';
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
      AUDIO.timeRewind();
      state.wrongCount++;
      state.rewindFlash = 1;
      quizFeedbackText.textContent = q.onWrongFeedback;
    }

    state.strangeQIndex++;
    updateHUD();
    quizActionBtn.classList.remove('hidden');

    if (state.strangeQIndex < DATA.STRANGE_QUESTIONS.length) {
      quizActionBtn.textContent = 'NEXT QUESTION →';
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
  }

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
      quizFeedbackText.textContent = 'Wrong! Re-read the clue carefully and try again!';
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
      state.rewindFlash = 1;
      quizFeedbackText.textContent = q.onWrongFeedback;
    }

    updateHUD();
    quizActionBtn.textContent = state.wrongCount >= 2 ? 'FACE STRANGE\'S WRATH →' : 'CONFRONT STRANGE →';
    quizActionBtn.classList.remove('hidden');
    quizActionBtn.onclick = () => {
      quizModal.classList.add('hidden');
      if (state.wrongCount >= 2) {
        startOneShotQteIntro();
      } else {
        startVictorySequence();
      }
    };
  }

  function startOneShotQteIntro() {
    state.phase = 'ONESHOT_INTRO';
    strange.pose = 'ikonn';
    state.cameraTargetX = clampCamera((thanos.x + strange.x) * 0.5 - R.getViewW() * 0.5);
    state.shakeTimer = 16;
    AUDIO.ikonnPose();
    updateHUD();

    showDialogue(DATA.ONESHOT_INTRO, () => {
      hideDialogue();
      startQteEscape();
    });
  }

  function startQteEscape() {
    state.phase = 'QTE_ESCAPE';
    state.qteClicks = 0;
    state.qteStartMs = performance.now();
    strange.pose = 'blast';
    state.blastProgress = 0.55;
    state.thanosPose = 'knockedDown';
    state.shakeTimer = 30;
    AUDIO.eldritchBlast();

    qteCounterText.textContent = `0 / ${QTE_TARGET_CLICKS}`;
    qteProgressBar.style.width = '0%';
    qteTimerBar.style.width = '100%';
    dockIdleHint.classList.add('hidden');
    qteBanner.classList.remove('hidden');
    updateHUD();
  }

  function handleQteMash() {
    if (state.phase !== 'QTE_ESCAPE') return;
    state.qteClicks++;
    state.shakeTimer = 6;
    AUDIO.step();
    spawnBurst(thanos.x + 12, R.GROUND_Y - 46, ['#c084fc', '#a855f7', '#fef08a', '#ffffff'], 10, 1.2, 0.04);

    const pct = Math.min(100, Math.round((state.qteClicks / QTE_TARGET_CLICKS) * 100));
    qteCounterText.textContent = `${state.qteClicks} / ${QTE_TARGET_CLICKS}`;
    qteProgressBar.style.width = `${pct}%`;

    if (state.qteClicks >= QTE_TARGET_CLICKS) {
      state.qteSurvived = true;
      qteBanner.classList.add('hidden');
      state.blastProgress = 0;
      state.thanosPose = 'channelReality';
      state.shakeTimer = 24;
      AUDIO.powerStoneBurn();
      spawnBurst(thanos.x, R.GROUND_Y - 56, ['#c084fc', '#e879f9', '#7e22ce', '#ffffff'], 56, 1.8, 0.03);

      state.phase = 'QTE_SURVIVED_DIALOGUE';
      updateHUD();
      showDialogue(DATA.QTE_SURVIVED, () => {
        hideDialogue();
        state.thanosPose = 'idle';
        startVictorySequence();
      });
    }
  }

  function triggerOneShotFailed() {
    state.phase = 'ONESHOT_FAILED';
    qteBanner.classList.add('hidden');
    state.blastProgress = 0;
    state.thanosPose = 'knockedDown';
    state.shakeTimer = 28;
    AUDIO.eldritchBlast();
    spawnBurst(thanos.x, R.GROUND_Y - 40, ['#f59e0b', '#ea580c', '#fef08a', '#ffffff'], 52, 1.7, 0.1);
    updateHUD();

    endBadge.className = 'inline-block px-2.5 py-1 rounded bg-rose-500/25 border border-rose-400/70 font-pixel text-[10px] text-rose-300 mb-3';
    endBadge.textContent = 'ONE-SHOTTED BY DOCTOR STRANGE';
    endTitle.textContent = 'DEFEATED!';
    if (btnEnterWakanda) btnEnterWakanda.classList.add('hidden');
    endSummaryText.textContent = `You missed ${state.wrongCount} questions and failed to break free from Strange's One-Shot Mystic Blast (${state.qteClicks} / ${QTE_TARGET_CLICKS} mashes). Start Level 3 over!`;
    endStoneSummary.innerHTML = `
      <div class="flex justify-between text-rose-300"><span>&bull; TRIALS ANSWERED RIGHT:</span><span>${state.correctCount} / 3</span></div>
      <div class="flex justify-between text-rose-300"><span>&bull; QTE ESCAPE:</span><span>FAILED (${state.qteClicks} / ${QTE_TARGET_CLICKS})</span></div>
      <div class="flex justify-between text-white/45"><span>&bull; TIME STONE:</span><span>NOT CLAIMED</span></div>
    `;
    endOverlay.classList.remove('hidden');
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

  function completeLevel3() {
    state.phase = 'LEVEL3_COMPLETE';
    updateHUD();

    const handoff = QUEST.completeStage3({
      stones: state.stones,
      usedRollback: state.usedRollback,
      qteSurvived: state.qteSurvived
    });

    endBadge.className = 'inline-block px-2.5 py-1 rounded bg-emerald-500/25 border border-emerald-400/70 font-pixel text-[10px] text-emerald-300 mb-3';
    endBadge.textContent = 'LEVEL 3 COMPLETE • TITAN CONQUERED';
    endTitle.textContent = 'TIME STONE CLAIMED!';
    endSummaryText.textContent = state.qteSurvived
      ? 'You took 2+ wrong hits and got blasted by Strange\'s One-Shot — but you mashed through the QTE with raw Titan strength, broke free, and claimed the Time Stone! Final battle: Wakanda.'
      : state.usedRollback
        ? 'Strange overwhelmed you at first without the Aether — but you solved the Reality Stone rollback clue, shattered his Images of Ikonn, and conquered his final trial! Final battle: Wakanda.'
        : 'Carrying the Reality Stone from Level 1, you shattered Doctor Strange\'s Images of Ikonn and conquered Titan! Final battle: Wakanda.';

    endStoneSummary.innerHTML = `
      <div class="flex justify-between text-purple-300"><span>&bull; POWER STONE:</span><span>EQUIPPED</span></div>
      <div class="flex justify-between text-sky-300"><span>&bull; SPACE STONE:</span><span>ACQUIRED (LEVEL 1)</span></div>
      <div class="flex justify-between text-rose-300"><span>&bull; REALITY STONE:</span><span>${state.usedRollback ? 'ACQUIRED (ROLLBACK CLUE)' : 'ACQUIRED (LEVEL 1)'}</span></div>
      <div class="flex justify-between text-amber-300"><span>&bull; SOUL STONE:</span><span>ACQUIRED (LEVEL 2: VORMIR)</span></div>
      <div class="flex justify-between text-emerald-300"><span>&bull; TIME STONE:</span><span>ACQUIRED (LEVEL 3: TITAN)</span></div>
    `;

    if (btnEnterWakanda) {
      btnEnterWakanda.classList.remove('hidden');
      btnEnterWakanda.onclick = () => {
        window.location.href = handoff.nextStageUrl || 'level4.html';
      };
    }

    endOverlay.classList.remove('hidden');
  }

  // --------------------------------------------------------------------------
  // UPDATE & RENDER LOOP
  // --------------------------------------------------------------------------
  function update() {
    const marker = ARUCO.detect();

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
        ['INTRO_DIALOGUE', 'IKONN_POSE_INTRO', 'DEFEATED_DIALOGUE', 'AETHER_ROLLBACK_INTRO', 'SHATTER_DIALOGUE', 'ONESHOT_INTRO', 'QTE_SURVIVED_DIALOGUE', 'VICTORY_DIALOGUE'].includes(state.phase)
      ) {
        if (marker.id === 1 && !dialogueContinueBtn.disabled && ARUCO.canTriggerAction()) {
          dialogueContinueBtn.click();
        }
      } else if (state.phase === 'READY_SHATTER_ILLUSION') {
        if (marker.id === 1 && ARUCO.canTriggerAction()) {
          triggerRealityShatter();
        }
      } else if (state.phase === 'QTE_ESCAPE') {
        if (marker.id === 1 && tick % 8 === 0) {
          handleQteMash();
        }
      }
    }

    if (state.shakeTimer > 0) state.shakeTimer--;
    if (state.rewindFlash > 0) state.rewindFlash = Math.max(0, state.rewindFlash - 0.045);

    if (strange.pose === 'ikonn' || strange.pose === 'blast') {
      strange.ikonnOpen += (1 - strange.ikonnOpen) * 0.1;
    }

    // SPACE STONE SPAWN-IN PHASE (Thanos arrives FIRST, then Strange speaks!)
    if (state.phase === 'WARP_IN') {
      state.spawnProgress = Math.min(1, state.spawnProgress + 0.014);
      if (state.spawnProgress > 0.35 && state.spawnProgress < 0.85) {
        thanos.x += (SPAWN_LAND_X - thanos.x) * 0.08;
        thanos.vx = 2.0;
      } else {
        thanos.vx = 0;
      }
      if (tick % 5 === 0 && state.spawnProgress < 0.78) {
        spawnBurst(SPAWN_PORTAL_X, R.GROUND_Y - 52, ['#38bdf8', '#bae6fd', '#ffffff'], 3, 0.9, 0.0);
      }
      if (state.spawnProgress >= 1) {
        thanos.vx = 0;
        startIntroDialogue();
      }
      return;
    }

    if (state.phase === 'QTE_ESCAPE') {
      const elapsed = performance.now() - state.qteStartMs;
      const remainPct = Math.max(0, 100 * (1 - elapsed / QTE_DURATION_MS));
      qteTimerBar.style.width = `${remainPct}%`;
      state.blastProgress = 0.5 + Math.sin(tick * 0.35) * 0.14;
      if (tick % 4 === 0) {
        spawnBurst(thanos.x, R.GROUND_Y - 44, ['#f59e0b', '#fef08a', '#ea580c'], 3, 1.0, 0.08);
      }
      if (elapsed >= QTE_DURATION_MS) {
        triggerOneShotFailed();
      }
      return;
    }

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

    if (state.phase === 'WARPING') {
      state.warpProgress = Math.min(1, state.warpProgress + 0.01);
      thanos.x += (state.warpPortalX - thanos.x) * 0.055;
      if (tick % 4 === 0) {
        spawnBurst(state.warpPortalX, R.GROUND_Y - 52, ['#38bdf8', '#bae6fd', '#ffffff'], 4, 1.1, 0.0);
      }
      if (state.warpProgress >= 1) {
        completeLevel3();
      }
      return;
    }

    if ([
      'INTRO_DIALOGUE', 'IKONN_POSE_INTRO', 'DEFEATED_DIALOGUE',
      'AETHER_ROLLBACK_INTRO', 'READY_SHATTER_ILLUSION', 'SHATTER_DIALOGUE',
      'ONESHOT_INTRO', 'QTE_SURVIVED_DIALOGUE', 'VICTORY_DIALOGUE'
    ].includes(state.phase)) {
      state.cameraX += (state.cameraTargetX - state.cameraX) * 0.09;
      return;
    }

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
      spawnProgress: state.spawnProgress,
      spawnPortalX: SPAWN_PORTAL_X,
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

  function resetLevel3(keepRealitySetting = false) {
    const currentReality = state.stones.reality;
    state.introIndex = 0;
    state.victoryIndex = 0;
    state.strangeQIndex = 0;
    state.wrongCount = 0;
    state.correctCount = 0;
    state.qteClicks = 0;
    state.qteSurvived = false;
    state.usedRollback = false;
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
      ? { power: true, space: true, reality: currentReality, soul: true, time: false }
      : loadInitialStones();

    strange.x = STRANGE_X;
    strange.y = R.GROUND_Y;
    strange.pose = 'lotus';
    strange.ikonnOpen = 0;
    strange.illusionsShattered = false;
    strange.stoneYielded = false;

    quizModal.classList.add('hidden');
    realityActionBanner.classList.add('hidden');
    qteBanner.classList.add('hidden');
    endOverlay.classList.add('hidden');

    startSpaceStoneSpawn();
  }

  window.addEventListener('keydown', (e) => {
    TitanMusic.unlockFromGesture();
    const k = e.key.toLowerCase();
    keys[k] = true;

    if (state.phase === 'QTE_ESCAPE') {
      if ((k === ' ' || k === 'enter' || k === 'e') && !e.repeat) {
        e.preventDefault();
        handleQteMash();
      }
      return;
    }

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
      'AETHER_ROLLBACK_INTRO', 'SHATTER_DIALOGUE', 'ONESHOT_INTRO',
      'QTE_SURVIVED_DIALOGUE', 'VICTORY_DIALOGUE'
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

  window.addEventListener('pointerdown', () => TitanMusic.unlockFromGesture(), { once: true });
  if (btnMusicToggle) btnMusicToggle.addEventListener('click', () => TitanMusic.toggle());

  btnShatterIllusion.addEventListener('click', triggerRealityShatter);
  btnQteMash.addEventListener('click', handleQteMash);
  btnRestartLevel3.addEventListener('click', () => resetLevel3(false));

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
    resetLevel3(true);
  });

  window.addEventListener('load', () => {
    R.init(canvas);
    ARUCO.initMarkers();
    TitanMusic.init();
    startSpaceStoneSpawn();
    loop();
  });
})();
