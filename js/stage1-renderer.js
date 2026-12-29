/**
 * ============================================================================
 * THE FIRST CONQUER — PIXEL-ART RENDERER (FULL-WIDTH CINEMA VIEWPORT)
 *   - Responsive crisp pixel-art width matching full screen width (no stretching)
 *   - Dark, scorched Asgardian refugee warship lit primarily by fire
 *   - Heavy multi-layered rubble, collapsed girders & debris everywhere
 *   - Sanctuary II silhouetted outside cracked panoramic viewports
 *   - Iconic movie kill: Thanos lifts Loki by the neck & chokes him, then drops him
 *   - Purple Power Stone Fire Wipe -> Pitch-Black Space + Red Light (Aether)
 *   - Blue Space Stone Warp Portal Transition
 * ============================================================================
 */
window.Stage1Renderer = (() => {
  const VIEW_H = 380;
  const WORLD_W = 2050;
  const GROUND_Y = 326;

  let viewW = 960;
  let canvasRef = null;
  let ctx = null;

  // Deep-space starfield (normalized x in [0..1] so it scales across any full-width viewport)
  const STARS = Array.from({ length: 160 }, (_, i) => ({
    nx: ((i * 73 + (i % 7) * 19) % 1000) / 1000,
    y: (i * 37 + (i % 5) * 21) % (VIEW_H - 36),
    size: i % 7 === 0 ? 3 : (i % 3 === 0 ? 2 : 1),
    phase: i * 0.63,
    tint: i % 5 === 0 ? '#93c5fd' : (i % 6 === 0 ? '#e9d5ff' : '#e2e8f0')
  }));

  // Severed sparking ceiling wires
  const CEILING_SPARKS = Array.from({ length: 18 }, (_, i) => ({
    worldX: 80 + i * 110 + ((i % 3) * 14),
    cordLen: 22 + ((i * 23) % 38),
    phase: i * 1.15
  }));

  // Heavy Rubble Piles & Collapsed Wreckage scattered all across the ship floor
  const RUBBLE_PILES = [
    { worldX: 65,   w: 96,  h: 34, hasBeam: true,  dir: 1,  hasGold: true },
    { worldX: 255,  w: 124, h: 46, hasBeam: true,  dir: -1, hasGold: false },
    { worldX: 435,  w: 88,  h: 30, hasBeam: false, dir: 1,  hasGold: true },
    { worldX: 560,  w: 138, h: 52, hasBeam: true,  dir: 1,  hasGold: true },
    { worldX: 775,  w: 112, h: 40, hasBeam: true,  dir: -1, hasGold: false },
    { worldX: 935,  w: 130, h: 48, hasBeam: true,  dir: 1,  hasGold: true },
    { worldX: 1110, w: 106, h: 38, hasBeam: false, dir: -1, hasGold: false },
    { worldX: 1275, w: 92,  h: 32, hasBeam: true,  dir: 1,  hasGold: true },
    { worldX: 1415, w: 70,  h: 22, hasBeam: false, dir: 1,  hasGold: true },
    { worldX: 1650, w: 126, h: 48, hasBeam: true,  dir: -1, hasGold: true },
    { worldX: 1830, w: 118, h: 44, hasBeam: true,  dir: 1,  hasGold: false }
  ];

  // Small scattered floor rocks, shattered steel plates & torn hull fragments
  const FLOOR_DEBRIS = Array.from({ length: 74 }, (_, i) => ({
    worldX: 30 + ((i * 27 + (i % 5) * 11) % (WORLD_W - 60)),
    w: 8 + ((i * 7) % 16),
    h: 5 + ((i * 5) % 11),
    accent: i % 5 === 0
  }));

  // Background & Foreground Fires ALL AROUND — primary light source of the scene!
  const DECK_FIRES = [
    { worldX: 125,  width: 50, intensity: 1.15, lightR: 195, back: false },
    { worldX: 305,  width: 60, intensity: 1.3,  lightR: 220, back: true },
    { worldX: 490,  width: 66, intensity: 1.35, lightR: 230, back: false },
    { worldX: 665,  width: 54, intensity: 1.18, lightR: 200, back: true },
    { worldX: 845,  width: 64, intensity: 1.3,  lightR: 225, back: false },
    { worldX: 1030, width: 72, intensity: 1.42, lightR: 245, back: true },
    { worldX: 1210, width: 58, intensity: 1.25, lightR: 215, back: false },
    { worldX: 1385, width: 56, intensity: 1.2,  lightR: 215, back: true },
    { worldX: 1660, width: 68, intensity: 1.35, lightR: 235, back: true },
    { worldX: 1815, width: 54, intensity: 1.15, lightR: 205, back: false }
  ];

  // Rising glowing fire embers drifting upward through dark smoke
  const SHIP_EMBERS = Array.from({ length: 140 }, (_, i) => ({
    worldX: 20 + ((i * 41) % (WORLD_W - 40)),
    baseY: GROUND_Y - ((i * 27) % 220),
    speedY: 0.42 + ((i % 5) * 0.16),
    driftPhase: i * 0.55,
    size: i % 4 === 0 ? 3 : 2,
    bright: i % 3 !== 0
  }));

  // Floating purple ash particles lingering in Black Space
  const VOID_ASH = Array.from({ length: 90 }, (_, i) => ({
    nx: ((i * 67) % 1000) / 1000,
    y: (i * 37) % VIEW_H,
    vx: -0.25 - (i % 4) * 0.12,
    vy: -0.18 + ((i % 3) - 1) * 0.1,
    size: i % 5 === 0 ? 3 : 2,
    phase: i * 0.7
  }));

  function resize() {
    if (!canvasRef || !canvasRef.parentElement) return;
    const rect = canvasRef.parentElement.getBoundingClientRect();
    if (rect.width < 20 || rect.height < 20) return;
    const aspect = rect.width / rect.height;
    const nextW = Math.max(640, Math.min(1360, Math.round(VIEW_H * aspect)));
    if (nextW !== viewW || canvasRef.width !== nextW || canvasRef.height !== VIEW_H) {
      viewW = nextW;
      canvasRef.width = viewW;
      canvasRef.height = VIEW_H;
      ctx.imageSmoothingEnabled = false;
    }
  }

  function init(canvas) {
    canvasRef = canvas;
    ctx = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
  }

  function getViewW() {
    return viewW;
  }

  function px(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function getFireIllumination(worldX, tick) {
    let best = 0;
    for (let i = 0; i < DECK_FIRES.length; i++) {
      const f = DECK_FIRES[i];
      const dist = Math.abs(worldX - (f.worldX + f.width * 0.5));
      if (dist < f.lightR) {
        const flicker = 0.85 + 0.15 * Math.sin(tick * 0.22 + i * 1.7);
        const val = (1 - dist / f.lightR) * flicker;
        if (val > best) best = val;
      }
    }
    return best;
  }

  /**
   * --------------------------------------------------------------------------
   * A. SANCTUARY II SILHOUETTE (Outside in deep space)
   * --------------------------------------------------------------------------
   */
  function drawSanctuaryII(x, y, tick) {
    const glow = Math.sin(tick * 0.08) * 0.22 + 0.72;
    px(x - 104, y + 14, 208, 8, '#05070c');
    px(x - 84, y + 6, 168, 12, '#090c14');
    px(x - 54, y - 2, 108, 14, '#0d111d');
    px(x - 102, y + 14, 204, 2, '#1e293b');
    px(x - 22, y - 16, 44, 22, '#080a12');
    px(x - 11, y - 27, 22, 14, '#0d111c');
    px(x - 4, y - 35, 8, 10, '#141a29');
    px(x - 36, y + 22, 72, 9, '#04060a');

    ctx.globalAlpha = glow;
    px(x - 13, y + 10, 26, 4, '#ea580c');
    px(x - 7, y + 11, 14, 2, '#fde047');
    px(x - 62, y + 16, 8, 3, '#7e22ce');
    px(x + 54, y + 16, 8, 3, '#7e22ce');
    ctx.globalAlpha = 1;
  }

  /**
   * --------------------------------------------------------------------------
   * B. DARK FIRELIT WRECKED SHIP INTERIOR + HEAVY RUBBLE
   * --------------------------------------------------------------------------
   */
  function drawRubblePile(pile, camX, tick) {
    const rx = Math.round(pile.worldX - camX);
    if (rx + pile.w < -40 || rx > viewW + 40) return;

    const lit = getFireIllumination(pile.worldX + pile.w * 0.5, tick);
    const baseDark = '#090b11';
    const midDark = '#11141e';
    const edgeLit = lit > 0.35 ? '#432018' : '#181c28';
    const hotRim = lit > 0.5 ? '#9a3412' : '#262026';

    const w = pile.w;
    const h = pile.h;
    px(rx, GROUND_Y - Math.round(h * 0.45), w, Math.round(h * 0.45), baseDark);
    px(rx + Math.round(w * 0.1), GROUND_Y - Math.round(h * 0.78), Math.round(w * 0.78), Math.round(h * 0.78), midDark);
    px(rx + Math.round(w * 0.24), GROUND_Y - h, Math.round(w * 0.44), h, baseDark);

    px(rx + 6, GROUND_Y - Math.round(h * 0.55), 22, 12, edgeLit);
    px(rx + 6, GROUND_Y - Math.round(h * 0.55), 22, 2, hotRim);
    px(rx + Math.round(w * 0.36), GROUND_Y - Math.round(h * 0.88), 26, 14, edgeLit);
    px(rx + Math.round(w * 0.36), GROUND_Y - Math.round(h * 0.88), 26, 2, hotRim);
    px(rx + Math.round(w * 0.68), GROUND_Y - Math.round(h * 0.6), 20, 12, '#141722');

    if (pile.hasGold) {
      px(rx + Math.round(w * 0.28), GROUND_Y - Math.round(h * 0.34), 18, 4, lit > 0.4 ? '#92622a' : '#4a361a');
    }

    if (pile.hasBeam) {
      const startX = rx + Math.round(w * 0.5);
      const startY = GROUND_Y - Math.round(h * 0.65);
      for (let step = 0; step < 7; step++) {
        const bx = startX + step * 5 * pile.dir;
        const by = startY - step * 5;
        px(bx, by, 7, 5, '#0e111a');
        if (lit > 0.35) px(bx, by, 7, 2, hotRim);
      }
    }
  }

  function drawFireAt(f, camX, tick) {
    const fx = Math.round(f.worldX - camX);
    if (fx + f.width < -30 || fx > viewW + 30) return;

    const baseY = f.back ? GROUND_Y - 12 : GROUND_Y;
    for (let col = 0; col < f.width; col += 5) {
      const wave = Math.sin(tick * 0.24 + col * 0.48 + f.worldX * 0.03) * 11;
      const flameH = Math.max(9, Math.round((22 + wave) * f.intensity));
      px(fx + col, baseY - flameH, 5, flameH, '#c2410c');
      px(fx + col + 1, baseY - Math.round(flameH * 0.72), 4, Math.round(flameH * 0.72), '#f97316');
      px(fx + col + 1, baseY - Math.round(flameH * 0.44), 3, Math.round(flameH * 0.44), '#facc15');
      px(fx + col + 2, baseY - Math.round(flameH * 0.2), 2, Math.round(flameH * 0.2), '#fef9c3');
    }
  }

  function drawShipWorld(camX, tick) {
    // 1. VERY DARK CHARCOAL / NEAR-BLACK HULL BACKDROP
    px(0, 0, viewW, 110, '#040509');
    px(0, 110, viewW, 105, '#070910');
    px(0, 215, viewW, 115, '#0c0c13');

    // 2. Cracked Panoramic Observation Bays into Pitch-Black Space (0.24x parallax)
    const farX = camX * 0.24;
    const bays = [
      { wx: 70,   y: 42, w: 290, h: 150, hasSanctuary: false },
      { wx: 455,  y: 34, w: 350, h: 160, hasSanctuary: true },
      { wx: 905,  y: 42, w: 300, h: 150, hasSanctuary: false },
      { wx: 1300, y: 38, w: 310, h: 154, hasSanctuary: false }
    ];

    bays.forEach((b, bIdx) => {
      const bx = Math.round(b.wx - farX);
      if (bx + b.w < -40 || bx > viewW + 40) return;

      px(bx - 12, b.y - 12, b.w + 24, b.h + 24, '#030407');
      px(bx - 8, b.y - 8, b.w + 16, 4, '#3d2f18');
      px(bx - 8, b.y + b.h + 4, b.w + 16, 4, '#362714');

      px(bx, b.y, b.w, b.h, '#020307');
      px(bx + 24, b.y + 24, b.w - 50, 44, '#0e0f24');
      px(bx + 60, b.y + 38, b.w - 120, 28, '#181433');

      for (let s = 0; s < 18; s++) {
        const sx = bx + 12 + ((s * 43 + bIdx * 29) % (b.w - 24));
        const sy = b.y + 12 + ((s * 29 + bIdx * 17) % (b.h - 24));
        if (Math.sin(tick * 0.06 + s) > -0.25) {
          px(sx, sy, 2, 2, s % 3 === 0 ? '#93c5fd' : '#cbd5e1');
        }
      }

      if (b.hasSanctuary) {
        drawSanctuaryII(bx + b.w * 0.52, b.y + 74, tick);
      }

      px(bx + Math.floor(b.w * 0.3), b.y, 10, b.h, '#080a10');
      const snappedX = bx + Math.floor(b.w * 0.7);
      px(snappedX, b.y, 12, Math.floor(b.h * 0.58), '#080a10');
      px(snappedX - 1, b.y + Math.floor(b.h * 0.58), 14, 5, '#ea580c');
      px(snappedX + 2, b.y + Math.floor(b.h * 0.58) + 1, 8, 3, '#fde047');
    });

    // 3. Collapsed Dark Upper Catwalk & Shadowed Ship Ribs (0.52x parallax)
    const midX = camX * 0.52;
    px(0, 206, viewW, 8, '#090b12');
    for (let rx = -40; rx < viewW + 40; rx += 22) {
      const railX = rx - (midX % 22);
      px(railX, 191, 2, 15, '#121622');
    }
    px(0, 191, viewW, 2, '#161b29');

    for (let wx = -80; wx < WORLD_W + 200; wx += 195) {
      const sx = Math.round(wx - midX);
      if (sx + 160 < 0 || sx > viewW + 40) continue;

      const lit = getFireIllumination(sx + camX, tick);
      px(sx + 14, 16, 42, GROUND_Y - 16, '#0a0d14');
      px(sx + 20, 16, 8, GROUND_Y - 16, lit > 0.35 ? '#261818' : '#111520');
      px(sx + 48, 16, 6, GROUND_Y - 16, '#05060a');

      px(sx + 14, 102, 42, 5, '#3b2d17');
      px(sx + 14, 214, 42, 5, lit > 0.3 ? '#6b471e' : '#3a2b16');
      px(sx + 14, 286, 42, 7, lit > 0.25 ? '#8a5522' : '#402f18');

      for (let step = 0; step < 9; step++) {
        px(sx + 74 + step * 7, 232 + step * 10, 14, 9, '#07090f');
      }
    }

    // 4. Flickering Dark Wrecked Command Bridge on the Right (Loki's Stand around x=1560)
    const bridgeX = Math.round(1330 - camX);
    if (bridgeX < viewW + 80) {
      const by = 64;
      const bw = 700;
      const bh = GROUND_Y - by;

      px(bridgeX, by + 24, bw, bh - 24, '#070910');
      px(bridgeX + 24, by, bw - 24, 34, '#0a0d16');
      px(bridgeX + 20, by + 22, bw - 20, 4, '#47361c');

      for (let wIdx = 0; wIdx < 5; wIdx++) {
        const winX = bridgeX + 44 + wIdx * 112;
        px(winX - 4, by + 44, 86, 102, '#030408');
        px(winX, by + 48, 78, 94, '#05070e');
        px(winX + 8, by + 112, 62, 28, 'rgba(234, 88, 12, 0.14)');
        px(winX, by + 48, 22, 16, '#070910');
        px(winX + 54, by + 124, 24, 18, '#070910');
        px(winX - 6, by + 142, 90, 4, '#4a381d');
      }

      [bridgeX + 125, bridgeX + 355].forEach((pxPos) => {
        px(pxPos, by + 30, 22, bh - 30, '#0c101a');
        px(pxPos + 4, by + 30, 5, bh - 30, '#1a1a26');
        px(pxPos, by + 88, 22, 5, '#4c381c');
        px(pxPos, by + 180, 22, 5, '#6e4920');
      });

      for (let cIdx = 0; cIdx < 3; cIdx++) {
        const cx = bridgeX + 56 + cIdx * 165;
        px(cx, GROUND_Y - 44, 56, 44, '#0c1019');
        px(cx + 6, GROUND_Y - 38, 24, 10, (tick + cIdx * 17) % 44 < 24 ? '#0ea5e9' : '#060a12');
        px(cx + 36, GROUND_Y - 36, 12, 7, (tick + cIdx * 11) % 30 < 15 ? '#ea580c' : '#2e1008');
      }
    }

    // 5. Background Fires burning behind rubble piles
    DECK_FIRES.forEach((f) => {
      if (f.back) drawFireAt(f, camX, tick);
    });

    // 6. HEAVY RUBBLE PILES & SCATTERED FLOOR DEBRIS
    RUBBLE_PILES.forEach((pile) => drawRubblePile(pile, camX, tick));

    FLOOR_DEBRIS.forEach((d) => {
      const dx = Math.round(d.worldX - camX);
      if (dx + d.w < -10 || dx > viewW + 10) return;
      const lit = getFireIllumination(d.worldX, tick);
      const col = lit > 0.45 ? '#361c15' : '#0f121b';
      px(dx, GROUND_Y - d.h, d.w, d.h, col);
      px(dx, GROUND_Y - d.h, d.w, 2, lit > 0.45 ? '#9a3412' : '#1d2230');
      if (d.accent) {
        px(dx + 2, GROUND_Y - d.h + 2, Math.max(3, d.w - 4), 2, lit > 0.35 ? '#92622a' : '#3a2d18');
      }
    });

    // 7. Rolling Pitch-Black Smoke across the top
    for (let sm = 0; sm < 14; sm++) {
      const sx = ((sm * 170 - camX * 0.72 + tick * 0.38) % (viewW + 240)) - 120;
      const sy = 12 + ((sm * 23) % 46) + Math.sin(tick * 0.03 + sm) * 5;
      px(sx, sy, 115, 28, 'rgba(3, 4, 8, 0.72)');
      px(sx + 20, sy - 9, 72, 16, 'rgba(3, 4, 8, 0.6)');
    }

    // 8. Jagged Dark Ceiling Silhouette & Sparking Severed Wires
    for (let wx = 0; wx <= WORLD_W; wx += 32) {
      const sx = Math.round(wx - camX);
      if (sx + 40 < 0 || sx > viewW) continue;
      const jagH = 16 + ((wx * 7) % 20);
      px(sx, 0, 34, jagH, '#020306');
    }

    CEILING_SPARKS.forEach((rig) => {
      const sx = Math.round(rig.worldX - camX);
      if (sx < -24 || sx > viewW + 24) return;
      const sway = Math.round(Math.sin(tick * 0.045 + rig.phase) * 2);
      px(sx, 0, 2, rig.cordLen, '#040508');
      if ((tick + Math.floor(rig.phase * 25)) % 46 < 6) {
        px(sx + sway - 4, rig.cordLen, 10, 3, '#fef08a');
        px(sx + sway, rig.cordLen - 4, 3, 10, '#f97316');
      }
    });

    // 9. Foreground Fires + Rising Glowing Embers
    DECK_FIRES.forEach((f) => {
      if (!f.back) drawFireAt(f, camX, tick);
    });

    SHIP_EMBERS.forEach((em) => {
      const sx = em.worldX - camX + Math.sin(tick * 0.045 + em.driftPhase) * 8;
      if (sx < -10 || sx > viewW + 10) return;
      const travel = (tick * em.speedY + em.baseY) % 250;
      const sy = GROUND_Y - travel;
      px(sx, sy, em.size, em.size, em.bright ? '#fb923c' : '#fde047');
    });

    // 10. Scorched Dark Deck Grating & Foreground Wreckage Silhouette
    px(0, GROUND_Y, viewW, 18, '#0f121b');
    px(0, GROUND_Y, viewW, 3, '#2b3242');
    px(0, GROUND_Y + 4, viewW, 2, '#4a351a');

    for (let wx = 0; wx <= WORLD_W; wx += 64) {
      const sx = Math.round(wx - camX);
      if (sx < -20 || sx > viewW + 20) continue;
      px(sx, GROUND_Y, 2, 16, '#05070c');
      px(sx + 16, GROUND_Y + 8, 28, 4, '#080a10');
    }

    px(0, GROUND_Y + 18, viewW, VIEW_H - (GROUND_Y + 18), '#020306');
    for (let wx = 0; wx <= WORLD_W; wx += 26) {
      const sx = Math.round(wx - camX);
      if (sx + 34 < 0 || sx > viewW) continue;
      const bump = (wx * 13) % 14;
      px(sx, GROUND_Y + 12 - bump, 28, 16 + bump, '#020306');
    }
  }

  /**
   * --------------------------------------------------------------------------
   * B2. DYNAMIC FIRELIGHT & DARKNESS OVERLAY
   * --------------------------------------------------------------------------
   */
  function drawFireLightingOverlay(camX, tick, thanos, loki) {
    const darkGrad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    darkGrad.addColorStop(0, 'rgba(2, 3, 7, 0.72)');
    darkGrad.addColorStop(0.45, 'rgba(2, 3, 7, 0.36)');
    darkGrad.addColorStop(0.82, 'rgba(4, 3, 6, 0.12)');
    darkGrad.addColorStop(1, 'rgba(2, 3, 6, 0.55)');
    ctx.fillStyle = darkGrad;
    ctx.fillRect(0, 0, viewW, VIEW_H);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    DECK_FIRES.forEach((f, idx) => {
      const cx = Math.round(f.worldX + f.width * 0.5 - camX);
      if (cx + f.lightR < 0 || cx - f.lightR > viewW) return;

      const cy = f.back ? GROUND_Y - 22 : GROUND_Y - 14;
      const flicker = 0.88 + 0.12 * Math.sin(tick * 0.21 + idx * 1.9) + 0.06 * Math.cos(tick * 0.37 + idx);
      const r = f.lightR * flicker;

      const g = ctx.createRadialGradient(cx, cy, 6, cx, cy, r);
      g.addColorStop(0, 'rgba(255, 165, 55, 0.34)');
      g.addColorStop(0.32, 'rgba(234, 88, 12, 0.22)');
      g.addColorStop(0.68, 'rgba(154, 42, 12, 0.09)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    });

    // Localized purple glow around Thanos's Power Stone gauntlet
    const tx = Math.round(thanos.x + thanos.facing * 18 - camX);
    const ty = Math.round(thanos.y - 34);
    const tg = ctx.createRadialGradient(tx, ty, 2, tx, ty, 64);
    tg.addColorStop(0, 'rgba(192, 132, 252, 0.28)');
    tg.addColorStop(0.5, 'rgba(147, 51, 234, 0.10)');
    tg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = tg;
    ctx.fillRect(tx - 64, ty - 64, 128, 128);

    // Localized cyan glow around the Tesseract (while standing or dropped on deck)
    if (loki.state !== 'dead') {
      const lx = Math.round((loki.state === 'choked' ? loki.x - 4 : loki.x - 20) - camX);
      const ly = Math.round(loki.state === 'choked' ? GROUND_Y - 6 : loki.y - 40);
      if (lx > -110 && lx < viewW + 110) {
        const lg = ctx.createRadialGradient(lx, ly, 4, lx, ly, 95);
        lg.addColorStop(0, 'rgba(56, 189, 248, 0.34)');
        lg.addColorStop(0.45, 'rgba(14, 165, 233, 0.12)');
        lg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = lg;
        ctx.fillRect(lx - 95, ly - 95, 190, 190);
      }
    }

    ctx.restore();
  }

  /**
   * --------------------------------------------------------------------------
   * C. BLACK SPACE VOID
   * --------------------------------------------------------------------------
   */
  function drawBlackSpaceVoid(camX, tick, aetherX, showAether, aetherClaimed) {
    px(0, 0, viewW, VIEW_H, '#020306');

    const glowAlpha = 0.06 + Math.sin(tick * 0.03) * 0.02;
    ctx.fillStyle = `rgba(88, 28, 135, ${glowAlpha})`;
    ctx.fillRect(0, 110, viewW, 210);

    STARS.forEach((s) => {
      const sx = ((s.nx * viewW - camX * 0.12) % viewW + viewW) % viewW;
      const alpha = 0.35 + 0.65 * Math.abs(Math.sin(tick * 0.025 + s.phase));
      ctx.globalAlpha = alpha;
      px(sx, s.y, s.size, s.size, s.tint);
    });
    ctx.globalAlpha = 1;

    VOID_ASH.forEach((a) => {
      const ax = ((a.nx * viewW + tick * a.vx) % viewW + viewW) % viewW;
      const ay = ((a.y + tick * a.vy) % VIEW_H + VIEW_H) % VIEW_H;
      const alpha = 0.25 + 0.55 * Math.abs(Math.sin(tick * 0.05 + a.phase));
      ctx.globalAlpha = alpha;
      px(ax, ay, a.size, a.size, a.size > 2 ? '#c084fc' : '#7e22ce');
    });
    ctx.globalAlpha = 1;

    px(0, GROUND_Y, viewW, 2, 'rgba(168, 85, 247, 0.25)');
    px(0, GROUND_Y + 2, viewW, 8, 'rgba(88, 28, 135, 0.08)');

    if (showAether) {
      drawAetherLight(aetherX - camX, GROUND_Y - 58, tick, aetherClaimed);
    }
  }

  /**
   * --------------------------------------------------------------------------
   * D. PULSING RED LIGHT (THE AETHER) IN BLACK SPACE
   * --------------------------------------------------------------------------
   */
  function drawAetherLight(sx, sy, tick, claimed) {
    if (sx < -120 || sx > viewW + 120) return;

    const pulse = Math.sin(tick * 0.09);
    const hover = Math.round(Math.sin(tick * 0.05) * 6);
    const cy = sy + hover;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const rg = ctx.createRadialGradient(sx, cy, 4, sx, cy, 130);
    rg.addColorStop(0, claimed ? 'rgba(255, 59, 92, 0.25)' : 'rgba(255, 59, 92, 0.46)');
    rg.addColorStop(0.5, 'rgba(159, 18, 57, 0.16)');
    rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(sx - 130, cy - 130, 260, 260);
    ctx.restore();

    const rMid = 32 + Math.round(pulse * 5);
    ctx.fillStyle = claimed ? 'rgba(255, 59, 92, 0.16)' : 'rgba(255, 59, 92, 0.28)';
    ctx.fillRect(Math.round(sx - rMid), Math.round(cy - rMid), rMid * 2, rMid * 2);

    for (let i = 0; i < 14; i++) {
      const ang = tick * 0.06 + (i * Math.PI * 2) / 14;
      const dist = 14 + ((i * 7) % 28) + Math.sin(tick * 0.1 + i) * 5;
      const tx = sx + Math.cos(ang) * dist;
      const ty = cy + Math.sin(ang) * (dist * 0.78);
      const col = i % 3 === 0 ? '#fda4af' : (i % 2 === 0 ? '#ff3b5c' : '#9f1239');
      px(tx - 3, ty - 3, i % 4 === 0 ? 6 : 4, i % 4 === 0 ? 6 : 4, col);
    }

    if (!claimed) {
      px(sx - 12, cy - 12, 24, 24, '#e11d48');
      px(sx - 8, cy - 8, 16, 16, '#ff3b5c');
      px(sx - 4, cy - 4, 8, 8, '#ffe4e6');

      ctx.fillStyle = '#fda4af';
      ctx.font = 'bold 10px Silkscreen, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('RED LIGHT (AETHER)', sx, cy - 58);
      ctx.fillStyle = '#ff3b5c';
      ctx.fillText('APPROACH ?', sx, cy - 45 + Math.round(Math.sin(tick * 0.14) * 2));
      ctx.textAlign = 'left';
    }
  }

  /**
   * --------------------------------------------------------------------------
   * E. PURPLE POWER STONE FIRE WIPE
   * --------------------------------------------------------------------------
   */
  function drawPurpleFireWall(burnEdgeX, tick) {
    for (let y = 0; y < VIEW_H; y += 8) {
      const flicker = Math.sin(tick * 0.35 + y * 0.09) * 26 + Math.cos(tick * 0.22 + y * 0.17) * 14;
      const fx = burnEdgeX + flicker;

      px(fx - 78, y, 54, 8, 'rgba(59, 7, 100, 0.72)');
      px(fx - 38, y, 52, 8, '#7e22ce');
      px(fx - 16, y, 32, 8, '#a855f7');
      px(fx - 4, y, 14, 8, '#e879f9');
      px(fx + 2, y, 6, 8, '#fdf4ff');
      if ((y + tick * 3) % 24 < 8) {
        px(fx + 24 + (y % 28), y, 5, 5, '#d8b4fe');
      }
    }
  }

  /**
   * --------------------------------------------------------------------------
   * F. BLUE SPACE STONE WARP PORTAL
   * --------------------------------------------------------------------------
   */
  function drawSpaceWarpPortal(sx, sy, warpProgress, tick) {
    const scale = Math.min(1, warpProgress * 2.2);
    const maxW = Math.round(78 * scale);
    const maxH = Math.round(138 * scale);
    if (maxW < 4) return;

    ctx.fillStyle = 'rgba(14, 165, 233, 0.24)';
    ctx.fillRect(Math.round(sx - maxW * 0.85), Math.round(sy - maxH * 0.65), Math.round(maxW * 1.7), Math.round(maxH * 1.3));

    const layers = [
      { w: maxW, h: maxH, col: '#0369a1' },
      { w: Math.round(maxW * 0.78), h: Math.round(maxH * 0.82), col: '#0284c7' },
      { w: Math.round(maxW * 0.56), h: Math.round(maxH * 0.64), col: '#38bdf8' },
      { w: Math.round(maxW * 0.34), h: Math.round(maxH * 0.42), col: '#bae6fd' },
      { w: Math.round(maxW * 0.16), h: Math.round(maxH * 0.22), col: '#ffffff' }
    ];

    layers.forEach((l, i) => {
      const jitterX = Math.round(Math.sin(tick * 0.25 + i * 1.2) * 3);
      const jitterY = Math.round(Math.cos(tick * 0.2 + i) * 2);
      px(sx - l.w / 2 + jitterX, sy - l.h / 2 + jitterY, l.w, l.h, l.col);
    });

    for (let i = 0; i < 16; i++) {
      const ang = tick * 0.14 + (i * Math.PI * 2) / 16;
      const radius = (42 + (i % 4) * 16) * scale * (1 - warpProgress * 0.25);
      const pxPos = sx + Math.cos(ang) * radius * 0.72;
      const pyPos = sy + Math.sin(ang) * radius * 1.1;
      px(pxPos, pyPos, 4, 4, i % 2 === 0 ? '#e0f2fe' : '#38bdf8');
    }
  }

  /**
   * --------------------------------------------------------------------------
   * G. SPRITES: LOKI (Standing, Choked/Lifted by Neck, & Dropped Dead) & THANOS
   * --------------------------------------------------------------------------
   */
  function drawLoki(loki, camX, tick) {
    const sx = Math.round(loki.x - camX);
    const sy = Math.round(loki.y);
    if (sx < -80 || sx > viewW + 80) return;

    // Dropped lifeless on the scorched deck floor (like in Infinity War!)
    if (loki.state === 'dead') {
      ctx.save();
      ctx.translate(sx, GROUND_Y);

      // Ground shadow under fallen body
      px(-30, -3, 62, 5, 'rgba(3, 4, 8, 0.8)');
      // Spread dark emerald cape
      px(-28, -9, 54, 7, '#064e3b');
      px(-22, -11, 36, 5, '#047857');
      // Horizontal Asgardian tunic & boots
      px(-24, -12, 34, 10, '#065f46');
      px(-16, -11, 22, 8, '#0f172a');
      px(-14, -12, 4, 10, '#d9b36c');
      px(2, -12, 4, 10, '#b68d40');
      // Fallen head & black hair on deck
      px(10, -13, 13, 10, '#e2c5b5');
      px(14, -15, 11, 6, '#090d16');

      ctx.restore();
      return;
    }

    // Lifted high off the ground by the neck & choking!
    if (loki.state === 'choked') {
      const lift = Math.round(loki.chokeLift);
      const kick = Math.round(Math.sin(tick * 0.42) * 5);
      const shudder = Math.round(Math.sin(tick * 0.85) * 1.5);

      // Dropped Tesseract glowing on the floor beneath them!
      const cubePulse = Math.round(Math.sin(tick * 0.16) * 2);
      px(sx - 10 - cubePulse * 0.5, GROUND_Y - 12 - cubePulse * 0.5, 14 + cubePulse, 14 + cubePulse, 'rgba(56, 189, 248, 0.35)');
      px(sx - 7, GROUND_Y - 9, 8, 8, '#38bdf8');
      px(sx - 5, GROUND_Y - 7, 4, 4, '#e0f2fe');

      ctx.save();
      ctx.translate(sx + shudder, GROUND_Y - lift);

      // Swaying cape hanging downward in mid-air
      const capeSwirl = Math.round(Math.sin(tick * 0.18) * 3);
      px(4, -46, 13 + capeSwirl, 44, '#064e3b');
      px(8, -42, 7 + capeSwirl, 38, '#047857');

      // Dangling, kicking boots in mid-air!
      px(-8 + kick, -14, 7, 16, '#0f172a');
      px(2 - kick, -14, 7, 16, '#0f172a');
      px(-9 + kick, -2, 8, 4, '#064e3b');
      px(2 - kick, -2, 8, 4, '#064e3b');

      // Torso & Gold Asgardian Trim
      px(-11, -48, 22, 36, '#065f46');
      px(-6, -46, 12, 32, '#0f172a');
      px(-13, -48, 26, 5, '#d9b36c');
      px(-9, -43, 3, 28, '#f7d58b');
      px(6, -43, 3, 28, '#f7d58b');

      // Struggling arms raised clutching at Thanos's choking hand around his throat!
      px(-16, -54, 8, 6, '#065f46');
      px(-19, -56, 6, 5, '#fde6d8');
      px(-14, -44, 7, 5, '#065f46');

      // Tilted choking face & strained eyes
      px(-6, -65, 14, 15, '#f5d0c0');
      px(-8, -70, 18, 7, '#090d16');
      px(-9, -65, 3, 11, '#090d16');
      px(7, -65, 3, 11, '#090d16');
      px(-4, -59, 3, 2, '#6ee7b7');
      px(2, -59, 3, 2, '#6ee7b7');

      ctx.restore();
      return;
    }

    // Normal standing Loki on the bridge holding the Tesseract
    const bob = Math.round(Math.sin(tick * 0.07) * 2);
    ctx.save();
    ctx.translate(sx, sy + bob);

    px(-18, -3 - bob, 36, 6, 'rgba(3, 4, 8, 0.72)');

    const capeSway = Math.round(Math.sin(tick * 0.08) * 3);
    px(5, -48, 13 + capeSway, 45, '#064e3b');
    px(9, -44, 7 + capeSway, 39, '#047857');

    px(-11, -50, 22, 48, '#065f46');
    px(-6, -48, 12, 44, '#0f172a');
    px(-13, -50, 26, 5, '#d9b36c');
    px(-10, -45, 3, 34, '#f7d58b');
    px(7, -45, 3, 34, '#f7d58b');
    px(-4, -44, 8, 4, '#d9b36c');
    px(-2, -40, 4, 16, '#b68d40');

    px(-7, -66, 14, 16, '#fde6d8');
    px(-9, -71, 18, 7, '#090d16');
    px(-10, -66, 3, 12, '#090d16');
    px(7, -66, 3, 12, '#090d16');
    px(-4, -60, 2, 2, '#34d399');
    px(2, -60, 2, 2, '#34d399');

    const cubePulse = Math.round(Math.sin(tick * 0.16) * 2);
    px(-20, -37, 9, 5, '#fde6d8');
    px(-28 - cubePulse * 0.5, -47 - cubePulse * 0.5, 16 + cubePulse, 16 + cubePulse, 'rgba(56, 189, 248, 0.36)');
    px(-24, -43, 8, 8, '#38bdf8');
    px(-22, -41, 4, 4, '#e0f2fe');

    ctx.restore();

    ctx.fillStyle = '#6ee7b7';
    ctx.font = 'bold 10px Silkscreen, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('LOKI', sx, sy - 80);
    const ping = Math.round(Math.sin(tick * 0.14) * 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('TESSERACT !', sx, sy - 93 + ping);
    ctx.textAlign = 'left';
  }

  function drawThanos(thanos, stones, camX, tick, pose = 'idle', warpAlpha = 1, chokeLift = 0) {
    const sx = Math.round(thanos.x - camX);
    const sy = Math.round(thanos.y);
    const isMoving = Math.abs(thanos.vx) > 0.25 && pose === 'idle';
    const stride = isMoving ? Math.round(Math.sin(tick * 0.25) * 5) : 0;

    ctx.save();
    ctx.globalAlpha = warpAlpha;
    ctx.translate(sx, sy);
    ctx.scale(thanos.facing, 1);

    // Ground shadow
    px(-28, -5, 56, 7, 'rgba(3, 4, 8, 0.74)');

    // HEAVY ARMORED WARLORD BOOTS & GREAVES (Matches Level 2 high-detail Thanos!)
    px(-17, -26 + stride, 13, 26 - stride, '#1e293b');
    px(4, -26 - stride, 13, 26 + stride, '#1e293b');
    px(-15, -24 + stride, 4, 14, '#334155');
    px(6, -24 - stride, 4, 14, '#334155');
    px(-18, -22 + stride, 15, 5, '#d9b36c');
    px(3, -22 - stride, 15, 5, '#d9b36c');
    px(-18, -9 + stride, 15, 9, '#b45309');
    px(-18, -9 + stride, 15, 3, '#f7d58b');
    px(3, -9 - stride, 15, 9, '#b45309');
    px(3, -9 - stride, 15, 3, '#f7d58b');

    // SCULPTED TITAN ARMOR VEST & GOLD TRIM
    px(-20, -60, 40, 35, '#1e293b');
    px(-16, -58, 32, 28, '#283655');
    px(-22, -60, 44, 11, '#d9b36c');
    px(-18, -58, 36, 3, '#fef3c7');
    px(-12, -48, 24, 14, '#334155');
    px(-4, -50, 8, 18, '#d9b36c');
    px(-2, -48, 4, 14, '#f7d58b');
    px(-20, -32, 40, 8, '#b45309');
    px(-18, -31, 36, 4, '#f7d58b');
    px(-7, -33, 14, 10, '#d97706');
    px(-4, -31, 8, 6, '#fef3c7');
    px(-16, -25, 10, 7, '#1e293b');
    px(6, -25, 10, 7, '#1e293b');

    if (pose === 'choking') {
      // Back arm holding the golden Infinity Gauntlet low with Power Stone glowing
      px(-30, -56, 10, 18, '#9333ea');
      px(-28, -55, 4, 15, '#c084fc');
      px(-31, -58, 12, 9, '#d9b36c');
      px(-31, -39, 13, 16, '#d9b36c');
      px(-29, -37, 9, 12, '#f7d58b');
      px(-26, -33, 3, 3, '#c084fc');

      // Massive muscular front arm reaching forward & upward gripping Loki's neck!
      const gripY = Math.round(-50 - chokeLift);
      px(17, -58, 13, 10, '#d9b36c');
      const steps = 6;
      for (let i = 0; i <= steps; i++) {
        const ax = 18 + (i / steps) * 20;
        const ay = -54 + (i / steps) * (gripY - (-54));
        px(ax, ay, 11, 10, '#9333ea');
        px(ax + 1, ay + 1, 9, 3, '#c084fc');
      }
      px(34, gripY - 2, 12, 11, '#7e22ce');
      px(36, gripY - 1, 9, 8, '#a855f7');
    } else {
      // Muscular Back Arm
      px(-30, -56, 10, 28, '#9333ea');
      px(-28, -55, 4, 24, '#c084fc');
      px(-31, -58, 12, 9, '#d9b36c');
      px(-30, -30, 10, 9, '#7e22ce');

      // Articulated Infinity Gauntlet
      const raisingGauntlet = pose === 'channelPower' || pose === 'channelSpace' || pose === 'lunge';
      if (raisingGauntlet) {
        px(19, -70, 11, 22, '#9333ea');
        px(21, -69, 4, 18, '#c084fc');
        px(17, -86, 15, 18, '#d9b36c');
        px(19, -84, 11, 14, '#f7d58b');
        const auraCol = pose === 'channelSpace'
          ? 'rgba(56, 189, 248, 0.48)'
          : 'rgba(192, 132, 252, 0.50)';
        const pulse = Math.round(Math.sin(tick * 0.28) * 5);
        px(9 - pulse / 2, -94 - pulse / 2, 32 + pulse, 32 + pulse, auraCol);
        px(19, -83, 3, 3, '#c084fc');
        if (stones.space)   px(23, -83, 3, 3, '#38bdf8');
        if (stones.reality) px(27, -83, 3, 3, '#ff3b5c');
      } else {
        px(20, -56, 10, 18, '#9333ea');
        px(22, -55, 4, 15, '#c084fc');
        px(19, -39, 13, 16, '#d9b36c');
        px(21, -37, 9, 12, '#f7d58b');
        if (Math.sin(tick * 0.12) > 0) px(18, -40, 15, 18, 'rgba(192, 132, 252, 0.24)');
        px(21, -34, 3, 3, '#c084fc');
        if (stones.space)   px(25, -34, 3, 3, '#38bdf8');
        if (stones.reality) px(28, -34, 3, 3, '#ff3b5c');
      }
    }

    // SCULPTED TITAN HEAD, FURROWED BROW & 4 CHIN RIDGES
    px(-13, -84, 26, 23, '#a855f7');
    px(-11, -83, 10, 10, '#c084fc');
    px(-13, -72, 26, 11, '#9333ea');
    px(-12, -67, 24, 7, '#7e22ce');
    px(-8, -66, 2, 6, '#581c87');
    px(-3, -66, 2, 6, '#581c87');
    px(2, -66, 2, 6, '#581c87');
    px(7, -66, 2, 6, '#581c87');
    px(-11, -78, 22, 3, '#6b21a8');
    px(-8, -75, 5, 3, '#1e1b2e');
    px(3, -75, 5, 3, '#1e1b2e');
    px(-7, -75, 3, 2, '#fef08a');
    px(4, -75, 3, 2, '#fef08a');
    px(-5, -68, 10, 2, '#581c87');

    ctx.restore();
  }

  /**
   * --------------------------------------------------------------------------
   * H. MASTER SCENE COMPOSITOR
   * --------------------------------------------------------------------------
   */
  function renderScene({ camX, tick, thanos, loki, stones, particles, burnProgress, aetherX, showAether, aetherClaimed, thanosPose, warpProgress, warpPortalX, shakeX = 0, shakeY = 0 }) {
    ctx.clearRect(0, 0, viewW, VIEW_H);

    ctx.save();
    if (shakeX || shakeY) ctx.translate(shakeX, shakeY);

    // 1. World + Purple Fire Wipe -> Black Space
    if (burnProgress <= 0) {
      drawShipWorld(camX, tick);
    } else if (burnProgress >= 1) {
      drawBlackSpaceVoid(camX, tick, aetherX, showAether, aetherClaimed);
    } else {
      drawBlackSpaceVoid(camX, tick, aetherX, showAether, aetherClaimed);

      const burnEdgeX = Math.round(burnProgress * (viewW + 160) - 80);
      ctx.save();
      ctx.beginPath();
      ctx.rect(Math.max(0, burnEdgeX), 0, viewW - Math.max(0, burnEdgeX), VIEW_H);
      ctx.clip();
      drawShipWorld(camX, tick);
      ctx.restore();

      drawPurpleFireWall(burnEdgeX, tick);
    }

    // 2. Loki (drawn behind Thanos's gripping hand when choked so Thanos's fist wraps over his neck!)
    if (burnProgress < 0.75) {
      drawLoki(loki, camX, tick);
    }

    // 3. Space Stone Warp Portal
    if (warpProgress > 0) {
      drawSpaceWarpPortal(warpPortalX - camX, GROUND_Y - 46, warpProgress, tick);
    }

    // 4. Thanos
    const warpAlpha = warpProgress > 0.35 ? Math.max(0, 1 - (warpProgress - 0.35) / 0.55) : 1;
    if (warpAlpha > 0.02) {
      drawThanos(thanos, stones, camX, tick, thanosPose, warpAlpha, loki.chokeLift);
    }

    // 5. Dynamic Firelight & Shadow Pass over the wrecked ship
    if (burnProgress <= 0) {
      drawFireLightingOverlay(camX, tick, thanos, loki);
    } else if (burnProgress < 1) {
      const burnEdgeX = Math.round(burnProgress * (viewW + 160) - 80);
      ctx.save();
      ctx.beginPath();
      ctx.rect(Math.max(0, burnEdgeX), 0, viewW - Math.max(0, burnEdgeX), VIEW_H);
      ctx.clip();
      drawFireLightingOverlay(camX, tick, thanos, loki);
      ctx.restore();
    }

    // 6. Dynamic Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity !== undefined ? p.gravity : 0.14;
      p.life -= p.decay || 0.024;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, p.life);
      px(p.x - camX, p.y, p.size, p.size, p.color);
    }
    ctx.globalAlpha = 1;

    ctx.restore();

    // 7. Full-screen Cyan-White Flash at Peak Warp
    if (warpProgress > 0.78) {
      const flash = Math.min(1, (warpProgress - 0.78) / 0.22);
      ctx.fillStyle = `rgba(186, 230, 253, ${flash * 0.85})`;
      ctx.fillRect(0, 0, viewW, VIEW_H);
    }
  }

  return {
    VIEW_H,
    WORLD_W,
    GROUND_Y,
    getViewW,
    resize,
    init,
    renderScene
  };
})();
