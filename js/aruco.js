/**
 * ============================================================================
 * ARUCO DICT_4X4_50 MARKER GENERATOR & REAL-TIME WEBCAM TRACKER
 * ============================================================================
 * ID 0 -> Move Thanos (Left / Right / Jump based on marker position in frame)
 * ID 1 -> Option 1 / Continue Dialogue / Action Confirm
 * ID 2 -> Option 2
 * ID 3 -> Option 3
 */
window.ArucoTracker = (() => {
  const ARUCO_4X4_CODES = {
    0: [[1, 0, 1, 1], [0, 1, 0, 0], [1, 1, 0, 1], [0, 0, 1, 0]],
    1: [[0, 1, 1, 0], [1, 0, 0, 1], [1, 1, 1, 0], [0, 0, 0, 1]],
    2: [[1, 1, 0, 0], [0, 0, 1, 1], [1, 0, 1, 0], [0, 1, 0, 1]],
    3: [[0, 0, 1, 1], [1, 1, 0, 0], [0, 1, 1, 0], [1, 0, 0, 1]]
  };

  let enabled = false;
  let stream = null;
  let lastDecodedTriggerTime = 0;

  const procCanvas = document.createElement('canvas');
  procCanvas.width = 160;
  procCanvas.height = 120;
  const pCtx = procCanvas.getContext('2d', { willReadFrequently: true });

  function drawArucoMarker(canvas, id) {
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    const cell = Math.floor(size / 6);
    const grid = ARUCO_4X4_CODES[id] || ARUCO_4X4_CODES[0];
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#000000';
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        if (r === 0 || r === 5 || c === 0 || c === 5 || grid[r - 1][c - 1] === 1) {
          ctx.fillRect(c * cell, r * cell, cell, cell);
        }
      }
    }
  }

  function initMarkers() {
    [0, 1, 2, 3].forEach((id) => {
      const c = document.getElementById(`markerCanvas${id}`);
      if (c) drawArucoMarker(c, id);
    });

    const downloadBtn = document.getElementById('btnDownloadSheet');
    if (downloadBtn) {
      downloadBtn.addEventListener('click', () => {
        const sheet = document.createElement('canvas');
        sheet.width = 640;
        sheet.height = 210;
        const sCtx = sheet.getContext('2d');
        sCtx.fillStyle = '#ffffff';
        sCtx.fillRect(0, 0, sheet.width, sheet.height);
        sCtx.fillStyle = '#000000';
        sCtx.font = 'bold 13px monospace';
        sCtx.textAlign = 'center';

        const labels = ['ID #0: MOVE', 'ID #1: OPT 1 / GO', 'ID #2: OPT 2', 'ID #3: OPT 3'];
        [0, 1, 2, 3].forEach((id) => {
          const sub = document.getElementById(`markerCanvas${id}`);
          const x = 32 + id * 152;
          sCtx.drawImage(sub, x, 24, 120, 120);
          sCtx.fillText(labels[id], x + 60, 174);
        });

        const link = document.createElement('a');
        link.download = 'infinity_quest_aruco_markers_0_to_3.png';
        link.href = sheet.toDataURL('image/png');
        link.click();
      });
    }
  }

  async function start() {
    const video = document.getElementById('webcamVideo');
    const pip = document.getElementById('arucoPipContainer');
    const dot = document.getElementById('gearCamDot');
    const btn = document.getElementById('btnToggleAruco');
    const trackLabel = document.getElementById('arucoTrackState');

    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 320, height: 240, facingMode: 'user' },
        audio: false
      });
      video.srcObject = stream;
      await video.play();
      enabled = true;
      pip.classList.remove('hidden');
      dot.classList.remove('hidden');
      btn.textContent = 'DISABLE CAM';
      trackLabel.textContent = 'SCANNING...';
      return true;
    } catch (_) {
      trackLabel.textContent = 'NO WEBCAM';
      return false;
    }
  }

  function stop() {
    enabled = false;
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      stream = null;
    }
    const pip = document.getElementById('arucoPipContainer');
    const dot = document.getElementById('gearCamDot');
    const btn = document.getElementById('btnToggleAruco');
    if (pip) pip.classList.add('hidden');
    if (dot) dot.classList.add('hidden');
    if (btn) btn.textContent = 'ENABLE CAM';
  }

  function classifyMarkerId(luma, w, minX, minY, maxX, maxY, thresh) {
    const bw = maxX - minX + 1;
    const bh = maxY - minY + 1;
    let bestId = 0;
    let bestScore = -999;

    for (const [idStr, grid] of Object.entries(ARUCO_4X4_CODES)) {
      let score = 0;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const sx = Math.min(w - 1, Math.round(minX + ((c + 1.5) / 6) * bw));
          const sy = Math.round(minY + ((r + 1.5) / 6) * bh);
          const isDark = luma[sy * w + sx] < thresh;
          const expectedDark = grid[r][c] === 1;
          score += isDark === expectedDark ? 1 : -1;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestId = Number(idStr);
      }
    }
    return bestScore >= 4 ? bestId : 0;
  }

  function detect() {
    const video = document.getElementById('webcamVideo');
    const overlay = document.getElementById('arucoOverlayCanvas');
    if (!enabled || !video || video.readyState < 2) return null;

    const oCtx = overlay.getContext('2d');
    const w = procCanvas.width;
    const h = procCanvas.height;

    pCtx.save();
    pCtx.scale(-1, 1);
    pCtx.drawImage(video, -w, 0, w, h);
    pCtx.restore();

    const img = pCtx.getImageData(0, 0, w, h).data;
    let sumLuma = 0;
    const luma = new Uint8Array(w * h);
    for (let i = 0, p = 0; i < img.length; i += 4, p++) {
      const yVal = (img[i] * 77 + img[i + 1] * 150 + img[i + 2] * 29) >> 8;
      luma[p] = yVal;
      sumLuma += yVal;
    }

    const thresh = Math.max(45, Math.min(130, (sumLuma / (w * h)) * 0.62));
    const visited = new Uint8Array(w * h);
    let bestBox = null;
    let bestAreaScore = 0;
    const stack = new Int32Array(w * h);

    for (let y = 4; y < h - 4; y += 2) {
      for (let x = 4; x < w - 4; x += 2) {
        const idx = y * w + x;
        if (visited[idx] || luma[idx] >= thresh) continue;

        let head = 0;
        stack[head++] = idx;
        visited[idx] = 1;
        let minX = x, maxX = x, minY = y, maxY = y, count = 0;

        while (head > 0) {
          const cur = stack[--head];
          const cx = cur % w;
          const cy = (cur / w) | 0;
          count++;
          if (cx < minX) minX = cx;
          if (cx > maxX) maxX = cx;
          if (cy < minY) minY = cy;
          if (cy > maxY) maxY = cy;

          const n1 = cur - 1, n2 = cur + 1, n3 = cur - w, n4 = cur + w;
          if (cx > 1 && !visited[n1] && luma[n1] < thresh) { visited[n1] = 1; stack[head++] = n1; }
          if (cx < w - 2 && !visited[n2] && luma[n2] < thresh) { visited[n2] = 1; stack[head++] = n2; }
          if (cy > 1 && !visited[n3] && luma[n3] < thresh) { visited[n3] = 1; stack[head++] = n3; }
          if (cy < h - 2 && !visited[n4] && luma[n4] < thresh) { visited[n4] = 1; stack[head++] = n4; }
        }

        const bw = maxX - minX + 1;
        const bh = maxY - minY + 1;
        if (bw < 14 || bh < 14 || bw > w * 0.75 || bh > h * 0.75) continue;
        const aspect = bw / bh;
        if (aspect < 0.72 || aspect > 1.38) continue;
        const fillRatio = count / (bw * bh);
        if (fillRatio < 0.36 || fillRatio > 0.88) continue;

        const midX = (minX + maxX) >> 1;
        const midY = (minY + maxY) >> 1;
        let whiteInner = 0;
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (luma[(midY + dy) * w + (midX + dx)] > thresh + 22) whiteInner++;
          }
        }
        if (whiteInner < 5) continue;

        const areaScore = bw * bh * (1 - Math.abs(1 - aspect));
        if (areaScore > bestAreaScore) {
          bestAreaScore = areaScore;
          bestBox = { minX, minY, maxX, maxY, cx: midX, cy: midY };
        }
      }
    }

    overlay.width = w;
    overlay.height = h;
    oCtx.clearRect(0, 0, w, h);
    const trackLabel = document.getElementById('arucoTrackState');

    if (bestBox) {
      const detectedId = classifyMarkerId(luma, w, bestBox.minX, bestBox.minY, bestBox.maxX, bestBox.maxY, thresh);
      trackLabel.textContent = `LOCKED ID #${detectedId}`;
      oCtx.strokeStyle = '#f7d58b';
      oCtx.lineWidth = 2;
      oCtx.strokeRect(bestBox.minX, bestBox.minY, bestBox.maxX - bestBox.minX, bestBox.maxY - bestBox.minY);
      return { id: detectedId, normX: bestBox.cx / w, normY: bestBox.cy / h };
    } else {
      trackLabel.textContent = 'SCANNING...';
      return null;
    }
  }

  return {
    initMarkers,
    toggle: async () => (enabled ? (stop(), false) : await start()),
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
