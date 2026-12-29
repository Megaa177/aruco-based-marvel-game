/**
 * ============================================================================
 * LEVEL 4: WAKANDA WOODLAND CLEARING & ORANGE SOUL WORLD RENDERER
 *   - Non-repetitive, painterly realistic Wakanda woodland matching Image 1:
 *     individually sculpted unique trees (curved leaning trunks, forked limbs,
 *     twisting buttress roots, mossy bark crevices, hanging vines, irregular
 *     multi-layered organic foliage, sunlit mist valley, curved earthen dirt
 *     clearing, fallen mossy logs & natural asymmetric foreground ferns)
 *   - Flipped layout: Vision FAR LEFT, Wanda LEFT-CENTER, Thanos FAR RIGHT
 *   - Bigger (1.32x) detailed hero characters consistent with Levels 1-3
 *   - Shockwave knocks Wanda back + dramatic pitch-black movie blackout
 *   - Visible Time Stone emerald stream & piece-by-piece Vision reassembly
 *   - Post-Snap Orange Soul World with crying Thanos & Young Gamora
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

  // Sunlit woodland dust / pollen motes
  const POLLEN = Array.from({ length: 78 }, (_, i) => ({
    nx: ((i * 59 + (i % 7) * 13) % 1000) / 1000,
    y: 26 + ((i * 41) % (VIEW_H - 64)),
    speed: 0.13 + (i % 4) * 0.055,
    size: i % 5 === 0 ? 3 : 2,
    phase: i * 0.75
  }));

  // 10 COMPLETELY UNIQUE, INDIVIDUALLY SCULPTED WOODLAND TREES (zero repetition!)
  // Each defines its own lean, curve, girth, root spread, custom fork branches,
  // bark tone, vines, mossy knots, and asymmetric organic canopy clusters.
  const UNIQUE_TREES = [
    {
      // 1. Massive ancient gnarled cedar leaning left behind Vision
      x: 95, baseY: 312, topY: 16, baseW: 54, topW: 26, lean: -22, curve: -14,
      bark: '#564e44', shadow: '#3a342c', lit: '#8d8475', moss: '#4d6a32',
      roots: [[-52, 10], [-22, 6], [18, 9], [46, 5]],
      branches: [
        { t: 0.36, dir: 1, len: 92, angle: -0.58, w: 12 },
        { t: 0.56, dir: -1, len: 84, angle: -2.45, w: 10 },
        { t: 0.74, dir: 1, len: 68, angle: -0.35, w: 8 }
      ],
      vines: [{ dx: 42, y: 122, len: 78 }, { dx: -30, y: 95, len: 64 }],
      canopy: [[-48, 30, 88, 36], [28, 18, 96, 42], [75, 48, 66, 28], [-15, 58, 72, 26]]
    },
    {
      // 2. Pale slender silver-barked birch-like twin sapling in sunlit mist
      x: 310, baseY: 294, topY: 32, baseW: 24, topW: 11, lean: 16, curve: 12,
      bark: '#7c786d', shadow: '#5b564d', lit: '#b5b0a2', moss: '#658042',
      roots: [[-20, 6], [16, 7]],
      branches: [
        { t: 0.42, dir: -1, len: 54, angle: -2.28, w: 6 },
        { t: 0.65, dir: 1, len: 62, angle: -0.72, w: 6 }
      ],
      vines: [{ dx: 18, y: 138, len: 56 }],
      canopy: [[-20, 38, 64, 24], [38, 28, 72, 28]]
    },
    {
      // 3. Storm-snapped mossy hollow stump with sprouting ivy limb
      x: 495, baseY: 304, topY: 168, baseW: 44, topW: 28, lean: -8, curve: 6,
      bark: '#4a4137', shadow: '#2f2821', lit: '#776a59', moss: '#567a34',
      snapped: true,
      roots: [[-36, 9], [4, 7], [38, 8]],
      branches: [
        { t: 0.72, dir: 1, len: 56, angle: -0.45, w: 8 }
      ],
      vines: [{ dx: 12, y: 186, len: 62 }],
      canopy: [[46, 152, 48, 22]]
    },
    {
      // 4. Broad towering Wakandan kapok with huge sweeping Y-fork & buttresses
      x: 695, baseY: 306, topY: 10, baseW: 66, topW: 32, lean: 14, curve: -18,
      bark: '#4e473e', shadow: '#322d26', lit: '#857c6c', moss: '#46642b',
      roots: [[-64, 12], [-28, 8], [14, 10], [58, 9]],
      branches: [
        { t: 0.30, dir: -1, len: 112, angle: -2.52, w: 15 },
        { t: 0.48, dir: 1, len: 108, angle: -0.62, w: 14 },
        { t: 0.68, dir: -1, len: 82, angle: -2.18, w: 9 },
        { t: 0.78, dir: 1, len: 74, angle: -0.42, w: 8 }
      ],
      vines: [{ dx: -68, y: 112, len: 92 }, { dx: 54, y: 128, len: 76 }],
      canopy: [[-74, 26, 98, 40], [10, 12, 114, 46], [88, 36, 82, 34], [-32, 66, 68, 24]]
    },
    {
      // 5. Crooked S-curved woodland tree reaching across the foggy glade
      x: 945, baseY: 296, topY: 26, baseW: 34, topW: 16, lean: -28, curve: 32,
      bark: '#5f564a', shadow: '#3d372f', lit: '#968b78', moss: '#5d7b38',
      roots: [[-30, 8], [24, 6]],
      branches: [
        { t: 0.38, dir: 1, len: 86, angle: -0.48, w: 9 },
        { t: 0.62, dir: -1, len: 76, angle: -2.62, w: 8 }
      ],
      vines: [{ dx: 36, y: 128, len: 82 }],
      canopy: [[-56, 32, 76, 30], [22, 20, 84, 34], [62, 54, 58, 24]]
    },
    {
      // 6. Slender leaning twin hardwood silhouetted against sunlit mist
      x: 1135, baseY: 292, topY: 22, baseW: 28, topW: 13, lean: 24, curve: -12,
      bark: '#686258', shadow: '#47423b', lit: '#a49d8e', moss: '#5b7638',
      roots: [[-22, 7], [22, 8]],
      branches: [
        { t: 0.45, dir: -1, len: 68, angle: -2.35, w: 7 },
        { t: 0.68, dir: 1, len: 64, angle: -0.58, w: 7 }
      ],
      vines: [],
      canopy: [[-26, 26, 72, 28], [46, 34, 70, 26]]
    },
    {
      // 7. Heavy gnarled mahogany with low twisted limb over the dirt trail
      x: 1350, baseY: 308, topY: 14, baseW: 58, topW: 28, lean: -14, curve: 18,
      bark: '#493f36', shadow: '#2d2620', lit: '#7e7060', moss: '#47652c',
      roots: [[-50, 10], [-14, 7], [26, 9], [52, 6]],
      branches: [
        { t: 0.28, dir: -1, len: 96, angle: -2.74, w: 13 },
        { t: 0.54, dir: 1, len: 94, angle: -0.52, w: 12 },
        { t: 0.72, dir: -1, len: 74, angle: -2.22, w: 8 }
      ],
      vines: [{ dx: -56, y: 158, len: 72 }, { dx: 48, y: 112, len: 86 }],
      canopy: [[-66, 44, 86, 34], [6, 16, 104, 42], [78, 32, 76, 30]]
    },
    {
      // 8. Tall crooked pale ash leaning slightly right on the ridge
      x: 1580, baseY: 298, topY: 24, baseW: 36, topW: 17, lean: 18, curve: 14,
      bark: '#6b655a', shadow: '#49443c', lit: '#a59e8f', moss: '#617f3c',
      roots: [[-28, 7], [28, 8]],
      branches: [
        { t: 0.40, dir: 1, len: 78, angle: -0.64, w: 8 },
        { t: 0.66, dir: -1, len: 72, angle: -2.42, w: 7 }
      ],
      vines: [{ dx: 24, y: 132, len: 64 }],
      canopy: [[-34, 30, 74, 30], [44, 22, 82, 34]]
    },
    {
      // 9. Thick sentinel ridge tree framing the right-hand Space Stone entry
      x: 1790, baseY: 310, topY: 12, baseW: 62, topW: 30, lean: -18, curve: -12,
      bark: '#4f463c', shadow: '#312b24', lit: '#837665', moss: '#48662c',
      roots: [[-56, 11], [-18, 7], [40, 10]],
      branches: [
        { t: 0.34, dir: -1, len: 102, angle: -2.55, w: 13 },
        { t: 0.58, dir: 1, len: 84, angle: -0.58, w: 10 }
      ],
      vines: [{ dx: -46, y: 130, len: 84 }],
      canopy: [[-64, 26, 94, 38], [24, 16, 96, 40]]
    }
  ];

  // Background wispy pale backlit saplings deep inside the sunlit fog (irregular spacing!)
  const DISTANT_SAPLINGS = [
    { x: 145, w: 9, lean: 14, h: 205 }, { x: 215, w: 6, lean: -8, h: 175 },
    { x: 385, w: 11, lean: -16, h: 225 }, { x: 560, w: 7, lean: 10, h: 185 },
    { x: 612, w: 12, lean: 5, h: 235 }, { x: 780, w: 8, lean: -12, h: 195 },
    { x: 842, w: 6, lean: 15, h: 170 }, { x: 1020, w: 10, lean: -9, h: 220 },
    { x: 1225, w: 8, lean: 13, h: 200 }, { x: 1445, w: 11, lean: -14, h: 230 },
    { x: 1510, w: 6, lean: 8, h: 180 }, { x: 1685, w: 9, lean: -10, h: 210 }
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

  // Draws an organic asymmetric foliage cluster (irregular overlapping leafy tufts, never a flat oval!)
  function drawOrganicFoliageBlob(cx, cy, rx, ry, darkCol, midCol, litCol, seed) {
    const drawLayer = (ox, oy, scale, col, sOffset) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      const steps = 11;
      for (let i = 0; i <= steps; i++) {
        const ang = (i / steps) * Math.PI * 2;
        const wobble = 0.78 + 0.32 * Math.sin(ang * 3 + seed + sOffset) * Math.cos(ang * 2 - seed * 0.7);
        const pxPos = cx + ox + Math.cos(ang) * rx * scale * wobble;
        const pyPos = cy + oy + Math.sin(ang) * ry * scale * wobble;
        if (i === 0) ctx.moveTo(pxPos, pyPos);
        else ctx.lineTo(pxPos, pyPos);
      }
      ctx.closePath();
      ctx.fill();
    };
    drawLayer(-4, 4, 1.02, darkCol, 0.2);
    drawLayer(2, -1, 0.88, midCol, 1.4);
    drawLayer(rx * 0.18, -ry * 0.18, 0.56, litCol, 2.7);
  }

  // Draws one completely unique, realistic branching Wakanda woodland tree
  function drawRealisticTree(tr, camX, idx) {
    const bx = tr.x - camX * 0.55;
    if (bx < -220 || bx > viewW + 220) return;

    const by = tr.baseY;
    const ty = tr.topY;
    const tx = bx + tr.lean;
    const midX = (bx + tx) * 0.5 + tr.curve;
    const midY = (by + ty) * 0.5;

    // 1. Twisting Exposed Buttress Roots gripping the mossy earth bank
    tr.roots.forEach(([rx, ry]) => {
      ctx.beginPath();
      ctx.moveTo(bx + rx * 0.18, by - 16);
      ctx.quadraticCurveTo(bx + rx * 0.55, by - 2, bx + rx, by + ry);
      ctx.lineTo(bx + rx * 0.65, by + ry + 3);
      ctx.quadraticCurveTo(bx + rx * 0.25, by + 2, bx, by + 2);
      ctx.closePath();
      ctx.fillStyle = tr.shadow;
      ctx.fill();
      // Sunlit moss highlight on top edge of root
      ctx.strokeStyle = tr.lit;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(bx + rx * 0.22, by - 12);
      ctx.quadraticCurveTo(bx + rx * 0.55, by - 2, bx + rx * 0.92, by + ry - 1);
      ctx.stroke();
    });

    // 2. Curved Asymmetric Tree Trunk (Quadratic Bezier Left & Right Bark Edges!)
    ctx.beginPath();
    ctx.moveTo(bx - tr.baseW * 0.52, by + 3);
    ctx.quadraticCurveTo(midX - (tr.baseW + tr.topW) * 0.24, midY, tx - tr.topW * 0.5, ty);
    if (tr.snapped) {
      // Jagged storm-broken top!
      ctx.lineTo(tx - tr.topW * 0.15, ty - 12);
      ctx.lineTo(tx + tr.topW * 0.12, ty + 4);
      ctx.lineTo(tx + tr.topW * 0.45, ty - 7);
    } else {
      ctx.lineTo(tx + tr.topW * 0.5, ty);
    }
    ctx.quadraticCurveTo(midX + (tr.baseW + tr.topW) * 0.26, midY, bx + tr.baseW * 0.52, by + 3);
    ctx.closePath();
    ctx.fillStyle = tr.bark;
    ctx.fill();

    // Left shadow side of bark for 3D cylindrical volume
    ctx.beginPath();
    ctx.moveTo(bx - tr.baseW * 0.52, by + 3);
    ctx.quadraticCurveTo(midX - (tr.baseW + tr.topW) * 0.24, midY, tx - tr.topW * 0.5, ty);
    ctx.lineTo(tx - tr.topW * 0.15, ty);
    ctx.quadraticCurveTo(midX - (tr.baseW + tr.topW) * 0.06, midY, bx - tr.baseW * 0.12, by + 3);
    ctx.closePath();
    ctx.fillStyle = tr.shadow;
    ctx.fill();

    // Warm golden sunlit rim along right side of bark
    ctx.beginPath();
    ctx.moveTo(bx + tr.baseW * 0.30, by + 2);
    ctx.quadraticCurveTo(midX + (tr.baseW + tr.topW) * 0.14, midY, tx + tr.topW * 0.25, ty);
    ctx.lineTo(tx + tr.topW * 0.5, ty);
    ctx.quadraticCurveTo(midX + (tr.baseW + tr.topW) * 0.26, midY, bx + tr.baseW * 0.52, by + 3);
    ctx.closePath();
    ctx.fillStyle = tr.lit;
    ctx.fill();

    // Organic vertical bark furrows & mossy streaks
    ctx.strokeStyle = 'rgba(24, 20, 16, 0.36)';
    ctx.lineWidth = 1.4;
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath();
      ctx.moveTo(bx + k * tr.baseW * 0.18, by - 14);
      ctx.quadraticCurveTo(midX + k * 7, midY + 12, tx + k * tr.topW * 0.16, ty + 24);
      ctx.stroke();
    }
    // Mossy green patch clinging to lower-left trunk
    ctx.fillStyle = tr.moss;
    ctx.globalAlpha = 0.58;
    ctx.beginPath();
    ctx.ellipse(bx - tr.baseW * 0.18, by - 46, tr.baseW * 0.22, 34, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // 3. Unique Forking Limbs & Twigs!
    tr.branches.forEach((br) => {
      const u = br.t;
      const sx = (1 - u) * (1 - u) * bx + 2 * (1 - u) * u * midX + u * u * tx;
      const sy = (1 - u) * (1 - u) * by + 2 * (1 - u) * u * midY + u * u * ty;
      const ex = sx + Math.cos(br.angle) * br.len;
      const ey = sy + Math.sin(br.angle) * br.len;
      const cx = (sx + ex) * 0.5;
      const cy = (sy + ey) * 0.5 - 12;

      ctx.strokeStyle = tr.bark;
      ctx.lineWidth = br.w;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(cx, cy, ex, ey);
      ctx.stroke();

      // Sunlit upper bark edge on branch
      ctx.strokeStyle = tr.lit;
      ctx.lineWidth = Math.max(1.5, br.w * 0.28);
      ctx.beginPath();
      ctx.moveTo(sx, sy - br.w * 0.25);
      ctx.quadraticCurveTo(cx, cy - br.w * 0.25, ex, ey - 1);
      ctx.stroke();

      // Secondary sub-twig forking off each limb
      const subAng = br.angle + (br.dir > 0 ? -0.42 : 0.42);
      ctx.strokeStyle = tr.shadow;
      ctx.lineWidth = Math.max(2, br.w * 0.42);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(subAng) * br.len * 0.48, cy + Math.sin(subAng) * br.len * 0.48);
      ctx.stroke();
    });

    // 4. Hanging Jungle Vines draped from upper limbs
    tr.vines.forEach((v, vi) => {
      const vx = tx + v.dx;
      ctx.strokeStyle = '#3d5827';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(vx, v.y);
      ctx.quadraticCurveTo(vx + (vi % 2 === 0 ? 7 : -7), v.y + v.len * 0.5, vx + 2, v.y + v.len);
      ctx.stroke();
    });

    // 5. Asymmetric Multi-Layered Organic Woodland Canopy
    tr.canopy.forEach(([ox, cy, rx, ry], ci) => {
      drawOrganicFoliageBlob(tx + ox, cy, rx, ry, '#1e3017', '#355024', '#6b8c3b', idx * 3.1 + ci * 1.9);
    });
  }

  /**
   * --------------------------------------------------------------------------
   * A. REALISTIC NON-REPETITIVE WAKANDA WOODLAND CLEARING (Image 1 Palette!)
   * --------------------------------------------------------------------------
   */
  function drawWakandaForestStill(camX, tick) {
    // 1. Soft Sunlit Forest Glade Sky & Warm Foggy Horizon
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0.0, '#1e2f19');
    sky.addColorStop(0.26, '#394f2b');
    sky.addColorStop(0.56, '#90a379');
    sky.addColorStop(0.84, '#e6e5d5');
    sky.addColorStop(1.0, '#bda98b');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, viewW, GROUND_Y);

    // 2. Distant Sunlit-Fog Backlit Saplings & Uneven Woodland Hills (0.25x parallax)
    const farShift = camX * 0.25;
    poly([
      [-30, GROUND_Y], [-30, 215], [140 - farShift, 185], [320 - farShift, 210],
      [510 - farShift, 174], [740 - farShift, 198], [980 - farShift, 168],
      [1210 - farShift, 205], [1490 - farShift, 178], [viewW + 60, 195], [viewW + 60, GROUND_Y]
    ], '#465d36');

    DISTANT_SAPLINGS.forEach((s) => {
      const sx = s.x - farShift;
      if (sx < -40 || sx > viewW + 40) return;
      ctx.strokeStyle = 'rgba(72, 86, 60, 0.55)';
      ctx.lineWidth = s.w;
      ctx.beginPath();
      ctx.moveTo(sx, GROUND_Y - 22);
      ctx.quadraticCurveTo(sx + s.lean * 0.6, GROUND_Y - s.h * 0.5, sx + s.lean, GROUND_Y - s.h);
      ctx.stroke();
    });

    // Bright misty white-gold sunlit haze rolling between distant & midground trees (like Image 1!)
    const mist = ctx.createLinearGradient(0, 140, 0, GROUND_Y - 8);
    mist.addColorStop(0.0, 'rgba(246, 246, 234, 0.0)');
    mist.addColorStop(0.42, 'rgba(242, 243, 229, 0.56)');
    mist.addColorStop(0.78, 'rgba(232, 228, 212, 0.64)');
    mist.addColorStop(1.0, 'rgba(176, 148, 114, 0.20)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, 140, viewW, GROUND_Y - 148);

    // 3. Unique Hand-Sculpted Midground Realistic Trees (0.55x parallax — ZERO repetition!)
    UNIQUE_TREES.forEach((tr, idx) => drawRealisticTree(tr, camX, idx));

    // Soft Diagonal Sunlight Rays Piercing Through Canopy Gaps
    ctx.save();
    const rayPositions = [180, 470, 820, 1190];
    rayPositions.forEach((rxBase, ri) => {
      const rx = rxBase - camX * 0.22;
      if (rx < -180 || rx > viewW + 220) return;
      const w = 48 + (ri % 2) * 28;
      poly([
        [rx, 0], [rx + w, 0],
        [rx - 95, GROUND_Y], [rx - 95 - w * 1.4, GROUND_Y]
      ], 'rgba(255, 252, 224, 0.12)');
    });
    ctx.restore();

    // 4. Irregular Organic Undergrowth Banks (asymmetric bushes, mossy mounds & wild brambles, 0.85x)
    const uShift = camX * 0.85;
    const UNDERGROWTH = [
      { x: 80, rx: 72, ry: 28, c1: '#2e441d', c2: '#4d6f2c', c3: '#7da043' },
      { x: 290, rx: 54, ry: 22, c1: '#385224', c2: '#5a7d34', c3: '#8eb14f' },
      { x: 520, rx: 86, ry: 30, c1: '#293e1a', c2: '#456527', c3: '#71953d' },
      { x: 790, rx: 62, ry: 24, c1: '#344c21', c2: '#567831', c3: '#84a848' },
      { x: 1030, rx: 78, ry: 27, c1: '#2c421c', c2: '#4b6c2b', c3: '#7ca042' },
      { x: 1310, rx: 68, ry: 26, c1: '#375023', c2: '#597b33', c3: '#89ac4c' },
      { x: 1560, rx: 82, ry: 29, c1: '#2a3f1b', c2: '#466728', c3: '#73973e' }
    ];
    UNDERGROWTH.forEach((u, ui) => {
      const ux = u.x - uShift;
      if (ux < -110 || ux > viewW + 110) return;
      drawOrganicFoliageBlob(ux, GROUND_Y - 26, u.rx, u.ry, u.c1, u.c2, u.c3, ui * 4.7 + 1.1);
    });

    // 5. Curved Natural Earthy Brown Woodland Trail & Dirt Clearing Floor (Image 1!)
    const dirt = ctx.createLinearGradient(0, GROUND_Y - 28, 0, VIEW_H);
    dirt.addColorStop(0.0, '#b9a385');
    dirt.addColorStop(0.26, '#8c6747');
    dirt.addColorStop(0.62, '#69462c');
    dirt.addColorStop(1.0, '#3d2515');
    ctx.fillStyle = dirt;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y - 22);
    ctx.bezierCurveTo(viewW * 0.28, GROUND_Y - 30, viewW * 0.65, GROUND_Y - 16, viewW, GROUND_Y - 26);
    ctx.lineTo(viewW, VIEW_H);
    ctx.lineTo(0, VIEW_H);
    ctx.closePath();
    ctx.fill();

    // Irregular sunlit dust patches, gnarled fallen twigs & mossy woodland stones (1.0x world scroll)
    const GROUND_DETAILS = [
      { x: 340, w: 88, twig: true }, { x: 615, w: 112, twig: true },
      { x: 890, w: 74, twig: false }, { x: 1140, w: 126, twig: true },
      { x: 1460, w: 94, twig: true }, { x: 1710, w: 82, twig: false }
    ];
    GROUND_DETAILS.forEach((gd) => {
      const gx = gd.x - camX;
      if (gx < -140 || gx > viewW + 140) return;
      ctx.fillStyle = 'rgba(226, 210, 180, 0.22)';
      ctx.beginPath();
      ctx.ellipse(gx, GROUND_Y - 5, gd.w * 0.55, 11, -0.05, 0, Math.PI * 2);
      ctx.fill();
      if (gd.twig) {
        ctx.strokeStyle = '#47301e';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(gx - 32, GROUND_Y + 7);
        ctx.lineTo(gx + 8, GROUND_Y + 1);
        ctx.lineTo(gx + 28, GROUND_Y + 8);
        ctx.moveTo(gx + 4, GROUND_Y + 2);
        ctx.lineTo(gx + 15, GROUND_Y - 5);
        ctx.stroke();
      }
    });

    // Fallen Pale Weathered Log behind Vision on the FAR LEFT (exact detail from Image 1!)
    const logX = 165 - camX;
    if (logX > -160 && logX < viewW + 160) {
      poly([
        [logX - 58, GROUND_Y + 8], [logX - 36, GROUND_Y - 13],
        [logX + 76, GROUND_Y - 35], [logX + 88, GROUND_Y - 21],
        [logX - 24, GROUND_Y + 13]
      ], '#8a7f6f', '#574e42', 1.5);
      poly([
        [logX - 36, GROUND_Y - 13], [logX + 76, GROUND_Y - 35],
        [logX + 73, GROUND_Y - 28], [logX - 30, GROUND_Y - 7]
      ], '#d9d1c2');
    }

    // Floating sunlit forest pollen motes
    POLLEN.forEach((s) => {
      const sx = ((s.nx * viewW - tick * s.speed - camX * 0.25) % viewW + viewW) % viewW;
      const sy = s.y + Math.sin(tick * 0.03 + s.phase) * 5;
      ctx.globalAlpha = 0.28 + 0.38 * Math.abs(Math.sin(tick * 0.04 + s.phase));
      px(sx, sy, s.size, s.size, '#fef9c3');
    });
    ctx.globalAlpha = 1;
  }

  /**
   * Natural asymmetric foreground palm fern fronds framing the lower corners (like Image 1!)
   */
  function drawForegroundFerns(camX) {
    const fShift = (camX * 0.14);
    const drawFrond = (baseX, baseY, angle, len, col) => {
      ctx.save();
      ctx.translate(baseX, baseY);
      ctx.rotate(angle);
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(len * 0.5, -14, len, -4);
      ctx.stroke();
      for (let i = 1; i <= 9; i++) {
        const t = i / 10;
        const lx = len * t;
        const ly = -Math.sin(t * Math.PI) * 10;
        const leafL = (1 - t * 0.55) * 17;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(lx, ly - leafL * 0.45, 2.8, leafL * 0.55, -0.35, 0, Math.PI * 2);
        ctx.ellipse(lx, ly + leafL * 0.45, 2.8, leafL * 0.55, 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const lx = 32 - (fShift % 90);
    drawFrond(lx, VIEW_H + 6, -0.78, 122, '#2d4a1c');
    drawFrond(lx + 38, VIEW_H + 10, -0.50, 134, '#4d772b');
    drawFrond(lx + 86, VIEW_H + 12, -0.30, 112, '#6d993c');

    const rx = viewW - 22 - (fShift % 70);
    drawFrond(rx, VIEW_H + 8, -2.55, 112, '#2d4a1c');
    drawFrond(rx - 30, VIEW_H + 12, -2.74, 96, '#4d772b');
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

    if (isKnockedDown) {
      px(-28, -11, 56, 10, '#881337');
      px(-22, -15, 30, 10, '#be123c');
      px(-24, -10, 16, 6, '#1e1b2e');
      px(8, -18, 13, 12, '#fde68a');
      px(5, -21, 18, 7, '#9a3412');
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

    const coatSway = Math.round(Math.sin(tick * 0.14) * 3);
    px(-17 - coatSway, -49, 34 + coatSway * 2, 43, '#70102c');
    px(-14, -47, 28, 39, '#9f1239');
    px(-10, -45, 20, 34, '#be123c');

    if (!isKneeling) {
      px(-10, -22, 8, 22, '#1e1b2e');
      px(2, -22, 8, 22, '#1e1b2e');
      px(-11, -7, 9, 7, '#0f172a');
      px(2, -7, 9, 7, '#0f172a');
    } else {
      px(-12, -22, 24, 9, '#1e1b2e');
    }

    px(-11, -52, 22, 30, '#881337');
    px(-8, -50, 16, 24, '#e11d48');
    px(-5, -48, 10, 16, '#4c0519');
    px(-2, -46, 4, 12, '#9f1239');

    if (isChanneling) {
      const lp = Math.round(Math.sin(tick * 0.36) * 2);
      px(-30, -47, 20, 6, '#9f1239');
      px(-34, -48, 7, 8, '#fde68a');
      px(-40 - lp, -52 - lp, 13 + lp * 2, 13 + lp * 2, '#ff2d55');
      px(-36, -49, 6, 6, '#fff1f2');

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

    if (vision.pose === 'drained') {
      ctx.save();
      ctx.translate(sx, GROUND_Y);
      ctx.scale(CHAR_SCALE, CHAR_SCALE);
      px(-32, -3, 66, 5, 'rgba(25, 16, 10, 0.55)');
      px(-28, -9, 54, 7, '#64748b');
      px(-24, -13, 36, 10, '#94a3b8');
      px(-16, -12, 24, 8, '#cbd5e1');
      px(12, -14, 14, 11, '#cbd5e1');
      px(17, -13, 4, 3, '#1e293b');
      ctx.restore();
      return;
    }

    if (vision.pose === 'shattered') {
      const baseY = GROUND_Y - 6;

      if (rewindProgress > 0.01) {
        ctx.save();
        ctx.translate(sx, baseY - 52);
        ctx.rotate(-tick * 0.085);
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, 74 - rewindProgress * 12, 0, Math.PI * 2);
        ctx.stroke();

        ctx.rotate(-tick * 0.06);
        ctx.strokeStyle = '#6ee7b7';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(-42, -42, 84, 84);
        ctx.rotate(Math.PI / 4);
        ctx.strokeStyle = '#a7f3d0';
        ctx.strokeRect(-38, -38, 76, 76);
        ctx.restore();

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

      const scatter = Math.pow(1 - rewindProgress, 1.35);
      for (let i = 0; i < 18; i++) {
        const ang = (i * Math.PI * 2) / 18 + (1 - rewindProgress) * 1.8;
        const dist = 8 + scatter * (95 + (i % 3) * 28);
        const fx = sx + Math.cos(ang) * dist;
        const fy = baseY - 56 + Math.sin(ang) * dist * 0.72;
        px(fx - 3, fy - 3, 7, 7, i % 3 === 0 ? '#facc15' : i % 3 === 1 ? '#6ee7b7' : '#fef08a');
      }

      if (rewindProgress > 0.04) {
        const ease = 1 - Math.pow(1 - rewindProgress, 2);
        const off = (1 - ease) * 48;

        ctx.save();
        ctx.globalAlpha = Math.min(1, 0.22 + ease * 0.85);
        ctx.translate(sx, baseY);
        ctx.scale(CHAR_SCALE, CHAR_SCALE);

        px(-26 - off * 0.9, -50 - off * 0.2, 22, 46, '#ca8a04');
        px(-22 - off * 0.9, -48 - off * 0.2, 14, 40, '#facc15');
        px(-10, -16 + off * 0.4, 10, 16, '#115e59');
        px(2, -12 + off * 0.4, 12, 12, '#115e59');
        px(-13 + off * 0.65, -48, 26, 32, '#0f766e');
        px(-9 + off * 0.65, -46, 18, 26, '#134e4a');
        px(-13 + off * 0.65, -48, 26, 5, '#ca8a04');
        px(-4 + off * 0.65, -42, 8, 16, '#9f1239');
        px(-8, -66 - off * 0.95, 16, 18, '#be123c');
        px(-9, -58 - off * 0.95, 4, 9, '#94a3b8');
        px(5, -58 - off * 0.95, 4, 9, '#94a3b8');
        px(-5, -58 - off * 0.95, 3, 2, '#e0f2fe');
        px(2, -58 - off * 0.95, 3, 2, '#e0f2fe');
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

    const tremor = crackLevel > 0 ? Math.round(Math.sin(tick * 0.65) * (1 + crackLevel * 2.5)) : 0;
    const sy = GROUND_Y - 4;
    px(sx - 28, GROUND_Y - 3, 56, 6, 'rgba(30, 18, 10, 0.48)');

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

    const capeWave = Math.round(Math.sin(tick * 0.08) * 3);
    px(-27 - capeWave, -49, 22 + capeWave, 46, '#ca8a04');
    px(-23 - capeWave, -47, 14 + capeWave, 40, '#facc15');
    px(-11, -16, 10, 16, '#115e59');
    px(1, -13, 12, 13, '#115e59');
    px(1, -5, 12, 5, '#ca8a04');
    px(-13, -47, 26, 33, '#0f766e');
    px(-9, -45, 18, 27, '#134e4a');
    px(-13, -47, 26, 5, '#ca8a04');
    px(-4, -41, 8, 17, '#9f1239');
    px(-13, -24, 26, 4, '#eab308');
    px(-18, -43, 6, 19, '#0f766e');
    px(12, -43, 6, 19, '#0f766e');
    px(-8, -65, 16, 18, '#be123c');
    px(-9, -57, 4, 9, '#94a3b8');
    px(5, -57, 4, 9, '#94a3b8');
    px(-6, -50, 12, 3, '#cbd5e1');
    px(-4, -57, 3, 2, '#e0f2fe');
    px(3, -57, 3, 2, '#e0f2fe');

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

  function drawWandaDualBeams(wandaX, thanosX, visionX, camX, tick, thanosBeamOn, visionBlastStrength) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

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

  function drawTimeStoneStream(thanosX, visionX, camX, tick, rewindProgress) {
    if (rewindProgress <= 0.01) return;
    const fromX = thanosX - 32 - camX;
    const fromY = GROUND_Y - 106;
    const toX = visionX - camX;
    const toY = GROUND_Y - 62;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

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

    if (pose === 'sixStoneSurge') {
      const colors = ['#c084fc', '#38bdf8', '#ff3b5c', '#f59e0b', '#10b981', '#facc15'];
      for (let i = 0; i < 6; i++) {
        const ang = tick * 0.12 + (i * Math.PI * 2) / 6;
        const ox = 22 + Math.cos(ang) * 25;
        const oy = -78 + Math.sin(ang) * 25;
        px(ox - 3, oy - 3, 6, 6, colors[i]);
      }
    }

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

    px(-30, -56, 10, 28, '#9333ea');
    px(-28, -55, 4, 24, '#c084fc');
    px(-31, -58, 12, 9, '#d9b36c');
    px(-30, -30, 10, 9, '#7e22ce');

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
      px(19, -39, 13, 16, crying ? '#785a32' : '#d9b36c');
      px(21, -37, 9, 12, crying ? '#a17c42' : '#f7d58b');
      px(20, -34, 3, 3, '#c084fc');
      px(24, -34, 3, 3, '#38bdf8');
      if (stones.reality) px(28, -34, 3, 3, '#ff3b5c');
      px(28, -29, 3, 3, '#f59e0b');
      px(20, -29, 3, 3, '#10b981');
      if (stones.mind) px(24, -31, 4, 4, '#facc15');
    }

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

  function drawYoungGamora(x, y, tick) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(CHAR_SCALE * 0.85, CHAR_SCALE * 0.85);

    ctx.globalAlpha = 0.25;
    px(-10, 2, 20, 18, '#7c2d12');
    ctx.globalAlpha = 1;

    px(-10, -14, 7, 14, '#581c2c');
    px(3, -14, 7, 14, '#581c2c');
    px(-13, -44, 26, 32, '#881337');
    px(-10, -42, 20, 28, '#be123c');
    px(-17, -41, 5, 19, '#881337');
    px(12, -41, 5, 19, '#881337');

    px(-12, -64, 24, 22, '#9f1239');
    px(-10, -66, 20, 8, '#e11d48');
    px(-8, -60, 16, 16, '#84cc16');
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
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y - 12);
    sky.addColorStop(0.0, '#c2410c');
    sky.addColorStop(0.32, '#f97316');
    sky.addColorStop(0.64, '#fde68a');
    sky.addColorStop(0.86, '#fb923c');
    sky.addColorStop(1.0, '#9a3412');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, viewW, GROUND_Y - 12);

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

    const water = ctx.createLinearGradient(0, GROUND_Y - 12, 0, VIEW_H);
    water.addColorStop(0.0, '#9a3412');
    water.addColorStop(0.35, '#7c2d12');
    water.addColorStop(1.0, '#431407');
    ctx.fillStyle = water;
    ctx.fillRect(0, GROUND_Y - 12, viewW, VIEW_H - (GROUND_Y - 12));

    ctx.fillStyle = 'rgba(254, 243, 199, 0.22)';
    for (let r = 0; r < 14; r++) {
      const rx = ((r * 130 + Math.sin(tick * 0.03 + r) * 18) % viewW + viewW) % viewW;
      const ry = GROUND_Y + (r % 5) * 9;
      ctx.fillRect(rx, ry, 42 + (r % 3) * 16, 2);
    }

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

    if (thanosBeamOn || visionBlastStrength > 0.05) {
      drawWandaDualBeams(wanda.x, thanos.x, vision.x, camX, tick, thanosBeamOn, visionBlastStrength);
    }

    if (rewindProgress > 0.01) {
      drawTimeStoneStream(thanos.x, vision.x, camX, tick, rewindProgress);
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

    drawForegroundFerns(camX);

    ctx.restore();

    if (explosionFlash > 0) {
      ctx.fillStyle = `rgba(255, 240, 175, ${Math.min(1, explosionFlash)})`;
      ctx.fillRect(0, 0, viewW, VIEW_H);
    }

    if (blackoutAlpha > 0) {
      ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(1, blackoutAlpha)})`;
      ctx.fillRect(0, 0, viewW, VIEW_H);
    }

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
