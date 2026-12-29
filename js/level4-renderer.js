/**
 * ============================================================================
 * LEVEL 4: WAKANDA FOREST CLEARING & ORANGE SOUL WORLD RENDERER
 *   - Matches the Infinity War forest still: sunlit misty woodland clearing,
 *     rich earthy brown dirt path, towering mossy grey tree trunks, lush
 *     layered forest foliage, fallen log on the left, foreground palm ferns
 *   - Flipped layout: Vision on FAR LEFT, Wanda in LEFT-CENTER, Thanos enters
 *     from FAR RIGHT marching LEFT against Wanda's crimson beam!
 *   - Bigger (~1.32x) detailed hero characters consistent with Levels 1-3
 *   - Shockwave knocks Wanda back + dramatic movie screen blackout
 *   - Visible Time Stone emerald stream & piece-by-piece Vision reassembly!
 *   - Post-Snap Orange Soul World with crying Thanos & Young Gamora!
 * ============================================================================
 */
window.Level4Renderer = (() => {
  const VIEW_H = 380;
  const WORLD_W = 1900;
  const GROUND_Y = 332;
  const CHAR_SCALE = 1.32;

  let viewW = 960;
  let canvasRef = null;
  let ctx = null;

  // Sunlit forest dust / pollen motes
  const POLLEN = Array.from({ length: 85 }, (_, i) => ({
    nx: ((i * 59 + (i % 7) * 13) % 1000) / 1000,
    y: 26 + ((i * 41) % (VIEW_H - 64)),
    speed: 0.14 + (i % 4) * 0.06,
    size: i % 5 === 0 ? 3 : 2,
    phase: i * 0.75
  }));

  // Towering mossy woodland trunks (matching Image 1 dense Wakanda forest!)
  const BG_TREES = [
    { x: 75,  w: 36, bark: '#68645b', lit: '#9e9788' },
    { x: 255, w: 46, bark: '#5d574c', lit: '#908878' },
    { x: 465, w: 54, bark: '#4e463c', lit: '#7f7565' },
    { x: 690, w: 38, bark: '#635d52', lit: '#988f7e' },
    { x: 920, w: 48, bark: '#544d42', lit: '#877d6c' },
    { x: 1140, w: 42, bark: '#615b50', lit: '#948b7a' },
    { x: 1380, w: 52, bark: '#4f483e', lit: '#837968' },
    { x: 1620, w: 40, bark: '#5d574b', lit: '#918775' },
    { x: 1810, w: 46, bark: '#544d42', lit: '#857b6a' }
  ];

  const BUSH_CLUSTERS = [
    { x: 130, r: 58 }, { x: 350, r: 64 }, { x: 580, r: 52 }, { x: 810, r: 66 },
    { x: 1050, r: 58 }, { x: 1290, r: 62 }, { x: 1520, r: 56 }, { x: 1740, r: 64 }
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
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  }

  /**
   * --------------------------------------------------------------------------
   * A. SUNLIT WAKANDA WOODLAND CLEARING (Matches Image 1 Movie Still!)
   * --------------------------------------------------------------------------
   */
  function drawWakandaForestStill(camX, tick) {
    // 1. Bright Sunlit Forest Canopy & Golden-White Mist Backdrop
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0.0, '#2a3d24');
    sky.addColorStop(0.28, '#466135');
    sky.addColorStop(0.62, '#a3b38c');
    sky.addColorStop(0.88, '#e8e6d5');
    sky.addColorStop(1.0, '#c8b89d');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, viewW, GROUND_Y);

    // Bright sunlit white-gold forest fog drifting behind the clearing (like Image 1!)
    const fogBand = ctx.createLinearGradient(0, 150, 0, GROUND_Y - 10);
    fogBand.addColorStop(0.0, 'rgba(245, 246, 232, 0.0)');
    fogBand.addColorStop(0.45, 'rgba(242, 244, 230, 0.58)');
    fogBand.addColorStop(0.82, 'rgba(228, 224, 206, 0.65)');
    fogBand.addColorStop(1.0, 'rgba(176, 148, 114, 0.25)');
    ctx.fillStyle = fogBand;
    ctx.fillRect(0, 150, viewW, GROUND_Y - 160);

    // 2. Far Woodland Foliage Silhouette Layer (0.28x parallax)
    const fShift = camX * 0.28;
    BUSH_CLUSTERS.forEach((b, idx) => {
      const bx = b.x - fShift;
      if (bx < -120 || bx > viewW + 120) return;
      ctx.fillStyle = idx % 2 === 0 ? '#364b27' : '#4a6432';
      ctx.beginPath();
      ctx.ellipse(bx, 180 + (idx % 3) * 14, b.r * 1.45, b.r * 0.9, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // 3. Towering Mossy Grey-Brown Forest Tree Trunks & Dense Leafy Canopy (0.55x parallax)
    const tShift = camX * 0.55;
    BG_TREES.forEach((tr, idx) => {
      const tx = tr.x - tShift;
      if (tx + tr.w < -120 || tx > viewW + 120) return;

      // Natural flared trunk base
      poly([
        [tx - 10, GROUND_Y - 22], [tx, 20],
        [tx + tr.w, 20], [tx + tr.w + 12, GROUND_Y - 22]
      ], tr.bark);
      // Warm sunlit rim lighting along right edge of trunk
      poly([
        [tx + tr.w - 9, 20], [tx + tr.w, 20],
        [tx + tr.w + 12, GROUND_Y - 22], [tx + tr.w + 1, GROUND_Y - 22]
      ], tr.lit);
      // Mossy olive streaks along bark
      px(tx + 4, 90, 5, 75, 'rgba(92, 118, 62, 0.45)');

      // Dense overhead sunlit jungle canopy
      ctx.fillStyle = idx % 2 === 0 ? '#273a1e' : '#354f27';
      ctx.beginPath();
      ctx.ellipse(tx + tr.w * 0.5, 22, 108, 46, 0, 0, Math.PI * 2);
      ctx.fill();
      // Bright sun-dappled foliage highlights
      ctx.fillStyle = '#6f8f41';
      ctx.beginPath();
      ctx.ellipse(tx + tr.w * 0.5 + 18, 36, 56, 20, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Soft bright sunlit shafts slanting from upper-right into the clearing
    ctx.save();
    for (let r = 0; r < 5; r++) {
      const rx = 160 + r * 225 - (camX * 0.22) % 225;
      poly([
        [rx, 0], [rx + 64, 0],
        [rx - 88, GROUND_Y], [rx - 160, GROUND_Y]
      ], 'rgba(255, 252, 224, 0.14)');
    }
    ctx.restore();

    // 4. Lush Low Green Shrubs & Ferns lining the back edge of the dirt path (0.85x parallax)
    const bShift = camX * 0.85;
    for (let i = 0; i < 16; i++) {
      const bx = i * 145 + 30 - bShift;
      if (bx < -80 || bx > viewW + 80) continue;
      ctx.fillStyle = i % 2 === 0 ? '#4d6b2d' : '#658838';
      ctx.beginPath();
      ctx.ellipse(bx, GROUND_Y - 22, 54, 24, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#89ab4c';
      ctx.beginPath();
      ctx.ellipse(bx + 12, GROUND_Y - 24, 28, 12, 0, Math.PI, Math.PI * 2);
      ctx.fill();
    }

    // 5. Rich Earthy Warm Brown Forest Dirt Clearing Floor (Exact match to Image 1!)
    const dirt = ctx.createLinearGradient(0, GROUND_Y - 24, 0, VIEW_H);
    dirt.addColorStop(0.0, '#b59d7e'); // Sunlit misty trail edge
    dirt.addColorStop(0.28, '#8a6646'); // Warm sunlit woodland earth
    dirt.addColorStop(0.65, '#68462c'); // Rich reddish-brown forest dirt
    dirt.addColorStop(1.0, '#3e2717');  // Foreground shadow soil
    ctx.fillStyle = dirt;
    ctx.fillRect(0, GROUND_Y - 24, viewW, VIEW_H - (GROUND_Y - 24));

    // Sunlit warm dust clearing patches & fallen twigs along the trail (1.0x world scroll)
    for (let p = 0; p < 12; p++) {
      const gx = p * 185 + 70 - camX;
      if (gx < -140 || gx > viewW + 140) continue;
      ctx.fillStyle = 'rgba(224, 206, 176, 0.24)';
      ctx.beginPath();
      ctx.ellipse(gx, GROUND_Y - 6, 68, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      // Fallen weathered woodland branches/roots
      ctx.strokeStyle = '#4e3522';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(gx - 28, GROUND_Y + 6);
      ctx.lineTo(gx + 16, GROUND_Y + 2);
      ctx.lineTo(gx + 26, GROUND_Y + 9);
      ctx.stroke();
    }

    // Fallen Pale Mossy Log behind Vision on the FAR LEFT (iconic detail from Image 1!)
    const logX = 165 - camX;
    if (logX > -160 && logX < viewW + 160) {
      poly([
        [logX - 55, GROUND_Y + 8], [logX - 35, GROUND_Y - 12],
        [logX + 75, GROUND_Y - 34], [logX + 86, GROUND_Y - 20],
        [logX - 24, GROUND_Y + 12]
      ], '#8f8473', '#5c5346', 1.5);
      poly([
        [logX - 35, GROUND_Y - 12], [logX + 75, GROUND_Y - 34],
        [logX + 72, GROUND_Y - 27], [logX - 30, GROUND_Y - 6]
      ], '#d6cebe');
    }

    // Floating sunlit forest pollen motes
    POLLEN.forEach((s) => {
      const sx = ((s.nx * viewW - tick * s.speed - camX * 0.25) % viewW + viewW) % viewW;
      const sy = s.y + Math.sin(tick * 0.03 + s.phase) * 5;
      ctx.globalAlpha = 0.30 + 0.40 * Math.abs(Math.sin(tick * 0.04 + s.phase));
      px(sx, sy, s.size, s.size, '#fef9c3');
    });
    ctx.globalAlpha = 1;
  }

  /**
   * Lush foreground tropical palm fern fronds framing the lower corners (like Image 1!)
   */
  function drawForegroundFerns(camX) {
    const fShift = (camX * 1.15) % 900;
    const drawFrond = (baseX, baseY, angle, len, col) => {
      ctx.save();
      ctx.translate(baseX, baseY);
      ctx.rotate(angle);
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(len * 0.5, -14, len, -4);
      ctx.stroke();
      for (let i = 1; i <= 9; i++) {
        const t = i / 10;
        const lx = len * t;
        const ly = -Math.sin(t * Math.PI) * 10;
        const leafL = (1 - t * 0.55) * 18;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(lx, ly - leafL * 0.45, 3, leafL * 0.55, -0.35, 0, Math.PI * 2);
        ctx.ellipse(lx, ly + leafL * 0.45, 3, leafL * 0.55, 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const leftX = 35 - (fShift * 0.12);
    drawFrond(leftX, VIEW_H + 6, -0.78, 125, '#2f4d1d');
    drawFrond(leftX + 35, VIEW_H + 10, -0.52, 138, '#4f7a2c');
    drawFrond(leftX + 85, VIEW_H + 12, -0.32, 118, '#6f9c3d');

    const rightX = viewW - 25 - (fShift * 0.08);
    drawFrond(rightX, VIEW_H + 8, -2.55, 115, '#2f4d1d');
    drawFrond(rightX - 30, VIEW_H + 12, -2.75, 100, '#4f7a2c');
  }

  /**
   * --------------------------------------------------------------------------
   * B. BIGGER HIGH-DETAIL WANDA MAXIMOFF (Between Vision Left & Thanos Right!)
   * --------------------------------------------------------------------------
   */
  function drawDetailedWanda(wanda, camX, tick) {
    const sx = Math.round((wanda.x + (wanda.knockOffsetX || 0)) - camX);
    if (sx < -180 || sx > viewW + 180) return;

    const sy = GROUND_Y - Math.round(wanda.knockLiftY || 0);
    const isChanneling = wanda.pose === 'dualBeam' || wanda.pose === 'overload';
    const isKnockedDown = wanda.pose === 'knockedDown' || wanda.pose === 'pushed';
    const isKneeling = wanda.pose === 'kneeling';

    // Ground shadow
    px(sx - 28, GROUND_Y - 3, 56, 6, 'rgba(30, 18, 10, 0.45)');

    if (isChanneling) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const r = wanda.pose === 'overload' ? 115 : 82;
      const g = ctx.createRadialGradient(sx, sy - 58, 6, sx, sy - 58, r);
      g.addColorStop(0, 'rgba(255, 45, 85, 0.72)');
      g.addColorStop(0.5, 'rgba(225, 29, 72, 0.28)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(sx - r, sy - 58 - r, r * 2, r * 2);
      ctx.restore();
    }

    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(CHAR_SCALE, CHAR_SCALE);

    // Knocked back onto the dirt clearing by the Mind Stone explosion!
    if (isKnockedDown) {
      px(-28, -11, 56, 10, '#881337'); // Crimson long coat splayed on dirt
      px(-22, -15, 30, 10, '#be123c'); // Corset/torso
      px(-24, -10, 16, 6, '#1e1b2e');  // Legs
      px(8, -18, 13, 12, '#fde68a');   // Face looking toward Vision's ashes
      px(5, -21, 18, 7, '#9a3412');    // Flowing auburn hair
      px(10, -14, 3, 2, '#1e293b');
      ctx.restore();

      ctx.fillStyle = '#fecdd3';
      ctx.font = 'bold 11px Silkscreen, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('WANDA', sx, sy - 34);
      ctx.textAlign = 'left';
      return;
    }

    if (isKneeling) ctx.translate(0, 14);

    // Flowing Crimson Scarlet Witch Long Coat with darker shadow folds
    const coatSway = Math.round(Math.sin(tick * 0.14) * 3);
    px(-17 - coatSway, -49, 34 + coatSway * 2, 43, '#70102c');
    px(-14, -47, 28, 39, '#9f1239');
    px(-10, -45, 20, 34, '#be123c');

    // Dark Trousers & Boots
    if (!isKneeling) {
      px(-10, -22, 8, 22, '#1e1b2e');
      px(2, -22, 8, 22, '#1e1b2e');
      px(-11, -7, 9, 7, '#0f172a');
      px(2, -7, 9, 7, '#0f172a');
    } else {
      px(-12, -22, 24, 9, '#1e1b2e');
    }

    // Detailed Crimson Leather Corset & Jacket Torso
    px(-11, -52, 22, 30, '#881337');
    px(-8, -50, 16, 24, '#e11d48');
    px(-5, -48, 10, 16, '#4c0519'); // Center corset seam
    px(-2, -46, 4, 12, '#9f1239');  // Highlight lacing

    // ICONIC DUAL-BEAM ARMS (Matches Image 1: LEFT arm -> Vision, RIGHT arm -> Thanos!)
    if (isChanneling) {
      const lp = Math.round(Math.sin(tick * 0.36) * 2);
      // Left Arm extended LEFT toward Vision
      px(-30, -47, 20, 6, '#9f1239');
      px(-34, -48, 7, 8, '#fde68a');
      px(-40 - lp, -52 - lp, 13 + lp * 2, 13 + lp * 2, '#ff2d55');
      px(-36, -49, 6, 6, '#fff1f2');

      // Right Arm extended RIGHT holding back Thanos!
      px(10, -47, 20, 6, '#9f1239');
      px(27, -48, 7, 8, '#fde68a');
      px(28 - lp, -52 - lp, 13 + lp * 2, 13 + lp * 2, '#ff2d55');
      px(31, -49, 6, 6, '#fff1f2');
    } else {
      px(-17, -47, 6, 21, '#9f1239');
      px(-17, -28, 5, 5, '#fde68a');
      px(11, -47, 6, 21, '#9f1239');
      px(12, -28, 5, 5, '#fde68a');
    }

    // Detailed Flowing Auburn Hair, Sculpted Face & Glowing Scarlet Eyes
    px(-12, -71, 24, 26, '#7c2d12');
    px(-10, -70, 20, 20, '#b45309');
    px(-7, -66, 14, 15, '#fde68a');
    px(-10, -70, 20, 5, '#7c2d12');
    const eyeCol = isChanneling ? '#ff2d55' : '#1e293b';
    px(-5, -60, 3, 2, eyeCol);
    px(2, -60, 3, 2, eyeCol);
    if (isChanneling) {
      px(-4, -60, 1, 1, '#ffffff');
      px(3, -60, 1, 1, '#ffffff');
    }

    ctx.restore();

    ctx.fillStyle = '#fff1f2';
    ctx.font = 'bold 11px Silkscreen, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('WANDA', sx, sy - Math.round((isKneeling ? 76 : 100)));
    ctx.textAlign = 'left';
  }

  /**
   * --------------------------------------------------------------------------
   * C. BIGGER HIGH-DETAIL VISION (FAR LEFT — Piece-by-Piece Time Reassembly!)
   * --------------------------------------------------------------------------
   */
  function drawDetailedVision(vision, camX, tick, rewindProgress = 0, crackLevel = 0) {
    const sx = Math.round(vision.x - camX);
    if (sx < -180 || sx > viewW + 180) return;

    // 1. Drained Pale Lifeless Grey-White Vision lying on the dirt after Mind Stone extraction
    if (vision.pose === 'drained') {
      ctx.save();
      ctx.translate(sx, GROUND_Y);
      ctx.scale(CHAR_SCALE, CHAR_SCALE);
      px(-32, -3, 66, 5, 'rgba(25, 16, 10, 0.55)');
      px(-28, -9, 54, 7, '#64748b');
      px(-24, -13, 36, 10, '#94a3b8');
      px(-16, -12, 24, 8, '#cbd5e1');
      px(12, -14, 14, 11, '#cbd5e1');
      px(17, -13, 4, 3, '#1e293b'); // Empty forehead Mind Stone cavity
      ctx.restore();
      return;
    }

    // 2. SHATTERED -> VISIBLY COMING BACK TOGETHER VIA THE TIME STONE!
    if (vision.pose === 'shattered') {
      const baseY = GROUND_Y - 6;

      // Glowing Emerald Time Stone Mandala Rings spinning BACKWARD around Vision!
      if (rewindProgress > 0.01) {
        ctx.save();
        ctx.translate(sx, baseY - 52);
        // Outer spinning Time Stone ring
        ctx.rotate(-tick * 0.085);
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, 74 - rewindProgress * 12, 0, Math.PI * 2);
        ctx.stroke();

        // Inner rotating emerald square mandala
        ctx.rotate(-tick * 0.06);
        ctx.strokeStyle = '#6ee7b7';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(-42, -42, 84, 84);
        ctx.rotate(Math.PI / 4);
        ctx.strokeStyle = '#a7f3d0';
        ctx.strokeRect(-38, -38, 76, 76);
        ctx.restore();

        // Bright emerald radial time-field glow behind reassembling Vision
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const tg = ctx.createRadialGradient(sx, baseY - 52, 8, sx, baseY - 52, 95);
        tg.addColorStop(0, 'rgba(110, 231, 183, 0.55)');
        tg.addColorStop(0.6, 'rgba(16, 185, 129, 0.25)');
        tg.addColorStop(1, 'rgba(16, 185, 129, 0)');
        ctx.fillStyle = tg;
        ctx.fillRect(sx - 95, baseY - 147, 190, 190);
        ctx.restore();
      }

      // Scattered golden Mind Stone & Vibranium shards flying BACK inward as rewindProgress -> 1!
      const scatter = Math.pow(1 - rewindProgress, 1.35);
      for (let i = 0; i < 18; i++) {
        const ang = (i * Math.PI * 2) / 18 + (1 - rewindProgress) * 1.8;
        const dist = 8 + scatter * (95 + (i % 3) * 28);
        const fx = sx + Math.cos(ang) * dist;
        const fy = baseY - 56 + Math.sin(ang) * dist * 0.72;
        px(fx - 3, fy - 3, 7, 7, i % 3 === 0 ? '#facc15' : i % 3 === 1 ? '#6ee7b7' : '#fef08a');
      }

      // VISIBLY RECONSTRUCTING VISION PIECE-BY-PIECE!
      if (rewindProgress > 0.04) {
        const ease = 1 - Math.pow(1 - rewindProgress, 2);
        const off = (1 - ease) * 48;

        ctx.save();
        ctx.globalAlpha = Math.min(1, 0.22 + ease * 0.85);
        ctx.translate(sx, baseY);
        ctx.scale(CHAR_SCALE, CHAR_SCALE);

        // Piece 1: Golden Cape flying back from left
        px(-26 - off * 0.9, -50 - off * 0.2, 22, 46, '#ca8a04');
        px(-22 - off * 0.9, -48 - off * 0.2, 14, 40, '#facc15');

        // Piece 2: Kneeling Teal Legs reassembling from bottom
        px(-10, -16 + off * 0.4, 10, 16, '#115e59');
        px(2, -12 + off * 0.4, 12, 12, '#115e59');

        // Piece 3: Teal & Gold Vibranium Torso converging from right
        px(-13 + off * 0.65, -48, 26, 32, '#0f766e');
        px(-9 + off * 0.65, -46, 18, 26, '#134e4a');
        px(-13 + off * 0.65, -48, 26, 5, '#ca8a04');
        px(-4 + off * 0.65, -42, 8, 16, '#9f1239');

        // Piece 4: Crimson & Silver Head descending back into place from above!
        px(-8, -66 - off * 0.95, 16, 18, '#be123c');
        px(-9, -58 - off * 0.95, 4, 9, '#94a3b8');
        px(5, -58 - off * 0.95, 4, 9, '#94a3b8');
        px(-5, -58 - off * 0.95, 3, 2, '#e0f2fe');
        px(2, -58 - off * 0.95, 3, 2, '#e0f2fe');

        // Piece 5: Glowing Golden MIND STONE snapping straight back into his forehead!
        px(-3 + off * 0.5, -64 - off * 1.25, 7, 6, '#facc15');
        px(-2 + off * 0.5, -63 - off * 1.25, 4, 4, '#ffffff');

        ctx.restore();

        ctx.fillStyle = '#a7f3d0';
        ctx.font = 'bold 11px Silkscreen, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`TIME REWINDING ${Math.round(rewindProgress * 100)}%`, sx, baseY - 122);
        ctx.textAlign = 'left';
      }
      return;
    }

    // 3. Normal Kneeling / Cracked Vision (FAR LEFT, facing RIGHT toward Wanda & Thanos!)
    const tremor = crackLevel > 0 ? Math.round(Math.sin(tick * 0.65) * (1 + crackLevel * 2.5)) : 0;
    const sy = GROUND_Y - 4;
    px(sx - 28, GROUND_Y - 3, 56, 6, 'rgba(30, 18, 10, 0.48)');

    // Golden Mind Stone + Scarlet Crack Halo
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(sx + 2, sy - 78, 3, sx + 2, sy - 78, 48 + crackLevel * 28);
    g.addColorStop(0, crackLevel > 0.5 ? 'rgba(255, 65, 95, 0.78)' : 'rgba(250, 204, 21, 0.72)');
    g.addColorStop(0.5, 'rgba(250, 204, 21, 0.25)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(sx - 80, sy - 158, 164, 164);
    ctx.restore();

    ctx.save();
    ctx.translate(sx + tremor, sy);
    ctx.scale(CHAR_SCALE, CHAR_SCALE);

    // Golden Synthezoid Cape draped to the LEFT (behind Vision)
    const capeWave = Math.round(Math.sin(tick * 0.08) * 3);
    px(-27 - capeWave, -49, 22 + capeWave, 46, '#ca8a04');
    px(-23 - capeWave, -47, 14 + capeWave, 40, '#facc15');

    // Kneeling Teal Vibranium Legs & Gold Boots
    px(-11, -16, 10, 16, '#115e59');
    px(1, -13, 12, 13, '#115e59');
    px(1, -5, 12, 5, '#ca8a04');

    // Detailed Teal & Gold Vibranium Torso
    px(-13, -47, 26, 33, '#0f766e');
    px(-9, -45, 18, 27, '#134e4a');
    px(-13, -47, 26, 5, '#ca8a04');
    px(-4, -41, 8, 17, '#9f1239');
    px(-13, -24, 26, 4, '#eab308');

    // Arms bracing on the dirt
    px(-18, -43, 6, 19, '#0f766e');
    px(12, -43, 6, 19, '#0f766e');

    // Detailed Crimson Face with Silver Cheek & Jaw Plating
    px(-8, -65, 16, 18, '#be123c');
    px(-9, -57, 4, 9, '#94a3b8');
    px(5, -57, 4, 9, '#94a3b8');
    px(-6, -50, 12, 3, '#cbd5e1');
    px(-4, -57, 3, 2, '#e0f2fe');
    px(3, -57, 3, 2, '#e0f2fe');

    // BLAZING GOLDEN MIND STONE ON FOREHEAD (with visible scarlet fracture arcs!)
    const mp = Math.round(Math.sin(tick * 0.25) * 1.5);
    px(-2 - mp, -63 - mp, 6 + mp * 2, 5 + mp * 2, '#facc15');
    px(-1, -62, 4, 3, '#ffffff');
    if (crackLevel > 0.12) {
      ctx.strokeStyle = '#ff2d55';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -61);
      ctx.lineTo(-9 - crackLevel * 8, -67);
      ctx.moveTo(2, -61);
      ctx.lineTo(10 + crackLevel * 8, -65);
      if (crackLevel > 0.45) {
        ctx.moveTo(1, -62);
        ctx.lineTo(1, -74 - crackLevel * 6);
      }
      ctx.stroke();
    }

    ctx.restore();

    // Nameplate + Live Mind Stone Stability Bar
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 11px Silkscreen, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('VISION', sx, sy - 108);

    const barW = 76;
    const integrity = Math.max(0, 1 - crackLevel);
    px(sx - barW / 2, sy - 101, barW, 8, 'rgba(15, 23, 42, 0.85)');
    px(sx - barW / 2 + 1, sy - 100, Math.round((barW - 2) * integrity), 6, integrity > 0.45 ? '#facc15' : '#ff2d55');
    ctx.textAlign = 'left';
  }

  /**
   * --------------------------------------------------------------------------
   * D. WANDA'S DUAL SCARLET CHAOS BEAMS (Exact Image 1 Geometry!)
   *    - LEFT BEAM: Wanda's left hand -> Vision (FAR LEFT)
   *    - RIGHT BEAM: Wanda's right hand -> Thanos's Gauntlet Shield (RIGHT!)
   * --------------------------------------------------------------------------
   */
  function drawWandaDualBeams(wandaX, thanosX, visionX, camX, tick, thanosBeamOn, visionBlastStrength) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // 1. RIGHT SCARLET BEAM: Wanda -> pushing THANOS (on the RIGHT!)
    if (thanosBeamOn) {
      const fromX = wandaX + 40 - camX;
      const fromY = GROUND_Y - 62;
      const toX = thanosX - 34 - camX;
      const toY = GROUND_Y - 82;

      ctx.strokeStyle = 'rgba(225, 29, 72, 0.90)';
      ctx.lineWidth = 18 + Math.sin(tick * 0.55) * 4;
      ctx.beginPath();
      ctx.moveTo(fromX, fromY);
      ctx.quadraticCurveTo((fromX + toX) * 0.5, (fromY + toY) * 0.5 - 10 + Math.sin(tick * 0.42) * 7, toX, toY);
      ctx.stroke();

      ctx.strokeStyle = '#ffe4e6';
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(fromX, fromY);
      ctx.quadraticCurveTo((fromX + toX) * 0.5, (fromY + toY) * 0.5 - 10 + Math.sin(tick * 0.42) * 7, toX, toY);
      ctx.stroke();

      // Blazing Space/Power Stone violet-blue deflection shield on Thanos's raised gauntlet (just like Image 1!)
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(toX + 6, toY, 32 + Math.sin(tick * 0.45) * 4, Math.PI * 0.58, Math.PI * 1.42);
      ctx.stroke();
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(toX + 4, toY, 26, Math.PI * 0.62, Math.PI * 1.38);
      ctx.stroke();
    }

    // 2. LEFT SCARLET BEAM: Wanda -> blasting VISION'S MIND STONE (on the LEFT!)
    if (visionBlastStrength > 0.05) {
      const fromX = wandaX - 40 - camX;
      const fromY = GROUND_Y - 62;
      const toX = visionX + 6 - camX;
      const toY = GROUND_Y - 82;

      const outerW = Math.round(12 * visionBlastStrength + Math.sin(tick * 0.6) * 3.5);
      ctx.strokeStyle = visionBlastStrength > 1.1 ? 'rgba(255, 20, 65, 0.96)' : 'rgba(225, 29, 72, 0.85)';
      ctx.lineWidth = Math.max(6, outerW);
      ctx.beginPath();
      ctx.moveTo(fromX, fromY);
      ctx.lineTo(toX, toY);
      ctx.stroke();

      ctx.strokeStyle = visionBlastStrength > 1.1 ? '#ffffff' : '#ffe4e6';
      ctx.lineWidth = Math.max(2.5, Math.round(outerW * 0.4));
      ctx.beginPath();
      ctx.moveTo(fromX, fromY);
      ctx.lineTo(toX, toY);
      ctx.stroke();

      // Impact flare on Vision's forehead
      const flareR = Math.round(18 * visionBlastStrength + Math.sin(tick * 0.5) * 4);
      const fg = ctx.createRadialGradient(toX, toY, 2, toX, toY, flareR);
      fg.addColorStop(0, 'rgba(255, 255, 240, 0.96)');
      fg.addColorStop(0.5, 'rgba(255, 45, 85, 0.78)');
      fg.addColorStop(1, 'rgba(255, 45, 85, 0)');
      ctx.fillStyle = fg;
      ctx.fillRect(toX - flareR, toY - flareR, flareR * 2, flareR * 2);
    }

    ctx.restore();
  }

  /**
   * --------------------------------------------------------------------------
   * E. VISIBLE EMERALD TIME STONE STREAM (Thanos's Gauntlet -> Reassembling Vision!)
   * --------------------------------------------------------------------------
   */
  function drawTimeStoneStream(thanosX, visionX, camX, tick, rewindProgress) {
    if (rewindProgress <= 0.01) return;
    const fromX = thanosX - 32 - camX;
    const fromY = GROUND_Y - 106;
    const toX = visionX - camX;
    const toY = GROUND_Y - 62;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Emerald Time Stone mandala spinning on Thanos's Gauntlet!
    ctx.save();
    ctx.translate(fromX, fromY);
    ctx.rotate(-tick * 0.11);
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#a7f3d0';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-16, -16, 32, 32);
    ctx.restore();

    // Flowing emerald time-stream ribbon arcing from Gauntlet to Vision
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.75)';
    ctx.lineWidth = 10 + Math.sin(tick * 0.35) * 3;
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.quadraticCurveTo((fromX + toX) * 0.5, fromY - 46, toX, toY);
    ctx.stroke();

    ctx.strokeStyle = '#a7f3d0';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.quadraticCurveTo((fromX + toX) * 0.5, fromY - 46, toX, toY);
    ctx.stroke();

    ctx.restore();
  }

  /**
   * --------------------------------------------------------------------------
   * F. BIGGER HIGH-DETAIL THANOS (Consistent with Levels 1-3 + Crying Tear Option!)
   * --------------------------------------------------------------------------
   */
  function drawDetailedThanos(thanos, stones, camX, tick, pose = 'idle', alpha = 1, crying = false) {
    const sx = Math.round(thanos.x - camX);
    const sy = Math.round(thanos.y);
    const isMoving = (Math.abs(thanos.vx) > 0.25 && pose === 'idle') || pose === 'pushForward';
    const stride = isMoving ? Math.round(Math.sin(tick * 0.28) * 5) : 0;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(sx, sy);
    ctx.scale(thanos.facing * CHAR_SCALE, CHAR_SCALE);

    px(-28, -5, 56, 7, 'rgba(28, 16, 10, 0.48)');

    // 6-Stone Rainbow Cosmic Surge Aura!
    if (pose === 'sixStoneSurge') {
      const colors = ['#c084fc', '#38bdf8', '#ff3b5c', '#f59e0b', '#10b981', '#facc15'];
      for (let i = 0; i < 6; i++) {
        const ang = tick * 0.12 + (i * Math.PI * 2) / 6;
        const ox = 22 + Math.cos(ang) * 25;
        const oy = -78 + Math.sin(ang) * 25;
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

    // Sleeveless Infinity War Battle Vest (Consistent across all 4 levels!)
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
        pushForward: 'rgba(96, 165, 250, 0.55)',
        channelTime: 'rgba(16, 185, 129, 0.68)',
        sixStoneSurge: 'rgba(255, 250, 220, 0.74)'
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
      px(19, -39, 13, 16, crying ? '#785a32' : '#d9b36c'); // Scorched gauntlet in Soul World!
      px(21, -37, 9, 12, crying ? '#a17c42' : '#f7d58b');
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

    // Animated glistening tears rolling down Thanos's cheeks in the Soul World!
    if (crying) {
      const tearDrop1 = (tick * 0.35) % 14;
      const tearDrop2 = ((tick * 0.35) + 7) % 14;
      px(5, -73 + tearDrop1, 2, 4, '#bae6fd');
      px(5, -73 + tearDrop1, 1, 2, '#ffffff');
      px(-6, -73 + tearDrop2, 2, 4, '#bae6fd');
      px(-6, -73 + tearDrop2, 1, 2, '#ffffff');
    }

    ctx.restore();
  }

  /**
   * --------------------------------------------------------------------------
   * G. POST-SNAP ORANGE SOUL WORLD (Matches Image 2: "What did it cost?" — "Everything.")
   * --------------------------------------------------------------------------
   */
  function drawYoungGamora(x, y, tick) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(CHAR_SCALE * 0.85, CHAR_SCALE * 0.85);

    // Subtle reflection in the shallow amber Soul World water
    ctx.globalAlpha = 0.25;
    px(-10, 2, 20, 18, '#7c2d12');
    ctx.globalAlpha = 1;

    // Burgundy/Crimson Tunic Dress (warmly lit by orange Soul World mist, like Image 2!)
    px(-10, -14, 7, 14, '#581c2c');
    px(3, -14, 7, 14, '#581c2c');
    px(-13, -44, 26, 32, '#881337');
    px(-10, -42, 20, 28, '#be123c');
    px(-17, -41, 5, 19, '#881337');
    px(12, -41, 5, 19, '#881337');

    // Young Gamora Head & Reddish-Magenta Curly Hair haloed by Soul World light!
    px(-12, -64, 24, 22, '#9f1239');
    px(-10, -66, 20, 8, '#e11d48');
    px(-8, -60, 16, 16, '#84cc16'); // Green-tinted skin softly warmed by orange light
    px(-8, -60, 16, 16, 'rgba(251, 146, 60, 0.35)');
    px(-5, -54, 3, 2, '#1e293b');
    px(2, -54, 3, 2, '#1e293b');
    px(-3, -49, 6, 1.5, '#7f1d1d');

    ctx.restore();

    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 11px Silkscreen, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('YOUNG GAMORA', Math.round(x), Math.round(y) - 86);
    ctx.textAlign = 'left';
  }

  function drawSoulWorldScene(stones, tick) {
    // 1. Iconic Glowing Orange-Gold Soul World Sky (Exact palette of Image 2!)
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y - 12);
    sky.addColorStop(0.0, '#c2410c');
    sky.addColorStop(0.32, '#f97316');
    sky.addColorStop(0.64, '#fde68a');
    sky.addColorStop(0.86, '#fb923c');
    sky.addColorStop(1.0, '#9a3412');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, viewW, GROUND_Y - 12);

    // Drifting glowing warm amber mist clouds across the Soul World
    for (let i = 0; i < 6; i++) {
      const mx = ((i * 250 + tick * 0.25) % (viewW + 260)) - 130;
      const my = 75 + (i % 3) * 58;
      const mg = ctx.createRadialGradient(mx, my, 12, mx, my, 145);
      mg.addColorStop(0, 'rgba(255, 247, 214, 0.34)');
      mg.addColorStop(0.6, 'rgba(251, 146, 60, 0.14)');
      mg.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = mg;
      ctx.fillRect(mx - 145, my - 145, 290, 290);
    }

    // 2. Shallow Reflective Amber Soul World Water Plane
    const water = ctx.createLinearGradient(0, GROUND_Y - 12, 0, VIEW_H);
    water.addColorStop(0.0, '#9a3412');
    water.addColorStop(0.35, '#7c2d12');
    water.addColorStop(1.0, '#431407');
    ctx.fillStyle = water;
    ctx.fillRect(0, GROUND_Y - 12, viewW, VIEW_H - (GROUND_Y - 12));

    // Gentle golden water ripples
    ctx.fillStyle = 'rgba(254, 243, 199, 0.22)';
    for (let r = 0; r < 14; r++) {
      const rx = ((r * 130 + Math.sin(tick * 0.03 + r) * 18) % viewW + viewW) % viewW;
      const ry = GROUND_Y + (r % 5) * 9;
      ctx.fillRect(rx, ry, 42 + (r % 3) * 16, 2);
    }

    // 3. Crying Thanos (left-center, facing RIGHT) & Young Gamora (right-center)!
    const thanosSoul = { x: viewW * 0.37, y: GROUND_Y + 4, vx: 0, facing: 1 };
    drawDetailedThanos(thanosSoul, stones, 0, tick, 'idle', 1, true);
    drawYoungGamora(viewW * 0.65, GROUND_Y + 4, tick);
  }

  function drawSpaceWarpPortal(sx, sy, scale, tick) {
    if (scale <= 0.02) return;
    const maxW = Math.round(96 * scale);
    const maxH = Math.round(172 * scale);
    if (maxW < 4) return;
    ctx.fillStyle = 'rgba(14, 165, 233, 0.32)';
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
    spawnPortalX = 1660,
    thanosBeamOn = false,
    visionBlastStrength = 0,
    visionCrackLevel = 0,
    rewindProgress = 0,
    explosionFlash = 0,
    blackoutAlpha = 0,
    snapFlash = 0,
    inSoulWorld = false,
    shakeX = 0,
    shakeY = 0
  }) {
    ctx.clearRect(0, 0, viewW, VIEW_H);

    // Post-Snap Orange Soul World Mode!
    if (inSoulWorld) {
      drawSoulWorldScene(stones, tick);
      if (snapFlash > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, snapFlash)})`;
        ctx.fillRect(0, 0, viewW, VIEW_H);
      }
      return;
    }

    ctx.save();
    if (shakeX || shakeY) ctx.translate(shakeX, shakeY);

    drawWakandaForestStill(camX, tick);
    drawDetailedVision(vision, camX, tick, rewindProgress, visionCrackLevel);
    drawDetailedWanda(wanda, camX, tick);

    if (spawnProgress < 1) {
      const pScale = spawnProgress < 0.25
        ? spawnProgress / 0.25
        : spawnProgress > 0.72
          ? Math.max(0, (1 - spawnProgress) / 0.28)
          : 1;
      drawSpaceWarpPortal(spawnPortalX - camX, GROUND_Y - 68, pScale, tick);
    }

    let tAlpha = 1;
    if (spawnProgress < 0.22) tAlpha = 0;
    else if (spawnProgress < 0.50) tAlpha = (spawnProgress - 0.22) / 0.28;
    if (tAlpha > 0.02) {
      drawDetailedThanos(thanos, stones, camX, tick, thanosPose, tAlpha, false);
    }

    // Wanda's simultaneous dual crimson beams (left -> Vision, right -> Thanos!)
    if (thanosBeamOn || visionBlastStrength > 0.05) {
      drawWandaDualBeams(wanda.x, thanos.x, vision.x, camX, tick, thanosBeamOn, visionBlastStrength);
    }

    // Visible Emerald Time Stone Stream from Thanos's Gauntlet -> Reassembling Vision!
    if (rewindProgress > 0.01) {
      drawTimeStoneStream(thanos.x, vision.x, camX, tick, rewindProgress);
    }

    // Foreground particles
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

    // Lush foreground palm ferns (matching Image 1!)
    drawForegroundFerns(camX);

    ctx.restore();

    // Golden-Scarlet Mind Stone Shockwave Flash!
    if (explosionFlash > 0) {
      ctx.fillStyle = `rgba(255, 240, 175, ${Math.min(1, explosionFlash)})`;
      ctx.fillRect(0, 0, viewW, VIEW_H);
    }

    // Movie-Accurate Pitch-Black Explosion Blackout!
    if (blackoutAlpha > 0) {
      ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(1, blackoutAlpha)})`;
      ctx.fillRect(0, 0, viewW, VIEW_H);
    }

    // Pure Blinding White THE SNAP Flash!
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
