"""
Generate official OpenCV DICT_4X4_50 ArUco markers (IDs 0..3) and a printable
4-marker sheet for Infinity Quest — The First Conquer.

Usage:
    python generate_markers.py
"""
from pathlib import Path
import cv2
import numpy as np

MARKER_IDS = [0, 1, 2, 3]
MARKER_LABELS = {
    0: "ID #0: MOVE THANOS",
    1: "ID #1: OPT 1 / GO",
    2: "ID #2: OPTION 2",
    3: "ID #3: OPTION 3",
}


def get_aruco_dict():
    return cv2.aruco.getPredefinedDictionary(cv2.aruco.DICT_4X4_50)


def render_marker_image(marker_id: int, size: int = 240, border_px: int = 36) -> np.ndarray:
    """Generate a single ArUco marker using OpenCV with a white quiet-zone border."""
    aruco_dict = get_aruco_dict()
    if hasattr(cv2.aruco, "generateImageMarker"):
        raw = cv2.aruco.generateImageMarker(aruco_dict, marker_id, size)
    else:
        raw = cv2.aruco.drawMarker(aruco_dict, marker_id, size)

    bordered = cv2.copyMakeBorder(
        raw,
        border_px,
        border_px,
        border_px,
        border_px,
        cv2.BORDER_CONSTANT,
        value=255,
    )
    return cv2.cvtColor(bordered, cv2.COLOR_GRAY2BGR)


def render_marker_sheet() -> np.ndarray:
    """Compose a printable sheet containing OpenCV-generated ArUco IDs 0..3."""
    card_w, card_h = 260, 320
    pad = 24
    sheet_w = pad + len(MARKER_IDS) * (card_w + pad)
    sheet_h = card_h + pad * 2
    sheet = np.full((sheet_h, sheet_w, 3), 255, dtype=np.uint8)

    for idx, marker_id in enumerate(MARKER_IDS):
        x = pad + idx * (card_w + pad)
        y = pad
        marker_img = render_marker_image(marker_id, size=188, border_px=36)
        sheet[y : y + 260, x : x + 260] = marker_img
        cv2.rectangle(sheet, (x, y), (x + card_w, y + card_h), (200, 205, 215), 2)

        label = MARKER_LABELS.get(marker_id, f"ID #{marker_id}")
        cv2.putText(
            sheet,
            label,
            (x + 14, y + 286),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.55,
            (15, 20, 30),
            2,
            cv2.LINE_AA,
        )
        cv2.putText(
            sheet,
            f"OpenCV {cv2.__version__} | DICT_4X4_50",
            (x + 14, y + 308),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.40,
            (90, 100, 115),
            1,
            cv2.LINE_AA,
        )

    return sheet


def generate_all(output_dir: Path | None = None) -> Path:
    out = output_dir or (Path(__file__).resolve().parent / "markers")
    out.mkdir(parents=True, exist_ok=True)

    for marker_id in MARKER_IDS:
        img = render_marker_image(marker_id, size=300, border_px=48)
        cv2.imwrite(str(out / f"aruco_id_{marker_id}.png"), img)

    sheet = render_marker_sheet()
    sheet_path = out / "aruco_sheet_0_to_3.png"
    cv2.imwrite(str(sheet_path), sheet)
    return out


if __name__ == "__main__":
    out_dir = generate_all()
    print(f"[OpenCV {cv2.__version__}] Generated DICT_4X4_50 markers (IDs 0-3) in: {out_dir}")
