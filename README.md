# Infinity Quest — ArUco-Based 2D Marvel Game

A 2D pixel-art, ArUco-marker-controlled MCU adventure where you play as **Thanos** traveling across four windows to claim the Infinity Stones.

## Game Overview (4 Windows)
1. **Stage 1 — The First Conquer (`level-1`)**: Starts with the **Power Stone**. Confront **Loki**, answer 2 MCU questions to claim the **Space Stone**, burn away the wrecked ship into pitch-black space with purple Power Stone fire, encounter the **Red Light (Aether)** for a bonus trick question (**Reality Stone**), and warp to Vormir.
2. **Stage 2 — Vormir**: Soul Stone trial with **Gamora**.
3. **Stage 3 — Titan**: Confront **Doctor Strange** (requires the Reality Stone; if missed in Stage 1, triggers a rollback clue to unlock it).
4. **Stage 4 — Wakanda**: Mind Stone trial with **Vision**.

Current assignment includes Stage 1 only. It demonstrated the use of ArUco markers for gameplay.

## Running Stage 1
Open [index.html](index.html) directly in a browser, or run any local static server:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Controls (Keyboard & ArUco Markers)
- **Keyboard**:
  - `A / D` or `← / →`: Walk
  - `W / ↑ / Space`: Jump
  - `Space / Enter`: Continue dialogue / Confirm
  - `E / Space`: Ignite Power Stone (burn the ship)
  - `1 / 2 / 3`: Select quiz option
- **ArUco Webcam Tracker (`DICT_4X4_50`)**:
  - Open the top-right **Gear Icon** to enable the webcam and download printable markers:
    - **ID #0**: Move Thanos (left/right/jump by marker position)
    - **ID #1**: Option 1 / Continue Dialogue / Ignite Power Stone
    - **ID #2**: Option 2
    - **ID #3**: Option 3

## Stage 2 Handoff Contract (For Teammates)
When Thanos completes the Space Stone warp at the end of Stage 1, `js/gameState.js` persists the player's collected stones in three ways:

1. **`localStorage` (`infinity_quest_state_v1`)**:
   ```js
   const state = window.InfinityQuest.loadState();
   // state.stones -> { power: true, space: true, reality: true|false, time: false, soul: false, mind: false }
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
├── index.html             # Stage 1 entry point & HUD/Modal markup
├── css/
│   └── styles.css         # Pixel-art UI themes, scanlines & animations
└── js/
    ├── gameState.js       # Shared cross-stage state & Stage 2 handoff contract
    ├── audio.js           # Retro Web Audio synthesizer (chimes, burn, warp)
    ├── aruco.js           # DICT_4X4_50 marker generator & webcam tracker
    ├── stage1-data.js     # Stage 1 dialogues & MCU questions
    ├── stage1-renderer.js # Dark fire-lit wrecked ship, rubble, purple burn, black space, warp VFX
    └── stage1-game.js     # Stage 1 state machine & input handling
```
