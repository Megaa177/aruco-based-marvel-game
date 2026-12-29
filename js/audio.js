/**
 * ============================================================================
 * RETRO INDIE CHIME & COSMIC VFX AUDIO SYNTHESIZER
 * ============================================================================
 */
window.AudioEngine = (() => {
  let ctx = null;
  let muted = false;

  function ensureCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
  }

  function playTone(freq, type = 'triangle', duration = 0.12, gainVal = 0.06, slideTo = null) {
    if (muted) return;
    ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  function playNoise(duration = 0.6, gainVal = 0.08, lowpassFreq = 600) {
    if (muted) return;
    ensureCtx();
    if (!ctx) return;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(lowpassFreq, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainVal, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
    noise.stop(ctx.currentTime + duration);
  }

  return {
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    step() {
      playTone(125, 'triangle', 0.045, 0.028, 88);
    },
    jump() {
      playTone(190, 'triangle', 0.14, 0.05, 420);
    },
    dialogueAdvance() {
      playTone(420, 'sine', 0.07, 0.04, 540);
    },
    openModal() {
      playTone(320, 'sine', 0.15, 0.06, 520);
    },
    correct() {
      playTone(523.25, 'triangle', 0.11, 0.07);
      setTimeout(() => playTone(659.25, 'triangle', 0.11, 0.07), 90);
      setTimeout(() => playTone(783.99, 'triangle', 0.18, 0.08), 180);
    },
    wrong() {
      playTone(210, 'sawtooth', 0.16, 0.06, 130);
      setTimeout(() => playTone(155, 'sawtooth', 0.22, 0.06, 105), 130);
    },
    lokiDefeat() {
      playTone(260, 'sawtooth', 0.25, 0.07, 65);
      setTimeout(() => playNoise(0.35, 0.07, 1400), 80);
    },
    stoneGet() {
      [440, 554.37, 659.25, 880, 1108.73].forEach((n, idx) => {
        setTimeout(() => playTone(n, 'sine', 0.26, 0.075), idx * 75);
      });
    },
    powerStoneBurn() {
      playTone(110, 'sawtooth', 0.9, 0.08, 42);
      playTone(220, 'triangle', 0.7, 0.05, 90);
      playNoise(1.4, 0.11, 950);
    },
    aetherPulse() {
      playTone(185, 'sine', 0.4, 0.06, 260);
      setTimeout(() => playTone(260, 'sine', 0.45, 0.05, 170), 220);
    },
    spaceWarp() {
      playTone(180, 'sine', 0.75, 0.07, 980);
      setTimeout(() => playTone(360, 'triangle', 0.7, 0.06, 1480), 120);
      playNoise(0.95, 0.07, 2200);
    },
    ikonnPose() {
      [330, 440, 554.37, 659.25, 880].forEach((n, idx) => {
        setTimeout(() => playTone(n, 'sawtooth', 0.22, 0.045), idx * 55);
      });
    },
    eldritchBlast() {
      playTone(420, 'sawtooth', 0.45, 0.08, 85);
      setTimeout(() => playTone(160, 'square', 0.35, 0.06, 55), 80);
      playNoise(0.7, 0.11, 1400);
    },
    realityShatter() {
      playTone(140, 'sawtooth', 0.5, 0.08, 620);
      setTimeout(() => playTone(680, 'sine', 0.32, 0.07, 220), 120);
      playNoise(0.55, 0.09, 2600);
    },
    timeRewind() {
      playTone(620, 'sine', 0.25, 0.06, 260);
      setTimeout(() => playTone(260, 'triangle', 0.25, 0.05, 520), 140);
    },
    bubblesPop() {
      [520, 680, 840, 960, 740].forEach((n, idx) => {
        setTimeout(() => playTone(n, 'sine', 0.09, 0.05, n + 140), idx * 55);
      });
    },
    soulEclipse() {
      playTone(95, 'sine', 1.2, 0.09, 55);
      setTimeout(() => playTone(220, 'triangle', 0.9, 0.06, 440), 200);
      playNoise(1.1, 0.08, 700);
    },
    mindBeam() {
      playTone(580, 'sawtooth', 0.55, 0.07, 420);
      playTone(880, 'sine', 0.5, 0.05, 640);
      playNoise(0.55, 0.08, 1900);
    },
    theSnap() {
      // Crisp metallic snap click + massive cosmic white-flash swell!
      playNoise(0.06, 0.22, 4200);
      playTone(1400, 'triangle', 0.05, 0.14, 320);
      setTimeout(() => {
        playTone(110, 'sine', 1.4, 0.1, 45);
        playNoise(1.2, 0.09, 900);
      }, 65);
    }
  };
})();
