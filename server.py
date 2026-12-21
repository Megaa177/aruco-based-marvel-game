"""
OpenCV ArUco Detection & Static Game Server for Infinity Quest — The First Conquer.

Uses OpenCV's cv2.aruco module (DICT_4X4_50) for:
  1. Real-time ArUco marker detection & ID identification (POST /api/detect-aruco)
  2. Official OpenCV marker PNG generation (GET /api/marker/<id>, GET /api/markers-sheet)
  3. Serving the 2D browser game at http://localhost:8000

Usage:
    python server.py
"""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json
import os
import sys
import threading

import cv2
import numpy as np

from generate_markers import (
    MARKER_IDS,
    generate_all,
    get_aruco_dict,
    render_marker_image,
    render_marker_sheet,
)

ROOT_DIR = Path(__file__).resolve().parent
PORT = int(os.environ.get("PORT", "8000"))

# Thread-local OpenCV ArUco detector (OpenCV 4.7+/5.x ArucoDetector with 4.5/4.6 fallback)
_thread_local = threading.local()


def _get_detector():
    if not hasattr(_thread_local, "detector"):
        aruco_dict = get_aruco_dict()
        if hasattr(cv2.aruco, "DetectorParameters"):
            params = cv2.aruco.DetectorParameters()
        else:
            params = cv2.aruco.DetectorParameters_create()

        # Subpixel corner refinement & adaptive threshold tuning for webcam frames
        if hasattr(cv2.aruco, "CORNER_REFINE_SUBPIX"):
            params.cornerRefinementMethod = cv2.aruco.CORNER_REFINE_SUBPIX
        params.adaptiveThreshWinSizeMin = 5
        params.adaptiveThreshWinSizeMax = 25
        params.adaptiveThreshWinSizeStep = 4

        if hasattr(cv2.aruco, "ArucoDetector"):
            _thread_local.detector = ("modern", cv2.aruco.ArucoDetector(aruco_dict, params))
        else:
            _thread_local.detector = ("legacy", (aruco_dict, params))
    return _thread_local.detector


def detect_markers_opencv(image_bytes: bytes) -> dict:
    """Decode JPEG/PNG webcam bytes and detect DICT_4X4_50 markers with OpenCV."""
    arr = np.frombuffer(image_bytes, dtype=np.uint8)
    frame = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if frame is None:
        return {"ok": False, "error": "Invalid image payload", "markers": [], "primary": None}

    h, w = frame.shape[:2]
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

    mode, det = _get_detector()
    if mode == "modern":
        corners_list, ids, _ = det.detectMarkers(gray)
    else:
        aruco_dict, params = det
        corners_list, ids, _ = cv2.aruco.detectMarkers(gray, aruco_dict, parameters=params)

    markers = []
    if ids is not None and len(ids) > 0:
        for corner_arr, raw_id in zip(corners_list, np.ravel(ids)):
            marker_id = int(raw_id)
            if marker_id not in MARKER_IDS:
                continue
            pts = corner_arr.reshape(4, 2)
            cx = float(np.mean(pts[:, 0]))
            cy = float(np.mean(pts[:, 1]))
            area = float(cv2.contourArea(pts.astype(np.float32)))
            quad = [{"x": round(float(p[0]), 2), "y": round(float(p[1]), 2)} for p in pts]
            markers.append(
                {
                    "id": marker_id,
                    "normX": round(1.0 - (cx / w), 4),  # Mirror X for intuitive selfie control
                    "normY": round(cy / h, 4),
                    "areaRatio": round(area / (w * h), 4),
                    "quad": quad,
                }
            )

    # Prefer largest visible valid marker as primary controller
    markers.sort(key=lambda m: m["areaRatio"], reverse=True)
    primary = markers[0] if markers else None

    return {
        "ok": True,
        "engine": f"OpenCV {cv2.__version__}",
        "dictionary": "DICT_4X4_50",
        "width": w,
        "height": h,
        "markers": markers,
        "primary": primary,
    }


class OpenCVGameHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT_DIR), **kwargs)

    def end_headers(self):
        # Prevent browsers from serving stale cached JS/CSS when switching versions
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        super().end_headers()

    def log_message(self, format, *args):
        # Keep console clean (suppress noisy per-frame /api/detect-aruco logs)
        if args and "/api/detect-aruco" in str(args[0]):
            return
        super().log_message(format, *args)

    def _send_json(self, status: int, payload: dict):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _send_png(self, img: np.ndarray, filename: str | None = None):
        ok, buf = cv2.imencode(".png", img)
        if not ok:
            self._send_json(500, {"ok": False, "error": "PNG encode failed"})
            return
        raw = buf.tobytes()
        self.send_response(200)
        self.send_header("Content-Type", "image/png")
        self.send_header("Content-Length", str(len(raw)))
        if filename:
            self.send_header("Content-Disposition", f'attachment; filename="{filename}"')
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self):
        path = self.path.split("?", 1)[0]

        if path == "/api/opencv-status":
            self._send_json(
                200,
                {
                    "ok": True,
                    "engine": "OpenCV",
                    "version": cv2.__version__,
                    "dictionary": "DICT_4X4_50",
                    "markerIds": MARKER_IDS,
                },
            )
            return

        if path == "/api/markers-sheet":
            self._send_png(render_marker_sheet(), filename="opencv_aruco_DICT_4X4_50_sheet.png")
            return

        if path.startswith("/api/marker/"):
            id_part = path.removeprefix("/api/marker/").removesuffix(".png")
            if id_part.isdigit() and int(id_part) in MARKER_IDS:
                self._send_png(render_marker_image(int(id_part), size=240, border_px=36))
                return
            self._send_json(404, {"ok": False, "error": "Unknown marker ID"})
            return

        super().do_GET()

    def do_POST(self):
        path = self.path.split("?", 1)[0]
        if path == "/api/detect-aruco":
            length = int(self.headers.get("Content-Length", "0"))
            if length <= 0 or length > 2_000_000:
                self._send_json(400, {"ok": False, "error": "Invalid frame size"})
                return
            body = self.rfile.read(length)
            result = detect_markers_opencv(body)
            self._send_json(200 if result.get("ok") else 400, result)
            return

        self._send_json(404, {"ok": False, "error": "Not found"})


def main():
    out_dir = generate_all(ROOT_DIR / "markers")
    server = ThreadingHTTPServer(("127.0.0.1", PORT), OpenCVGameHandler)
    print(f"============================================================")
    print(f"  Infinity Quest — The First Conquer (OpenCV {cv2.__version__} Backend)")
    print(f"  Game URL:       http://localhost:{PORT}")
    print(f"  ArUco Dict:     cv2.aruco.DICT_4X4_50 (IDs 0-3)")
    print(f"  Markers Saved:  {out_dir}")
    print(f"============================================================")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down OpenCV server...")
        server.server_close()


if __name__ == "__main__":
    sys.exit(main())
