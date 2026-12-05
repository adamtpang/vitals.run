"""Write the synthetic export fixture. Not a recording from a person or a device."""

from __future__ import annotations

import csv
import math
import zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE / "synthetic"
ZIP_PATH = HERE / "synthetic_export.zip"

# Arbitrary epoch. The numbers are generated, not measured.
START_MS = 1_700_000_000_000
RATE_HZ = 50
SECONDS = 2

META = """SYNTHETIC FIXTURE
Not a recording from a person or a Sensor Bio device.
PPG is a sine wave. Accel is a gravity vector plus one shake.
Do not present these numbers as biometric results.
"""

NIGHTS = (
    ("2026-11-29", "resting_bpm", 54, "bpm"),
    ("2026-11-29", "resting_hrv", 48, "ms"),
    ("2026-11-29", "sleep_score", 80, "score"),
    ("2026-11-30", "resting_bpm", 56, "bpm"),
    ("2026-11-30", "resting_hrv", 44, "ms"),
    ("2026-11-30", "sleep_score", 74, "score"),
    ("2026-12-01", "resting_bpm", 53, "bpm"),
    ("2026-12-01", "resting_hrv", 51, "ms"),
    ("2026-12-01", "sleep_score", 83, "score"),
    ("2026-12-02", "resting_bpm", 55, "bpm"),
    ("2026-12-02", "resting_hrv", 46, "ms"),
    ("2026-12-02", "sleep_score", 77, "score"),
    ("2026-12-03", "resting_bpm", 52, "bpm"),
    ("2026-12-03", "resting_hrv", 50, "ms"),
    ("2026-12-03", "sleep_score", 85, "score"),
)


def build() -> Path:
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "META.txt").write_text(META, encoding="utf-8")
    _write_ppg(OUT / "ppg.csv")
    _write_accel(OUT / "accel.csv")
    _write_metrics(OUT / "metrics.csv")
    with zipfile.ZipFile(ZIP_PATH, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        for name in ("META.txt", "ppg.csv", "accel.csv", "metrics.csv"):
            archive.write(OUT / name, arcname=name)
    return ZIP_PATH


def _write_ppg(path: Path) -> None:
    with path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.writer(handle)
        writer.writerow(["ts", "green", "ir", "red"])
        for i in range(RATE_HZ * SECONDS):
            t = i / RATE_HZ
            ts_ns = (START_MS + i * (1000 // RATE_HZ)) * 1_000_000
            green = round(10000 + 500 * math.sin(2 * math.pi * 1.2 * t), 3)
            # First tenth of a second leaves infrared empty, as a disabled channel would.
            ir = "" if i < 5 else round(8000 + 200 * math.sin(2 * math.pi * 1.2 * t), 3)
            red = round(6000 + 150 * math.sin(2 * math.pi * 1.2 * t), 3)
            if 40 <= i < 50:
                green = 50000
            writer.writerow([ts_ns, green, ir, red])


def _write_accel(path: Path) -> None:
    with path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.writer(handle)
        writer.writerow(["ts", "x", "y", "z"])
        for i in range(RATE_HZ * SECONDS):
            ts_ms = START_MS + i * (1000 // RATE_HZ)
            x, y, z = 0.1, 0.0, 9.7
            if 40 <= i < 50:
                x, y, z = 6.0, -3.0, 12.0
            writer.writerow([ts_ms, x, y, z])


def _write_metrics(path: Path) -> None:
    with path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.writer(handle)
        writer.writerow(["date", "metric", "value", "unit"])
        writer.writerows(NIGHTS)


if __name__ == "__main__":
    print(build())
