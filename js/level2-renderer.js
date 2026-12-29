/**
 * ============================================================================
 * LEVEL 2: TITAN — PAINTERLY TITAN VISTA & HIGH-DETAIL CHARACTER RENDERER
 *   - Non-repeating atmospheric Titan landscape closely imitating the movie vista:
 *       * Sunlit pale-gold clouds & blinding sun flare with warm horizon haze
 *       * Far-left floating ruined alien cruiser silhouette
 *       * Center-left tilted 3-pronged jagged monolith spire
 *       * Center-right colossal crashed winged orbital megastructure with lattice dome
 *         and diagonal sheared tower plunging into the rocky mesa
 *       * Foreground-left slanted crashed starship hull & smooth rolling rust terrain
 *   - High-detail defined Thanos & Doctor Strange (Floating Lotus + 12-Arm Big Pose)
 * ============================================================================
 */
window.Level2Renderer = (() => {
  const VIEW_H = 380;
  const WORLD_W = 2050;
  const GROUND_Y = 326;

  let viewW = 960;
  let canvasRef = null;
  let ctx = null;

  // Drifting golden Titan dust motes
  const DUST_MOTES = Array.from({ length: 85 }, (_, i) => ({
    nx: ((i * 61 + (i % 7) * 17) % 1000) / 1000,
    y: 40 + ((i * 43) % (VIEW_H - 70)),
    speed: 0.16 + (i % 5) * 0.07,
    size: i % 5 === 0 ? 3 : 2,
    phase: i * 0.7
  }));

  // Eerie low-gravity floating pebbles drifting gently over Titan
  const FLOATING_ROCKS = [
    { worldX: 310,  baseY: 268, r: 3.5, phase: 0.2, amp: 5 },
    { worldX: 520,  baseY: 240, r: 4.5, phase: 1.4, amp: 6 },
    { worldX: 780,  baseY: 256, r: 3.0, phase: 2.3, amp: 4 },
    { worldX: 1030, baseY: 228, r: 4.0, phase: 0.9, amp: 6 },
    { worldX: 1290, baseY: 248, r: 3.5, phase: 3.1, amp: 5 },
    { worldX: 1470, baseY: 215, r: 4.5, phase: 1.9, amp: 7 },
    { worldX: 1690, baseY: 252, r: 3.5, phase: 2.7, amp: 5 }
  ];

  // Organic non-repeating foreground rocks & broken ruin shards
  const TERRAIN_BOULDERS = [
    { x: 260,  w: 44, h: 16 },
    { x: 435,  w: 62, h: 20 },
    { x: 675,  w: 38, h: 14 },
    { x: 890,  w: 76, h: 24 },
    { x: 1135, w: 54, h: 18 },
    { x: 1350, w: 46, h: 15 },
    { x: 1715, w: 68, h: 22 },
    { x: 1910, w: 58, h: 19 }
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

  function drawSoftCloud(cx, cy, rx, ry, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - rx * 0.55, cy + ry * 0.2, rx * 0.65, ry * 0.72, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + rx * 0.55, cy + ry * 0.15, rx * 0.7, ry * 0.75, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /**
   * --------------------------------------------------------------------------
   * A. TITAN LANDSCAPE (Directly imitating the uploaded Infinity War Titan vista)
   * --------------------------------------------------------------------------
   */
  function drawTitanWorld(camX, tick) {
    // 1. Dusty Pale-Gold & Sun-Bleached Amber Sky (matching reference sky tones!)
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0.00, '#8d7466');
    sky.addColorStop(0.22, '#bfa188');
    sky.addColorStop(0.48, '#e3c39e');
    sky.addColorStop(0.78, '#f4ddc0');
    sky.addColorStop(1.00, '#d8a678');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, viewW, GROUND_Y);

    // Soft Painterly Layered Sunset Clouds (non-repeating, drifting slowly)
    const cloudShift = camX * 0.04;
    drawSoftCloud(140 - cloudShift, 38, 125, 34, 'rgba(138, 114, 102, 0.36)');
    drawSoftCloud(190 - cloudShift, 48, 110, 26, 'rgba(255, 240, 214, 0.42)');
    drawSoftCloud(420 - cloudShift, 68, 150, 38, 'rgba(155, 128, 112, 0.30)');
    drawSoftCloud(470 - cloudShift, 78, 130, 28, 'rgba(255, 244, 222, 0.45)');
    drawSoftCloud(840 - cloudShift, 34, 175, 42, 'rgba(255, 248, 232, 0.55)');
    drawSoftCloud(1120 - cloudShift, 62, 160, 36, 'rgba(165, 132, 108, 0.28)');

    // 2. FAR HORIZON MOUNTAIN SILHOUETTE (Single smooth organic ridgeline — NO repeating blocks!)
    const mShift = camX * 0.14;
    poly([
      [-40, GROUND_Y],
      [-40, 255],
      [95 - mShift, 226],
      [215 - mShift, 242],
      [345 - mShift, 206],
      [485 - mShift, 238],
      [640 - mShift, 218],
      [810 - mShift, 246],
      [985 - mShift, 214],
      [1155 - mShift, 236],
      [1345 - mShift, 222],
      [1520 - mShift, 244],
      [1720 - mShift, 218],
      [viewW + 60, 248],
      [viewW + 60, GROUND_Y]
    ], '#7e5a46');

    // Warm atmospheric mist softening the distant mountains
    const hazeGrad = ctx.createLinearGradient(0, 190, 0, GROUND_Y);
    hazeGrad.addColorStop(0, 'rgba(244, 214, 176, 0.0)');
    hazeGrad.addColorStop(0.55, 'rgba(232, 186, 140, 0.32)');
    hazeGrad.addColorStop(1, 'rgba(165, 102, 62, 0.18)');
    ctx.fillStyle = hazeGrad;
    ctx.fillRect(0, 190, viewW, GROUND_Y - 190);

    // 3. LEFT FLOATING RUINED ALIEN VESSEL (matching reference image far-left!)
    const fShift = camX * 0.22;
    const lx = 135 - fShift;
    if (lx > -160 && lx < viewW + 160) {
      // Main curved dark hull
      poly([
        [lx - 86, 140],
        [lx - 42, 134],
        [lx - 18, 120],
        [lx + 16, 122],
        [lx + 42, 134],
        [lx + 88, 138],
        [lx + 62, 152],
        [lx + 24, 162],
        [lx - 26, 160],
        [lx - 66, 152]
      ], '#4e3c35');
      // Underbelly wireframe dome mesh
      ctx.strokeStyle = 'rgba(78, 60, 53, 0.65)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(lx, 162, 26, 8, 0, 0, Math.PI);
      ctx.stroke();
      // Sunlit upper ridge
      ctx.strokeStyle = 'rgba(245, 206, 160, 0.5)';
      ctx.beginPath();
      ctx.moveTo(lx - 82, 139);
      ctx.lineTo(lx - 18, 121);
      ctx.lineTo(lx + 84, 137);
      ctx.stroke();
    }

    // 4. CENTER-LEFT TILTED 3-PRONGED SPLIT MONOLITH (matching reference image center-left!)
    const mx = 375 - camX * 0.26;
    if (mx > -140 && mx < viewW + 140) {
      poly([
        [mx - 36, GROUND_Y - 12],
        [mx - 28, 232],
        // Far-left angled prong
        [mx - 74, 182],
        [mx - 62, 170],
        [mx - 24, 198],
        // Tall middle-left prong
        [mx - 36, 98],
        [mx - 16, 94],
        [mx - 2, 166],
        // Tall middle-right prong
        [mx + 14, 108],
        [mx + 34, 114],
        [mx + 26, 202],
        [mx + 46, 214],
        [mx + 34, GROUND_Y - 10]
      ], '#4c3a32');
      // Subtle sunlit haze edge on right flank of monolith
      poly([
        [mx + 24, 112],
        [mx + 34, 114],
        [mx + 26, 202],
        [mx + 46, 214],
        [mx + 34, GROUND_Y - 10],
        [mx + 22, GROUND_Y - 10],
        [mx + 18, 196]
      ], 'rgba(176, 132, 98, 0.32)');
    }

    // 5. COLOSSAL CRASHED TITAN MEGASTRUCTURE & ROCKY MESA (Centerpiece of reference image!)
    const megaX = 835 - camX * 0.34;
    if (megaX > -460 && megaX < viewW + 460) {
      // Smooth massive rocky mesa rising under the megastructure
      poly([
        [megaX - 210, GROUND_Y],
        [megaX - 150, 265],
        [megaX - 88, 196],
        [megaX + 85, 192],
        [megaX + 185, 255],
        [megaX + 295, GROUND_Y]
      ], '#3c261d');

      // Lighter dusty hillside slope highlight on right of mesa
      poly([
        [megaX + 55, 194],
        [megaX + 85, 192],
        [megaX + 185, 255],
        [megaX + 295, GROUND_Y],
        [megaX + 125, GROUND_Y]
      ], '#523426');

      // Blinding white-gold Titan Sun peeking right over the upper right shoulder of the megastructure!
      const sunX = megaX + 122;
      const sunY = 48;
      const sunGrad = ctx.createRadialGradient(sunX, sunY, 5, sunX, sunY, 175);
      sunGrad.addColorStop(0.0, 'rgba(255, 255, 245, 0.98)');
      sunGrad.addColorStop(0.14, 'rgba(255, 236, 188, 0.82)');
      sunGrad.addColorStop(0.45, 'rgba(236, 152, 74, 0.34)');
      sunGrad.addColorStop(1.0, 'rgba(236, 152, 74, 0)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(sunX - 175, sunY - 175, 350, 350);

      // Upper soaring angled wing fins rising into the top edge (reference top-right!)
      poly([
        [megaX - 42, 46],
        [megaX - 125, -10],
        [megaX - 18, -10],
        [megaX + 46, 54]
      ], '#73442b');
      poly([
        [megaX + 68, 52],
        [megaX + 106, -10],
        [megaX + 165, -10],
        [megaX + 112, 62]
      ], '#8c5334');

      // Skeletal curved wire-lattice dome on top & bottom of the colossal hull
      ctx.save();
      ctx.strokeStyle = 'rgba(72, 45, 32, 0.72)';
      ctx.lineWidth = 1.2;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.ellipse(megaX + 36, 62, 62 - Math.abs(i) * 8, 36, 0, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.ellipse(megaX + 25, 176, 68, 18 - Math.abs(i) * 3, 0, 0, Math.PI);
        ctx.stroke();
      }
      ctx.restore();

      // Massive Left Cantilevered Armored Wing-Hull
      poly([
        [megaX - 290, 12],
        [megaX - 270, -4],
        [megaX - 18, 22],
        [megaX + 20, 74],
        [megaX - 185, 86],
        [megaX - 255, 62]
      ], '#462b1f');
      poly([
        [megaX - 240, 56],
        [megaX - 35, 58],
        [megaX - 25, 108],
        [megaX - 210, 114]
      ], '#341e16');

      // Massive Central Core & Right Sweeping Wing-Hull
      poly([
        [megaX - 24, 54],
        [megaX + 95, 42],
        [megaX + 285, 22],
        [megaX + 355, 48],
        [megaX + 315, 124],
        [megaX + 135, 158],
        [megaX + 24, 172],
        [megaX - 42, 134]
      ], '#3e241a');
      // Warm orange backlit under-wing glow on the far right
      poly([
        [megaX + 135, 146],
        [megaX + 310, 112],
        [megaX + 275, 152],
        [megaX + 150, 166]
      ], 'rgba(180, 96, 48, 0.55)');

      // Iconic MASSIVE DIAGONAL SHEARED PILLAR plunging down from the hull into the desert floor!
      poly([
        [megaX - 32, 34],
        [megaX - 4, 38],
        [megaX - 34, 152],
        [megaX - 58, 286],
        [megaX - 102, 288],
        [megaX - 88, 144]
      ], '#2b1812');
      // Crisp sunlit edge & ribbed panel details along the diagonal pillar
      poly([
        [megaX - 14, 38],
        [megaX - 4, 38],
        [megaX - 34, 152],
        [megaX - 58, 286],
        [megaX - 68, 286],
        [megaX - 44, 150]
      ], '#7a4d34');
      ctx.strokeStyle = 'rgba(238, 178, 124, 0.35)';
      ctx.lineWidth = 1.5;
      for (let r = 0; r < 6; r++) {
        const py = 72 + r * 32;
        const pxL = megaX - 45 - r * 8;
        ctx.beginPath();
        ctx.moveTo(pxL, py);
        ctx.lineTo(pxL + 36, py + 4);
        ctx.stroke();
      }

      // Subtle warm orange horizontal anamorphic lens flare streaking from the sun!
      const flare = ctx.createLinearGradient(megaX - 240, sunY, megaX + 340, sunY);
      flare.addColorStop(0, 'rgba(245, 145, 70, 0)');
      flare.addColorStop(0.55, 'rgba(255, 185, 110, 0.38)');
      flare.addColorStop(0.7, 'rgba(255, 245, 215, 0.65)');
      flare.addColorStop(1, 'rgba(245, 145, 70, 0)');
      ctx.fillStyle = flare;
      ctx.fillRect(megaX - 240, sunY - 3, 580, 6);
    }

    // 6. MIDGROUND ROLLING TITAN HILLS & FAR-RIGHT RUINED STRUCTURE (0.65x parallax)
    const hillShift = camX * 0.65;
    poly([
      [-40, GROUND_Y],
      [-40, 294],
      [180 - hillShift, 284],
      [420 - hillShift, 302],
      [680 - hillShift, 286],
      [960 - hillShift, 298],
      [1260 - hillShift, 280],
      [1540 - hillShift, 294],
      [1840 - hillShift, 282],
      [viewW + 120, 296],
      [viewW + 120, GROUND_Y]
    ], '#5c3827');

    // 7. FOREGROUND-LEFT SLANTED CRASHED STARSHIP HULL (exact reference bottom-left!)
    const hullX = 0 - camX;
    if (hullX > -340 && hullX < viewW + 40) {
      poly([
        [hullX - 10, 218],
        [hullX + 195, 282],
        [hullX + 235, GROUND_Y + 6],
        [hullX - 10, GROUND_Y + 6]
      ], '#2b1811');
      // Bright sunlit metallic top deck plate of crashed hull
      poly([
        [hullX - 10, 224],
        [hullX + 188, 286],
        [hullX + 178, 298],
        [hullX - 10, 240]
      ], '#c9a382');
      // Dark panel recessed stripe
      poly([
        [hullX - 10, 244],
        [hullX + 172, 300],
        [hullX + 162, 312],
        [hullX - 10, 260]
      ], '#42261b');
    }

    // 8. RUINED ANCIENT TITAN STONE DAIS UNDER FLOATING DOCTOR STRANGE (smooth beveled stone, no stairs!)
    const daisX = 1445 - camX;
    if (daisX < viewW + 120 && daisX + 240 > -120) {
      poly([
        [daisX, GROUND_Y + 2],
        [daisX + 18, GROUND_Y - 14],
        [daisX + 192, GROUND_Y - 14],
        [daisX + 215, GROUND_Y + 2]
      ], '#3f2419', '#8c5a3c', 1.5);
      poly([
        [daisX + 28, GROUND_Y - 14],
        [daisX + 42, GROUND_Y - 24],
        [daisX + 168, GROUND_Y - 24],
        [daisX + 182, GROUND_Y - 14]
      ], '#523021', '#c78c5d', 1.5);
    }

    // 9. ORGANIC BOULDERS & BROKEN CONCRETE RIBS (1.0x world scroll — non-repeating!)
    TERRAIN_BOULDERS.forEach((b) => {
      const bx = b.x - camX;
      if (bx + b.w < -20 || bx > viewW + 20) return;
      poly([
        [bx, GROUND_Y + 2],
        [bx + b.w * 0.18, GROUND_Y - b.h * 0.72],
        [bx + b.w * 0.52, GROUND_Y - b.h],
        [bx + b.w * 0.86, GROUND_Y - b.h * 0.65],
        [bx + b.w, GROUND_Y + 2]
      ], '#46281c');
      // Sunlit crest
      poly([
        [bx + b.w * 0.18, GROUND_Y - b.h * 0.72],
        [bx + b.w * 0.52, GROUND_Y - b.h],
        [bx + b.w * 0.86, GROUND_Y - b.h * 0.65],
        [bx + b.w * 0.55, GROUND_Y - b.h * 0.62]
      ], 'rgba(206, 146, 98, 0.45)');
    });

    // Subtle ruined concrete wall ribs near right foreground (matching bottom-right of Image 1!)
    const ribBaseX = 1120 - camX;
    if (ribBaseX < viewW + 100 && ribBaseX + 260 > -100) {
      for (let i = 0; i < 8; i++) {
        const rx = ribBaseX + i * 24;
        const rh = 18 + ((i * 7) % 14);
        px(rx, GROUND_Y - rh + 4, 8, rh, '#3a2218');
        px(rx + 6, GROUND_Y - rh + 4, 2, rh, '#8f5d3e');
      }
    }

    // 10. Low-Gravity Floating Titan Pebbles
    FLOATING_ROCKS.forEach((rock) => {
      const sx = rock.worldX - camX;
      if (sx < -20 || sx > viewW + 20) return;
      const ry = rock.baseY + Math.sin(tick * 0.04 + rock.phase) * rock.amp;
      poly([
        [sx - rock.r, ry],
        [sx - rock.r * 0.3, ry - rock.r * 0.8],
        [sx + rock.r, ry - rock.r * 0.2],
        [sx + rock.r * 0.4, ry + rock.r * 0.7]
      ], '#4a2b1e', 'rgba(218, 162, 112, 0.55)', 1);
    });

    // 11. Smooth Dusty Rust-Orange Desert Ground Plane (No chunky stair blocks!)
    const floorGrad = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW_H);
    floorGrad.addColorStop(0.0, '#855338');
    floorGrad.addColorStop(0.12, '#613926');
    floorGrad.addColorStop(0.45, '#3b2116');
    floorGrad.addColorStop(1.0, '#1e100a');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, GROUND_Y, viewW, VIEW_H - GROUND_Y);

    // Soft sunlit dusty crest line along the ground
    ctx.fillStyle = 'rgba(232, 180, 128, 0.45)';
    ctx.fillRect(0, GROUND_Y, viewW, 2);

    // 12. Drifting Golden Sunlit Dust Motes
    DUST_MOTES.forEach((m) => {
      const mx = ((m.nx * viewW - tick * m.speed - camX * 0.25) % viewW + viewW) % viewW;
      const my = m.y + Math.sin(tick * 0.03 + m.phase) * 4;
      const alpha = 0.2 + 0.35 * Math.abs(Math.sin(tick * 0.04 + m.phase));
      ctx.globalAlpha = alpha;
      px(mx, my, m.size, m.size, '#fef3c7');
    });
    ctx.globalAlpha = 1;
  }

  /**
   * --------------------------------------------------------------------------
   * B. HIGH-DETAIL DEFINED DOCTOR STRANGE (Floating Lotus + 12-Arm Big Pose!)
   * --------------------------------------------------------------------------
   */
  function drawEldritchMandala(cx, cy, radius, tick, colorMain = '#f59e0b', colorCore = '#fef08a') {
    ctx.save();
    ctx.translate(Math.round(cx), Math.round(cy));
    ctx.rotate(tick * 0.025);

    ctx.strokeStyle = colorMain;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = colorCore;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.78, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    const sq = radius * 0.62;
    ctx.strokeStyle = colorMain;
    ctx.lineWidth = 2;
    ctx.strokeRect(-sq, -sq, sq * 2, sq * 2);
    ctx.rotate(Math.PI / 4);
    ctx.strokeStyle = colorCore;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-sq, -sq, sq * 2, sq * 2);

    ctx.restore();
  }

  function drawStrangeFaceAndHead(yOffset = -72) {
    px(-4, yOffset + 15, 8, 5, '#d9ab92');
    px(-8, yOffset, 16, 17, '#f5d0bc');
    px(-8, yOffset + 9, 3, 7, '#e2b39c');
    px(5, yOffset + 9, 3, 7, '#e2b39c');
    px(-10, yOffset - 6, 20, 8, '#1c192b');
    px(-8, yOffset - 9, 16, 4, '#2a253d');
    px(-11, yOffset - 2, 3, 10, '#1c192b');
    px(8, yOffset - 2, 3, 10, '#1c192b');
    // Silver temple streaks
    px(-10, yOffset + 2, 3, 5, '#e2e8f0');
    px(7, yOffset + 2, 3, 5, '#e2e8f0');
    // Defined brows & eyes
    px(-6, yOffset + 4, 5, 2, '#1e1b2e');
    px(1, yOffset + 4, 5, 2, '#1e1b2e');
    px(-5, yOffset + 6, 3, 2, '#ffffff');
    px(2, yOffset + 6, 3, 2, '#ffffff');
    px(-4, yOffset + 6, 2, 2, '#1e293b');
    px(3, yOffset + 6, 2, 2, '#1e293b');
    // Mustache & pointed goatee
    px(-5, yOffset + 11, 10, 2, '#1c192b');
    px(-4, yOffset + 13, 2, 3, '#1c192b');
    px(2, yOffset + 13, 2, 3, '#1c192b');
    px(-3, yOffset + 15, 6, 3, '#1c192b');
    px(-2, yOffset + 17, 4, 2, '#1c192b');
  }

  function drawStrangeSilhouetteClone(sx, sy, tick, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(Math.round(sx), Math.round(sy));
    px(-22, -62, 44, 58, 'rgba(245, 158, 11, 0.28)');
    px(-14, -56, 28, 52, 'rgba(30, 58, 95, 0.55)');
    px(-18, -56, 36, 12, 'rgba(185, 28, 28, 0.65)');
    px(-8, -74, 16, 16, 'rgba(253, 224, 71, 0.45)');
    ctx.restore();
  }

  function drawDetailedStrange(strange, camX, tick) {
    const sx = Math.round(strange.x - camX);
    if (sx < -220 || sx > viewW + 220) return;

    const hover = Math.round(Math.sin(tick * 0.06) * 5);
    const baseY = GROUND_Y - 24;

    px(sx - 24, GROUND_Y - 27, 48, 5, 'rgba(28, 12, 8, 0.55)');

    // POSE 2 & 3: THE BIG POSE — 12-ARMED "IMAGES OF IKONN"
    if (strange.pose === 'ikonn' || strange.pose === 'blast') {
      const sy = baseY - 26 + hover;

      if (!strange.illusionsShattered) {
        const cloneSpread = Math.round(62 + Math.sin(tick * 0.07) * 8);
        drawStrangeSilhouetteClone(sx - cloneSpread, sy + 4, tick, 0.48);
        drawStrangeSilhouetteClone(sx + cloneSpread, sy + 4, tick, 0.48);
        drawStrangeSilhouetteClone(sx - cloneSpread * 1.8, sy + 10, tick, 0.26);
        drawStrangeSilhouetteClone(sx + cloneSpread * 1.8, sy + 10, tick, 0.26);
      }

      drawEldritchMandala(sx, sy - 44, 62, tick, '#f59e0b', '#fef08a');
      if (!strange.illusionsShattered) {
        drawEldritchMandala(sx, sy - 44, 82, -tick * 0.7, 'rgba(251, 146, 60, 0.55)', 'rgba(254, 240, 138, 0.45)');
      }

      ctx.save();
      ctx.translate(sx, sy);

      const armAngles = [-78, -52, -26, 0, 26, 52];
      const armSpread = strange.ikonnOpen;
      armAngles.forEach((deg, idx) => {
        const pulse = Math.sin(tick * 0.1 + idx * 0.8) * 3;
        const len = Math.round((46 + (idx === 2 || idx === 3 ? 8 : 0)) * armSpread + pulse * 0.4);
        if (len < 6) return;

        [-1, 1].forEach((side) => {
          const rad = (deg * Math.PI) / 180;
          ctx.save();
          ctx.translate(side * 10, -48);
          ctx.rotate(side === 1 ? rad : Math.PI - rad);

          px(0, -5, len, 10, '#1e3a5f');
          px(0, -5, len, 2, '#60a5fa');
          for (let b = 8; b < len - 6; b += 8) {
            px(b, -5, 3, 10, '#94a3b8');
          }
          px(len, -5, 9, 10, '#f5d0bc');
          px(len + 8, -7, 6, 2, '#fde6d8');
          px(len + 9, -3, 7, 2, '#fde6d8');
          px(len + 9, 1, 7, 2, '#fde6d8');
          px(len + 8, 5, 6, 2, '#fde6d8');
          if (tick % 12 < 6) px(len + 14, -2, 3, 3, '#fde047');

          ctx.restore();
        });
      });

      const cloakWave = Math.round(Math.sin(tick * 0.1) * 4);
      px(-28 - cloakWave, -56, 56 + cloakWave * 2, 62, '#991b1b');
      px(-24 - cloakWave, -52, 48 + cloakWave * 2, 54, '#b91c1c');
      px(-28 - cloakWave, -56, 4, 62, '#f59e0b');
      px(24 + cloakWave, -56, 4, 62, '#f59e0b');
      px(-26 - cloakWave, 4, 52 + cloakWave * 2, 4, '#f59e0b');

      px(-16, -74, 32, 20, '#b91c1c');
      px(-14, -72, 28, 16, '#7f1d1d');
      px(-17, -75, 34, 3, '#f59e0b');

      px(-10, -14, 8, 22, '#0f172a');
      px(2, -14, 8, 22, '#0f172a');
      px(-11, 4, 9, 6, '#1e293b');
      px(2, 4, 9, 6, '#1e293b');

      px(-16, -54, 32, 44, '#1e3a5f');
      px(-12, -52, 24, 42, '#172554');
      px(-2, -32, 4, 24, '#0c152c');
      px(-13, -52, 5, 22, '#2b5082');
      px(8, -52, 5, 22, '#2b5082');

      px(-16, -34, 32, 10, '#451a03');
      px(-16, -32, 32, 2, '#92400e');
      px(-16, -28, 32, 2, '#b45309');
      px(-4, -35, 8, 12, '#78350f');
      px(7, -24, 6, 20, '#3b1c0a');

      px(-18, -50, 26, 8, '#1e3a5f');
      px(-8, -46, 26, 8, '#264978');
      px(-10, -52, 7, 7, '#f5d0bc');
      px(4, -52, 7, 7, '#f5d0bc');

      px(-5, -55, 10, 8, '#d97706');
      px(-3, -53, 6, 4, '#10b981');
      px(-1, -52, 2, 2, '#d1fae5');

      drawStrangeFaceAndHead(-74);

      ctx.restore();

      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 10px Silkscreen, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(strange.illusionsShattered ? 'DOCTOR STRANGE (EXPOSED!)' : 'IMAGES OF IKONN!', sx, sy - 104);
      ctx.textAlign = 'left';
      return;
    }

    // POSE 1: FLOATING CROSS-LEGGED LOTUS LEVITATION & SURRENDER
    const sy = baseY - (strange.pose === 'surrender' ? 6 : 24) + hover;

    if (!strange.stoneYielded) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(sx, sy - 44, 4, sx, sy - 44, 72);
      g.addColorStop(0, 'rgba(16, 185, 129, 0.45)');
      g.addColorStop(0.45, 'rgba(5, 150, 105, 0.20)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(sx - 72, sy - 116, 144, 144);
      ctx.restore();

      drawEldritchMandala(sx, sy - 44, 34, tick * 1.1, 'rgba(16, 185, 129, 0.65)', 'rgba(167, 243, 208, 0.7)');
    }

    ctx.save();
    ctx.translate(sx, sy);

    const billow = Math.round(Math.sin(tick * 0.08) * 5);
    px(-10, -58, 44 + billow, 24, '#991b1b');
    px(16, -54 + billow * 0.3, 36 + billow, 20, '#b91c1c');
    px(38, -50 + billow * 0.5, 22, 14, '#7f1d1d');
    px(-10, -58, 44 + billow, 3, '#f59e0b');

    px(-15, -72, 30, 20, '#b91c1c');
    px(-13, -70, 26, 16, '#7f1d1d');
    px(-16, -73, 32, 3, '#f59e0b');

    if (strange.pose === 'surrender') {
      px(-11, -18, 9, 24, '#0f172a');
      px(2, -18, 9, 24, '#0f172a');
      px(-15, -52, 30, 38, '#1e3a5f');
      px(-11, -50, 22, 34, '#172554');
      px(-15, -30, 30, 8, '#451a03');
      px(-28, -46, 16, 7, '#1e3a5f');
      px(-34, -47, 7, 7, '#f5d0bc');
    } else {
      px(-15, -54, 30, 30, '#1e3a5f');
      px(-11, -52, 22, 26, '#172554');
      px(-15, -34, 30, 8, '#451a03');
      px(-15, -32, 30, 2, '#b45309');

      px(-22, -26, 44, 15, '#0f172a');
      px(-24, -22, 16, 12, '#1e293b');
      px(8, -22, 16, 12, '#1e293b');
      px(-12, -14, 24, 9, '#090d16');
      px(-18, -26, 36, 4, '#1e3a5f');

      const handBob = Math.round(Math.sin(tick * 0.1) * 2);
      px(-27, -46 + handBob, 14, 7, '#1e3a5f');
      px(-32, -52 + handBob, 7, 9, '#f5d0bc');
      px(13, -46 - handBob, 14, 7, '#1e3a5f');
      px(25, -52 - handBob, 7, 9, '#f5d0bc');
      px(-33, -55 + handBob, 5, 5, '#34d399');
      px(28, -55 - handBob, 5, 5, '#34d399');
    }

    px(-6, -50, 12, 9, '#d97706');
    if (!strange.stoneYielded) {
      const tp = Math.round(Math.sin(tick * 0.18) * 2);
      px(-4 - tp * 0.5, -48 - tp * 0.5, 8 + tp, 6 + tp, '#10b981');
      px(-2, -47, 4, 3, '#d1fae5');
    } else {
      px(-3, -48, 6, 5, '#1e293b');
    }

    drawStrangeFaceAndHead(-72);

    ctx.restore();

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 10px Silkscreen, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DOCTOR STRANGE', sx, sy - 88);
    if (!strange.stoneYielded) {
      ctx.fillStyle = '#34d399';
      ctx.fillText('TIME STONE', sx, sy - 101 + Math.round(Math.sin(tick * 0.14) * 2));
    }
    ctx.textAlign = 'left';
  }

  /**
   * --------------------------------------------------------------------------
   * C. HIGH-DETAIL DEFINED THANOS (Shared design across Level 1 & Level 2!)
   * --------------------------------------------------------------------------
   */
  function drawDetailedThanos(thanos, stones, camX, tick, pose = 'idle', warpAlpha = 1) {
    const sx = Math.round(thanos.x - camX);
    const sy = Math.round(thanos.y);
    const isMoving = Math.abs(thanos.vx) > 0.25 && pose === 'idle';
    const stride = isMoving ? Math.round(Math.sin(tick * 0.25) * 5) : 0;

    ctx.save();
    ctx.globalAlpha = warpAlpha;
    ctx.translate(sx, sy);
    ctx.scale(thanos.facing, 1);

    px(-28, -5, 56, 7, 'rgba(28, 12, 8, 0.65)');

    if (pose === 'knockedDown') {
      px(-24, -18, 22, 16, '#1e293b');
      px(-26, -7, 24, 7, '#b45309');
      px(2, -14, 18, 14, '#1e293b');
      px(4, -6, 16, 6, '#d9b36c');
      px(-18, -46, 36, 30, '#1e293b');
      px(-20, -46, 40, 10, '#d9b36c');
      px(-14, -36, 28, 14, '#334155');
      px(-12, -26, 24, 6, '#b45309');
      px(14, -26, 12, 22, '#9333ea');
      px(12, -12, 14, 12, '#f7d58b');
      px(15, -9, 3, 3, '#c084fc');
      px(20, -9, 3, 3, '#38bdf8');
      px(-8, -62, 22, 18, '#a855f7');
      px(-7, -50, 20, 6, '#7e22ce');
      px(-2, -56, 4, 2, '#fef08a');
      px(6, -56, 4, 2, '#fef08a');
      ctx.restore();
      return;
    }

    // Armored Boots & Greaves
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

    // Sculpted Titan Armor Vest & Gold Trim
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

    // Muscular Back Arm
    px(-30, -56, 10, 28, '#9333ea');
    px(-28, -55, 4, 24, '#c084fc');
    px(-31, -58, 12, 9, '#d9b36c');
    px(-30, -30, 10, 9, '#7e22ce');

    // Articulated Infinity Gauntlet
    const raising = ['channelReality', 'claimTime', 'channelSpace'].includes(pose);
    if (raising) {
      px(19, -70, 11, 22, '#9333ea');
      px(21, -69, 4, 18, '#c084fc');
      px(17, -86, 15, 18, '#d9b36c');
      px(19, -84, 11, 14, '#f7d58b');

      const auraMap = {
        channelReality: 'rgba(255, 59, 92, 0.52)',
        claimTime: 'rgba(16, 185, 129, 0.52)',
        channelSpace: 'rgba(56, 189, 248, 0.48)'
      };
      const pulse = Math.round(Math.sin(tick * 0.28) * 5);
      px(9 - pulse / 2, -94 - pulse / 2, 32 + pulse, 32 + pulse, auraMap[pose]);

      px(19, -83, 3, 3, '#c084fc');
      px(23, -83, 3, 3, '#38bdf8');
      if (stones.reality) px(27, -83, 3, 3, '#ff3b5c');
      if (stones.time)    px(22, -77, 4, 4, '#10b981');
    } else {
      px(20, -56, 10, 18, '#9333ea');
      px(22, -55, 4, 15, '#c084fc');
      px(19, -39, 13, 16, '#d9b36c');
      px(21, -37, 9, 12, '#f7d58b');
      px(21, -34, 3, 3, '#c084fc');
      px(25, -34, 3, 3, '#38bdf8');
      if (stones.reality) px(28, -34, 3, 3, '#ff3b5c');
      if (stones.time)    px(23, -29, 3, 3, '#10b981');
    }

    // Sculpted Titan Head, Brow & 4 Chin Ridges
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
   * D. LEVEL 2 VFX
   * --------------------------------------------------------------------------
   */
  function drawEldritchBlast(fromX, fromY, toX, toY, progress, tick) {
    if (progress <= 0 || progress >= 1) return;
    const curX = fromX + (toX - fromX) * Math.min(1, progress * 1.45);
    const curY = fromY + (toY - fromY) * Math.min(1, progress * 1.45);
    const alpha = progress > 0.7 ? Math.max(0, 1 - (progress - 0.7) / 0.3) : 1;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.globalCompositeOperation = 'lighter';

    ctx.strokeStyle = '#ea580c';
    ctx.lineWidth = 24 + Math.sin(tick * 0.6) * 5;
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(curX, curY);
    ctx.stroke();

    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(curX, curY);
    ctx.stroke();

    drawEldritchMandala(curX, curY, 34 + progress * 35, tick * 2, '#f97316', '#fef08a');
    ctx.restore();
  }

  function drawRealityShatterWave(originX, originY, progress) {
    if (progress <= 0 || progress >= 1) return;
    const radius = progress * (viewW * 0.95);
    const alpha = Math.max(0, 1 - progress);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.globalCompositeOperation = 'lighter';

    ctx.strokeStyle = '#ff3b5c';
    ctx.lineWidth = 14 * (1 - progress * 0.5);
    ctx.beginPath();
    ctx.arc(originX, originY, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#fda4af';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(originX, originY, radius * 0.88, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawAetherRollbackOrb(sx, sy, tick) {
    const hover = Math.round(Math.sin(tick * 0.08) * 6);
    const cy = sy + hover;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const rg = ctx.createRadialGradient(sx, cy, 4, sx, cy, 90);
    rg.addColorStop(0, 'rgba(255, 59, 92, 0.65)');
    rg.addColorStop(0.5, 'rgba(190, 18, 60, 0.25)');
    rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(sx - 90, cy - 90, 180, 180);
    ctx.restore();

    for (let i = 0; i < 10; i++) {
      const ang = tick * 0.09 + (i * Math.PI * 2) / 10;
      const d = 14 + (i % 3) * 8;
      px(sx + Math.cos(ang) * d - 2, cy + Math.sin(ang) * d - 2, 5, 5, i % 2 === 0 ? '#ff3b5c' : '#fda4af');
    }
    px(sx - 9, cy - 9, 18, 18, '#e11d48');
    px(sx - 5, cy - 5, 10, 10, '#ffe4e6');

    ctx.fillStyle = '#fda4af';
    ctx.font = 'bold 9px Silkscreen, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('AETHER ECHO', sx, cy - 34);
    ctx.textAlign = 'left';
  }

  function drawSpaceWarpPortal(sx, sy, progress, tick) {
    const scale = Math.min(1, progress * 2.2);
    const maxW = Math.round(80 * scale);
    const maxH = Math.round(142 * scale);
    if (maxW < 4) return;

    ctx.fillStyle = 'rgba(14, 165, 233, 0.26)';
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
    strange,
    stones,
    particles,
    thanosPose,
    blastProgress = 0,
    realityWaveProgress = 0,
    showAetherOrb = false,
    warpProgress = 0,
    warpPortalX = 400,
    rewindFlash = 0,
    shakeX = 0,
    shakeY = 0
  }) {
    ctx.clearRect(0, 0, viewW, VIEW_H);

    ctx.save();
    if (shakeX || shakeY) ctx.translate(shakeX, shakeY);

    drawTitanWorld(camX, tick);
    drawDetailedStrange(strange, camX, tick);

    if (warpProgress > 0) {
      drawSpaceWarpPortal(warpPortalX - camX, GROUND_Y - 52, warpProgress, tick);
    }

    const warpAlpha = warpProgress > 0.35 ? Math.max(0, 1 - (warpProgress - 0.35) / 0.55) : 1;
    if (warpAlpha > 0.02) {
      drawDetailedThanos(thanos, stones, camX, tick, thanosPose, warpAlpha);
    }

    if (showAetherOrb) {
      drawAetherRollbackOrb(thanos.x + 56 - camX, GROUND_Y - 76, tick);
    }

    if (blastProgress > 0 && blastProgress < 1) {
      drawEldritchBlast(strange.x - 20 - camX, GROUND_Y - 96, thanos.x - camX, GROUND_Y - 48, blastProgress, tick);
    }

    if (realityWaveProgress > 0 && realityWaveProgress < 1) {
      drawRealityShatterWave(thanos.x + 20 - camX, GROUND_Y - 76, realityWaveProgress);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity !== undefined ? p.gravity : 0.12;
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

    if (rewindFlash > 0) {
      ctx.fillStyle = `rgba(16, 185, 129, ${rewindFlash * 0.35})`;
      ctx.fillRect(0, 0, viewW, VIEW_H);
    }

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
