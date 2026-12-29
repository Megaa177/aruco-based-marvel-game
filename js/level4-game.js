/**
 * ============================================================================
 * LEVEL 4: WAKANDA (FINAL LEVEL) — RIGHT-TO-LEFT WANDA DUAL-BEAM, BLACKOUT,
 *   VISIBLE TIME STONE REASSEMBLY, ORANGE SOUL WORLD & IRON MAN / DOOM END SCREEN
 * ============================================================================
 * Sequence:
 *   1. Sunlit Wakanda woodland clearing + full Vormir OST (TXESYfjMGqc from 0:00)
 *   2. Thanos warps in from the FAR RIGHT -> walks LEFT toward Wanda & Vision
 *   3. For EACH of the 3 questions:
 *        - Continuous Push-Forward QTE (pushing LEFT through Wanda's crimson beam!)
 *        - Wanda asks Question #N (Wrong = STRONG blast on Vision, Right = LIGHT blast!)
 *   4. After Question 3: Wanda shatters Vision's Mind Stone -> Shockwave KNOCKS WANDA OFF
 *      her feet & BLACKS OUT the screen like in the movie -> fades back to Wanda: "You could never."
 *   5. Thanos uses the Time Stone (QTE) -> Emerald time stream VISIBLY brings Vision back together!
 *   6. Thanos claims the Mind Stone -> SNAPS -> Pure white flash fades into the Orange Soul World!
 *   7. Soul World dialogue ("What did it cost?" — "Everything.") with crying Thanos -> FINISH button!
 *   8. Iron Man / Doom End Screen with OST (_e2zsZGYQ_g) & typed "DOOM WILL RETURN in .... / avengers will not"
 */
(() => {
  const R = window.Level4Renderer;
  const DATA = window.LEVEL4_DATA;
  const AUDIO = window.AudioEngine;
  const ARUCO = window.ArucoTracker;
  const QUEST = window.InfinityQuest;

  const GRAVITY = 0.62;
  // Flipped Movie Layout (Image 1): Vision FAR LEFT, Wanda LEFT-CENTER, Thanos enters FAR RIGHT!
  const VISION_X = 240;
  const WANDA_X = 435;
  const ENGAGE_X = 955;
  const SPAWN_PORTAL_X = 1660;

  // Thanos physically marches LEFTWARD closer through Wanda's crimson beam with each QTE step!
  const PUSH_CHECKPOINTS = [955, 825, 695, 575];

  // DOM References
  const canvas = document.getElementById('gameCanvas');
  const objectiveText = document.getElementById('objectiveText');
  const btnMusicToggle = document.getElementById('btnMusicToggle');
  const btnPreEndAudio = document.getElementById('btnPreEndAudio');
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

  const finishBanner = document.getElementById('finishBanner');
  const btnFinishGame = document.getElementById('btnFinishGame');

  const quizModal = document.getElementById('quizModal');
  const quizSpeakerTag = document.getElementById('quizSpeakerTag');
  const quizProgressTag = document.getElementById('quizProgressTag');
  const quizRewardTag = document.getElementById('quizRewardTag');
  const quizQuestionText = document.getElementById('quizQuestionText');
  const quizOptionsContainer = document.getElementById('quizOptionsContainer');
  const quizFeedbackText = document.getElementById('quizFeedbackText');
  const quizActionBtn = document.getElementById('quizActionBtn');

  const victoryOverlay = document.getElementById('victoryOverlay');
  const preEndBlackScreen = document.getElementById('preEndBlackScreen');
  const preEndQuoteWrap = document.getElementById('preEndQuoteWrap');
  const preEndSpeaker = document.getElementById('preEndSpeaker');
  const preEndQuoteText = document.getElementById('preEndQuoteText');
  const btnSkipPreEnd = document.getElementById('btnSkipPreEnd');

  const doomEndScreen = document.getElementById('doomEndScreen');
  const doomBgImg = document.getElementById('doomBgImg');
  const doomLine1 = document.getElementById('doomLine1');
  const doomLine2 = document.getElementById('doomLine2');
  const doomReplayBar = document.getElementById('doomReplayBar');
  const btnRestartLevel4 = document.getElementById('btnRestartLevel4');

  const settingsDrawer = document.getElementById('settingsDrawer');

  const keys = {};
  let tick = 0;
  let typewriterTimers = [];

  // --------------------------------------------------------------------------
  // MULTI-TRACK YOUTUBE OST ENGINE
  //   - Gameplay & Soul World: Full Vormir OST (TXESYfjMGqc from 0:00, looping)
  //   - Pre-End Black Screen: Thanos Monologue (DoLkId7424E, plays once + live time sync!)
  //   - Doom End Screen: Avengers: Doomsday OST (_e2zsZGYQ_g, smooth volume fade-in!)
  // --------------------------------------------------------------------------
  const Level4Music = (() => {
    let player = null;
    let isReady = false;
    let isPlaying = false;
    let userMuted = false;
    let pendingAutoPlay = true;
    let currentVideoId = DATA.GAMEPLAY_OST_ID;
    let shouldLoop = true;
    let onTrackEndedCb = null;
    let volFadeTimer = null;
    let trackConfirmedPlaying = false;
    let desiredTargetVol = 78;
    let desiredFadeMs = 0;

    function clearVolFade() {
      if (volFadeTimer) {
        clearInterval(volFadeTimer);
        volFadeTimer = null;
      }
    }

    function fadeVolumeTo(targetVol, durationMs = 1500) {
      clearVolFade();
      if (!isReady || !player) return;
      let current = 50;
      try { current = Number(player.getVolume()); } catch {}
      const steps = Math.max(1, Math.round(durationMs / 60));
      let step = 0;
      volFadeTimer = setInterval(() => {
        step++;
        const next = Math.round(current + ((targetVol - current) * step) / steps);
        try { player.setVolume(Math.max(0, Math.min(100, next))); } catch {}
        if (step >= steps) clearVolFade();
      }, 60);
    }

    function getCurrentTime() {
      if (!isReady || !player || !trackConfirmedPlaying) return -1;
      try {
        const t = player.getCurrentTime();
        return typeof t === 'number' && !Number.isNaN(t) ? t : -1;
      } catch {
        return -1;
      }
    }

    function updateButtons(errText = null) {
      const playingNow = isPlaying && !userMuted;
      if (btnMusicToggle) {
        if (playingNow) {
          btnMusicToggle.textContent = '♪ OST: PLAYING';
          btnMusicToggle.className = 'px-2.5 py-2 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-400 font-pixel text-[10px] text-emerald-200 transition-all cursor-pointer shadow-lg';
        } else {
          btnMusicToggle.textContent = errText || '♪ PLAY OST';
          btnMusicToggle.className = 'px-2.5 py-2 rounded-lg bg-[#090c14]/90 hover:bg-[#111726] border border-emerald-400/40 hover:border-emerald-300 font-pixel text-[10px] text-emerald-200 transition-all cursor-pointer shadow-lg';
        }
      }
      if (btnPreEndAudio) {
        btnPreEndAudio.textContent = playingNow ? '♪ AUDIO: PLAYING' : (errText || '♪ PLAY AUDIO');
      }
      if (btnEndScreenAudio) {
        btnEndScreenAudio.textContent = playingNow ? '♪ OST: PLAYING' : (errText || '♪ PLAY OST');
      }
    }

    function play() {
      userMuted = false;
      pendingAutoPlay = false;
      if (!isReady || !player) return;
      try {
        player.unMute();
        player.setVolume(desiredTargetVol);
        player.playVideo();
      } catch {}
      updateButtons();
    }

    function pause() {
      userMuted = true;
      pendingAutoPlay = false;
      clearVolFade();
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

    function switchTrack(videoId, { loop = true, startVol = 80, fadeToVol = null, fadeMs = 1800, onEnded = null } = {}) {
      currentVideoId = videoId;
      shouldLoop = loop;
      onTrackEndedCb = onEnded;
      trackConfirmedPlaying = false;
      userMuted = false;
      pendingAutoPlay = false;
      desiredTargetVol = fadeToVol !== null ? fadeToVol : startVol;
      desiredFadeMs = fadeToVol !== null ? fadeMs : 0;
      clearVolFade();
      if (isReady && player) {
        try {
          player.unMute();
          player.setVolume(startVol);
          player.loadVideoById({ videoId, startSeconds: 0 });
          player.playVideo();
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
      if (btnPreEndAudio) btnPreEndAudio.addEventListener('click', toggle);
      if (btnEndScreenAudio) btnEndScreenAudio.addEventListener('click', toggle);

      window.onYouTubeIframeAPIReady = () => {
        if (!window.YT || !window.YT.Player) return;
        player = new window.YT.Player('ytMusicMount', {
          width: '200',
          height: '200',
          videoId: currentVideoId,
          playerVars: {
            autoplay: 1,
            controls: 0,
            enablejsapi: 1,
            start: DATA.GAMEPLAY_OST_START || 0,
            playsinline: 1,
            rel: 0,
            modestbranding: 1,
            origin: window.location.origin
          },
          events: {
            onReady: () => {
              isReady = true;
              try {
                player.unMute();
                player.setVolume(desiredTargetVol);
              } catch {}
              if (!userMuted) {
                try {
                  player.loadVideoById({ videoId: currentVideoId, startSeconds: currentVideoId === DATA.GAMEPLAY_OST_ID ? (DATA.GAMEPLAY_OST_START || 0) : 0 });
                  player.playVideo();
                } catch {}
              }
            },
            onStateChange: (ev) => {
              if (ev.data === window.YT.PlayerState.PLAYING) {
                isPlaying = true;
                pendingAutoPlay = false;
                try {
                  player.unMute();
                  const vid = player.getVideoData && player.getVideoData().video_id;
                  if (!vid || vid === currentVideoId) {
                    if (!trackConfirmedPlaying && desiredFadeMs > 0) {
                      fadeVolumeTo(desiredTargetVol, desiredFadeMs);
                    } else if (!trackConfirmedPlaying) {
                      player.setVolume(desiredTargetVol);
                    }
                    trackConfirmedPlaying = true;
                  }
                } catch {
                  trackConfirmedPlaying = true;
                }
                updateButtons();
              } else if (ev.data === window.YT.PlayerState.CUED && !userMuted) {
                try {
                  player.unMute();
                  player.playVideo();
                } catch {}
              } else if (ev.data === window.YT.PlayerState.ENDED) {
                if (shouldLoop && !userMuted && player) {
                  try {
                    player.seekTo(0, true);
                    player.playVideo();
                  } catch {}
                } else {
                  isPlaying = false;
                  updateButtons();
                  const cb = onTrackEndedCb;
                  onTrackEndedCb = null;
                  if (cb) cb();
                }
              } else if (ev.data === window.YT.PlayerState.PAUSED) {
                isPlaying = false;
                updateButtons();
              }
            },
            onError: (ev) => {
              console.warn('[Level4Music] YouTube embed error:', ev.data, 'for video:', currentVideoId);
              isPlaying = false;
              updateButtons(`♪ YT ERR ${ev.data}`);
            }
          }
        });
      };

      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(tag);
      updateButtons();
    }

    return { init, play, pause, toggle, switchTrack, fadeVolumeTo, getCurrentTime };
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
    soulDialogueIndex: 0,
    correctCount: 0,
    wrongCount: 0,
    pushProgress: 0,
    pushStepGain: 12,
    pushDecayPerFrame: 0.20,
    thanosBeamOn: false,
    visionBlastStrength: 0,
    visionBlastPulseTimer: 0,
    visionCrackLevel: 0,
    // Movie explosion knockback + blackout sequence
    explosionTick: 0,
    explosionFlash: 0,
    blackoutAlpha: 0,
    // Visible Time Stone Reassembly QTE
    rewindTarget: 12,
    rewindClicks: 0,
    rewindProgress: 0,
    // Snap & Soul World & Pre-End Black Screen
    snapFlash: 0,
    inSoulWorld: false,
    preEndStartMs: 0,
    preEndActiveCue: -1,
    preEndTransitioning: false,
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
    speed: 4.8,
    jumpForce: -11.5,
    onGround: true,
    facing: -1 // Comes from the RIGHT side facing LEFT!
  };

  const wanda = {
    x: WANDA_X,
    y: R.GROUND_Y,
    pose: 'idle', // 'idle' | 'dualBeam' | 'overload' | 'knockedDown' | 'pushed'
    knockOffsetX: 0,
    knockLiftY: 0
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
      WARP_IN: 'FINAL LEVEL: WAKANDA — ARRIVING ON THE RIDGE VIA SPACE STONE...',
      INTRO_DIALOGUE: 'FINAL LEVEL: WAKANDA — WANDA STANDS BETWEEN YOU AND VISION',
      EXPLORE_WAKANDA: 'MARCH LEFT [A / ←] THROUGH THE FOREST TOWARD WANDA & VISION',
      QTE_PUSH: `QTE STEP ${state.wandaQIndex + 1} OF 3 — PUSH LEFT THROUGH WANDA'S BEAM!`,
      WANDA_QUIZ: `WANDA'S TRIAL ${state.wandaQIndex + 1} OF 3 — WRONG = STRONG BLAST ON VISION`,
      EXPLOSION_BLACKOUT: 'MIND STONE SHATTERED — SHOCKWAVE!',
      WANDA_SHATTER_DIALOGUE: 'WANDA KNOCKED BACK — "YOU COULD NEVER."',
      THANOS_TIME_DIALOGUE: 'NOW IS NO TIME AT ALL — IGNITE THE TIME STONE!',
      QTE_REWIND: 'TIME STONE QTE — BRING VISION BACK TOGETHER!',
      MIND_CLAIMED_DIALOGUE: 'ALL SIX INFINITY STONES ASSEMBLED!',
      SNAP_READY: 'ALL SIX STONES READY — SNAP YOUR FINGERS!',
      SNAPPING: 'I AM INEVITABLE...',
      SOUL_WORLD_DIALOGUE: 'SOUL WORLD — "WHAT DID IT COST?"',
      SOUL_WORLD_FINISH: 'I AM INEVITABLE — PRESS FINISH',
      DOOM_END_SCREEN: 'DOOM WILL RETURN...'
    };
    objectiveText.textContent = objectives[state.phase] || 'FINAL LEVEL: WAKANDA';
  }

  const DIALOGUE_THEMES = {
    thanos: { card: 'pixel-box-thanos', badge: 'bg-purple-500/25 border-purple-400/70 text-purple-200', btn: 'bg-purple-400 text-[#020306]' },
    wanda: { card: 'pixel-box-aether', badge: 'bg-rose-500/25 border-rose-400/70 text-rose-200', btn: 'bg-rose-400 text-[#020306]' },
    vision: { card: 'pixel-box-strange', badge: 'bg-yellow-500/25 border-yellow-400/60 text-yellow-200', btn: 'bg-yellow-400 text-[#020306]' },
    time: { card: 'pixel-box-time', badge: 'bg-emerald-500/25 border-emerald-400/70 text-emerald-200', btn: 'bg-emerald-400 text-[#020306]' },
    soul: { card: 'pixel-box-strange', badge: 'bg-amber-500/25 border-amber-400/70 text-amber-200', btn: 'bg-amber-400 text-[#020306]' }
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
    if (finishBanner) finishBanner.classList.add('hidden');
    dialogueOverlay.classList.remove('hidden');
  }

  function hideDialogue() {
    dialogueOverlay.classList.add('hidden');
    activeDialogueHandler = null;
    if (!['QTE_PUSH', 'QTE_REWIND', 'SNAP_READY', 'SOUL_WORLD_FINISH', 'EXPLOSION_BLACKOUT'].includes(state.phase)) {
      dockIdleHint.classList.remove('hidden');
    }
  }

  // --------------------------------------------------------------------------
  // 1. RIGHT-SIDE SPACE STONE WARP-IN -> INTRO -> MARCH LEFT TO WANDA
  // --------------------------------------------------------------------------
  function startWarpIn() {
    state.phase = 'WARP_IN';
    state.spawnProgress = 0.001;
    state.inSoulWorld = false;
    state.explosionFlash = 0;
    state.blackoutAlpha = 0;
    state.snapFlash = 0;
    thanos.x = SPAWN_PORTAL_X;
    thanos.y = R.GROUND_Y;
    thanos.facing = -1;
    state.cameraX = clampCamera(SPAWN_PORTAL_X - R.getViewW() * 0.72);
    state.cameraTargetX = state.cameraX;
    state.thanosPose = 'idle';
    wanda.pose = 'idle';
    wanda.knockOffsetX = 0;
    wanda.knockLiftY = 0;
    vision.pose = 'kneeling';
    state.thanosBeamOn = false;
    state.visionBlastStrength = 0;
    state.visionCrackLevel = 0;
    hideDialogue();
    spawnBurst(SPAWN_PORTAL_X, R.GROUND_Y - 68, ['#38bdf8', '#bae6fd', '#0284c7', '#ffffff'], 34, 1.2, 0.0);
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
      state.visionBlastStrength = 0.42;
      updateHUD();
      return;
    }

    if (entry.cameraTarget === 'vision') {
      state.cameraTargetX = clampCamera(vision.x - R.getViewW() * 0.25);
    } else if (entry.cameraTarget === 'wanda') {
      state.cameraTargetX = clampCamera(wanda.x - R.getViewW() * 0.35);
      wanda.pose = 'dualBeam';
    } else {
      state.cameraTargetX = clampCamera(thanos.x - R.getViewW() * 0.72);
    }

    showDialogue(entry, () => {
      state.introIndex++;
      showNextIntroLine();
    });
  }

  // --------------------------------------------------------------------------
  // 2. CONTINUOUS PUSH-LEFT QTE & WANDA QUIZ LOOP (3 ROUNDS)
  // --------------------------------------------------------------------------
  function startPushForwardQte() {
    state.phase = 'QTE_PUSH';
    state.pushProgress = 0;
    state.pushStepGain = state.wrongCount > 0 ? 10 : 12.5;
    state.pushDecayPerFrame = 0.20 + state.wandaQIndex * 0.05;

    wanda.pose = 'dualBeam';
    state.thanosBeamOn = true;
    state.visionBlastStrength = 0.52 + state.wandaQIndex * 0.12;
    state.thanosPose = 'pushForward';
    thanos.vx = 0;
    thanos.facing = -1;
    thanos.x = PUSH_CHECKPOINTS[state.wandaQIndex];
    state.cameraTargetX = clampCamera((vision.x + thanos.x) * 0.5 - R.getViewW() * 0.5);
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
      if (i === selectedIdx) {
        b.className = isCorrect
          ? 'w-full text-left px-3.5 py-2.5 rounded-lg bg-emerald-500/25 border border-emerald-400 font-pixel text-xs text-emerald-200 flex items-center gap-2.5'
          : 'w-full text-left px-3.5 py-2.5 rounded-lg bg-rose-500/30 border border-rose-400 font-pixel text-xs text-rose-200 flex items-center gap-2.5';
      }
    });

    if (isCorrect) {
      AUDIO.correct();
      state.correctCount++;
      state.visionBlastStrength = 0.85;
      state.visionBlastPulseTimer = 42;
      state.visionCrackLevel = Math.min(0.88, state.visionCrackLevel + 0.14);
      state.shakeTimer = 6;
      spawnBurst(vision.x + 6, R.GROUND_Y - 82, ['#fda4af', '#facc15', '#ffffff'], 16, 1.0, 0.05);
      quizFeedbackText.textContent = `LIGHT BLAST ON VISION — ${q.onCorrectFeedback}`;
    } else {
      AUDIO.wrong();
      AUDIO.mindBeam();
      state.wrongCount++;
      state.visionBlastStrength = 1.95;
      state.visionBlastPulseTimer = 60;
      state.visionCrackLevel = Math.min(0.95, state.visionCrackLevel + 0.30);
      state.shakeTimer = 22;
      spawnBurst(vision.x + 6, R.GROUND_Y - 82, ['#ff2d55', '#e11d48', '#facc15', '#ffffff'], 48, 1.8, 0.05);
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
        startMovieExplosionBlackout();
      };
    }
  }

  // --------------------------------------------------------------------------
  // 3. MIND STONE EXPLOSION KNOCKS WANDA OFF + PITCH-BLACK MOVIE BLACKOUT!
  // --------------------------------------------------------------------------
  function startMovieExplosionBlackout() {
    state.phase = 'EXPLOSION_BLACKOUT';
    state.explosionTick = 0;
    state.explosionFlash = 1.0;
    state.blackoutAlpha = 0;
    state.thanosBeamOn = false;
    state.visionBlastStrength = 0;
    state.visionCrackLevel = 1;
    state.thanosPose = 'idle';
    vision.pose = 'shattered';
    wanda.pose = 'knockedDown';
    wanda.knockOffsetX = 0;
    wanda.knockLiftY = 0;
    state.shakeTimer = 36;
    dockIdleHint.classList.add('hidden');
    AUDIO.eldritchBlast();
    spawnBurst(vision.x, R.GROUND_Y - 72, ['#facc15', '#fef08a', '#ff2d55', '#ffffff'], 85, 2.2, 0.04);
    state.cameraTargetX = clampCamera((vision.x + thanos.x) * 0.5 - R.getViewW() * 0.48);
    updateHUD();
  }

  function showWandaAfterBlackout() {
    state.phase = 'WANDA_SHATTER_DIALOGUE';
    state.blackoutAlpha = 0;
    state.explosionFlash = 0;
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

  // --------------------------------------------------------------------------
  // 4. VISIBLE TIME STONE REWIND QTE -> VISION VISIBLY REASSEMBLES!
  // --------------------------------------------------------------------------
  function startTimeStoneRewindQte() {
    state.phase = 'QTE_REWIND';
    state.rewindTarget = 12;
    state.rewindClicks = 0;
    state.rewindProgress = 0.05;
    state.thanosPose = 'channelTime';
    AUDIO.timeRewind();

    qteCard.className = 'pixel-box-time rounded-xl px-4 py-3 sm:px-5 sm:py-3.5';
    qteLabel.className = 'font-pixel text-[11px] sm:text-xs text-emerald-200 font-bold';
    qteLabel.textContent = 'TIME STONE QTE: BRING VISION BACK TOGETHER!';
    qteCounterText.textContent = `0 / ${state.rewindTarget}`;
    qteProgressBar.style.width = '0%';
    qteProgressBar.className = 'h-full bg-gradient-to-r from-emerald-600 via-emerald-400 to-yellow-200 transition-all duration-75';
    qteHintText.textContent = 'Rapidly CLICK, mash [SPACE / E], or hold ArUco #1 to visibly rebuild Vision!';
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
      spawnBurst(thanos.x - 34, R.GROUND_Y - 82, ['#ff2d55', '#60a5fa', '#ffffff'], 9, 1.1, 0.05);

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
      spawnBurst(vision.x, R.GROUND_Y - 62, ['#10b981', '#a7f3d0', '#facc15'], 14, 1.2, 0.0);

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
    vision.pose = 'drained';
    state.rewindProgress = 0;
    state.stones.mind = true;
    state.thanosPose = 'sixStoneSurge';
    thanos.x = VISION_X + 115;
    state.shakeTimer = 26;
    AUDIO.stoneGet();
    spawnBurst(thanos.x - 28, R.GROUND_Y - 104, ['#c084fc', '#38bdf8', '#ff3b5c', '#f59e0b', '#10b981', '#facc15'], 74, 1.7, 0.02);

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
    spawnBurst(thanos.x - 28, R.GROUND_Y - 104, ['#ffffff', '#facc15', '#c084fc', '#38bdf8', '#ff3b5c', '#10b981'], 85, 2.0, 0.0);
    updateHUD();
  }

  // --------------------------------------------------------------------------
  // 5. POST-SNAP ORANGE SOUL WORLD (Crying Thanos & Young Gamora -> FINISH!)
  // --------------------------------------------------------------------------
  function enterSoulWorldDialogue() {
    state.inSoulWorld = true;
    state.phase = 'SOUL_WORLD_DIALOGUE';
    state.soulDialogueIndex = 0;
    QUEST.completeStage4({ stones: state.stones });
    updateHUD();
    showNextSoulWorldLine();
  }

  function showNextSoulWorldLine() {
    const entry = DATA.SOUL_WORLD_DIALOGUES[state.soulDialogueIndex];
    if (!entry) {
      hideDialogue();
      state.phase = 'SOUL_WORLD_FINISH';
      dockIdleHint.classList.add('hidden');
      if (finishBanner) finishBanner.classList.remove('hidden');
      updateHUD();
      return;
    }

    showDialogue(entry, () => {
      state.soulDialogueIndex++;
      showNextSoulWorldLine();
    });
  }

  // --------------------------------------------------------------------------
  // 6. PRE-END BLACK SCREEN (Synced to DoLkId7424E) -> SMOOTH CROSSFADE TO DOOM!
  // --------------------------------------------------------------------------
  function clearTypewriterTimers() {
    typewriterTimers.forEach((id) => clearTimeout(id));
    typewriterTimers = [];
  }

  function showPreEndCue(idx) {
    const cue = DATA.PRE_END_CUES[idx];
    if (!cue) return;
    state.preEndActiveCue = idx;

    // Gentle fade-out -> swap text -> smooth fade-in!
    preEndQuoteWrap.classList.remove('opacity-100', 'translate-y-0');
    preEndQuoteWrap.classList.add('opacity-0', 'translate-y-3');

    typewriterTimers.push(setTimeout(() => {
      if (state.phase !== 'PRE_END_BLACK_SCREEN' || state.preEndTransitioning) return;
      preEndSpeaker.textContent = cue.speaker;
      if (cue.speaker === 'GAMORA') {
        preEndSpeaker.className = 'font-pixel text-[11px] sm:text-xs tracking-[0.35em] text-rose-300/80 mb-5 uppercase';
        preEndQuoteText.className = 'font-pixel italic text-base sm:text-2xl md:text-3xl text-rose-100/90 leading-relaxed tracking-wide';
      } else {
        preEndSpeaker.className = 'font-pixel text-[11px] sm:text-xs tracking-[0.35em] text-[#f7d58b]/80 mb-5 uppercase';
        preEndQuoteText.className = 'font-pixel text-base sm:text-2xl md:text-3xl text-white/95 leading-relaxed tracking-wide';
      }
      preEndQuoteText.textContent = cue.text;
      requestAnimationFrame(() => {
        preEndQuoteWrap.classList.remove('opacity-0', 'translate-y-3');
        preEndQuoteWrap.classList.add('opacity-100', 'translate-y-0');
      });
    }, 240));
  }

  function enterPreEndBlackScreen() {
    if (state.phase === 'PRE_END_BLACK_SCREEN' || state.phase === 'DOOM_END_SCREEN') return;
    clearTypewriterTimers();
    state.phase = 'PRE_END_BLACK_SCREEN';
    state.preEndStartMs = performance.now();
    state.preEndActiveCue = -1;
    state.preEndTransitioning = false;
    updateHUD();

    if (finishBanner) finishBanner.classList.add('hidden');
    if (victoryOverlay) victoryOverlay.classList.add('hidden');

    preEndQuoteText.textContent = '';
    preEndQuoteWrap.classList.remove('opacity-100', 'translate-y-0');
    preEndQuoteWrap.classList.add('opacity-0', 'translate-y-3');
    preEndBlackScreen.classList.remove('hidden', 'opacity-100');
    preEndBlackScreen.classList.add('opacity-0');

    // Smooth 1.5s fade to pure pitch-black!
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        preEndBlackScreen.classList.remove('opacity-0');
        preEndBlackScreen.classList.add('opacity-100');
      });
    });

    // Switch immediately to DoLkId7424E ("This universe is finite...") — plays once!
    Level4Music.switchTrack(DATA.PRE_END_VIDEO_ID, {
      loop: false,
      startVol: 25,
      fadeToVol: 88,
      fadeMs: 1200,
      onEnded: () => smoothTransitionToDoomEndScreen()
    });
  }

  // Ultra-smooth 2.4s crossfade + gentle Ken Burns zoom + audio fade-in to Doom End Screen!
  function smoothTransitionToDoomEndScreen() {
    if (state.preEndTransitioning || state.phase === 'DOOM_END_SCREEN') return;
    state.preEndTransitioning = true;
    clearTypewriterTimers();

    // Step 1: Softly dissolve the last Thanos quote & immediately start loading Doomsday OST smoothly!
    preEndQuoteWrap.classList.remove('opacity-100', 'translate-y-0');
    preEndQuoteWrap.classList.add('opacity-0', '-translate-y-2');
    if (btnSkipPreEnd) btnSkipPreEnd.classList.add('opacity-0', 'pointer-events-none');

    // Switch synchronously (preserves user gesture if SKIP clicked!) starting softly at vol 18 -> 84!
    Level4Music.switchTrack(DATA.END_SCREEN_OST_ID, {
      loop: true,
      startVol: 18,
      fadeToVol: 84,
      fadeMs: 2400
    });

    // Step 2: Mount Doom End Screen transparently & slowly glide into Iron Man HUD!
    typewriterTimers.push(setTimeout(() => {
      state.phase = 'DOOM_END_SCREEN';
      updateHUD();

      doomLine1.innerHTML = '';
      doomLine2.innerHTML = '';
      doomReplayBar.classList.add('opacity-0', 'pointer-events-none');
      if (doomBgImg) {
        doomBgImg.classList.remove('scale-100');
        doomBgImg.classList.add('scale-110');
      }

      doomEndScreen.classList.remove('hidden', 'opacity-100');
      doomEndScreen.classList.add('opacity-0');

      // Trigger silky 2.4s opacity crossfade + 9s slow zoom-out reveal!
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          doomEndScreen.classList.remove('opacity-0');
          doomEndScreen.classList.add('opacity-100');
          if (doomBgImg) {
            doomBgImg.classList.remove('scale-110');
            doomBgImg.classList.add('scale-100');
          }
        });
      });

      // Cleanly hide the pitch-black pre-end screen after crossfade finishes
      typewriterTimers.push(setTimeout(() => {
        preEndBlackScreen.classList.add('hidden');
        preEndBlackScreen.classList.remove('opacity-100');
        preEndBlackScreen.classList.add('opacity-0');
      }, 2600));

      // Step 3: Begin chilling Doom typewriter once Iron Man HUD has glided into view!
      const text1 = 'DOOM WILL RETURN in ....';
      const text2 = 'avengers will not';

      let t = 2200;
      for (let i = 1; i <= text1.length; i++) {
        const slice = text1.slice(0, i);
        typewriterTimers.push(setTimeout(() => {
          doomLine1.innerHTML = `${slice}<span class="doom-cursor"></span>`;
        }, t));
        t += (text1[i - 1] === '.' ? 260 : 95);
      }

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

      t += 1400;
      typewriterTimers.push(setTimeout(() => {
        doomReplayBar.classList.remove('opacity-0', 'pointer-events-none');
      }, t));
    }, 1050));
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
      } else if (['INTRO_DIALOGUE', 'WANDA_SHATTER_DIALOGUE', 'THANOS_TIME_DIALOGUE', 'MIND_CLAIMED_DIALOGUE', 'SOUL_WORLD_DIALOGUE'].includes(state.phase)) {
        if (marker.id === 1 && ARUCO.canTriggerAction()) dialogueContinueBtn.click();
      } else if (['QTE_PUSH', 'QTE_REWIND'].includes(state.phase)) {
        if (marker.id === 1 && tick % 7 === 0) handleQteMash();
      } else if (state.phase === 'SNAP_READY') {
        if (marker.id === 1 && ARUCO.canTriggerAction()) triggerTheSnap();
      } else if (state.phase === 'SOUL_WORLD_FINISH') {
        if (marker.id === 1 && ARUCO.canTriggerAction()) enterPreEndBlackScreen();
      }
    }

    if (state.shakeTimer > 0) state.shakeTimer--;

    // Live audio-synced dialogue cues during the pitch-black pre-end screen!
    if (state.phase === 'PRE_END_BLACK_SCREEN') {
      if (!state.preEndTransitioning) {
        const ytTime = Level4Music.getCurrentTime();
        const wallTime = (performance.now() - state.preEndStartMs) / 1000;
        const curSec = (ytTime > 0.05 && ytTime <= wallTime + 4) ? ytTime : wallTime;

        let targetCue = -1;
        for (let i = 0; i < DATA.PRE_END_CUES.length; i++) {
          if (curSec >= DATA.PRE_END_CUES[i].t) targetCue = i;
        }
        if (targetCue !== state.preEndActiveCue && targetCue >= 0) {
          showPreEndCue(targetCue);
        }
        if (curSec >= DATA.PRE_END_DURATION_SEC) {
          smoothTransitionToDoomEndScreen();
        }
      }
      return;
    }

    if (state.visionBlastPulseTimer > 0) {
      state.visionBlastPulseTimer--;
      if (state.visionBlastPulseTimer === 0 && (state.phase === 'WANDA_QUIZ' || state.phase === 'QTE_PUSH')) {
        state.visionBlastStrength = 0.55;
      }
    }

    if (state.phase === 'WARP_IN') {
      state.spawnProgress = Math.min(1, state.spawnProgress + 0.015);
      if (state.spawnProgress > 0.35 && state.spawnProgress < 0.85) {
        thanos.x += (SPAWN_PORTAL_X - 80 - thanos.x) * 0.08;
      }
      if (state.spawnProgress >= 1) startIntroDialogue();
      return;
    }

    // Movie Shockwave Explosion -> Knocks Wanda back off her feet -> Pitch-Black Blackout -> Fade Back In!
    if (state.phase === 'EXPLOSION_BLACKOUT') {
      state.explosionTick++;
      state.cameraX += (state.cameraTargetX - state.cameraX) * 0.10;

      // Phase A (ticks 0..38): Shockwave blasts Wanda flying backward across the clearing!
      if (state.explosionTick <= 38) {
        const p = state.explosionTick / 38;
        wanda.knockOffsetX = 145 * (1 - Math.pow(1 - p, 2));
        wanda.knockLiftY = Math.sin(p * Math.PI) * 58;
        state.explosionFlash = Math.max(0, 1 - p * 1.4);
      }
      // Phase B (ticks 32..64): Screen cuts/fades straight to PITCH-BLACK like the movie!
      if (state.explosionTick >= 32 && state.explosionTick < 62) {
        state.blackoutAlpha = Math.min(1, (state.explosionTick - 32) / 14);
      }
      // Phase C (ticks 62..130): Hold dramatic pitch-black silence (~1.1s)!
      else if (state.explosionTick >= 62 && state.explosionTick < 130) {
        state.blackoutAlpha = 1;
        wanda.knockOffsetX = 145;
        wanda.knockLiftY = 0;
      }
      // Phase D (ticks 130..168): Slowly fade back in onto the smoking forest clearing!
      else if (state.explosionTick >= 130 && state.explosionTick < 168) {
        state.blackoutAlpha = Math.max(0, 1 - (state.explosionTick - 130) / 38);
      }
      else if (state.explosionTick >= 168) {
        showWandaAfterBlackout();
      }
      return;
    }

    if (state.phase === 'QTE_PUSH') {
      state.cameraTargetX = clampCamera((vision.x + thanos.x) * 0.5 - R.getViewW() * 0.5);
      state.cameraX += (state.cameraTargetX - state.cameraX) * 0.09;

      if (state.pushProgress > 0) {
        state.pushProgress = Math.max(0, state.pushProgress - state.pushDecayPerFrame);
        const startX = PUSH_CHECKPOINTS[state.wandaQIndex];
        const endX = PUSH_CHECKPOINTS[state.wandaQIndex + 1];
        thanos.x = startX + (endX - startX) * (state.pushProgress / 100);
        const pct = Math.round(state.pushProgress);
        qteCounterText.textContent = `${pct}%`;
        qteProgressBar.style.width = `${pct}%`;
      }

      if (tick % 6 === 0) {
        spawnBurst(thanos.x - 34, R.GROUND_Y - 82, ['#ff2d55', '#60a5fa'], 2, 0.85, 0.06);
        spawnBurst(vision.x + 6, R.GROUND_Y - 82, ['#ff2d55', '#facc15'], 2, 0.75, 0.05);
      }
      return;
    }

    if (state.phase === 'WANDA_QUIZ') {
      state.cameraTargetX = clampCamera((vision.x + thanos.x) * 0.5 - R.getViewW() * 0.5);
      state.cameraX += (state.cameraTargetX - state.cameraX) * 0.09;
      if (tick % 7 === 0) {
        spawnBurst(vision.x + 6, R.GROUND_Y - 82, ['#ff2d55', '#facc15'], 2, 0.75, 0.05);
      }
      return;
    }

    if (state.phase === 'QTE_REWIND') {
      state.cameraX += (state.cameraTargetX - state.cameraX) * 0.09;
      if (tick % 5 === 0) {
        spawnBurst(vision.x, R.GROUND_Y - 62, ['#10b981', '#a7f3d0'], 2, 0.8, 0.0);
      }
      return;
    }

    if (state.phase === 'SNAPPING') {
      state.snapFlash = Math.min(1.25, state.snapFlash + 0.032);
      if (state.snapFlash >= 1.2) {
        enterSoulWorldDialogue();
      }
      return;
    }

    if (state.inSoulWorld && state.snapFlash > 0) {
      state.snapFlash = Math.max(0, state.snapFlash - 0.025);
    }

    if (['INTRO_DIALOGUE', 'WANDA_SHATTER_DIALOGUE', 'THANOS_TIME_DIALOGUE', 'MIND_CLAIMED_DIALOGUE', 'SNAP_READY', 'SOUL_WORLD_DIALOGUE', 'SOUL_WORLD_FINISH'].includes(state.phase)) {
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

      thanos.x = Math.max(ENGAGE_X - 10, Math.min(R.WORLD_W - 60, thanos.x + thanos.vx));
      thanos.vy += GRAVITY;
      thanos.y += thanos.vy;
      if (thanos.y >= R.GROUND_Y) {
        thanos.y = R.GROUND_Y;
        thanos.vy = 0;
        thanos.onGround = true;
      }

      const desiredCam = clampCamera(thanos.x - R.getViewW() * 0.62);
      state.cameraX += (desiredCam - state.cameraX) * 0.14;

      if (thanos.x <= ENGAGE_X) {
        startPushForwardQte();
      }
    }
  }

  function render() {
    const shakeX = state.shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 9) : 0;
    const shakeY = state.shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 7) : 0;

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
      explosionFlash: state.explosionFlash,
      blackoutAlpha: state.blackoutAlpha,
      snapFlash: state.snapFlash,
      inSoulWorld: state.inSoulWorld,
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
    state.soulDialogueIndex = 0;
    state.correctCount = 0;
    state.wrongCount = 0;
    state.pushProgress = 0;
    state.thanosBeamOn = false;
    state.visionBlastStrength = 0;
    state.visionBlastPulseTimer = 0;
    state.visionCrackLevel = 0;
    state.explosionTick = 0;
    state.explosionFlash = 0;
    state.blackoutAlpha = 0;
    state.rewindClicks = 0;
    state.rewindProgress = 0;
    state.snapFlash = 0;
    state.inSoulWorld = false;
    state.thanosPose = 'idle';
    state.shakeTimer = 0;
    state.particles = [];
    state.stones = loadInitialStones();
    wanda.pose = 'idle';
    wanda.knockOffsetX = 0;
    wanda.knockLiftY = 0;
    vision.pose = 'kneeling';

    quizModal.classList.add('hidden');
    qteBanner.classList.add('hidden');
    snapBanner.classList.add('hidden');
    if (finishBanner) finishBanner.classList.add('hidden');
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    if (preEndBlackScreen) {
      preEndBlackScreen.classList.add('hidden', 'opacity-0');
      preEndBlackScreen.classList.remove('opacity-100');
    }
    if (btnSkipPreEnd) btnSkipPreEnd.classList.remove('opacity-0', 'pointer-events-none');
    doomEndScreen.classList.add('hidden', 'opacity-0');
    doomEndScreen.classList.remove('opacity-100');
    state.preEndActiveCue = -1;
    state.preEndTransitioning = false;

    Level4Music.switchTrack(DATA.GAMEPLAY_OST_ID, { loop: true, startVol: 72 });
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

    if (['INTRO_DIALOGUE', 'WANDA_SHATTER_DIALOGUE', 'THANOS_TIME_DIALOGUE', 'MIND_CLAIMED_DIALOGUE', 'SOUL_WORLD_DIALOGUE'].includes(state.phase)) {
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

    if (state.phase === 'SOUL_WORLD_FINISH' && (k === ' ' || k === 'enter')) {
      e.preventDefault();
      enterPreEndBlackScreen();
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
  if (btnFinishGame) btnFinishGame.addEventListener('click', enterPreEndBlackScreen);
  if (btnSkipPreEnd) btnSkipPreEnd.addEventListener('click', smoothTransitionToDoomEndScreen);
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
