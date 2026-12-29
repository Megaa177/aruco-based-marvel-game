# Infinity Quest — ArUco-Based 2D Marvel Game (OpenCV)

A 2D pixel-art, **OpenCV ArUco** (`cv2.aruco`, `DICT_4X4_50`) controlled MCU adventure where you play as **Thanos** traveling across four windows to claim the Infinity Stones.

## Assignment Compliance
- **Generation of multiple ArUco markers with unique IDs**: [generate_markers.py](generate_markers.py) and `GET /api/markers-sheet` generate official `cv2.aruco.DICT_4X4_50` markers (`ID #0`, `#1`, `#2`, `#3`) using `cv2.aruco.generateImageMarker`.
- **Detection and identification using OpenCV**: [server.py](server.py) runs OpenCV's `cv2.aruco.ArucoDetector` (with OpenCV 4.5–5.x compatibility) on live webcam frames via `POST /api/detect-aruco`, returning subpixel corners and marker IDs.
- **Interactive environment**: Full playable 2D game (*The First Conquer*) driven live by physical ArUco cards via webcam (with keyboard fallback).

## Game Overview (Continuous Levels 1 → 2 → 3 Included)
1. **Level 1 — The First Conquer (`index.html`)**: Starts with the **Power Stone**. Confront **Loki**, answer 2 MCU questions to claim the **Space Stone**, burn the wrecked ship into pitch-black space with purple Power Stone fire, encounter the **Red Light (Aether)** for the optional **Reality Stone**, and warp into Vormir.
2. **Level 2 — Vormir (`level2.html`)**: Arrive with **Gamora** and approach hovering **Red Skull** at the precipice (scored by Alan Silvestri's *"Even for You"*). Face Gamora's blank-option *"Really? Tears?"* prompt, intercept her dagger (turns into bubbles if you have the Reality Stone!), drag resisting Gamora to the cliff edge, hold to sacrifice her silently, and claim the **Soul Stone** before warping into Titan.
3. **Level 3 — Titan (`level3.html`)**: Thanos spawns via a blue Space Stone portal, then confronts floating **Doctor Strange**. Answer 2 hard mystic trials, then face Strange's **12-armed Images of Ikonn Big Pose** (requires the Reality Stone or triggers the Aether Rollback Clue). Missing 2+ questions triggers Strange's One-Shot Mystic Blast with a multi-click QTE to break free and claim the **Time Stone**.
4. **Stage 4 — Wakanda**: Mind Stone trial with **Vision** (open-ended handoff ready).

## Running Stage 1 (with OpenCV)
1. Install Python dependencies (if not already installed):
   ```bash
   pip install -r requirements.txt
   ```
2. *(Optional)* Regenerate printable OpenCV marker PNGs into `markers/`:
   ```bash
   python generate_markers.py
   ```
3. Start the OpenCV ArUco detection & game server:
   ```bash
   python server.py
   ```
4. Open **http://localhost:8000**, click the top-right **Gear Icon → ENABLE CAM**, and verify the green **`OPENCV ... (cv2.aruco)`** badge is active.

## Controls (OpenCV ArUco Markers & Keyboard)
- **OpenCV ArUco Webcam (`DICT_4X4_50`)**:
  - **ID #0**: Move Thanos (`← LEFT`, `HOLD`, `RIGHT →`, and raise high for `↑ JUMP`)
  - **ID #1**: Option 1 / Continue Dialogue / Ignite Power Stone
  - **ID #2**: Option 2
  - **ID #3**: Option 3
  - Printable markers are saved in `markers/aruco_sheet_0_to_3.png` and downloadable via **Gear → SAVE PNG**.
- **Keyboard**:
  - `A / D` or `← / →`: Walk
  - `W / ↑ / Space`: Jump
  - `Space / Enter`: Continue dialogue / Confirm
  - `E / Space`: Ignite Power Stone (burn the ship)
  - `1 / 2 / 3`: Select quiz option

## Stage 2 Handoff
When Thanos completes the Space Stone warp at the end of Stage 1, `js/gameState.js` persists the player's collected stones in three ways:

1. **`localStorage` (`infinity_quest_state_v1`)**:
   ```js
   const state = window.InfinityQuest.loadState();
   // state.stones -> { power: true, space: true, reality: true|false, soul: false, time: false, mind: false }
   // state.stage1.realityRollbackClue -> "Not the ruler of Sakaar's arena — the hoarder of Knowhere."
   ```
2. **URL Query Parameters**:
   Appends `?from=stage1&nextStage=2&power=1&space=1&reality=1&needsRealityRollback=0` (or `reality=0&needsRealityRollback=1` if the Aether bonus was missed).
   - You can also launch Stage 1 with `?next=stage2/index.html` (or set `window.InfinityQuest.nextStageUrl = 'stage2/index.html'`) to enable the **ENTER VORMIR →** button automatically.
3. **JavaScript Hook & DOM Event**:
   ```js
   window.InfinityQuest.onStageComplete = (gameState) => {
     // Plug Stage 2 transition here
   };
   // Or listen via CustomEvent:
   window.addEventListener('infinityQuest:stageComplete', (e) => {
     console.log(e.detail);
   });
   ```

## Project Structure
```text
├── server.py              # OpenCV cv2.aruco detection API + static game server
├── generate_markers.py    # OpenCV DICT_4X4_50 marker PNG & sheet generator
├── requirements.txt       # opencv-contrib-python, numpy
├── markers/               # Generated OpenCV ArUco PNGs (IDs 0–3 + printable sheet)
├── index.html             # Stage 1 entry point & HUD/Modal markup
├── css/
│   └── styles.css         # Pixel-art UI themes, scanlines & animations
└── js/
    ├── gameState.js       # Shared cross-stage state & Stage 2 handoff contract
    ├── audio.js           # Retro Web Audio synthesizer (chimes, burn, warp)
    ├── aruco.js           # OpenCV backend webcam client + static JS fallback
    ├── stage1-data.js     # Stage 1 dialogues & MCU questions
    ├── stage1-renderer.js # Dark fire-lit wrecked ship, rubble, purple burn, black space, warp VFX
    └── stage1-game.js     # Stage 1 state machine & input handling
```
