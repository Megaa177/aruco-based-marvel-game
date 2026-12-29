/**
 * ============================================================================
 * LEVEL 2: TITAN — HIGH-DETAIL PIXEL-ART RENDERER
 *   - Dusty golden-amber Titan sunset sky with blinding sun flare & ruined megastructures
 *   - Low-gravity floating pebbles, cracked rust-orange ruins & sunlit dust motes
 *   - High-detail defined Thanos (sculpted face, chin ridges, shaded armor, 4-stone gauntlet)
 *   - High-detail defined Doctor Strange:
 *       1) 'lotus'     -> Floating cross-legged with billowing Cloak & green Time Stone aura
 *       2) 'ikonn'     -> BIG POSE: Upright with 12 fanned mystic arms, crossed chest seals,
 *                         golden Eldritch mandala & shimmering mirror clones
 *       3) 'blast'     -> Fires golden Eldritch Bazooka Beam that defeats Thanos without Aether
 *       4) 'surrender' -> Yields the glowing emerald Time Stone to Thanos
 *   - Crimson Reality Stone Illusion-Shatter Wave & Aether Rollback Echo VFX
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
  const DUST_MOTES = Array.from({ length: 95 }, (_, i) => ({
    nx: ((i * 61 + (i % 7) * 17) % 1000) / 1000,
    y: 30 + ((i * 43) % (VIEW_H - 65)),
    speed: 0.18 + (i % 5) * 0.08,
    size: i % 5 === 0 ? 3 : 2,
    phase: i * 0.7
  }));

  // Eerie low-gravity floating Titan rocks hovering above the desert floor
  const FLOATING_ROCKS = Array.from({ length: 24 }, (_, i) => ({
    worldX: 80 + i * 82 + ((i * 19) % 35),
    baseY: GROUND_Y - 34 - ((i * 29) % 115),
    w: 5 + (i % 4) * 3,
    h: 4 + (i % 3) * 2,
    phase: i * 0.85,
    amp: 4 + (i % 4) * 2
  }));

  // Ruined pillars, broken Titan slabs & crashed hull wreckage along the battlefield
  const TITAN_RUINS = [
    { worldX: 55,   kind: 'hull',   w: 165, h: 72 },
    { worldX: 340,  kind: 'pillar', w: 36,  h: 98,  tilt: -1 },
    { worldX: 530,  kind: 'rubble', w: 120, h: 38 },
    { worldX: 740,  kind: 'arch',   w: 110, h: 115 },
    { worldX: 980,  kind: 'rubble', w: 135, h: 46 },
    { worldX: 1190, kind: 'pillar', w: 42,  h: 108, tilt: 1 },
    { worldX: 1455, kind: 'dais',   w: 185, h: 28 },
    { worldX: 1735, kind: 'hull',   w: 170, h: 78 }
  ];

  // Scattered jagged desert stones along the rust-orange ground
  const GROUND_STONES = Array.from({ length: 78 }, (_, i) => ({
    worldX: 20 + ((i * 27 + (i % 5) * 9) % (WORLD_W - 40)),
    w: 7 + ((i * 7) % 15),
    h: 4 + ((i * 5) % 9),
    bright: i % 3 === 0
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

  /**
   * --------------------------------------------------------------------------
   * A. TITAN SKY, BLINDING SUN FLARE & RUINED ALIEN MEGASTRUCTURES (Image 1)
   * --------------------------------------------------------------------------
   */
  function drawTitanWorld(camX, tick) {
    // 1. Dusty Golden-Amber Titan Sunset Sky Gradient
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, '#2a1610');
    sky.addColorStop(0.24, '#5a2e1b');
    sky.addColorStop(0.55, '#a86034');
    sky.addColorStop(0.82, '#df9c5b');
    sky.addColorStop(1, '#f3c68a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, viewW, GROUND_Y);

    // Hazy sunlit desert cloud bands
    for (let c = 0; c < 8; c++) {
      const cx = ((c * 240 - camX * 0.08 + tick * 0.07) % (viewW + 260)) - 130;
      const cy = 22 + (c % 4) * 34;
      px(cx, cy, 150 + (c % 3) * 45, 16, 'rgba(255, 224, 178, 0.14)');
      px(cx + 22, cy - 8, 95, 10, 'rgba(255, 238, 205, 0.10)');
    }

    // Blinding Titan Sun behind the giant ruined megastructure (0.12x parallax)
    const sunX = Math.round(viewW * 0.72 - camX * 0.08);
    const sunY = 58;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 210);
    sunGlow.addColorStop(0, 'rgba(255, 252, 235, 0.96)');
    sunGlow.addColorStop(0.14, 'rgba(255, 226, 158, 0.72)');
    sunGlow.addColorStop(0.45, 'rgba(234, 138, 62, 0.28)');
    sunGlow.addColorStop(1, 'rgba(234, 138, 62, 0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(sunX - 210, sunY - 210, 420, 420);

    // 2. FAR PARALLAX SILHOUETTES (0.18x): Distant Mountains, Left Floating Ship, Split Monolith
    const farX = camX * 0.18;

    // Distant hazy mountain ridge
    for (let mx = -60; mx < viewW + 120; mx += 90) {
      const rx = mx - (farX % 90);
      const mh = 54 + ((Math.abs(Math.floor((mx + farX) / 90)) * 29) % 48);
      px(rx, GROUND_Y - mh, 96, mh, '#6b3e28');
      px(rx + 18, GROUND_Y - mh - 14, 58, 16, '#7a472e');
    }

    // Left Distant Floating Ruined Alien Vessel (matching Image 1 left silhouette!)
    const shipLeftX = Math.round(135 - farX);
    if (shipLeftX > -180 && shipLeftX < viewW + 180) {
      px(shipLeftX - 72, 128, 144, 12, '#4d3126');
      px(shipLeftX - 54, 140, 108, 12, '#40271e');
      px(shipLeftX - 28, 152, 56, 10, '#5a3a2d');
      px(shipLeftX - 18, 118, 36, 10, '#4d3126');
      // Subtle sunlit rim
      px(shipLeftX - 70, 128, 140, 2, '#d89b66');
    }

    // Iconic Split Pronged Ruined Monolith Tower (matching Image 1 center-left!)
    const monoX = Math.round(335 - farX);
    if (monoX > -120 && monoX < viewW + 120) {
      // Base trunk
      px(monoX - 26, 214, 58, GROUND_Y - 214, '#472a20');
      // Left leaning spire prong
      for (let s = 0; s < 14; s++) {
        px(monoX - 28 - s * 1.4, 214 - s * 8, 18, 10, '#4d2e23');
      }
      // Center tall jagged prong
      px(monoX - 8, 108, 22, 110, '#42261d');
      px(monoX + 10, 110, 4, 108, '#965d3a'); // Sunlit right edge
      // Right jagged prong
      for (let s = 0; s < 12; s++) {
        px(monoX + 14 + s * 1.1, 214 - s * 8, 16, 10, '#4a2b20');
      }
      px(monoX + 26, 126, 4, 88, '#b57447');
    }

    // 3. MASSIVE TILTED TITAN MEGASTRUCTURE & VERTICAL PILLAR (0.32x parallax — Image 1 centerpiece!)
    const megaX = Math.round(690 - camX * 0.32);
    if (megaX > -380 && megaX < viewW + 380) {
      // Towering rocky mesa base under the megastructure
      px(megaX - 105, 196, 240, GROUND_Y - 196, '#3a2017');
      px(megaX - 82, 178, 185, 24, '#44261c');

      // Huge horizontal curved alien warship wings / orbital station hull
      px(megaX - 215, 22, 175, 42, '#3d241b');
      px(megaX - 195, 64, 130, 34, '#331d16');
      px(megaX + 35, 34, 235, 58, '#40241b');
      px(megaX + 75, 92, 165, 32, '#351e16');
      // Central massive bulbous dome & exposed skeletal lattice ribs
      px(megaX - 55, 26, 145, 96, '#361f17');
      px(megaX - 35, 12, 95, 22, '#5c3828');
      for (let r = 0; r < 6; r++) {
        px(megaX - 48 + r * 18, 18, 3, 106, '#754630');
      }
      // Blazing sunlit rim highlight along upper hull facing the sun
      px(megaX - 210, 22, 165, 3, '#e8a86b');
      px(megaX + 40, 34, 225, 3, '#f6c586');

      // Massive tilted vertical sheared support leg crashing into Titan's surface!
      for (let s = 0; s < 24; s++) {
        const lx = megaX - 65 - s * 2.2;
        const ly = 56 + s * 10;
        px(lx, ly, 36, 14, '#291610');
        px(lx + 30, ly, 5, 14, '#8c5334'); // Sunlit metal rim
      }
    }

    // Subtle horizontal orange anamorphic sun flare streak across upper sky
    px(Math.max(0, sunX - 260), sunY - 2, 520, 4, 'rgba(255, 210, 145, 0.22)');

    // 4. MIDGROUND & FOREGROUND RUINS (0.85x & 1.0x world scroll)
    TITAN_RUINS.forEach((ruin) => {
      const rx = Math.round(ruin.worldX - camX);
      if (rx + ruin.w < -60 || rx > viewW + 60) return;

      if (ruin.kind === 'hull') {
        // Slanted crashed starship plating (matching Image 1 bottom-left!)
        for (let s = 0; s < 12; s++) {
          const sx = rx + s * 11;
          const sy = GROUND_Y - ruin.h + s * 5;
          px(sx, sy, 34, ruin.h - s * 4, '#2d1812');
          px(sx, sy, 34, 5, '#b87a4e'); // Sunlit steel rib
          px(sx, sy + 10, 34, 3, '#5c3424');
        }
      } else if (ruin.kind === 'pillar') {
        for (let s = 0; s < 10; s++) {
          const sx = rx + s * 2 * (ruin.tilt || 1);
          const sy = GROUND_Y - ruin.h + s * 10;
          px(sx, sy, ruin.w, 12, '#3a2017');
          px(sx + ruin.w - 5, sy, 5, 12, '#995c38');
        }
        // Broken top jagged teeth
        px(rx, GROUND_Y - ruin.h - 10, 14, 12, '#3a2017');
        px(rx + 20, GROUND_Y - ruin.h - 6, 12, 8, '#4f2c1f');
      } else if (ruin.kind === 'arch') {
        px(rx, GROUND_Y - ruin.h, 24, ruin.h, '#361d15');
        px(rx + 18, GROUND_Y - ruin.h, 6, ruin.h, '#8f5534');
        px(rx + ruin.w - 24, GROUND_Y - ruin.h + 18, 24, ruin.h - 18, '#361d15');
        px(rx + ruin.w - 6, GROUND_Y - ruin.h + 18, 6, ruin.h - 18, '#8f5534');
        // Broken lintel span
        px(rx, GROUND_Y - ruin.h, 74, 18, '#42241a');
        px(rx, GROUND_Y - ruin.h, 74, 4, '#b37044');
      } else if (ruin.kind === 'dais') {
        // Shattered ancient stone sanctuary steps beneath floating Doctor Strange
        px(rx, GROUND_Y - 14, ruin.w, 14, '#3d2218');
        px(rx, GROUND_Y - 14, ruin.w, 3, '#b57448');
        px(rx + 22, GROUND_Y - 26, ruin.w - 44, 12, '#4a291d');
        px(rx + 22, GROUND_Y - 26, ruin.w - 44, 3, '#d4915e');
      } else {
        // Jagged Titan rubble mound
        px(rx, GROUND_Y - Math.round(ruin.h * 0.5), ruin.w, Math.round(ruin.h * 0.5), '#331b13');
        px(rx + 16, GROUND_Y - ruin.h, ruin.w - 36, ruin.h, '#3f2218');
        px(rx + 16, GROUND_Y - ruin.h, ruin.w - 36, 3, '#9c5f3a');
      }
    });

    // 5. Low-Gravity Floating Titan Pebbles (iconic Titan gravity anomaly!)
    FLOATING_ROCKS.forEach((rock) => {
      const sx = Math.round(rock.worldX - camX);
      if (sx < -20 || sx > viewW + 20) return;
      const bob = Math.sin(tick * 0.04 + rock.phase) * rock.amp;
      const ry = Math.round(rock.baseY + bob);
      px(sx, ry, rock.w, rock.h, '#4a291d');
      px(sx, ry, rock.w, 2, '#c78252');
    });

    // 6. Cracked Rust-Orange Desert Floor & Scattered Stones
    px(0, GROUND_Y, viewW, 18, '#542c1b');
    px(0, GROUND_Y, viewW, 3, '#b87246'); // Sunlit dusty desert crest
    px(0, GROUND_Y + 4, viewW, 3, '#733d25');

    GROUND_STONES.forEach((st) => {
      const sx = Math.round(st.worldX - camX);
      if (sx + st.w < -10 || sx > viewW + 10) return;
      px(sx, GROUND_Y - st.h + 1, st.w, st.h, st.bright ? '#5e3220' : '#3a1e14');
      px(sx, GROUND_Y - st.h + 1, st.w, 2, '#c27b4c');
    });

    // Dark rocky foreground silhouette below ground
    px(0, GROUND_Y + 16, viewW, VIEW_H - (GROUND_Y + 16), '#1d0e09');
    for (let wx = 0; wx <= WORLD_W; wx += 26) {
      const sx = Math.round(wx - camX);
      if (sx + 32 < 0 || sx > viewW) continue;
      const bump = (wx * 13) % 12;
      px(sx, GROUND_Y + 12 - bump, 28, 14 + bump, '#26130c');
    }

    // 7. Drifting Sunlit Golden Dust Motes
    DUST_MOTES.forEach((m) => {
      const mx = ((m.nx * viewW - tick * m.speed - camX * 0.25) % viewW + viewW) % viewW;
      const my = m.y + Math.sin(tick * 0.03 + m.phase) * 4;
      const alpha = 0.22 + 0.38 * Math.abs(Math.sin(tick * 0.04 + m.phase));
      ctx.globalAlpha = alpha;
      px(mx, my, m.size, m.size, '#fde68a');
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

    // Outer arcane glowing ring
    ctx.strokeStyle = colorMain;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Inner dashed rune ring
    ctx.strokeStyle = colorCore;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.78, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Two overlapping rotated mystic squares (classic Doctor Strange sigil!)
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
    // Neck
    px(-4, yOffset + 15, 8, 5, '#d9ab92');
    // Sculpted face & cheekbones
    px(-8, yOffset, 16, 17, '#f5d0bc');
    px(-8, yOffset + 9, 3, 7, '#e2b39c'); // Left cheek shadow
    px(5, yOffset + 9, 3, 7, '#e2b39c');  // Right cheek shadow
    // Swept-back dark hair with iconic silver-white streaks at the temples!
    px(-10, yOffset - 6, 20, 8, '#1c192b');
    px(-8, yOffset - 9, 16, 4, '#2a253d');
    px(-11, yOffset - 2, 3, 10, '#1c192b');
    px(8, yOffset - 2, 3, 10, '#1c192b');
    // Silver temple streaks!
    px(-10, yOffset + 2, 3, 5, '#e2e8f0');
    px(7, yOffset + 2, 3, 5, '#e2e8f0');
    // Defined brows & sharp focused eyes
    px(-6, yOffset + 4, 5, 2, '#1e1b2e');
    px(1, yOffset + 4, 5, 2, '#1e1b2e');
    px(-5, yOffset + 6, 3, 2, '#ffffff');
    px(2, yOffset + 6, 3, 2, '#ffffff');
    px(-4, yOffset + 6, 2, 2, '#1e293b');
    px(3, yOffset + 6, 2, 2, '#1e293b');
    // Iconic sculpted Doctor Strange mustache & pointed goatee!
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
    // Translucent golden-rimmed mystic clone of Strange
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
    const baseY = GROUND_Y - 26; // Above the ruined Titan dais

    // Ground mystic shadow directly beneath levitating Strange
    px(sx - 24, GROUND_Y - 29, 48, 5, 'rgba(28, 12, 8, 0.55)');

    // ------------------------------------------------------------------------
    // POSE 2 & 3: THE BIG POSE — 12-ARMED "IMAGES OF IKONN" (Image 3!)
    // ------------------------------------------------------------------------
    if (strange.pose === 'ikonn' || strange.pose === 'blast') {
      const sy = baseY - 26 + hover;

      // Shimmering mirror-clones flanking Strange (until Thanos shatters them with Reality Stone!)
      if (!strange.illusionsShattered) {
        const cloneSpread = Math.round(62 + Math.sin(tick * 0.07) * 8);
        drawStrangeSilhouetteClone(sx - cloneSpread, sy + 4, tick, 0.48);
        drawStrangeSilhouetteClone(sx + cloneSpread, sy + 4, tick, 0.48);
        drawStrangeSilhouetteClone(sx - cloneSpread * 1.8, sy + 10, tick, 0.26);
        drawStrangeSilhouetteClone(sx + cloneSpread * 1.8, sy + 10, tick, 0.26);
      }

      // Massive spinning golden Eldritch Mandala Halo behind Strange
      drawEldritchMandala(sx, sy - 44, 62, tick, '#f59e0b', '#fef08a');
      if (!strange.illusionsShattered) {
        drawEldritchMandala(sx, sy - 44, 82, -tick * 0.7, 'rgba(251, 146, 60, 0.55)', 'rgba(254, 240, 138, 0.45)');
      }

      ctx.save();
      ctx.translate(sx, sy);

      // 12 SYMMETRICALLY FANNED MYSTIC ARMS (6 Left + 6 Right — exact Images of Ikonn pose!)
      const armAngles = [-78, -52, -26, 0, 26, 52];
      const armSpread = strange.ikonnOpen; // Animates 0 -> 1 smoothly!
      armAngles.forEach((deg, idx) => {
        const pulse = Math.sin(tick * 0.1 + idx * 0.8) * 3;
        const len = Math.round((46 + (idx === 2 || idx === 3 ? 8 : 0)) * armSpread + pulse * 0.4);
        if (len < 6) return;

        [-1, 1].forEach((side) => {
          const rad = (deg * Math.PI) / 180;
          ctx.save();
          ctx.translate(side * 10, -48);
          ctx.rotate(side === 1 ? rad : Math.PI - rad);

          // Layered banded Sanctum sleeve arm
          px(0, -5, len, 10, '#1e3a5f');
          px(0, -5, len, 2, '#60a5fa');
          // Decorative wrapped arm cuffs (just like Reference Image 3!)
          for (let b = 8; b < len - 6; b += 8) {
            px(b, -5, 3, 10, '#94a3b8');
          }
          // Outstretched mystic hand + splayed fingers
          px(len, -5, 9, 10, '#f5d0bc');
          px(len + 8, -7, 6, 2, '#fde6d8');
          px(len + 9, -3, 7, 2, '#fde6d8');
          px(len + 9, 1, 7, 2, '#fde6d8');
          px(len + 8, 5, 6, 2, '#fde6d8');
          // Tiny golden mystic spark on fingertips
          if (tick % 12 < 6) px(len + 14, -2, 3, 3, '#fde047');

          ctx.restore();
        });
      });

      // Wide Flared Crimson Cloak of Levitation behind upright body
      const cloakWave = Math.round(Math.sin(tick * 0.1) * 4);
      px(-28 - cloakWave, -56, 56 + cloakWave * 2, 62, '#991b1b');
      px(-24 - cloakWave, -52, 48 + cloakWave * 2, 54, '#b91c1c');
      // Gold brocade Cloak border trim
      px(-28 - cloakWave, -56, 4, 62, '#f59e0b');
      px(24 + cloakWave, -56, 4, 62, '#f59e0b');
      px(-26 - cloakWave, 4, 52 + cloakWave * 2, 4, '#f59e0b');

      // High Sculpted Cloak Collar framing Strange's head
      px(-16, -74, 32, 20, '#b91c1c');
      px(-14, -72, 28, 16, '#7f1d1d');
      px(-17, -75, 34, 3, '#f59e0b');

      // Upright Layered Sanctum Robes & Dark Boots hovering together
      px(-10, -14, 8, 22, '#0f172a');
      px(2, -14, 8, 22, '#0f172a');
      px(-11, 4, 9, 6, '#1e293b');
      px(2, 4, 9, 6, '#1e293b');

      // Long split indigo coat tails
      px(-16, -54, 32, 44, '#1e3a5f');
      px(-12, -52, 24, 42, '#172554');
      px(-2, -32, 4, 24, '#0c152c'); // Coat center split
      // Light-blue chest fold highlights
      px(-13, -52, 5, 22, '#2b5082');
      px(8, -52, 5, 22, '#2b5082');

      // Ornate Multi-Strap Brown Leather Waist Belt & Hanging Sash
      px(-16, -34, 32, 10, '#451a03');
      px(-16, -32, 32, 2, '#92400e');
      px(-16, -28, 32, 2, '#b45309');
      px(-4, -35, 8, 12, '#78350f');
      px(7, -24, 6, 20, '#3b1c0a'); // Hanging braided sash

      // Main Arms CROSSED OVER CHEST in Image 3 mystic finger seal!
      px(-18, -50, 26, 8, '#1e3a5f');
      px(-8, -46, 26, 8, '#264978');
      px(-10, -52, 7, 7, '#f5d0bc'); // Left hand seal raised
      px(4, -52, 7, 7, '#f5d0bc');   // Right hand seal raised

      // Glowing Golden Eye of Agamotto & Emerald Time Stone at chest center
      px(-5, -55, 10, 8, '#d97706');
      px(-3, -53, 6, 4, '#10b981');
      px(-1, -52, 2, 2, '#d1fae5');

      // Defined Face & Hair
      drawStrangeFaceAndHead(-74);

      ctx.restore();

      // Label above Big Pose
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 10px Silkscreen, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(strange.illusionsShattered ? 'DOCTOR STRANGE (EXPOSED!)' : 'IMAGES OF IKONN!', sx, sy - 104);
      ctx.textAlign = 'left';
      return;
    }

    // ------------------------------------------------------------------------
    // POSE 1: FLOATING CROSS-LEGGED LOTUS LEVITATION (Image 2!) & SURRENDER
    // ------------------------------------------------------------------------
    const sy = baseY - (strange.pose === 'surrender' ? 6 : 24) + hover;

    // Swirling Emerald-Green Time Stone Glow Aura around floating Strange (Image 2!)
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

      // Subtle rotating emerald time ring behind hands
      drawEldritchMandala(sx, sy - 44, 34, tick * 1.1, 'rgba(16, 185, 129, 0.65)', 'rgba(167, 243, 208, 0.7)');
    }

    ctx.save();
    ctx.translate(sx, sy);

    // Billowing Crimson Cloak of Levitation streaming out behind Strange to the right (Image 2!)
    const billow = Math.round(Math.sin(tick * 0.08) * 5);
    px(-10, -58, 44 + billow, 24, '#991b1b');
    px(16, -54 + billow * 0.3, 36 + billow, 20, '#b91c1c');
    px(38, -50 + billow * 0.5, 22, 14, '#7f1d1d');
    px(-10, -58, 44 + billow, 3, '#f59e0b'); // Gold cloak trim

    // High Sculpted Crimson Collar
    px(-15, -72, 30, 20, '#b91c1c');
    px(-13, -70, 26, 16, '#7f1d1d');
    px(-16, -73, 32, 3, '#f59e0b');

    // Cross-Legged Floating Lotus Pose (or standing gently on surrender)
    if (strange.pose === 'surrender') {
      px(-11, -18, 9, 24, '#0f172a');
      px(2, -18, 9, 24, '#0f172a');
      px(-15, -52, 30, 38, '#1e3a5f');
      px(-11, -50, 22, 34, '#172554');
      px(-15, -30, 30, 8, '#451a03');
      // Extended left hand yielding the Time Stone
      px(-28, -46, 16, 7, '#1e3a5f');
      px(-34, -47, 7, 7, '#f5d0bc');
    } else {
      // Torso in Sanctum Tunic
      px(-15, -54, 30, 30, '#1e3a5f');
      px(-11, -52, 22, 26, '#172554');
      px(-15, -34, 30, 8, '#451a03');
      px(-15, -32, 30, 2, '#b45309');

      // Folded Cross-Legged Knees & Tucked Dark Boots (exact Image 2 silhouette!)
      px(-22, -26, 44, 15, '#0f172a');
      px(-24, -22, 16, 12, '#1e293b'); // Left bent knee
      px(8, -22, 16, 12, '#1e293b');   // Right bent knee
      px(-12, -14, 24, 9, '#090d16');  // Crossed ankles/boots tucked underneath
      px(-18, -26, 36, 4, '#1e3a5f');  // Draped robe lap

      // Raised Hands on Both Sides casting green Time Stone meditation mudras (Image 2!)
      const handBob = Math.round(Math.sin(tick * 0.1) * 2);
      px(-27, -46 + handBob, 14, 7, '#1e3a5f');
      px(-32, -52 + handBob, 7, 9, '#f5d0bc');
      px(13, -46 - handBob, 14, 7, '#1e3a5f');
      px(25, -52 - handBob, 7, 9, '#f5d0bc');
      // Glowing emerald sparks at fingertips
      px(-33, -55 + handBob, 5, 5, '#34d399');
      px(28, -55 - handBob, 5, 5, '#34d399');
    }

    // Glowing Eye of Agamotto Medallion on Chest (Time Stone!)
    px(-6, -50, 12, 9, '#d97706');
    if (!strange.stoneYielded) {
      const tp = Math.round(Math.sin(tick * 0.18) * 2);
      px(-4 - tp * 0.5, -48 - tp * 0.5, 8 + tp, 6 + tp, '#10b981');
      px(-2, -47, 4, 3, '#d1fae5');
    } else {
      px(-3, -48, 6, 5, '#1e293b');
    }

    // Defined Face & Silver-Streaked Hair
    drawStrangeFaceAndHead(-72);

    ctx.restore();

    // Label above floating Strange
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
   * C. HIGH-DETAIL DEFINED THANOS (Sculpted Titan + Detailed 4-Stone Gauntlet)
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

    // Ground shadow
    px(-28, -5, 56, 7, 'rgba(28, 12, 8, 0.65)');

    // KNOCKED DOWN POSE (When defeated by Strange's Big Bazooka Blast without the Aether!)
    if (pose === 'knockedDown') {
      // Kneeling/blasted back on Titan's dust with smoke rising
      px(-24, -18, 22, 16, '#1e293b');
      px(-26, -7, 24, 7, '#b45309');
      px(2, -14, 18, 14, '#1e293b');
      px(4, -6, 16, 6, '#d9b36c');
      // Leaning forward armored torso
      px(-18, -46, 36, 30, '#1e293b');
      px(-20, -46, 40, 10, '#d9b36c');
      px(-14, -36, 28, 14, '#334155');
      px(-12, -26, 24, 6, '#b45309');
      // Gauntlet braced against the ground
      px(14, -26, 12, 22, '#9333ea');
      px(12, -12, 14, 12, '#f7d58b');
      px(15, -9, 3, 3, '#c084fc');
      px(20, -9, 3, 3, '#38bdf8');
      // Bowed Titan head
      px(-8, -62, 22, 18, '#a855f7');
      px(-7, -50, 20, 6, '#7e22ce');
      px(-2, -56, 4, 2, '#fef08a');
      px(6, -56, 4, 2, '#fef08a');
      ctx.restore();
      return;
    }

    // HEAVY ARMORED WARLORD BOOTS & GREAVES
    px(-17, -26 + stride, 13, 26 - stride, '#1e293b');
    px(4, -26 - stride, 13, 26 + stride, '#1e293b');
    // Armored shin highlights & gold knee guards
    px(-15, -24 + stride, 4, 14, '#334155');
    px(6, -24 - stride, 4, 14, '#334155');
    px(-18, -22 + stride, 15, 5, '#d9b36c');
    px(3, -22 - stride, 15, 5, '#d9b36c');
    // Heavy gold-plated warlord boots
    px(-18, -9 + stride, 15, 9, '#b45309');
    px(-18, -9 + stride, 15, 3, '#f7d58b');
    px(3, -9 - stride, 15, 9, '#b45309');
    px(3, -9 - stride, 15, 3, '#f7d58b');

    // SCULPTED TITAN ARMOR / INFINITY WAR SLEEVELESS VEST & GOLD PLATING
    px(-20, -60, 40, 35, '#1e293b');     // Deep navy-slate chest armor
    px(-16, -58, 32, 28, '#283655');     // Ribbed armored vest midtone
    px(-22, -60, 44, 11, '#d9b36c');     // Broad golden collar & shoulder straps
    px(-18, -58, 36, 3, '#fef3c7');      // Sunlit armor gleam
    // Golden center chest filigree & V-trim
    px(-12, -48, 24, 14, '#334155');
    px(-4, -50, 8, 18, '#d9b36c');
    px(-2, -48, 4, 14, '#f7d58b');
    // Heavy segmented golden belt & tassets
    px(-20, -32, 40, 8, '#b45309');
    px(-18, -31, 36, 4, '#f7d58b');
    px(-7, -33, 14, 10, '#d97706');
    px(-4, -31, 8, 6, '#fef3c7');
    px(-16, -25, 10, 7, '#1e293b');
    px(6, -25, 10, 7, '#1e293b');

    // RIGHT MUSCULAR PURPLE ARM (Back arm)
    px(-30, -56, 10, 28, '#9333ea');
    px(-28, -55, 4, 24, '#c084fc'); // Sunlit bicep highlight
    px(-31, -58, 12, 9, '#d9b36c'); // Gold shoulder pauldron
    px(-30, -30, 10, 9, '#7e22ce'); // Clenched Titan fist

    // LEFT ARM — ARTICULATED INFINITY GAUNTLET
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

      // Individual glowing stones on raised gauntlet knuckles
      px(19, -83, 3, 3, '#c084fc'); // Power
      px(23, -83, 3, 3, '#38bdf8'); // Space
      if (stones.reality) px(27, -83, 3, 3, '#ff3b5c'); // Reality
      if (stones.time)    px(22, -77, 4, 4, '#10b981'); // Time (thumb/center)
    } else {
      px(20, -56, 10, 18, '#9333ea');
      px(22, -55, 4, 15, '#c084fc');
      px(19, -39, 13, 16, '#d9b36c');
      px(21, -37, 9, 12, '#f7d58b');
      // Individual Infinity Stones on gauntlet
      px(21, -34, 3, 3, '#c084fc'); // Power
      px(25, -34, 3, 3, '#38bdf8'); // Space
      if (stones.reality) px(28, -34, 3, 3, '#ff3b5c'); // Reality
      if (stones.time)    px(23, -29, 3, 3, '#10b981'); // Time
    }

    // SCULPTED TITAN HEAD, FURROWED BROW & CHIN RIDGES
    px(-13, -84, 26, 23, '#a855f7');
    px(-11, -83, 10, 10, '#c084fc'); // Sunlit skull highlight
    px(-13, -72, 26, 11, '#9333ea');
    px(-12, -67, 24, 7, '#7e22ce');  // Jaw shadow
    // 4 crisp vertical Titan chin ridges!
    px(-8, -66, 2, 6, '#581c87');
    px(-3, -66, 2, 6, '#581c87');
    px(2, -66, 2, 6, '#581c87');
    px(7, -66, 2, 6, '#581c87');
    // Furrowed brow & intense glowing eyes
    px(-11, -78, 22, 3, '#6b21a8');
    px(-8, -75, 5, 3, '#1e1b2e');
    px(3, -75, 5, 3, '#1e1b2e');
    px(-7, -75, 3, 2, '#fef08a');
    px(4, -75, 3, 2, '#fef08a');
    // Grim mouth line
    px(-5, -68, 10, 2, '#581c87');

    ctx.restore();
  }

  /**
   * --------------------------------------------------------------------------
   * D. EPIC LEVEL 2 VFX (Eldritch Bazooka Blast, Reality Shatter, Aether Echo, Warp)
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

    // Outer blazing amber-orange Eldritch beam
    ctx.strokeStyle = '#ea580c';
    ctx.lineWidth = 24 + Math.sin(tick * 0.6) * 5;
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(curX, curY);
    ctx.stroke();

    // Inner bright golden-white core
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(curX, curY);
    ctx.stroke();

    // Impact shockwave mandala at beam tip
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

  /**
   * --------------------------------------------------------------------------
   * E. MASTER LEVEL 2 SCENE COMPOSITOR
   * --------------------------------------------------------------------------
   */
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

    // 1. Dusty Golden-Amber Titan World & Megastructures
    drawTitanWorld(camX, tick);

    // 2. Doctor Strange (Floating Lotus OR 12-Arm Big Pose OR Surrender)
    drawDetailedStrange(strange, camX, tick);

    // 3. Space Stone Warp Portal (if warping out)
    if (warpProgress > 0) {
      drawSpaceWarpPortal(warpPortalX - camX, GROUND_Y - 52, warpProgress, tick);
    }

    // 4. Detailed Thanos
    const warpAlpha = warpProgress > 0.35 ? Math.max(0, 1 - (warpProgress - 0.35) / 0.55) : 1;
    if (warpAlpha > 0.02) {
      drawDetailedThanos(thanos, stones, camX, tick, thanosPose, warpAlpha);
    }

    // 5. Crimson Aether Rollback Echo Orb (when Strange defeats Thanos without Reality Stone)
    if (showAetherOrb) {
      drawAetherRollbackOrb(thanos.x + 56 - camX, GROUND_Y - 76, tick);
    }

    // 6. Golden Eldritch Bazooka Blast Beam
    if (blastProgress > 0 && blastProgress < 1) {
      drawEldritchBlast(strange.x - 20 - camX, GROUND_Y - 96, thanos.x - camX, GROUND_Y - 48, blastProgress, tick);
    }

    // 7. Crimson Reality Stone Illusion-Shatter Wave
    if (realityWaveProgress > 0 && realityWaveProgress < 1) {
      drawRealityShatterWave(thanos.x + 20 - camX, GROUND_Y - 76, realityWaveProgress);
    }

    // 8. Dynamic Particles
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

    // 9. Green Time Stone Rewind Flash (on wrong Q1/Q2 penalty)
    if (rewindFlash > 0) {
      ctx.fillStyle = `rgba(16, 185, 129, ${rewindFlash * 0.35})`;
      ctx.fillRect(0, 0, viewW, VIEW_H);
    }

    // 10. Peak Warp Cyan-White Flash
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
