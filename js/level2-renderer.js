/**
 * ============================================================================
 * LEVEL 2: VORMIR — PAINTERLY VORMIR CLIFF, MIRROR POOL & HIGH-DETAIL SPRITES
 *   - Scene A: Moody twilight Vormir snowy obsidian cliffs, twin eclipsed planet,
 *              carved Stonekeeper obelisks & sheer precipice into violet mist
 *   - Scene B: Post-sacrifice glowing amber-orange sky & ankle-deep mirror pool
 *   - High-detail Thanos (synced with L1 & L3), Gamora (emerald skin, magenta hair
 *     tips, dagger, struggle & falling poses), and hovering hooded Red Skull
 *   - Reality Stone Bubbles VFX, Soul Eclipse Flash & Space Stone Warp Portals
 * ============================================================================
 */
window.Level2Renderer = (() => {
  const VIEW_H = 380;
  const WORLD_W = 1900;
  const GROUND_Y = 326;
  const CLIFF_EDGE_X = 1485;

  let viewW = 960;
  let canvasRef = null;
  let ctx = null;

  // User-provided Vormir Eclipse Sky Reference Image (used ONLY for the sky layer!)
  const vormirSkyImg = new Image();
  let vormirSkyLoaded = false;
  vormirSkyImg.onload = () => { vormirSkyLoaded = true; };
  vormirSkyImg.src = 'assets/vormir_sky.jpg';

  // Gently drifting Vormir snowfall
  const SNOW = Array.from({ length: 110 }, (_, i) => ({
    nx: ((i * 53 + (i % 7) * 19) % 1000) / 1000,
    y: (i * 37) % VIEW_H,
    vy: 0.45 + (i % 4) * 0.22,
    vx: -0.25 - (i % 3) * 0.12,
    size: i % 5 === 0 ? 3 : 2,
    phase: i * 0.8
  }));

  // Deep starry twilight specks
  const STARS = Array.from({ length: 90 }, (_, i) => ({
    nx: ((i * 71 + (i % 5) * 23) % 1000) / 1000,
    y: 12 + ((i * 29) % 190),
    size: i % 6 === 0 ? 2 : 1,
    phase: i * 0.65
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
   * A. VORMIR CLIFFSIDE WORLD (Twilight Eclipse, Snowy Peaks & Sheer Precipice)
   * --------------------------------------------------------------------------
   */
  function drawVormirCliffWorld(camX, tick, sacrificeCharge = 0) {
    // 1. VORMIR ECLIPSE SKY (Matches user's uploaded Vormir eclipse sky image — sky layer only!)
    const skyH = Math.round(GROUND_Y * 0.92);
    if (vormirSkyLoaded && vormirSkyImg.naturalWidth > 0) {
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      // Crop ONLY the upper ~46% sky + blazing solar eclipse clouds from vormir_sky.jpg
      const srcW = vormirSkyImg.naturalWidth;
      const srcH = Math.round(vormirSkyImg.naturalHeight * 0.46);
      // Gentle cinematic parallax across the wide eclipsed sky
      const panOffset = Math.round(camX * 0.045);
      const drawW = viewW + 90;
      ctx.drawImage(vormirSkyImg, 0, 0, srcW, srcH, -panOffset, 0, drawW, skyH);
      ctx.restore();

      // Subtle living diamond-ring shimmer pulsing softly on the eclipse rim
      const pulseX = Math.round(drawW * 0.50 - panOffset);
      const pulseY = Math.round(skyH * 0.42);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const glowA = 0.14 + 0.08 * Math.sin(tick * 0.04);
      const eg = ctx.createRadialGradient(pulseX, pulseY, 10, pulseX, pulseY, 130);
      eg.addColorStop(0.0, `rgba(255, 226, 178, ${glowA})`);
      eg.addColorStop(0.35, `rgba(244, 114, 148, ${glowA * 0.65})`);
      eg.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = eg;
      ctx.fillRect(pulseX - 130, pulseY - 130, 260, 260);
      ctx.restore();

      // Smoothly blend the bottom of the eclipse sky into Vormir's lower dark abyss
      const skySeam = ctx.createLinearGradient(0, skyH - 55, 0, VIEW_H);
      skySeam.addColorStop(0.0, 'rgba(19, 18, 34, 0)');
      skySeam.addColorStop(0.45, '#17162a');
      skySeam.addColorStop(1.0, '#0f1020');
      ctx.fillStyle = skySeam;
      ctx.fillRect(0, skyH - 55, viewW, VIEW_H - (skyH - 55));
    } else {
      // Painterly fallback matching the exact indigo-plum-crimson eclipse sky palette while image loads
      const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
      sky.addColorStop(0.0, '#080c1c');
      sky.addColorStop(0.35, '#1c1830');
      sky.addColorStop(0.68, '#3b2038');
      sky.addColorStop(1.0, '#141324');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, viewW, VIEW_H);

      const eclipseX = Math.round(viewW * 0.50 - camX * 0.05);
      const eclipseY = 92;
      const corona = ctx.createRadialGradient(eclipseX + 10, eclipseY + 8, 22, eclipseX, eclipseY, 155);
      corona.addColorStop(0.0, 'rgba(255, 232, 194, 0.72)');
      corona.addColorStop(0.28, 'rgba(225, 86, 118, 0.42)');
      corona.addColorStop(0.65, 'rgba(92, 42, 86, 0.22)');
      corona.addColorStop(1.0, 'rgba(18, 21, 42, 0)');
      ctx.fillStyle = corona;
      ctx.fillRect(eclipseX - 155, eclipseY - 155, 310, 310);

      ctx.beginPath();
      ctx.arc(eclipseX, eclipseY, 34, 0, Math.PI * 2);
      ctx.fillStyle = '#180d18';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 232, 190, 0.9)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    // 3. Distant Jagged Obsidian Mountain Peaks (0.18x parallax)
    const mShift = camX * 0.18;
    poly([
      [-40, VIEW_H], [-40, 240], [110 - mShift, 155], [220 - mShift, 225],
      [380 - mShift, 128], [520 - mShift, 218], [690 - mShift, 148],
      [840 - mShift, 232], [1020 - mShift, 165], [1190 - mShift, 248],
      [1380 - mShift, 195], [viewW + 120, 260], [viewW + 120, VIEW_H]
    ], '#131626');

    // Misty chasm fog rising from below the cliff
    const fogGrad = ctx.createLinearGradient(0, 220, 0, VIEW_H);
    fogGrad.addColorStop(0.0, 'rgba(42, 34, 64, 0)');
    fogGrad.addColorStop(0.55, 'rgba(65, 52, 92, 0.34)');
    fogGrad.addColorStop(1.0, 'rgba(24, 18, 36, 0.85)');
    ctx.fillStyle = fogGrad;
    ctx.fillRect(0, 220, viewW, VIEW_H - 220);

    // Rising amber Soul Stone glow from the abyss when charging the sacrifice!
    const edgeSx = CLIFF_EDGE_X - camX;
    if (sacrificeCharge > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const abyssG = ctx.createRadialGradient(edgeSx + 75, VIEW_H, 10, edgeSx + 75, VIEW_H - 40, 220);
      abyssG.addColorStop(0, `rgba(251, 146, 60, ${0.65 * sacrificeCharge})`);
      abyssG.addColorStop(0.5, `rgba(245, 158, 11, ${0.32 * sacrificeCharge})`);
      abyssG.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = abyssG;
      ctx.fillRect(edgeSx - 150, 120, 450, 260);
      ctx.restore();
    }

    // 4. Twin Ancient Carved Obsidian Stonekeeper Obelisks flanking the Altar
    [1220, 1405].forEach((ox) => {
      const sx = ox - camX;
      if (sx < -80 || sx > viewW + 80) return;
      poly([
        [sx - 18, GROUND_Y + 4],
        [sx - 12, 130],
        [sx, 104],
        [sx + 12, 130],
        [sx + 18, GROUND_Y + 4]
      ], '#111420', 'rgba(148, 163, 184, 0.25)', 1.5);
      // Faint glowing amber carved rune stripe
      px(sx - 2, 148, 4, 140, 'rgba(245, 158, 11, 0.22)');
    });

    // 5. SHEER OBSIDIAN CLIFF LEDGE (Ends sharply at CLIFF_EDGE_X, plunging into the abyss!)
    const cliffRight = Math.min(viewW + 40, edgeSx);
    if (cliffRight > -20) {
      poly([
        [-20, VIEW_H],
        [-20, GROUND_Y],
        [cliffRight, GROUND_Y],
        [cliffRight - 14, GROUND_Y + 34],
        [cliffRight - 28, VIEW_H]
      ], '#151824');

      // Snow-dusted obsidian top path
      px(0, GROUND_Y, Math.max(0, cliffRight), 5, '#475569');
      px(0, GROUND_Y, Math.max(0, cliffRight), 2, '#94a3b8');

      // Subtle carved altar tiles near the precipice
      for (let wx = 1080; wx < CLIFF_EDGE_X - 18; wx += 44) {
        const tx = wx - camX;
        if (tx > -44 && tx < cliffRight) {
          px(tx, GROUND_Y + 5, 36, 4, '#252b3d');
        }
      }
    }

    // Swirling pale mist right off the sheer precipice drop
    for (let i = 0; i < 6; i++) {
      const mx = edgeSx + 20 + i * 55 + Math.sin(tick * 0.03 + i) * 14;
      const my = GROUND_Y - 12 + (i % 3) * 26;
      ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.beginPath();
      ctx.ellipse(mx, my, 68, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. Gently falling Vormir Snowflakes
    SNOW.forEach((f) => {
      const fx = ((f.nx * viewW + tick * f.vx - camX * 0.2) % viewW + viewW) % viewW;
      const fy = (f.y + tick * f.vy) % VIEW_H;
      ctx.globalAlpha = 0.45 + 0.35 * Math.sin(tick * 0.05 + f.phase);
      px(fx, fy, f.size, f.size, '#e2e8f0');
    });
    ctx.globalAlpha = 1;
  }

  /**
   * --------------------------------------------------------------------------
   * B. POST-SACRIFICE VORMIR AMBER MIRROR POOL (Iconic Soul Stone Awakening!)
   * --------------------------------------------------------------------------
   */
  function drawSoulMirrorPool(tick) {
    // Rich golden-amber twilight sky
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0.0, '#1f1218');
    sky.addColorStop(0.35, '#6b341b');
    sky.addColorStop(0.72, '#d97706');
    sky.addColorStop(1.0, '#fde68a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, viewW, GROUND_Y);

    // Distant hazy golden silhouettes
    poly([
      [-20, GROUND_Y], [120, 268], [280, 290], [490, 255], [720, 285],
      [960, 260], [viewW + 20, 280], [viewW + 20, GROUND_Y]
    ], 'rgba(69, 26, 12, 0.45)');

    // Glowing Reflective Shallow Water Plane
    const water = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW_H);
    water.addColorStop(0.0, '#f59e0b');
    water.addColorStop(0.3, '#b45309');
    water.addColorStop(1.0, '#451a03');
    ctx.fillStyle = water;
    ctx.fillRect(0, GROUND_Y, viewW, VIEW_H - GROUND_Y);

    // Shimmering water reflection ripples
    for (let r = 0; r < 14; r++) {
      const rx = ((r * 97 + tick * 0.4) % (viewW + 100)) - 50;
      const ry = GROUND_Y + 6 + (r % 5) * 9;
      px(rx, ry, 34 + (r % 3) * 18, 2, 'rgba(254, 243, 199, 0.32)');
    }
  }

  /**
   * --------------------------------------------------------------------------
   * C. HIGH-DETAIL SPRITES: RED SKULL, GAMORA & THANOS
   * --------------------------------------------------------------------------
   */
  function drawRedSkull(rs, camX, tick) {
    const sx = Math.round(rs.x - camX);
    if (sx < -100 || sx > viewW + 100) return;
    const hover = Math.round(Math.sin(tick * 0.055) * 5);
    const sy = GROUND_Y - 18 + hover;

    // Ghostly dark wraith mist trailing underneath his floating robe
    ctx.save();
    ctx.globalAlpha = 0.42;
    px(sx - 18, sy - 6, 36, 14, '#090b12');
    px(sx - 10, sy + 4, 20, 12, '#1e1b2e');
    ctx.restore();

    ctx.save();
    ctx.translate(sx, sy);

    // Flowing tattered pitch-black Stonekeeper cloak & ragged hems
    const sway = Math.round(Math.sin(tick * 0.07) * 3);
    px(-20, -64, 40, 56, '#090b12');
    px(-15, -62, 30, 52, '#111622');
    px(-22 + sway, -24, 9, 26, '#07090f');
    px(-8 - sway, -18, 12, 24, '#07090f');
    px(12 + sway, -22, 10, 26, '#07090f');
    // Subtle dark-grey mantle folds
    px(-17, -58, 5, 36, '#1e293b');
    px(12, -58, 5, 36, '#1e293b');

    // Heavy pointed wraith hood framing his crimson skull!
    px(-15, -88, 30, 26, '#090b12');
    px(-12, -92, 24, 6, '#111622');
    px(-11, -84, 22, 20, '#040508'); // Deep shadow inside hood

    // Iconic Crimson Red Skull face inside the dark hood!
    px(-7, -81, 14, 15, '#dc2626');
    px(-5, -80, 10, 5, '#ef4444');   // Cheek/brow highlight
    px(-6, -68, 12, 4, '#991b1b');   // Skeletal jaw
    // Hollow dark eye sockets & nasal cavity
    px(-5, -76, 4, 3, '#090b12');
    px(1, -76, 4, 3, '#090b12');
    px(-4, -75, 2, 1, '#fca5a5');    // Faint eerie eye glint
    px(2, -75, 2, 1, '#fca5a5');
    px(-1, -72, 2, 3, '#450a0a');    // Nose cavity
    px(-4, -68, 8, 2, '#450a0a');    // Skeletal teeth line

    ctx.restore();

    ctx.fillStyle = '#fca5a5';
    ctx.font = 'bold 10px Silkscreen, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('RED SKULL', sx, sy - 99);
    ctx.textAlign = 'left';
  }

  function drawGamora(gamora, camX, tick) {
    if (gamora.gone) return;
    const sx = Math.round(gamora.x - camX);
    const sy = Math.round(gamora.y);
    if (sx < -100 || sx > viewW + 100) return;

    const isMoving = Math.abs(gamora.vx) > 0.25 && gamora.pose === 'follow';
    const stride = isMoving ? Math.round(Math.sin(tick * 0.26) * 4) : 0;

    ctx.save();
    ctx.translate(sx, sy);
    if (gamora.pose === 'falling') {
      ctx.rotate(gamora.fallRotation);
    } else {
      ctx.scale(gamora.facing, 1);
    }

    if (gamora.pose !== 'falling') {
      px(-16, -4, 32, 5, 'rgba(4, 6, 12, 0.6)');
    }

    // Lean backward sharply when struggling against Thanos's drag!
    if (gamora.pose === 'struggle') {
      ctx.rotate(-0.22);
    }

    // Dark fitted boots & combat pants
    px(-10, -24 + stride, 8, 24 - stride, '#18181b');
    px(2, -24 - stride, 8, 24 + stride, '#18181b');
    px(-10, -9 + stride, 8, 9, '#09090b');
    px(2, -9 - stride, 8, 9, '#09090b');

    // Long maroon-and-charcoal tactical coat & silver belt
    px(-13, -52, 26, 30, '#4c1d24');
    px(-9, -50, 18, 26, '#1f2937');
    px(-13, -32, 26, 5, '#0f172a');
    px(-3, -33, 6, 6, '#cbd5e1'); // Silver belt buckle
    // Coat split tail
    px(-13, -24, 6, 12, '#3b151b');
    px(7, -24, 6, 12, '#3b151b');

    // Arms (normal vs holding gleaming curved Godslayer dagger!)
    if (gamora.pose === 'dagger') {
      px(-17, -49, 6, 18, '#1f2937');
      // Raised arm holding gleaming silver dagger!
      px(10, -56, 7, 14, '#1f2937');
      px(11, -60, 6, 6, '#22c55e');
      // Curved silver dagger blade glinting
      px(14, -76, 4, 18, '#e2e8f0');
      px(16, -78, 3, 12, '#ffffff');
      px(11, -59, 9, 3, '#94a3b8');
    } else if (gamora.pose === 'struggle') {
      // Reaching back/pulling against Thanos's wrist grip
      px(-18, -48, 7, 18, '#1f2937');
      px(11, -48, 12, 6, '#1f2937');
      px(21, -49, 5, 6, '#22c55e');
    } else {
      px(-17, -49, 6, 20, '#1f2937');
      px(-17, -31, 6, 5, '#22c55e');
      px(11, -49, 6, 20, '#1f2937');
      px(11, -31, 6, 5, '#22c55e');
    }

    // Flowing Dark Hair with Iconic Magenta-Crimson Tips!
    px(-12, -68, 24, 24, '#18181b');
    px(-14, -56, 6, 16, '#831843'); // Left magenta-crimson tips
    px(8, -56, 6, 16, '#9d174d');   // Right magenta-crimson tips
    px(-12, -46, 5, 8, '#be185d');
    px(7, -46, 5, 8, '#be185d');

    // Sculpted Emerald-Green Face & Silver Cheek Markings
    px(-8, -70, 16, 17, '#22c55e');
    px(-8, -60, 3, 7, '#16a34a');
    px(5, -60, 3, 7, '#16a34a');
    px(-9, -73, 18, 6, '#18181b');
    // Silver cheekbone markings
    px(-6, -60, 3, 1, '#e2e8f0');
    px(3, -60, 3, 1, '#e2e8f0');
    // Expressive eyes
    px(-5, -64, 3, 2, '#09090b');
    px(2, -64, 3, 2, '#09090b');
    px(-4, -64, 1, 1, '#ffffff');
    px(3, -64, 1, 1, '#ffffff');

    ctx.restore();

    if (gamora.pose !== 'falling') {
      ctx.fillStyle = '#4ade80';
      ctx.font = 'bold 9px Silkscreen, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('GAMORA', sx, sy - 80);
      ctx.textAlign = 'left';
    }
  }

  function drawDetailedThanos(thanos, stones, camX, tick, pose = 'idle', alpha = 1) {
    const sx = Math.round(thanos.x - camX);
    const sy = Math.round(thanos.y);
    const isMoving = Math.abs(thanos.vx) > 0.2 && (pose === 'idle' || pose === 'grab');
    const stride = isMoving ? Math.round(Math.sin(tick * 0.25) * 5) : 0;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(sx, sy);
    ctx.scale(thanos.facing, 1);

    px(-28, -5, 56, 7, 'rgba(4, 6, 12, 0.65)');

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

    // Sculpted Armor Vest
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
    const raising = ['realityBubbles', 'channelSoul', 'channelSpace'].includes(pose);
    if (pose === 'push' || pose === 'grab') {
      // Extended arm pushing / gripping Gamora forward
      px(18, -54, 24, 10, '#9333ea');
      px(20, -53, 20, 4, '#c084fc');
      px(36, -56, 12, 14, '#f7d58b');
      px(39, -52, 3, 3, '#c084fc');
      px(43, -52, 3, 3, '#38bdf8');
    } else if (raising) {
      px(19, -70, 11, 22, '#9333ea');
      px(21, -69, 4, 18, '#c084fc');
      px(17, -86, 15, 18, '#d9b36c');
      px(19, -84, 11, 14, '#f7d58b');

      const auraMap = {
        realityBubbles: 'rgba(255, 59, 92, 0.50)',
        channelSoul: 'rgba(245, 158, 11, 0.58)',
        channelSpace: 'rgba(56, 189, 248, 0.48)'
      };
      const pulse = Math.round(Math.sin(tick * 0.26) * 5);
      px(9 - pulse / 2, -94 - pulse / 2, 32 + pulse, 32 + pulse, auraMap[pose]);
      px(18, -83, 3, 3, '#c084fc');
      px(22, -83, 3, 3, '#38bdf8');
      if (stones.reality) px(26, -83, 3, 3, '#ff3b5c');
      if (stones.soul)    px(22, -77, 4, 4, '#f59e0b');
    } else {
      px(20, -56, 10, 18, '#9333ea');
      px(22, -55, 4, 15, '#c084fc');
      px(19, -39, 13, 16, '#d9b36c');
      px(21, -37, 9, 12, '#f7d58b');
      px(20, -34, 3, 3, '#c084fc');
      px(24, -34, 3, 3, '#38bdf8');
      if (stones.reality) px(28, -34, 3, 3, '#ff3b5c');
      if (stones.soul)    px(23, -29, 3, 3, '#f59e0b');
    }

    // Sculpted Titan Head, 4 Chin Ridges & Optional Tears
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

    // Subtle tear drop on Thanos's cheek when crying at the precipice!
    if (thanos.crying) {
      const tearY = -72 + ((tick >> 2) % 8);
      px(5, tearY, 2, 3, '#bae6fd');
    }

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
    gamora,
    redSkull,
    stones,
    particles,
    bubbles,
    thanosPose,
    inSoulPool = false,
    sacrificeCharge = 0,
    eclipseFlash = 0,
    spawnProgress = 1,
    spawnPortalX = 155,
    warpProgress = 0,
    warpPortalX = 400,
    shakeX = 0,
    shakeY = 0
  }) {
    ctx.clearRect(0, 0, viewW, VIEW_H);

    ctx.save();
    if (shakeX || shakeY) ctx.translate(shakeX, shakeY);

    if (inSoulPool) {
      drawSoulMirrorPool(tick);
    } else {
      drawVormirCliffWorld(camX, tick, sacrificeCharge);
      drawRedSkull(redSkull, camX, tick);
    }

    // Arrival Space Stone Portal
    if (spawnProgress < 1 && !inSoulPool) {
      const pScale = spawnProgress < 0.25
        ? spawnProgress / 0.25
        : spawnProgress > 0.72
          ? Math.max(0, (1 - spawnProgress) / 0.28)
          : 1;
      drawSpaceWarpPortal(spawnPortalX - camX, GROUND_Y - 52, pScale, tick);
    }

    // Departure Space Stone Portal
    if (warpProgress > 0) {
      drawSpaceWarpPortal(warpPortalX - camX, GROUND_Y - 52, Math.min(1, warpProgress * 2.2), tick);
    }

    // Gamora
    if (!inSoulPool && spawnProgress > 0.28) {
      drawGamora(gamora, camX, tick);
    }

    // Thanos
    let tAlpha = 1;
    if (spawnProgress < 0.22) tAlpha = 0;
    else if (spawnProgress < 0.50) tAlpha = (spawnProgress - 0.22) / 0.28;
    if (warpProgress > 0.35) tAlpha = Math.max(0, 1 - (warpProgress - 0.35) / 0.55);

    if (tAlpha > 0.02) {
      drawDetailedThanos(thanos, stones, camX, tick, thanosPose, tAlpha);
    }

    // Floating iridescent Reality Stone bubbles (when Reality Stone dissolves Gamora's dagger!)
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      b.x += b.vx + Math.sin(tick * 0.1 + b.phase) * 0.4;
      b.y += b.vy;
      b.life -= 0.011;
      if (b.life <= 0) {
        bubbles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, b.life);
      ctx.strokeStyle = '#f9a8d4';
      ctx.fillStyle = 'rgba(244, 114, 182, 0.28)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(b.x - camX, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      px(b.x - camX - b.r * 0.4, b.y - b.r * 0.4, 2, 2, '#ffffff');
      ctx.restore();
    }

    // Standard particles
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

    // Blinding Amber-Gold Soul Stone Eclipse Flash
    if (eclipseFlash > 0) {
      ctx.fillStyle = `rgba(254, 215, 130, ${Math.min(1, eclipseFlash)})`;
      ctx.fillRect(0, 0, viewW, VIEW_H);
    }

    // Peak Space Stone Warp Flash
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
    CLIFF_EDGE_X,
    getViewW,
    resize,
    init,
    renderScene
  };
})();
