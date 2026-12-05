"""Parse a Sensor Bio dashboard export into typed records.

Accepts a CSV, a directory of CSVs, or a ZIP of CSVs. Public docs describe
CSV and JSON downloads. A ZIP wrapper is not confirmed; this loader reads one
because a bundle of the CSVs is how a local export is easiest to pass around.

PPG `ts` on the raw-data page is nanoseconds. Accel `ts` on that page is
milliseconds. The SDK device-packet CSV uses `ts(ns)` for every stream.
The header wins: `ts(ns)` is nanoseconds. A bare `ts` is nanoseconds when the
values are at or above 1e15, and milliseconds otherwise.
"""

from __future__ import annotations

import csv
import io
import zipfile
from dataclasses import dataclass
from pathlib import Path

_NS_VALUE = 10**15


class ExportError(ValueError):
    pass


@dataclass(frozen=True)
class PpgSample:
    ts_ns: int
    green: float | None
    ir: float | None
    red: float | None


@dataclass(frozen=True)
class AccelSample:
    ts_ns: int
    x: float
    y: float
    z: float


@dataclass(frozen=True)
class MetricRow:
    date: str
    metric: str
    value: float
    unit: str


@dataclass(frozen=True)
class ExportBundle:
    ppg: tuple[PpgSample, ...]
    accel: tuple[AccelSample, ...]
    metrics: tuple[MetricRow, ...]
    source: str
    synthetic: bool
    notes: tuple[str, ...] = ()

    def as_rows(self) -> list[dict[str, object]]:
        """One tidy table. Empty channels stay None."""
        rows: list[dict[str, object]] = []
        for sample in self.ppg:
            rows.append(
                {
                    "kind": "ppg",
                    "ts_ns": sample.ts_ns,
                    "green": sample.green,
                    "ir": sample.ir,
                    "red": sample.red,
                    "x": None,
                    "y": None,
                    "z": None,
                    "date": None,
                    "metric": None,
                    "value": None,
                    "unit": None,
                }
            )
        for sample in self.accel:
            rows.append(
                {
                    "kind": "accel",
                    "ts_ns": sample.ts_ns,
                    "green": None,
                    "ir": None,
                    "red": None,
                    "x": sample.x,
                    "y": sample.y,
                    "z": sample.z,
                    "date": None,
                    "metric": None,
                    "value": None,
                    "unit": None,
                }
            )
        for metric in self.metrics:
            rows.append(
                {
                    "kind": "metric",
                    "ts_ns": None,
                    "green": None,
                    "ir": None,
                    "red": None,
                    "x": None,
                    "y": None,
                    "z": None,
                    "date": metric.date,
                    "metric": metric.metric,
                    "value": metric.value,
                    "unit": metric.unit,
                }
            )
        return rows

    def as_dataframe(self):
        """Pandas frame of `as_rows()`. Pandas is optional."""
        try:
            import pandas as pd
        except ImportError as exc:
            raise ExportError("pandas is not installed") from exc
        return pd.DataFrame(self.as_rows())


def load_export(path: str | Path) -> ExportBundle:
    source = Path(path)
    if not source.exists():
        raise ExportError(f"Export not found: {source}")
    texts: list[tuple[str, str]] = []
    if source.is_dir():
        for child in sorted(source.iterdir()):
            if child.suffix.lower() in {".csv", ".txt"} and child.is_file():
                texts.append((child.name, child.read_text(encoding="utf-8-sig")))
    elif source.suffix.lower() == ".zip":
        with zipfile.ZipFile(source) as archive:
            for name in archive.namelist():
                base = Path(name).name
                if not base or base.endswith("/"):
                    continue
                if Path(base).suffix.lower() not in {".csv", ".txt"}:
                    continue
                texts.append((base, archive.read(name).decode("utf-8-sig")))
    elif source.suffix.lower() == ".csv":
        texts.append((source.name, source.read_text(encoding="utf-8-sig")))
    else:
        raise ExportError(f"Expected a .csv, .zip, or directory: {source}")

    ppg: list[PpgSample] = []
    accel: list[AccelSample] = []
    metrics: list[MetricRow] = []
    notes: list[str] = []
    synthetic = "synthetic" in source.name.lower()
    for name, text in texts:
        if name.lower() == "meta.txt" or name.lower().endswith(".txt"):
            notes.append(text.strip())
            if "SYNTHETIC" in text:
                synthetic = True
            continue
        kind, rows, note = _parse_csv(name, text)
        if note:
            notes.append(note)
        if kind == "ppg":
            ppg.extend(rows)  # type: ignore[arg-type]
        elif kind == "accel":
            accel.extend(rows)  # type: ignore[arg-type]
        elif kind == "metric":
            metrics.extend(rows)  # type: ignore[arg-type]
    return ExportBundle(
        ppg=tuple(ppg),
        accel=tuple(accel),
        metrics=tuple(metrics),
        source=str(source),
        synthetic=synthetic,
        notes=tuple(notes),
    )


def _parse_csv(name: str, text: str) -> tuple[str, list[object], str | None]:
    reader = csv.DictReader(io.StringIO(text))
    if reader.fieldnames is None:
        raise ExportError(f"{name} has no header")
    header = {_norm(field): field for field in reader.fieldnames if field}
    rows = list(reader)
    if {"green", "ir", "red"} & set(header):
        unit_note = _time_note(header, rows, "ppg")
        return "ppg", [_ppg_row(row, header) for row in rows], unit_note
    if {"x", "y", "z"} <= set(header):
        unit_note = _time_note(header, rows, "accel")
        return "accel", [_accel_row(row, header) for row in rows], unit_note
    if "metric" in header and "value" in header:
        return "metric", [_tidy_metric(row, header) for row in rows if _cell(row, header, "metric")], None
    if "date" in header:
        return "metric", _melt(rows, header), f"{name}: wide metric columns melted on date"
    raise ExportError(f"{name} is not a PPG, accel, or metric CSV (columns: {', '.join(header)})")


def _norm(field: str) -> str:
    return field.strip().lower().replace(" ", "")


def _cell(row: dict[str, str | None], header: dict[str, str], key: str) -> str:
    original = header.get(key)
    if original is None:
        return ""
    value = row.get(original)
    return "" if value is None else value.strip()


def _optional_float(text: str) -> float | None:
    if text == "":
        return None
    return float(text)


def _timestamp_ns(row: dict[str, str | None], header: dict[str, str]) -> int:
    raw = _cell(row, header, "ts(ns)") or _cell(row, header, "ts")
    if raw == "":
        raise ExportError("sample missing ts")
    value = int(float(raw))
    if "ts(ns)" in header or abs(value) >= _NS_VALUE:
        return value
    return value * 1_000_000


def _time_note(header: dict[str, str], rows: list[dict[str, str | None]], kind: str) -> str:
    if "ts(ns)" in header:
        return f"{kind}: ts(ns) header, nanoseconds"
    if not rows:
        return f"{kind}: no rows"
    raw = _cell(rows[0], header, "ts")
    value = int(float(raw)) if raw else 0
    if abs(value) >= _NS_VALUE:
        return f"{kind}: bare ts treated as nanoseconds"
    return f"{kind}: bare ts treated as milliseconds"


def _ppg_row(row: dict[str, str | None], header: dict[str, str]) -> PpgSample:
    return PpgSample(
        ts_ns=_timestamp_ns(row, header),
        green=_optional_float(_cell(row, header, "green")),
        ir=_optional_float(_cell(row, header, "ir")),
        red=_optional_float(_cell(row, header, "red")),
    )


def _accel_row(row: dict[str, str | None], header: dict[str, str]) -> AccelSample:
    return AccelSample(
        ts_ns=_timestamp_ns(row, header),
        x=float(_cell(row, header, "x")),
        y=float(_cell(row, header, "y")),
        z=float(_cell(row, header, "z")),
    )


def _tidy_metric(row: dict[str, str | None], header: dict[str, str]) -> MetricRow:
    return MetricRow(
        date=_cell(row, header, "date"),
        metric=_cell(row, header, "metric"),
        value=float(_cell(row, header, "value")),
        unit=_cell(row, header, "unit"),
    )


def _melt(rows: list[dict[str, str | None]], header: dict[str, str]) -> list[MetricRow]:
    melted: list[MetricRow] = []
    skip = {"date", "ts", "ts(ns)"}
    for row in rows:
        date = _cell(row, header, "date")
        for key, original in header.items():
            if key in skip:
                continue
            text = "" if row.get(original) is None else str(row.get(original)).strip()
            if text == "":
                continue
            melted.append(MetricRow(date=date, metric=original.strip(), value=float(text), unit=""))
    return melted
