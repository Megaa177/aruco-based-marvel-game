/**
 * ============================================================================
 * LEVEL 4: WAKANDA FOREST — PAINTERLY FOREST CLEARING, VISION & 6-STONE SNAP
 *   - Misty overcast emerald-teal Wakandan forest with diagonal sunlit shafts,
 *     distant Golden City spires & energy dome rim, towering canopy trees & moss
 *   - High-detail defined Vision (crimson/silver face, golden Mind Stone, teal
 *     Vibranium suit, golden cape, beam/shattered/lifted/drained-grey poses)
 *   - High-detail Thanos with ALL 6 INFINITY STONES + 6-Stone Rainbow Surge
 *   - Mind Stone Beam, Emerald Time Stone Rewind Rings & Pure-White Snap Flash
 * ============================================================================
 */
window.Level4Renderer = (() => {
  const VIEW_H = 380;
  const WORLD_W = 1950;
  const GROUND_Y = 326;

  let viewW = 960;
  let canvasRef = null;
  let ctx = null;

  // Drifting Wakandan forest pollen / mist specks
  const SPORES = Array.from({ length: 85 }, (_, i) => ({
    nx: ((i * 59 + (i % 7) * 13) % 1000) / 1000,
    y: 25 + ((i * 41) % (VIEW_H - 60)),
    speed: 0.14 + (i % 4) * 0.06,
    size: i % 5 === 0 ? 3 : 2,
    phase: i * 0.75
  }));

  // Non-repeating towering Wakandan forest trunks (midground & background)
  const BG_TREES = [
    { x: 90,   w: 32 }, { x: 245, w: 44 }, { x: 430, w: 28 }, { x: 615, w: 48 },
    { x: 820,  w: 36 }, { x: 1030, w: 42 }, { x: 1210, w: 30 }, { x: 1440, w: 46 },
    { x: 1680, w: 38 }, { x: 1840, w: 44 }
  ];

  const MOSS_ROCKS = [
    { x: 210, w: 54, h: 18 }, { x: 490, w: 68, h: 22 }, { x: 760, w: 44, h: 15 },
    { x: 1060, w: 62, h: 20 }, { x: 1320, w: 48, h: 16 }, { x: 1690, w: 72, h: 24 }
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
   * A. PAINTERLY WAKANDA FOREST CLEARING
   * --------------------------------------------------------------------------
   */
  function drawWakandaWorld(camX, tick) {
    // 1. Overcast Misty Silver-Teal Wakandan Forest Sky
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0.0, '#101d1b');
    sky.addColorStop(0.32, '#1f3632');
    sky.addColorStop(0.68, '#3d5c54');
    sky.addColorStop(1.0, '#6c8a7e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, viewW, GROUND_Y);

    // Distant Wakandan Golden City Spires & Faint Blue Energy Dome Rim (0.14x parallax)
    const cityX = 460 - camX * 0.14;
    if (cityX > -240 && cityX < viewW + 240) {
      // Faint holographic blue shield dome arc over distant Wakanda
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cityX, GROUND_Y, 195, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Sleek curved Wakandan skyscraper silhouettes
      poly([[cityX - 65, GROUND_Y], [cityX - 55, 165], [cityX - 38, 145], [cityX - 24, GROUND_Y]], 'rgba(22, 42, 40, 0.55)');
      poly([[cityX - 22, GROUND_Y], [cityX - 10, 118], [cityX + 12, 132], [cityX + 24, GROUND_Y]], 'rgba(18, 36, 35, 0.62)');
      poly([[cityX + 26, GROUND_Y], [cityX + 38, 175], [cityX + 58, 162], [cityX + 70, GROUND_Y]], 'rgba(22, 42, 40, 0.52)');
    }

    // 2. Diagonal Soft Sunbeams Filtering Through Forest Canopy
    ctx.save();
    for (let r = 0; r < 5; r++) {
      const rx = 140 + r * 230 - (camX * 0.22) % 230;
      poly([
        [rx, 0], [rx + 56, 0],
        [rx - 80, GROUND_Y], [rx - 150, GROUND_Y]
      ], 'rgba(218, 245, 232, 0.06)');
    }
    ctx.restore();

    // 3. Far Forest Silhouette Ridge (0.28x parallax)
    const fShift = camX * 0.28;
    poly([
      [-40, GROUND_Y], [-40, 210], [110 - fShift, 175], [270 - fShift, 205],
      [440 - fShift, 162], [620 - fShift, 198], [820 - fShift, 170],
      [1040 - fShift, 204], [1260 - fShift, 168], [1500 - fShift, 196],
      [viewW + 80, 180], [viewW + 80, GROUND_Y]
    ], '#1c332d');

    // 4. Midground Towering Wakandan Trees & Lush Canopy Arches (0.58x parallax)
    const tShift = camX * 0.58;
    BG_TREES.forEach((tr, idx) => {
      const tx = tr.x - tShift;
      if (tx + tr.w < -120 || tx > viewW + 120) return;
      // Tapered organic tree trunk
      poly([
        [tx - 6, GROUND_Y], [tx, 35],
        [tx + tr.w, 35], [tx + tr.w + 8, GROUND_Y]
      ], '#16241f');
      // Sunlit moss edge on right of trunk
      poly([
        [tx + tr.w - 6, 35], [tx + tr.w, 35],
        [tx + tr.w + 8, GROUND_Y], [tx + tr.w, GROUND_Y]
      ], 'rgba(94, 148, 122, 0.25)');
      // Overlapping leafy canopy clusters overhead
      ctx.fillStyle = idx % 2 === 0 ? '#11221d' : '#172e27';
      ctx.beginPath();
      ctx.ellipse(tx + tr.w * 0.5, 28, 95, 42, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Soft Misty Forest Fog near the clearing floor
    const mist = ctx.createLinearGradient(0, 210, 0, GROUND_Y);
    mist.addColorStop(0, 'rgba(148, 196, 178, 0)');
    mist.addColorStop(0.6, 'rgba(148, 196, 178, 0.16)');
    mist.addColorStop(1, 'rgba(20, 42, 34, 0.42)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, 210, viewW, GROUND_Y - 210);

    // 5. Mossy Boulders & Ferns along the Clearing (1.0x world scroll)
    MOSS_ROCKS.forEach((b) => {
      const bx = b.x - camX;
      if (bx + b.w < -20 || bx > viewW + 20) return;
      poly([
        [bx, GROUND_Y + 2], [bx + b.w * 0.2, GROUND_Y - b.h * 0.75],
        [bx + b.w * 0.55, GROUND_Y - b.h], [bx + b.w * 0.85, GROUND_Y - b.h * 0.6],
        [bx + b.w, GROUND_Y + 2]
      ], '#222d29');
      // Lush moss cap
      poly([
        [bx + b.w * 0.2, GROUND_Y - b.h * 0.75],
        [bx + b.w * 0.55, GROUND_Y - b.h],
        [bx + b.w * 0.85, GROUND_Y - b.h * 0.6],
        [bx + b.w * 0.52, GROUND_Y - b.h * 0.58]
      ], '#2d6a4f');
    });

    // 6. Rich Mossy Forest Floor
    const floor = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW_H);
    floor.addColorStop(0.0, '#2d5a42');
    floor.addColorStop(0.14, '#1e3c2d');
    floor.addColorStop(0.5, '#13241c');
    floor.addColorStop(1.0, '#09120e');
    ctx.fillStyle = floor;
    ctx.fillRect(0, GROUND_Y, viewW, VIEW_H - GROUND_Y);

    ctx.fillStyle = 'rgba(134, 210, 168, 0.35)';
    ctx.fillRect(0, GROUND_Y, viewW, 2);

    // Drifting forest spores
    SPORES.forEach((s) => {
      const sx = ((s.nx * viewW - tick * s.speed - camX * 0.25) % viewW + viewW) % viewW;
      const sy = s.y + Math.sin(tick * 0.03 + s.phase) * 5;
      ctx.globalAlpha = 0.22 + 0.38 * Math.abs(Math.sin(tick * 0.04 + s.phase));
      px(sx, sy, s.size, s.size, '#d1fae5');
    });
    ctx.globalAlpha = 1;
  }

  /**
   * --------------------------------------------------------------------------
   * B. HIGH-DETAIL DEFINED VISION (Floating, Beam, Shattered, Lifted, Drained)
   * --------------------------------------------------------------------------
   */
  function drawDetailedVision(vision, camX, tick, rewindProgress = 0) {
    const sx = Math.round(vision.x - camX);
    if (sx < -140 || sx > viewW + 140) return;

    // Drained pale lifeless grey-white Vision lying on the forest floor after Mind Stone extraction!
    if (vision.pose === 'drained') {
      ctx.save();
      ctx.translate(sx, GROUND_Y);
      px(-30, -3, 62, 5, 'rgba(6, 12, 10, 0.72)');
      // Pale faded grey-white cape & lifeless Vibranium body
      px(-28, -9, 54, 7, '#64748b');
      px(-24, -12, 34, 10, '#94a3b8');
      px(-16, -11, 22, 8, '#cbd5e1');
      // Pale white-grey head with empty forehead socket!
      px(10, -13, 13, 10, '#cbd5e1');
      px(15, -12, 3, 3, '#1e293b'); // Empty forehead indent
      ctx.restore();
      return;
    }

    // Shattered Vision collapsed in golden shards (while Thanos spins Time Stone rings backward!)
    if (vision.pose === 'shattered') {
      const sy = GROUND_Y - 12;
      // Spinning emerald Time Stone rewind rings!
      if (rewindProgress > 0) {
        ctx.save();
        ctx.translate(sx, sy - 24);
        ctx.rotate(-tick * 0.09); // Spinning BACKWARD in time!
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 48 - rewindProgress * 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#a7f3d0';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-26, -26, 52, 52);
        ctx.restore();
      }

      // Golden Mind Stone shards converging back inward as rewindProgress -> 1!
      const spread = (1 - rewindProgress) * 58;
      for (let i = 0; i < 12; i++) {
        const ang = (i * Math.PI * 2) / 12 + tick * 0.04;
        const pxPos = sx + Math.cos(ang) * (10 + spread);
        const pyPos = sy - 34 + Math.sin(ang) * (10 + spread * 0.7);
        px(pxPos - 3, pyPos - 3, 6, 6, i % 2 === 0 ? '#facc15' : '#fef08a');
      }

      // Faint reassembling Vision silhouette rising as rewindProgress increases
      ctx.save();
      ctx.globalAlpha = 0.25 + rewindProgress * 0.75;
      ctx.translate(sx, GROUND_Y - Math.round(rewindProgress * 18));
      px(-12, -52, 24, 48, '#0f766e');
      px(-8, -70, 16, 17, '#be123c');
      px(-2, -68, 4, 4, '#facc15');
      ctx.restore();
      return;
    }

    // Floating / Beam / Lifted Vision
    const hover = vision.pose === 'lifted' ? 0 : Math.round(Math.sin(tick * 0.065) * 5);
    const sy = (vision.pose === 'lifted' ? GROUND_Y - 30 : GROUND_Y - 20) + hover;

    if (vision.pose !== 'lifted') {
      px(sx - 20, GROUND_Y - 4, 40, 5, 'rgba(6, 14, 10, 0.55)');
    }

    // Golden Mind Stone aura around Vision's forehead
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(sx - 2, sy - 66, 2, sx - 2, sy - 66, 58);
    g.addColorStop(0, 'rgba(250, 204, 21, 0.55)');
    g.addColorStop(0.5, 'rgba(234, 179, 8, 0.18)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(sx - 60, sy - 124, 116, 116);
    ctx.restore();

    ctx.save();
    ctx.translate(sx, sy);

    // Flowing Golden-Yellow Synthezoid Cape billowing right
    const capeWave = Math.round(Math.sin(tick * 0.09) * 4);
    px(4, -56, 22 + capeWave, 54, '#ca8a04');
    px(8, -54, 14 + capeWave, 48, '#facc15');
    px(6, -56, 18 + capeWave, 4, '#fef08a');

    // Boots & Armored Teal Vibranium Legs
    px(-10, -22, 8, 22, '#115e59');
    px(2, -22, 8, 22, '#115e59');
    px(-11, -7, 9, 7, '#ca8a04');
    px(2, -7, 9, 7, '#ca8a04');

    // Teal & Gold Vibranium Armored Torso
    px(-14, -54, 28, 34, '#0f766e');
    px(-10, -52, 20, 28, '#134e4a');
    px(-14, -54, 28, 6, '#ca8a04'); // Golden collar & shoulder yoke
    px(-4, -48, 8, 18, '#9f1239');  // Crimson chest diamond accent
    px(-14, -30, 28, 5, '#eab308'); // Gold waist trim

    // Arms
    px(-19, -51, 6, 22, '#0f766e');
    px(-19, -31, 6, 6, '#be123c');
    px(13, -51, 6, 22, '#0f766e');
    px(13, -31, 6, 6, '#be123c');

    // Sculpted Crimson Face with Silver Cheek/Jaw Plating!
    px(-8, -72, 16, 18, '#be123c');
    px(-9, -64, 4, 9, '#94a3b8');  // Left silver cheek armor
    px(5, -64, 4, 9, '#94a3b8');   // Right silver cheek armor
    px(-6, -57, 12, 3, '#cbd5e1'); // Silver chin guard
    // Glowing bright cyan-white synthetic eyes
    px(-5, -64, 3, 2, '#e0f2fe');
    px(2, -64, 3, 2, '#e0f2fe');
    // BLAZING GOLDEN MIND STONE ON FOREHEAD!
    const mp = Math.round(Math.sin(tick * 0.2) * 1.5);
    px(-3 - mp, -70 - mp, 6 + mp * 2, 5 + mp * 2, '#facc15');
    px(-2, -69, 4, 3, '#fef9c3');

    ctx.restore();

    if (vision.pose !== 'lifted') {
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 10px Silkscreen, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('VISION', sx, sy - 86);
      ctx.fillStyle = '#fef08a';
      ctx.fillText('MIND STONE', sx, sy - 98 + Math.round(Math.sin(tick * 0.14) * 2));
      ctx.textAlign = 'left';
    }
  }

  /**
   * --------------------------------------------------------------------------
   * C. HIGH-DETAIL THANOS WITH ALL 6 INFINITY STONES + RAINBOW COSMIC SURGE
   * --------------------------------------------------------------------------
   */
  function drawDetailedThanos(thanos, stones, camX, tick, pose = 'idle', alpha = 1) {
    const sx = Math.round(thanos.x - camX);
    const sy = Math.round(thanos.y);
    const isMoving = Math.abs(thanos.vx) > 0.25 && pose === 'idle';
    const stride = isMoving ? Math.round(Math.sin(tick * 0.25) * 5) : 0;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(sx, sy);
    ctx.scale(thanos.facing, 1);

    px(-28, -5, 56, 7, 'rgba(6, 14, 10, 0.65)');

    // 6-Stone Rainbow Cosmic Surge Aura when all 6 stones are seated!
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

    // Front Arm / 6-Stone Infinity Gauntlet
    const raising = ['blockBeam', 'channelTime', 'extract', 'sixStoneSurge'].includes(pose);
    if (raising) {
      px(19, -70, 11, 22, '#9333ea');
      px(21, -69, 4, 18, '#c084fc');
      px(17, -86, 15, 18, '#d9b36c');
      px(19, -84, 11, 14, '#f7d58b');

      const auraMap = {
        blockBeam: 'rgba(192, 132, 252, 0.55)',
        channelTime: 'rgba(16, 185, 129, 0.56)',
        extract: 'rgba(250, 204, 21, 0.56)',
        sixStoneSurge: 'rgba(255, 250, 220, 0.65)'
      };
      const pulse = Math.round(Math.sin(tick * 0.28) * 5);
      px(8 - pulse / 2, -95 - pulse / 2, 34 + pulse, 34 + pulse, auraMap[pose]);

      // All 6 individual stones on the raised gauntlet!
      px(18, -83, 3, 3, '#c084fc'); // Power
      px(22, -83, 3, 3, '#38bdf8'); // Space
      if (stones.reality) px(26, -83, 3, 3, '#ff3b5c'); // Reality
      px(29, -83, 3, 3, '#f59e0b'); // Soul
      px(19, -75, 3, 3, '#10b981'); // Time
      if (stones.mind) px(24, -77, 5, 5, '#facc15'); // MIND STONE CENTER!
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

  function drawMindStoneBeam(fromX, fromY, toX, toY, tick) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 18 + Math.sin(tick * 0.65) * 4;
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    ctx.stroke();

    ctx.strokeStyle = '#fef9c3';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    ctx.stroke();

    // Purple Power Stone deflection shield clash at Thanos's raised gauntlet!
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(toX, toY, 26 + Math.sin(tick * 0.4) * 4, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.restore();
  }

  function drawSpaceWarpPortal(sx, sy, scale, tick) {
    if (scale <= 0.02) return;
    const maxW = Math.round(80 * scale);
    const maxH = Math.round(142 * scale);
    if (maxW < 4) return;
    ctx.fillStyle = 'rgba(14, 165, 233, 0.28)';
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
    vision,
    stones,
    particles,
    thanosPose,
    spawnProgress = 1,
    spawnPortalX = 155,
    beamActive = false,
    rewindProgress = 0,
    snapFlash = 0,
    shakeX = 0,
    shakeY = 0
  }) {
    ctx.clearRect(0, 0, viewW, VIEW_H);

    ctx.save();
    if (shakeX || shakeY) ctx.translate(shakeX, shakeY);

    drawWakandaWorld(camX, tick);
    drawDetailedVision(vision, camX, tick, rewindProgress);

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

    if (beamActive) {
      drawMindStoneBeam(vision.x - 4 - camX, GROUND_Y - 88, thanos.x + 28 - camX, GROUND_Y - 76, tick);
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
