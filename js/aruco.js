/**
 * ============================================================================
 * OPENCV DICT_4X4_50 ARUCO CLIENT + FALLBACK DETECTOR
 * ============================================================================
 * Primary Mode (Assignment-Compliant OpenCV):
 *   When launched via `python server.py`, frames are sent to POST /api/detect-aruco
 *   which runs real OpenCV `cv2.aruco.ArucoDetector(DICT_4X4_50)` and returns
 *   subpixel corners + marker IDs. Marker PNG downloads also come straight from
 *   OpenCV's `cv2.aruco.generateImageMarker` via GET /api/markers-sheet.
 *
 * Static Fallback Mode:
 *   If opened statically without `server.py`, gracefully falls back to the
 *   built-in JS DICT_4X4_50 adaptive quad detector and labels the HUD clearly.
 *
 * Marker Roles:
 *   ID 0 -> Move Thanos (Left < 0.40, Hold 0.40..0.60, Right > 0.60, Jump Y < 0.26)
 *   ID 1 -> Option 1 / Continue Dialogue / Ignite Power Stone
 *   ID 2 -> Option 2
 *   ID 3 -> Option 3
 */
window.ArucoTracker = (() => {
  // Official OpenCV DICT_4X4_50 inner 4x4 grids (1 = WHITE cell, 0 = BLACK cell)
  const DICT_4X4_50 = {
    0: [
      [1, 0, 1, 1],
      [0, 1, 0, 1],
      [0, 0, 1, 1],
      [0, 0, 1, 0]
    ],
    1: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [1, 0, 0, 1],
      [1, 0, 1, 0]
    ],
    2: [
      [0, 0, 1, 1],
      [0, 0, 1, 1],
      [0, 0, 1, 0],
      [1, 1, 0, 1]
    ],
    3: [
      [1, 0, 0, 1],
      [1, 0, 0, 1],
      [0, 1, 0, 0],
      [0, 1, 1, 0]
    ]
  };

  function rotateGrid90(g) {
    const out = [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0]
    ];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        out[c][3 - r] = g[r][c];
      }
    }
    return out;
  }

  const ROTATED_DICT = Object.entries(DICT_4X4_50).map(([idStr, grid]) => {
    const r0 = grid;
    const r1 = rotateGrid90(r0);
    const r2 = rotateGrid90(r1);
    const r3 = rotateGrid90(r2);
    return { id: Number(idStr), rots: [r0, r1, r2, r3] };
  });

  const PROC_W = 320;
  const PROC_H = 240;

  let enabled = false;
  let stream = null;
  let lastDecodedTriggerTime = 0;
  let lastValidMarker = null;
  let lastValidTime = 0;

  // OpenCV Python backend state
  let openCvAvailable = false;
  let openCvVersion = null;
  let backendInFlight = false;
  let lastBackendSendTime = 0;

  const procCanvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  if (procCanvas) {
    procCanvas.width = PROC_W;
    procCanvas.height = PROC_H;
  }
  const pCtx = procCanvas ? procCanvas.getContext('2d', { willReadFrequently: true }) : null;

  // Reusable typed buffers for JS fallback
  const lumaBuf = new Uint8Array(PROC_W * PROC_H);
  const integBuf = new Int32Array((PROC_W + 1) * (PROC_H + 1));
  const binBuf = new Uint8Array(PROC_W * PROC_H);
  const visitedBuf = new Uint8Array(PROC_W * PROC_H);
  const stackBuf = new Int32Array(PROC_W * PROC_H);

  function updateEngineBadges() {
    const text = openCvAvailable
      ? `OPENCV ${openCvVersion} (cv2.aruco)`
      : 'JS FALLBACK (run python server.py)';
    const cls = openCvAvailable
      ? 'text-[9px] font-pixel px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-emerald-300'
      : 'text-[9px] font-pixel px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-300';

    const drawerBadge = document.getElementById('opencvEngineBadge');
    const pipBadge = document.getElementById('pipEngineBadge');
    if (drawerBadge) {
      drawerBadge.textContent = text;
      drawerBadge.className = cls;
    }
    if (pipBadge) {
      pipBadge.textContent = openCvAvailable ? `CV2 ${openCvVersion}` : 'JS FALLBACK';
      pipBadge.className = openCvAvailable
        ? 'text-[8px] font-pixel px-1 rounded bg-emerald-500/20 text-emerald-300'
        : 'text-[8px] font-pixel px-1 rounded bg-amber-500/20 text-amber-300';
    }
  }

  async function probeOpenCvBackend() {
    if (typeof window === 'undefined' || window.location.protocol === 'file:') {
      openCvAvailable = false;
      updateEngineBadges();
      return false;
    }
    try {
      const res = await fetch('/api/opencv-status', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data && data.ok) {
          openCvAvailable = true;
          openCvVersion = data.version || '4.x';
          updateEngineBadges();
          return true;
        }
      }
    } catch (_) {
      // Static server without OpenCV backend
    }
    openCvAvailable = false;
    updateEngineBadges();
    return false;
  }

  function drawArucoMarker(canvas, id, quietCells = 1) {
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    const totalCells = 6 + quietCells * 2;
    const cell = size / totalCells;
    const grid = DICT_4X4_50[id] || DICT_4X4_50[0];

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);

    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        const isBorder = r === 0 || r === 5 || c === 0 || c === 5;
        const isBlack = isBorder || grid[r - 1][c - 1] === 0;
        if (isBlack) {
          ctx.fillStyle = '#000000';
          ctx.fillRect(
            Math.round((c + quietCells) * cell),
            Math.round((r + quietCells) * cell),
            Math.ceil(cell),
            Math.ceil(cell)
          );
        }
      }
    }
  }

  function initMarkers() {
    [0, 1, 2, 3].forEach((id) => {
      const c = document.getElementById(`markerCanvas${id}`);
      if (c) drawArucoMarker(c, id, 0.5);
    });

    probeOpenCvBackend();

    const downloadBtn = document.getElementById('btnDownloadSheet');
    if (downloadBtn) {
      downloadBtn.addEventListener('click', () => {
        if (openCvAvailable) {
          // Download official OpenCV cv2.aruco.generateImageMarker sheet from server.py
          const link = document.createElement('a');
          link.href = '/api/markers-sheet';
          link.download = 'opencv_aruco_DICT_4X4_50_sheet.png';
          link.click();
          return;
        }

        // Static fallback sheet
        const sheet = document.createElement('canvas');
        sheet.width = 1120;
        sheet.height = 360;
        const sCtx = sheet.getContext('2d');
        sCtx.fillStyle = '#ffffff';
        sCtx.fillRect(0, 0, sheet.width, sheet.height);

        const tmp = document.createElement('canvas');
        tmp.width = 240;
        tmp.height = 240;

        const labels = [
          'ID #0: MOVE THANOS',
          'ID #1: OPT 1 / GO',
          'ID #2: OPTION 2',
          'ID #3: OPTION 3'
        ];

        [0, 1, 2, 3].forEach((id) => {
          drawArucoMarker(tmp, id, 1);
          const x = 28 + id * 272;
          sCtx.drawImage(tmp, x, 24, 240, 240);
          sCtx.strokeStyle = '#cbd5e1';
          sCtx.lineWidth = 2;
          sCtx.strokeRect(x, 24, 240, 240);
          sCtx.fillStyle = '#000000';
          sCtx.font = 'bold 18px monospace';
          sCtx.textAlign = 'center';
          sCtx.fillText(labels[id], x + 120, 304);
          sCtx.font = '13px monospace';
          sCtx.fillStyle = '#475569';
          sCtx.fillText('DICT_4X4_50', x + 120, 328);
        });

        const link = document.createElement('a');
        link.download = 'first_conquer_aruco_DICT_4X4_50_markers.png';
        link.href = sheet.toDataURL('image/png');
        link.click();
      });
    }
  }

  async function start() {
    const video = document.getElementById('webcamVideo');
    const floatingPip = document.getElementById('arucoFloatingPip');
    const dot = document.getElementById('gearCamDot');
    const btn = document.getElementById('btnToggleAruco');
    const trackLabel = document.getElementById('arucoTrackState');

    await probeOpenCvBackend();

    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
        audio: false
      });
      video.srcObject = stream;
      await video.play();
      enabled = true;
      lastValidMarker = null;
      backendInFlight = false;
      if (floatingPip) floatingPip.classList.remove('hidden');
      if (dot) dot.classList.remove('hidden');
      if (btn) btn.textContent = 'DISABLE CAM';
      if (trackLabel) trackLabel.textContent = 'SCANNING...';
      updateEngineBadges();
      return true;
    } catch (_) {
      if (trackLabel) trackLabel.textContent = 'CAM DENIED / MISSING';
      return false;
    }
  }

  function stop() {
    enabled = false;
    lastValidMarker = null;
    backendInFlight = false;
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      stream = null;
    }
    const floatingPip = document.getElementById('arucoFloatingPip');
    const dot = document.getElementById('gearCamDot');
    const btn = document.getElementById('btnToggleAruco');
    if (floatingPip) floatingPip.classList.add('hidden');
    if (dot) dot.classList.add('hidden');
    if (btn) btn.textContent = 'ENABLE CAM';
  }

  // --------------------------------------------------------------------------
  // OPENCV BACKEND FRAME DISPATCH (Non-blocking ~28 FPS localhost loop)
  // --------------------------------------------------------------------------
  function dispatchFrameToOpenCV(now) {
    if (backendInFlight || now - lastBackendSendTime < 34 || !procCanvas) return;
    backendInFlight = true;
    lastBackendSendTime = now;

    procCanvas.toBlob(
      async (blob) => {
        if (!blob || !enabled) {
          backendInFlight = false;
          return;
        }
        try {
          const res = await fetch('/api/detect-aruco', {
            method: 'POST',
            headers: { 'Content-Type': 'image/jpeg' },
            body: blob
          });
          if (res.ok) {
            const data = await res.json();
            if (data && data.ok && data.primary) {
              lastValidMarker = data.primary;
              lastValidTime = performance.now();
            }
          }
        } catch (_) {
          // If server stops mid-session, fall back seamlessly
          openCvAvailable = false;
          updateEngineBadges();
        } finally {
          backendInFlight = false;
        }
      },
      'image/jpeg',
      0.75
    );
  }

  // --------------------------------------------------------------------------
  // JS FALLBACK DETECTOR (Used only when server.py is not running)
  // --------------------------------------------------------------------------
  function quadArea(tl, tr, br, bl) {
    return 0.5 * Math.abs(
      tl.x * tr.y - tr.x * tl.y +
      tr.x * br.y - br.x * tr.y +
      br.x * bl.y - bl.x * br.y +
      bl.x * tl.y - tl.x * bl.y
    );
  }

  function orderQuadClockwise(pts) {
    const cx = (pts[0].x + pts[1].x + pts[2].x + pts[3].x) * 0.25;
    const cy = (pts[0].y + pts[1].y + pts[2].y + pts[3].y) * 0.25;
    const sorted = pts.slice().sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));
    let tlIdx = 0;
    let bestSum = Infinity;
    for (let i = 0; i < 4; i++) {
      const s = sorted[i].x + sorted[i].y;
      if (s < bestSum) {
        bestSum = s;
        tlIdx = i;
      }
    }
    return [
      sorted[tlIdx],
      sorted[(tlIdx + 1) % 4],
      sorted[(tlIdx + 2) % 4],
      sorted[(tlIdx + 3) % 4]
    ];
  }

  function sampleQuadAndDecode(luma, w, h, quad) {
    const [tl, tr, br, bl] = quad;
    const cells = new Float32Array(36);
    let borderSum = 0;
    let borderCount = 0;
    let maxVal = 0;

    const offsets = [-0.22, 0, 0.22];
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        let sum = 0;
        for (let oy = 0; oy < 3; oy++) {
          const v = (r + 0.5 + offsets[oy]) / 6;
          const omt = 1 - v;
          const lx = omt * tl.x + v * bl.x;
          const ly = omt * tl.y + v * bl.y;
          const rx = omt * tr.x + v * br.x;
          const ry = omt * tr.y + v * br.y;
          for (let ox = 0; ox < 3; ox++) {
            const u = (c + 0.5 + offsets[ox]) / 6;
            const px = Math.max(0, Math.min(w - 1, Math.round((1 - u) * lx + u * rx)));
            const py = Math.max(0, Math.min(h - 1, Math.round((1 - u) * ly + u * ry)));
            sum += luma[py * w + px];
          }
        }
        const avg = sum / 9;
        cells[r * 6 + c] = avg;
        if (avg > maxVal) maxVal = avg;
        if (r === 0 || r === 5 || c === 0 || c === 5) {
          borderSum += avg;
          borderCount++;
        }
      }
    }

    const borderMean = borderSum / borderCount;
    if (maxVal - borderMean < 26) return null;

    const cellThresh = (borderMean + maxVal) * 0.5;
    let darkBorderCells = 0;
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        if (r === 0 || r === 5 || c === 0 || c === 5) {
          if (cells[r * 6 + c] < cellThresh + 8) darkBorderCells++;
        }
      }
    }
    if (darkBorderCells < 18) return null;

    const inner = [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0]
    ];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        inner[r][c] = cells[(r + 1) * 6 + (c + 1)] >= cellThresh ? 1 : 0;
      }
    }

    let bestId = -1;
    let bestDist = 99;
    let secondBestDist = 99;

    for (let i = 0; i < ROTATED_DICT.length; i++) {
      const entry = ROTATED_DICT[i];
      let minEntryDist = 99;
      for (let rot = 0; rot < 4; rot++) {
        const g = entry.rots[rot];
        let dist = 0;
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 4; c++) {
            if (inner[r][c] !== g[r][c]) dist++;
          }
        }
        if (dist < minEntryDist) minEntryDist = dist;
      }
      if (minEntryDist < bestDist) {
        secondBestDist = bestDist;
        bestDist = minEntryDist;
        bestId = entry.id;
      } else if (minEntryDist < secondBestDist) {
        secondBestDist = minEntryDist;
      }
    }

    if (bestDist <= 1 && secondBestDist - bestDist >= 2) {
      return { id: bestId, dist: bestDist };
    }
    return null;
  }

  function detectFromRGBA(rgba, w = PROC_W, h = PROC_H) {
    const luma = w === PROC_W && h === PROC_H ? lumaBuf : new Uint8Array(w * h);
    const integ = w === PROC_W && h === PROC_H ? integBuf : new Int32Array((w + 1) * (h + 1));
    const bin = w === PROC_W && h === PROC_H ? binBuf : new Uint8Array(w * h);
    const visited = w === PROC_W && h === PROC_H ? visitedBuf : new Uint8Array(w * h);
    const stack = w === PROC_W && h === PROC_H ? stackBuf : new Int32Array(w * h);

    visited.fill(0);

    const stride = w + 1;
    for (let x = 0; x <= w; x++) integ[x] = 0;
    for (let y = 0; y < h; y++) {
      let rowSum = 0;
      const rowOff = y * w;
      const iRowOff = (y + 1) * stride;
      const iPrevOff = y * stride;
      integ[iRowOff] = 0;
      for (let x = 0; x < w; x++) {
        const p = (rowOff + x) * 4;
        const yVal = (rgba[p] * 77 + rgba[p + 1] * 150 + rgba[p + 2] * 29) >> 8;
        luma[rowOff + x] = yVal;
        rowSum += yVal;
        integ[iRowOff + x + 1] = integ[iPrevOff + x + 1] + rowSum;
      }
    }

    const rad = 12;
    for (let y = 0; y < h; y++) {
      const y0 = y - rad < 0 ? 0 : y - rad;
      const y1 = y + rad >= h ? h - 1 : y + rad;
      const y0s = y0 * stride;
      const y1s = (y1 + 1) * stride;
      const rowOff = y * w;
      for (let x = 0; x < w; x++) {
        const x0 = x - rad < 0 ? 0 : x - rad;
        const x1 = x + rad >= w ? w - 1 : x + rad;
        const area = (x1 - x0 + 1) * (y1 - y0 + 1);
        const sum = integ[y1s + x1 + 1] - integ[y0s + x1 + 1] - integ[y1s + x0] + integ[y0s + x0];
        bin[rowOff + x] = luma[rowOff + x] * area < sum - 8 * area ? 1 : 0;
      }
    }

    let bestMatch = null;
    let bestArea = 0;

    for (let y = 4; y < h - 4; y += 2) {
      for (let x = 4; x < w - 4; x += 2) {
        const startIdx = y * w + x;
        if (visited[startIdx] || !bin[startIdx]) continue;

        let head = 0;
        stack[head++] = startIdx;
        visited[startIdx] = 1;

        let minX = x, maxX = x, minY = y, maxY = y;
        let minSum = x + y, maxSum = x + y, minDiff = x - y, maxDiff = x - y;
        let tlX = x, tlY = y, brX = x, brY = y, blX = x, blY = y, trX = x, trY = y;
        let topX = x, topY = y, botX = x, botY = y, leftX = x, leftY = y, rightX = x, rightY = y;
        let count = 0;

        while (head > 0) {
          const cur = stack[--head];
          const cx = cur % w;
          const cy = (cur / w) | 0;
          count++;

          if (cx < minX) { minX = cx; leftX = cx; leftY = cy; }
          if (cx > maxX) { maxX = cx; rightX = cx; rightY = cy; }
          if (cy < minY) { minY = cy; topX = cx; topY = cy; }
          if (cy > maxY) { maxY = cy; botX = cx; botY = cy; }

          const s = cx + cy;
          const d = cx - cy;
          if (s < minSum) { minSum = s; tlX = cx; tlY = cy; }
          if (s > maxSum) { maxSum = s; brX = cx; brY = cy; }
          if (d > maxDiff) { maxDiff = d; trX = cx; trY = cy; }
          if (d < minDiff) { minDiff = d; blX = cx; blY = cy; }

          const n1 = cur - 1, n2 = cur + 1, n3 = cur - w, n4 = cur + w;
          if (cx > 1 && !visited[n1] && bin[n1]) { visited[n1] = 1; stack[head++] = n1; }
          if (cx < w - 2 && !visited[n2] && bin[n2]) { visited[n2] = 1; stack[head++] = n2; }
          if (cy > 1 && !visited[n3] && bin[n3]) { visited[n3] = 1; stack[head++] = n3; }
          if (cy < h - 2 && !visited[n4] && bin[n4]) { visited[n4] = 1; stack[head++] = n4; }
        }

        const bw = maxX - minX + 1;
        const bh = maxY - minY + 1;
        if (bw < 22 || bh < 22 || bw > w * 0.85 || bh > h * 0.85) continue;
        const aspect = bw / bh;
        if (aspect < 0.55 || aspect > 1.85) continue;
        const fillRatio = count / (bw * bh);
        if (fillRatio < 0.18 || fillRatio > 0.92) continue;

        const diagQuad = orderQuadClockwise([
          { x: tlX, y: tlY },
          { x: trX, y: trY },
          { x: brX, y: brY },
          { x: blX, y: blY }
        ]);
        const axisQuad = orderQuadClockwise([
          { x: topX, y: topY },
          { x: rightX, y: rightY },
          { x: botX, y: botY },
          { x: leftX, y: leftY }
        ]);
        const areaDiag = quadArea(diagQuad[0], diagQuad[1], diagQuad[2], diagQuad[3]);
        const areaAxis = quadArea(axisQuad[0], axisQuad[1], axisQuad[2], axisQuad[3]);
        const quad = areaDiag >= areaAxis ? diagQuad : axisQuad;
        const area = Math.max(areaDiag, areaAxis);
        if (area < 400 || area <= bestArea) continue;

        const decoded = sampleQuadAndDecode(luma, w, h, quad);
        if (decoded) {
          const cx = (quad[0].x + quad[1].x + quad[2].x + quad[3].x) * 0.25;
          const cy = (quad[0].y + quad[1].y + quad[2].y + quad[3].y) * 0.25;
          bestArea = area;
          bestMatch = {
            id: decoded.id,
            dist: decoded.dist,
            normX: 1 - cx / w,
            normY: cy / h,
            areaRatio: area / (w * h),
            quad
          };
        }
      }
    }

    return bestMatch;
  }

  // --------------------------------------------------------------------------
  // OVERLAY RENDERING & PUBLIC DETECT() ENTRY POINT
  // --------------------------------------------------------------------------
  function drawOverlay(overlay, match) {
    if (!overlay) return;
    overlay.width = PROC_W;
    overlay.height = PROC_H;
    const oCtx = overlay.getContext('2d');
    oCtx.clearRect(0, 0, PROC_W, PROC_H);

    const leftX = Math.round(PROC_W * 0.40);
    const rightX = Math.round(PROC_W * 0.60);
    const jumpY = Math.round(PROC_H * 0.26);

    oCtx.strokeStyle = 'rgba(247, 213, 139, 0.28)';
    oCtx.lineWidth = 1;
    oCtx.setLineDash([4, 4]);
    oCtx.beginPath();
    oCtx.moveTo(leftX, 0);
    oCtx.lineTo(leftX, PROC_H);
    oCtx.moveTo(rightX, 0);
    oCtx.lineTo(rightX, PROC_H);
    oCtx.moveTo(0, jumpY);
    oCtx.lineTo(PROC_W, jumpY);
    oCtx.stroke();
    oCtx.setLineDash([]);

    oCtx.font = 'bold 10px monospace';
    oCtx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    oCtx.fillText('← LEFT', 8, PROC_H - 8);
    oCtx.fillText('HOLD', leftX + 18, PROC_H - 8);
    oCtx.fillText('RIGHT →', rightX + 68, PROC_H - 8);
    oCtx.fillText('↑ JUMP', PROC_W / 2 - 20, 14);

    if (match && match.quad) {
      oCtx.strokeStyle = match.id === 0 ? '#34d399' : '#f7d58b';
      oCtx.lineWidth = 3;
      oCtx.beginPath();
      match.quad.forEach((pt, idx) => {
        const mx = PROC_W - pt.x;
        if (idx === 0) oCtx.moveTo(mx, pt.y);
        else oCtx.lineTo(mx, pt.y);
      });
      oCtx.closePath();
      oCtx.stroke();

      const cx = match.normX * PROC_W;
      const cy = match.normY * PROC_H;
      oCtx.fillStyle = '#34d399';
      oCtx.fillRect(cx - 4, cy - 4, 8, 8);
    }
  }

  function formatDirectionLabel(match) {
    if (!match) return 'SCANNING...';
    if (match.id === 0) {
      let dir = 'HOLD';
      if (match.normX < 0.40) dir = '← LEFT';
      else if (match.normX > 0.60) dir = 'RIGHT →';
      if (match.normY < 0.26) dir += ' + JUMP';
      return `ID #0: ${dir}`;
    }
    return `LOCKED ID #${match.id}`;
  }

  function detect() {
    const video = document.getElementById('webcamVideo');
    const overlay = document.getElementById('arucoOverlayCanvas');
    if (!enabled || !video || video.readyState < 2 || !pCtx) return null;

    // Draw RAW UNMIRRORED frame for exact OpenCV / ArUco decoding
    pCtx.drawImage(video, 0, 0, PROC_W, PROC_H);
    const now = performance.now();

    if (openCvAvailable) {
      dispatchFrameToOpenCV(now);
    } else {
      const rgba = pCtx.getImageData(0, 0, PROC_W, PROC_H).data;
      const match = detectFromRGBA(rgba, PROC_W, PROC_H);
      if (match) {
        lastValidMarker = match;
        lastValidTime = now;
      }
    }

    const graceMs = openCvAvailable ? 220 : 180;
    const effective = lastValidMarker && now - lastValidTime < graceMs ? lastValidMarker : null;
    if (!effective) lastValidMarker = null;

    drawOverlay(overlay, effective);
    const trackLabel = document.getElementById('arucoTrackState');
    if (trackLabel) {
      trackLabel.textContent = formatDirectionLabel(effective);
    }

    return effective;
  }

  return {
    DICT_4X4_50,
    drawArucoMarker,
    initMarkers,
    detectFromRGBA,
    probeOpenCvBackend,
    toggle: async () => (enabled ? (stop(), false) : await start()),
    stop,
    detect,
    canTriggerAction: () => {
      const now = performance.now();
      if (now - lastDecodedTriggerTime > 1200) {
        lastDecodedTriggerTime = now;
        return true;
      }
      return false;
    }
  };
})();
