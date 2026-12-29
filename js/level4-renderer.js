/**
 * ============================================================================
 * LEVEL 4: BRIGHT SUNLIT WAKANDA FOREST — WANDA DUAL-BEAM, VISION & 6-STONE SNAP
 *   - Bright golden-daylight Wakanda forest clearing (sky blue -> sunlit cream,
 *     glowing sun, bright diagonal sunbeams, vibrant emerald canopy & meadow,
 *     sunlit Golden City spires & crisp holographic blue energy barrier)
 *   - High-detail WANDA MAXIMOFF (Scarlet Witch) standing between Thanos & Vision,
 *     simultaneously blasting Thanos left and Vision right with scarlet chaos magic!
 *   - High-detail VISION (kneeling/cracking -> shattered golden shards -> rewound
 *     via emerald Time Stone rings -> drained pale grey-white)
 *   - High-detail THANOS with all 6 Infinity Stones + Rainbow Surge + White Snap
 * ============================================================================
 */
window.Level4Renderer = (() => {
  const VIEW_H = 380;
  const WORLD_W = 1950;
  const GROUND_Y = 326;

  let viewW = 960;
  let canvasRef = null;
  let ctx = null;

  // Bright sunlit golden forest pollen motes
  const POLLEN = Array.from({ length: 90 }, (_, i) => ({
    nx: ((i * 59 + (i % 7) * 13) % 1000) / 1000,
    y: 22 + ((i * 41) % (VIEW_H - 64)),
    speed: 0.14 + (i % 4) * 0.06,
    size: i % 5 === 0 ? 3 : 2,
    phase: i * 0.75
  }));

  // Towering Wakandan forest trunks (non-repeating spacing)
  const BG_TREES = [
    { x: 95,   w: 30 }, { x: 265, w: 42 }, { x: 455, w: 28 }, { x: 645, w: 46 },
    { x: 850,  w: 34 }, { x: 1055, w: 40 }, { x: 1245, w: 30 }, { x: 1475, w: 44 },
    { x: 1705, w: 36 }, { x: 1860, w: 42 }
  ];

  const MOSS_ROCKS = [
    { x: 190, w: 54, h: 18 }, { x: 470, w: 68, h: 22 }, { x: 750, w: 44, h: 15 },
    { x: 1030, w: 58, h: 18 }, { x: 1690, w: 72, h: 24 }
  ];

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

  function poly(points, fill, stroke = null, lineWidth = 1.5) {
    ctx.beginPath();
    points.forEach(([x, y], idx) => {
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  /**
   * --------------------------------------------------------------------------
   * A. BRIGHT SUNLIT DAYTIME WAKANDA FOREST CLEARING
   * --------------------------------------------------------------------------
   */
  function drawBrightWakandaWorld(camX, tick) {
    // 1. Bright Daytime Sky (crisp sky blue -> bright turquoise -> warm golden-cream horizon!)
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0.0, '#2563eb');
    sky.addColorStop(0.28, '#38bdf8');
    sky.addColorStop(0.65, '#a7f3d0');
    sky.addColorStop(1.0, '#fef9c3');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, viewW, GROUND_Y);

    // Warm Glowing African Sun peering through the canopy
    const sunX = viewW * 0.62 - camX * 0.06;
    const sunY = 64;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 170);
    sunGlow.addColorStop(0, 'rgba(255, 254, 240, 0.95)');
    sunGlow.addColorStop(0.22, 'rgba(254, 240, 138, 0.65)');
    sunGlow.addColorStop(0.55, 'rgba(253, 224, 71, 0.22)');
    sunGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(sunX - 180, sunY - 180, 360, 360);

    // Soft bright white daytime clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    for (let c = 0; c < 4; c++) {
      const cx = ((c * 310 + 120 - camX * 0.08) % (viewW + 240) + (viewW + 240)) % (viewW + 240) - 120;
      ctx.beginPath();
      ctx.ellipse(cx, 54 + (c % 2) * 24, 85, 20, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 42, 48 + (c % 2) * 24, 58, 17, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Distant Sunlit Wakandan Golden City Spires & Gleaming Energy Dome (0.14x parallax)
    const cityX = 480 - camX * 0.14;
    if (cityX > -260 && cityX < viewW + 260) {
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cityX, GROUND_Y, 200, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      poly([[cityX - 68, GROUND_Y], [cityX - 56, 162], [cityX - 38, 142], [cityX - 24, GROUND_Y]], 'rgba(71, 130, 124, 0.58)');
      poly([[cityX - 22, GROUND_Y], [cityX - 10, 114], [cityX + 12, 128], [cityX + 24, GROUND_Y]], 'rgba(56, 112, 112, 0.65)');
      poly([[cityX + 26, GROUND_Y], [cityX + 38, 170], [cityX + 58, 158], [cityX + 70, GROUND_Y]], 'rgba(71, 130, 124, 0.55)');
    }

    // 3. Far Sunlit Emerald-Teal Mountain Forest Ridge (0.28x parallax)
    const fShift = camX * 0.28;
    poly([
      [-40, GROUND_Y], [-40, 212], [110 - fShift, 175], [270 - fShift, 202],
      [440 - fShift, 164], [620 - fShift, 198], [820 - fShift, 168],
      [1040 - fShift, 200], [1260 - fShift, 166], [1500 - fShift, 194],
      [viewW + 80, 180], [viewW + 80, GROUND_Y]
    ], '#2d8a68');

    // Warm sunlit golden mist band above the valley
    const valleyMist = ctx.createLinearGradient(0, 175, 0, GROUND_Y);
    valleyMist.addColorStop(0, 'rgba(254, 249, 195, 0)');
    valleyMist.addColorStop(0.65, 'rgba(254, 249, 195, 0.24)');
    valleyMist.addColorStop(1, 'rgba(167, 243, 208, 0.35)');
    ctx.fillStyle = valleyMist;
    ctx.fillRect(0, 175, viewW, GROUND_Y - 175);

    // 4. Midground Lush Wakandan Forest Trunks & Bright Green Sunlit Canopy (0.58x parallax)
    const tShift = camX * 0.58;
    BG_TREES.forEach((tr, idx) => {
      const tx = tr.x - tShift;
      if (tx + tr.w < -120 || tx > viewW + 120) return;
      // Warm sunlit wood-brown tree trunk
      poly([
        [tx - 5, GROUND_Y], [tx, 34],
        [tx + tr.w, 34], [tx + tr.w + 7, GROUND_Y]
      ], '#4a3f32');
      // Bright golden sunlight rim on right side of trunk
      poly([
        [tx + tr.w - 7, 34], [tx + tr.w, 34],
        [tx + tr.w + 7, GROUND_Y], [tx + tr.w - 1, GROUND_Y]
      ], '#8a7a5c');
      // Vibrant sunlit green canopy overhead
      ctx.fillStyle = idx % 2 === 0 ? '#15803d' : '#16a34a';
      ctx.beginPath();
      ctx.ellipse(tx + tr.w * 0.5, 24, 96, 40, 0, 0, Math.PI * 2);
      ctx.fill();
      // Sun-kissed lime leaf highlights
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.ellipse(tx + tr.w * 0.5 + 16, 16, 52, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // 5. Bright Diagonal Golden Sunbeams Pouring Through the Forest!
    ctx.save();
    for (let r = 0; r < 6; r++) {
      const rx = 110 + r * 210 - (camX * 0.22) % 210;
      poly([
        [rx, 0], [rx + 66, 0],
        [rx - 86, GROUND_Y], [rx - 166, GROUND_Y]
      ], 'rgba(255, 252, 214, 0.16)');
    }
    ctx.restore();

    // 6. Sunlit Mossy Boulders & Lush Ferns (1.0x world scroll)
    MOSS_ROCKS.forEach((b) => {
      const bx = b.x - camX;
      if (bx + b.w < -20 || bx > viewW + 20) return;
      poly([
        [bx, GROUND_Y + 2], [bx + b.w * 0.2, GROUND_Y - b.h * 0.75],
        [bx + b.w * 0.55, GROUND_Y - b.h], [bx + b.w * 0.85, GROUND_Y - b.h * 0.6],
        [bx + b.w, GROUND_Y + 2]
      ], '#57645e');
      poly([
        [bx + b.w * 0.2, GROUND_Y - b.h * 0.75],
        [bx + b.w * 0.55, GROUND_Y - b.h],
        [bx + b.w * 0.85, GROUND_Y - b.h * 0.6],
        [bx + b.w * 0.52, GROUND_Y - b.h * 0.55]
      ], '#4ade80');
    });

    // 7. Bright Sunlit Emerald Forest Meadow Floor
    const floor = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW_H);
    floor.addColorStop(0.0, '#4ade80');
    floor.addColorStop(0.14, '#22c55e');
    floor.addColorStop(0.45, '#15803d');
    floor.addColorStop(1.0, '#14532d');
    ctx.fillStyle = floor;
    ctx.fillRect(0, GROUND_Y, viewW, VIEW_H - GROUND_Y);

    // Bright golden-lime sunlit grass top highlight
    ctx.fillStyle = '#bbf7d0';
    ctx.fillRect(0, GROUND_Y, viewW, 3);

    // Dappled golden sunlight patches on the meadow floor
    for (let g = 0; g < 10; g++) {
      const gx = ((g * 215 + 60 - camX) % (viewW + 180) + (viewW + 180)) % (viewW + 180) - 90;
      ctx.fillStyle = 'rgba(254, 249, 195, 0.26)';
      ctx.fillRect(gx, GROUND_Y + 4, 72, 6);
    }

    // Floating sunlit golden pollen motes
    POLLEN.forEach((s) => {
      const sx = ((s.nx * viewW - tick * s.speed - camX * 0.25) % viewW + viewW) % viewW;
      const sy = s.y + Math.sin(tick * 0.03 + s.phase) * 5;
      ctx.globalAlpha = 0.35 + 0.45 * Math.abs(Math.sin(tick * 0.04 + s.phase));
      px(sx, sy, s.size, s.size, '#fef9c3');
    });
    ctx.globalAlpha = 1;
  }

  /**
   * --------------------------------------------------------------------------
   * B. HIGH-DETAIL WANDA MAXIMOFF (SCARLET WITCH — DUAL-BEAM POSE!)
   * --------------------------------------------------------------------------
   */
  function drawDetailedWanda(wanda, camX, tick) {
    const sx = Math.round(wanda.x - camX);
    if (sx < -140 || sx > viewW + 140) return;

    const sy = GROUND_Y;
    const isChanneling = wanda.pose === 'dualBeam' || wanda.pose === 'overload';
    const isKneeling = wanda.pose === 'kneeling';
    const isPushed = wanda.pose === 'pushed';

    // Ground shadow
    px(sx - 20, GROUND_Y - 3, 40, 5, 'rgba(20, 60, 35, 0.38)');

    // Intense scarlet aura when channeling dual chaos magic
    if (isChanneling) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const r = wanda.pose === 'overload' ? 92 : 66;
      const g = ctx.createRadialGradient(sx, sy - 44, 4, sx, sy - 44, r);
      g.addColorStop(0, 'rgba(255, 45, 85, 0.65)');
      g.addColorStop(0.5, 'rgba(225, 29, 72, 0.25)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(sx - r, sy - 44 - r, r * 2, r * 2);
      ctx.restore();
    }

    ctx.save();
    if (isPushed) {
      ctx.translate(sx - 22, sy);
      // Knocked aside on the bright meadow grass
      px(-22, -10, 44, 9, '#9f1239');
      px(-16, -14, 24, 10, '#be123c');
      px(8, -16, 12, 11, '#fde68a');
      px(6, -18, 15, 5, '#9a3412');
      ctx.restore();
      return;
    }

    ctx.translate(sx, isKneeling ? sy + 16 : sy);

    // Flowing Crimson Scarlet Witch Long Coat tails
    const coatSway = Math.round(Math.sin(tick * 0.14) * 3);
    px(-16 - coatSway, -48, 32 + coatSway * 2, 42, '#881337');
    px(-13, -46, 26, 38, '#be123c');

    // Dark Trousers & Boots
    if (!isKneeling) {
      px(-9, -22, 7, 22, '#1e1b2e');
      px(2, -22, 7, 22, '#1e1b2e');
      px(-10, -7, 8, 7, '#0f172a');
      px(2, -7, 8, 7, '#0f172a');
    } else {
      px(-11, -22, 22, 8, '#1e1b2e');
    }

    // Crimson Corset & Jacket Torso
    px(-10, -50, 20, 28, '#9f1239');
    px(-7, -48, 14, 22, '#e11d48');
    px(-5, -46, 10, 14, '#4c0519'); // Dark corset lacing center

    // Arms: ICONIC DUAL-BEAM STANCE! Left hand blasting Thanos, Right hand blasting Vision!
    if (isChanneling) {
      // Left arm extended far LEFT toward Thanos
      px(-29, -46, 19, 6, '#9f1239');
      px(-33, -47, 7, 8, '#fde68a');
      // Glowing scarlet orb in left hand
      const lp = Math.round(Math.sin(tick * 0.35) * 2);
      px(-38 - lp, -51 - lp, 12 + lp * 2, 12 + lp * 2, '#ff2d55');
      px(-35, -48, 6, 6, '#ffe4e6');

      // Right arm extended far RIGHT toward Vision!
      px(10, -46, 19, 6, '#9f1239');
      px(26, -47, 7, 8, '#fde68a');
      // Glowing scarlet orb in right hand
      px(27 - lp, -51 - lp, 12 + lp * 2, 12 + lp * 2, '#ff2d55');
      px(30, -48, 6, 6, '#ffe4e6');
    } else {
      px(-16, -46, 6, 20, '#9f1239');
      px(-16, -28, 5, 5, '#fde68a');
      px(10, -46, 6, 20, '#9f1239');
      px(11, -28, 5, 5, '#fde68a');
    }

    // Flowing Auburn/Red-Brown Hair & Face
    px(-11, -69, 22, 24, '#9a3412'); // Back hair volume
    px(-9, -68, 18, 18, '#c2410c');
    px(-7, -65, 14, 15, '#fde68a'); // Face
    px(-9, -68, 18, 5, '#9a3412');  // Crown bangs
    // Glowing Scarlet Eyes when channeling!
    const eyeCol = isChanneling ? '#ff2d55' : '#1e293b';
    px(-5, -59, 3, 2, eyeCol);
    px(2, -59, 3, 2, eyeCol);
    if (isChanneling) {
      px(-4, -59, 1, 1, '#ffffff');
      px(3, -59, 1, 1, '#ffffff');
    }

    ctx.restore();

    // Floating Nameplate
    ctx.fillStyle = '#881337';
    ctx.font = 'bold 10px Silkscreen, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('WANDA', sx, (isKneeling ? sy - 58 : sy - 76));
    ctx.textAlign = 'left';
  }

  /**
   * --------------------------------------------------------------------------
   * C. HIGH-DETAIL VISION (Kneeling/Cracking, Shattered, Rewinding, Drained)
   * --------------------------------------------------------------------------
   */
  function drawDetailedVision(vision, camX, tick, rewindProgress = 0, crackLevel = 0) {
    const sx = Math.round(vision.x - camX);
    if (sx < -140 || sx > viewW + 140) return;

    // Drained pale lifeless grey-white Vision after Mind Stone extraction
    if (vision.pose === 'drained') {
      ctx.save();
      ctx.translate(sx, GROUND_Y);
      px(-30, -3, 62, 5, 'rgba(15, 45, 25, 0.45)');
      px(-28, -9, 54, 7, '#64748b');
      px(-24, -12, 34, 10, '#94a3b8');
      px(-16, -11, 22, 8, '#cbd5e1');
      px(10, -13, 13, 10, '#cbd5e1');
      px(15, -12, 3, 3, '#1e293b');
      ctx.restore();
      return;
    }

    // Shattered Vision in floating golden Mind Stone shards (rewinding via Time Stone!)
    if (vision.pose === 'shattered') {
      const sy = GROUND_Y - 12;
      if (rewindProgress > 0) {
        ctx.save();
        ctx.translate(sx, sy - 26);
        ctx.rotate(-tick * 0.095); // Backward Time Stone mandala!
        ctx.strokeStyle = '#059669';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, 50 - rewindProgress * 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#6ee7b7';
        ctx.lineWidth = 2;
        ctx.strokeRect(-27, -27, 54, 54);
        ctx.restore();
      }

      const spread = (1 - rewindProgress) * 62;
      for (let i = 0; i < 14; i++) {
        const ang = (i * Math.PI * 2) / 14 + tick * 0.045;
        const pxPos = sx + Math.cos(ang) * (10 + spread);
        const pyPos = sy - 34 + Math.sin(ang) * (10 + spread * 0.7);
        px(pxPos - 3, pyPos - 3, 6, 6, i % 2 === 0 ? '#facc15' : '#fef08a');
      }

      if (rewindProgress > 0.05) {
        ctx.save();
        ctx.globalAlpha = 0.25 + rewindProgress * 0.75;
        ctx.translate(sx, GROUND_Y - Math.round(rewindProgress * 14));
        px(-12, -52, 24, 48, '#0f766e');
        px(-8, -70, 16, 17, '#be123c');
        px(-2, -68, 4, 4, '#facc15');
        ctx.restore();
      }
      return;
    }

    // Kneeling / Injured Vision receiving Wanda's scarlet beam into the Mind Stone!
    const tremor = crackLevel > 0 ? Math.round(Math.sin(tick * 0.65) * (1 + crackLevel * 2.5)) : 0;
    const sy = GROUND_Y - 4;
    px(sx - 22, GROUND_Y - 3, 44, 5, 'rgba(15, 48, 28, 0.42)');

    // Golden Mind Stone + Scarlet Crack Halo around forehead!
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(sx - 2, sy - 58, 2, sx - 2, sy - 58, 42 + crackLevel * 24);
    g.addColorStop(0, crackLevel > 0.5 ? 'rgba(255, 65, 95, 0.7)' : 'rgba(250, 204, 21, 0.65)');
    g.addColorStop(0.5, 'rgba(250, 204, 21, 0.25)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(sx - 70, sy - 125, 140, 140);
    ctx.restore();

    ctx.save();
    ctx.translate(sx + tremor, sy);

    // Golden Synthezoid Cape draped right
    const capeWave = Math.round(Math.sin(tick * 0.08) * 3);
    px(5, -48, 22 + capeWave, 46, '#ca8a04');
    px(9, -46, 14 + capeWave, 40, '#facc15');

    // Kneeling Teal Vibranium Legs & Gold Boots
    px(-11, -16, 10, 16, '#115e59');
    px(1, -12, 12, 12, '#115e59');
    px(-12, -5, 11, 5, '#ca8a04');

    // Teal & Gold Torso
    px(-13, -46, 26, 32, '#0f766e');
    px(-9, -44, 18, 26, '#134e4a');
    px(-13, -46, 26, 5, '#ca8a04');
    px(-4, -40, 8, 16, '#9f1239');
    px(-13, -24, 26, 4, '#eab308');

    // Arms clutching forward
    px(-18, -42, 6, 18, '#0f766e');
    px(12, -42, 6, 18, '#0f766e');

    // Crimson Face with Silver Cheek Plating
    px(-8, -64, 16, 18, '#be123c');
    px(-9, -56, 4, 9, '#94a3b8');
    px(5, -56, 4, 9, '#94a3b8');
    px(-6, -49, 12, 3, '#cbd5e1');
    px(-5, -56, 3, 2, '#e0f2fe');
    px(2, -56, 3, 2, '#e0f2fe');

    // BLAZING MIND STONE ON FOREHEAD (with visible scarlet fracture sparks!)
    const mp = Math.round(Math.sin(tick * 0.25) * 1.5);
    px(-3 - mp, -62 - mp, 6 + mp * 2, 5 + mp * 2, '#facc15');
    px(-2, -61, 4, 3, '#fef9c3');
    if (crackLevel > 0.15) {
      ctx.strokeStyle = '#ff2d55';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-2, -60);
      ctx.lineTo(-9 - crackLevel * 8, -66);
      ctx.moveTo(2, -60);
      ctx.lineTo(10 + crackLevel * 8, -64);
      if (crackLevel > 0.5) {
        ctx.moveTo(0, -61);
        ctx.lineTo(0, -72 - crackLevel * 6);
      }
      ctx.stroke();
    }

    ctx.restore();

    // Vision Nameplate + Live Mind Stone Stability Bar above Vision!
    ctx.fillStyle = '#713f12';
    ctx.font = 'bold 10px Silkscreen, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('VISION', sx, sy - 86);

    const barW = 68;
    const integrity = Math.max(0, 1 - crackLevel);
    px(sx - barW / 2, sy - 80, barW, 7, 'rgba(15, 23, 42, 0.78)');
    px(sx - barW / 2 + 1, sy - 79, Math.round((barW - 2) * integrity), 5, integrity > 0.45 ? '#facc15' : '#ff2d55');
    ctx.textAlign = 'left';
  }

  /**
   * --------------------------------------------------------------------------
   * D. WANDA'S SIMULTANEOUS DUAL SCARLET CHAOS BEAMS!
   *    Left beam -> pushing Thanos back!
   *    Right beam -> blasting Vision's Mind Stone (light or strong intensity!)
   * --------------------------------------------------------------------------
   */
  function drawWandaDualBeams(wandaX, thanosX, visionX, camX, tick, thanosBeamOn, visionBlastStrength) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // 1. LEFT SCARLET BEAM: Wanda's left hand blasting THANOS back!
    if (thanosBeamOn) {
      const fromX = wandaX - 32 - camX;
      const fromY = GROUND_Y - 46;
      const toX = thanosX + 26 - camX;
      const toY = GROUND_Y - 62;

      ctx.strokeStyle = 'rgba(225, 29, 72, 0.85)';
      ctx.lineWidth = 14 + Math.sin(tick * 0.55) * 3;
      ctx.beginPath();
      ctx.moveTo(fromX, fromY);
      ctx.quadraticCurveTo((fromX + toX) * 0.5, fromY - 12 + Math.sin(tick * 0.4) * 8, toX, toY);
      ctx.stroke();

      ctx.strokeStyle = '#fda4af';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(fromX, fromY);
      ctx.quadraticCurveTo((fromX + toX) * 0.5, fromY - 12 + Math.sin(tick * 0.4) * 8, toX, toY);
      ctx.stroke();

      // Scarlet pushback impact flare against Thanos's raised gauntlet!
      ctx.strokeStyle = '#ff2d55';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(toX, toY, 22 + Math.sin(tick * 0.45) * 4, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();
    }

    // 2. RIGHT SCARLET BEAM: Wanda's right hand steadily/heavily blasting VISION'S MIND STONE!
    // visionBlastStrength: 0 = off, 0.45 = steady trickle, 0.8 = light blast, 1.6 = STRONG blast!
    if (visionBlastStrength > 0.05) {
      const fromX = wandaX + 30 - camX;
      const fromY = GROUND_Y - 46;
      const toX = visionX - 4 - camX;
      const toY = GROUND_Y - 64;

      const outerW = Math.round(10 * visionBlastStrength + Math.sin(tick * 0.6) * 3);
      ctx.strokeStyle = visionBlastStrength > 1.1 ? 'rgba(255, 20, 65, 0.95)' : 'rgba(225, 29, 72, 0.82)';
      ctx.lineWidth = Math.max(5, outerW);
      ctx.beginPath();
      ctx.moveTo(fromX, fromY);
      ctx.lineTo(toX, toY);
      ctx.stroke();

      ctx.strokeStyle = visionBlastStrength > 1.1 ? '#ffffff' : '#fecdd3';
      ctx.lineWidth = Math.max(2, Math.round(outerW * 0.38));
      ctx.beginPath();
      ctx.moveTo(fromX, fromY);
      ctx.lineTo(toX, toY);
      ctx.stroke();

      // Crackling chaos impact burst on Vision's Mind Stone forehead!
      const flareR = Math.round(14 * visionBlastStrength + Math.sin(tick * 0.5) * 4);
      const fg = ctx.createRadialGradient(toX, toY, 2, toX, toY, flareR);
      fg.addColorStop(0, 'rgba(255, 255, 240, 0.95)');
      fg.addColorStop(0.5, 'rgba(255, 45, 85, 0.75)');
      fg.addColorStop(1, 'rgba(255, 45, 85, 0)');
      ctx.fillStyle = fg;
      ctx.fillRect(toX - flareR, toY - flareR, flareR * 2, flareR * 2);
    }

    ctx.restore();
  }

  /**
   * --------------------------------------------------------------------------
   * E. HIGH-DETAIL THANOS WITH ALL 6 INFINITY STONES + RAINBOW SURGE
   * --------------------------------------------------------------------------
   */
  function drawDetailedThanos(thanos, stones, camX, tick, pose = 'idle', alpha = 1) {
    const sx = Math.round(thanos.x - camX);
    const sy = Math.round(thanos.y);
    const isMoving = (Math.abs(thanos.vx) > 0.25 && pose === 'idle') || pose === 'pushForward';
    const stride = isMoving ? Math.round(Math.sin(tick * 0.28) * 5) : 0;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(sx, sy);
    ctx.scale(thanos.facing, 1);

    px(-28, -5, 56, 7, 'rgba(15, 50, 28, 0.42)');

    // 6-Stone Rainbow Cosmic Surge Aura!
    if (pose === 'sixStoneSurge') {
      const colors = ['#c084fc', '#38bdf8', '#ff3b5c', '#f59e0b', '#10b981', '#facc15'];
      for (let i = 0; i < 6; i++) {
        const ang = tick * 0.12 + (i * Math.PI * 2) / 6;
        const ox = 22 + Math.cos(ang) * 24;
        const oy = -78 + Math.sin(ang) * 24;
        px(ox - 3, oy - 3, 6, 6, colors[i]);
      }
    }

    // Boots & Greaves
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

    // Armor Vest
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

    // Back Arm
    px(-30, -56, 10, 28, '#9333ea');
    px(-28, -55, 4, 24, '#c084fc');
    px(-31, -58, 12, 9, '#d9b36c');
    px(-30, -30, 10, 9, '#7e22ce');

    // Front Arm / Infinity Gauntlet
    const raising = ['pushForward', 'channelTime', 'sixStoneSurge'].includes(pose);
    if (raising) {
      px(19, -70, 11, 22, '#9333ea');
      px(21, -69, 4, 18, '#c084fc');
      px(17, -86, 15, 18, '#d9b36c');
      px(19, -84, 11, 14, '#f7d58b');

      const auraMap = {
        pushForward: 'rgba(56, 189, 248, 0.55)',
        channelTime: 'rgba(16, 185, 129, 0.62)',
        sixStoneSurge: 'rgba(255, 250, 220, 0.72)'
      };
      const pulse = Math.round(Math.sin(tick * 0.28) * 5);
      px(8 - pulse / 2, -95 - pulse / 2, 34 + pulse, 34 + pulse, auraMap[pose]);

      px(18, -83, 3, 3, '#c084fc');
      px(22, -83, 3, 3, '#38bdf8');
      if (stones.reality) px(26, -83, 3, 3, '#ff3b5c');
      px(29, -83, 3, 3, '#f59e0b');
      px(19, -75, 3, 3, '#10b981');
      if (stones.mind) px(24, -77, 5, 5, '#facc15');
    } else {
      px(20, -56, 10, 18, '#9333ea');
      px(22, -55, 4, 15, '#c084fc');
      px(19, -39, 13, 16, '#d9b36c');
      px(21, -37, 9, 12, '#f7d58b');
      px(20, -34, 3, 3, '#c084fc');
      px(24, -34, 3, 3, '#38bdf8');
      if (stones.reality) px(28, -34, 3, 3, '#ff3b5c');
      px(28, -29, 3, 3, '#f59e0b');
      px(20, -29, 3, 3, '#10b981');
      if (stones.mind) px(24, -31, 4, 4, '#facc15');
    }

    // Sculpted Titan Head & 4 Chin Ridges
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

  function drawSpaceWarpPortal(sx, sy, scale, tick) {
    if (scale <= 0.02) return;
    const maxW = Math.round(80 * scale);
    const maxH = Math.round(142 * scale);
    if (maxW < 4) return;
    ctx.fillStyle = 'rgba(14, 165, 233, 0.30)';
    ctx.fillRect(Math.round(sx - maxW * 0.85), Math.round(sy - maxH * 0.65), Math.round(maxW * 1.7), Math.round(maxH * 1.3));
    const layers = [
      { w: maxW, h: maxH, col: '#0369a1' },
      { w: Math.round(maxW * 0.78), h: Math.round(maxH * 0.82), col: '#0284c7' },
      { w: Math.round(maxW * 0.56), h: Math.round(maxH * 0.64), col: '#38bdf8' },
      { w: Math.round(maxW * 0.34), h: Math.round(maxH * 0.42), col: '#bae6fd' },
      { w: Math.round(maxW * 0.16), h: Math.round(maxH * 0.22), col: '#ffffff' }
    ];
    layers.forEach((l, i) => {
      const jx = Math.round(Math.sin(tick * 0.25 + i * 1.2) * 3);
      const jy = Math.round(Math.cos(tick * 0.2 + i) * 2);
      px(sx - l.w / 2 + jx, sy - l.h / 2 + jy, l.w, l.h, l.col);
    });
  }

  function renderScene({
    camX,
    tick,
    thanos,
    wanda,
    vision,
    stones,
    particles,
    thanosPose,
    spawnProgress = 1,
    spawnPortalX = 155,
    thanosBeamOn = false,
    visionBlastStrength = 0,
    visionCrackLevel = 0,
    rewindProgress = 0,
    snapFlash = 0,
    shakeX = 0,
    shakeY = 0
  }) {
    ctx.clearRect(0, 0, viewW, VIEW_H);

    ctx.save();
    if (shakeX || shakeY) ctx.translate(shakeX, shakeY);

    drawBrightWakandaWorld(camX, tick);
    drawDetailedVision(vision, camX, tick, rewindProgress, visionCrackLevel);
    drawDetailedWanda(wanda, camX, tick);

    if (spawnProgress < 1) {
      const pScale = spawnProgress < 0.25
        ? spawnProgress / 0.25
        : spawnProgress > 0.72
          ? Math.max(0, (1 - spawnProgress) / 0.28)
          : 1;
      drawSpaceWarpPortal(spawnPortalX - camX, GROUND_Y - 52, pScale, tick);
    }

    let tAlpha = 1;
    if (spawnProgress < 0.22) tAlpha = 0;
    else if (spawnProgress < 0.50) tAlpha = (spawnProgress - 0.22) / 0.28;
    if (tAlpha > 0.02) {
      drawDetailedThanos(thanos, stones, camX, tick, thanosPose, tAlpha);
    }

    // Wanda's simultaneous dual crimson beams (left -> Thanos, right -> Vision)!
    if (thanosBeamOn || visionBlastStrength > 0.05) {
      drawWandaDualBeams(wanda.x, thanos.x, vision.x, camX, tick, thanosBeamOn, visionBlastStrength);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity !== undefined ? p.gravity : 0.12;
      p.life -= p.decay || 0.022;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, p.life);
      px(p.x - camX, p.y, p.size, p.size, p.color);
    }
    ctx.globalAlpha = 1;

    ctx.restore();

    // Pure blinding white THE SNAP flash!
    if (snapFlash > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, snapFlash)})`;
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
