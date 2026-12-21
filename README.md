# Infinity Quest: The First Conquer — Standalone OpenCV ArUco Game

A standalone 2D pixel-art, **OpenCV ArUco** (`cv2.aruco`, `DICT_4X4_50`) controlled Marvel game where you play as **Thanos** aboard a burning ship wreckage.

## Game Overview (Standalone Single Stage)
- Start with the **Power Stone** equipped.
- Walk across the fire-lit wreckage to confront **Loki** and answer **4 MCU questions** (2 easy warm-ups + 2 Marvel fan questions) to earn the **Space Stone**.
- Defeat Loki, ignite the **Power Stone** to burn the wreckage into pitch-black space, and answer the **Aether**'s final bonus question for the **Reality Stone**.
- Finish with a **Final Score (`0 / 5` to `5 / 5`)** and **You Win / Try Again** screen (`>= 3 / 5` wins; `5 / 5` is a Perfect Victory).

## Assignment Compliance
- **Generation of multiple ArUco markers with unique IDs**: [generate_markers.py](generate_markers.py) and `GET /api/markers-sheet` generate official `cv2.aruco.DICT_4X4_50` markers (`ID #0`–`#3`) using `cv2.aruco.generateImageMarker`.
- **Detection and identification using OpenCV**: [server.py](server.py) runs OpenCV's `cv2.aruco.ArucoDetector` on live webcam frames via `POST /api/detect-aruco`.
- **Interactive environment**: Complete standalone browser game driven live by physical ArUco cards via webcam (with keyboard fallback).

## Running with OpenCV
1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
2. Start the OpenCV ArUco & game server:
   ```bash
   python server.py
   ```
3. Open **http://localhost:8000**, click the top-right **Gear Icon → ENABLE CAM**, and verify the green **`OPENCV ... (cv2.aruco)`** badge is active.

## Controls
- **OpenCV ArUco Markers (`DICT_4X4_50`)**:
  - **ID #0**: Move Thanos (`← LEFT`, `HOLD`, `RIGHT →`, raise high for `↑ JUMP`)
  - **ID #1**: Option 1 / Continue Dialogue / Ignite Power Stone
  - **ID #2**: Option 2
  - **ID #3**: Option 3
- **Keyboard**: `A/D` or `←/→` walk, `W/↑/Space` jump, `Space/Enter` continue, `E` burn ship, `1/2/3` select answer.
