"""Typed records for the Sensor Bio routes the scaffold knows how to parse.

Field sets follow the public biometrics page plus the response shapes in
the-momentum/open-wearables. Unknown keys are ignored. See
docs/context/api-sdk.md for which fields are vendor-printed and which are
third-party observations.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any, Mapping

# Unix milliseconds for 1973-03 are already past 1e11. Unix seconds stay under
# 1e11 until year 5138. Sleep timestamps have been observed in seconds while
# the API intro says milliseconds.
_MILLISECOND_THRESHOLD = 10**11


def epoch_to_datetime(value: int | float | None) -> datetime | None:
    """Convert a Sensor Bio epoch to UTC.

    Values at or above 1e11 are milliseconds. Smaller values are seconds.
    """
    if value is None:
        return None
    seconds = float(value) / 1000.0 if abs(value) >= _MILLISECOND_THRESHOLD else float(value)
    return datetime.fromtimestamp(seconds, tz=timezone.utc)


def _num(value: Any) -> float | None:
    if value is None or value == "":
        return None
    if isinstance(value, bool):
        return None
    if isinstance(value, (int, float)):
        return float(value)
    return None


def _nested(value: Any) -> Mapping[str, Any]:
    if isinstance(value, Mapping) and value:
        return value
    return {}


@dataclass(frozen=True)
class BiometricSample:
    timestamp_ms: int
    bpm: float | None
    hrv: float | None
    spo2: float | None
    brpm: float | None

    @property
    def recorded_at(self) -> datetime:
        return datetime.fromtimestamp(self.timestamp_ms / 1000.0, tz=timezone.utc)

    @classmethod
    def from_api(cls, row: Mapping[str, Any]) -> "BiometricSample":
        raw_ts = row.get("timestamp")
        if raw_ts is None:
            raise ValueError("biometric row missing timestamp")
        return cls(
            timestamp_ms=int(raw_ts),
            bpm=_num(row.get("bpm")),
            hrv=_num(row.get("hrv")),
            spo2=_num(row.get("spo2")),
            brpm=_num(row.get("brpm")),
        )


@dataclass(frozen=True)
class SleepSession:
    start_timestamp: float | None
    end_timestamp: float | None
    start: datetime | None
    end: datetime | None
    total_sleep_mins: float | None
    deep_sleep_mins: float | None
    light_sleep_mins: float | None
    rem_sleep_mins: float | None
    awake_time_mins: float | None
    score: float | None
    avg_bpm: float | None
    hrv: float | None
    spo2: float | None
    resting_bpm: float | None
    resting_hrv: float | None

    @classmethod
    def from_api(cls, row: Mapping[str, Any]) -> "SleepSession":
        biometrics = _nested(row.get("biometrics"))
        score = _nested(row.get("score"))
        start_raw = _num(row.get("start_timestamp"))
        end_raw = _num(row.get("end_timestamp"))
        avg = _num(row.get("avg_heart_rate"))
        if avg is None:
            avg = _num(biometrics.get("bpm"))
        return cls(
            start_timestamp=start_raw,
            end_timestamp=end_raw,
            start=epoch_to_datetime(start_raw),
            end=epoch_to_datetime(end_raw),
            total_sleep_mins=_num(row.get("total_sleep_mins")),
            deep_sleep_mins=_num(row.get("deep_sleep_mins")),
            light_sleep_mins=_num(row.get("light_sleep_mins")),
            rem_sleep_mins=_num(row.get("rem_sleep_mins")),
            awake_time_mins=_num(row.get("awake_time_mins")),
            score=_num(score.get("value")),
            avg_bpm=avg,
            hrv=_num(biometrics.get("hrv")),
            spo2=_num(biometrics.get("spo2")),
            resting_bpm=_num(biometrics.get("resting_bpm")),
            resting_hrv=_num(biometrics.get("resting_hrv")),
        )


@dataclass(frozen=True)
class ScoresDay:
    date: str | None
    recovery: float | None
    recovery_stage: str | None
    activity: float | None
    sleep: float | None
    resting_bpm: float | None
    resting_hrv: float | None
    hrv: float | None
    spo2: float | None

    @classmethod
    def from_api(cls, row: Mapping[str, Any]) -> "ScoresDay":
        recovery = _nested(row.get("recovery"))
        activity = _nested(row.get("activity"))
        sleep = _nested(row.get("sleep"))
        biometrics = _nested(sleep.get("biometrics"))
        stage = recovery.get("stage")
        return cls(
            date=row.get("date") if isinstance(row.get("date"), str) else None,
            recovery=_num(recovery.get("value")),
            recovery_stage=stage if isinstance(stage, str) else None,
            activity=_num(activity.get("value")),
            sleep=_num(sleep.get("value")),
            resting_bpm=_num(biometrics.get("resting_bpm")),
            resting_hrv=_num(biometrics.get("resting_hrv")),
            hrv=_num(biometrics.get("hrv")),
            spo2=_num(biometrics.get("spo2")),
        )


@dataclass(frozen=True)
class MetricPoint:
    name: str
    value: float | None
    unit: str | None


@dataclass(frozen=True)
class DailyDetails:
    date: str | None
    granularity: str | None
    metrics: tuple[MetricPoint, ...]

    @classmethod
    def from_api(cls, body: Mapping[str, Any]) -> "DailyDetails":
        record = body
        if "metrics" not in body and isinstance(body.get("data"), Mapping):
            record = body["data"]
        points: list[MetricPoint] = []
        for item in record.get("metrics") or []:
            if not isinstance(item, Mapping):
                continue
            name = item.get("name") or item.get("type") or ""
            unit = item.get("unit")
            points.append(
                MetricPoint(
                    name=str(name),
                    value=_num(item.get("value")),
                    unit=unit if isinstance(unit, str) else None,
                )
            )
        date = record.get("date")
        granularity = record.get("granularity")
        return cls(
            date=date if isinstance(date, str) else None,
            granularity=granularity if isinstance(granularity, str) else None,
            metrics=tuple(points),
        )


@dataclass(frozen=True)
class ActivitySession:
    name: str | None
    start_ms: int | None
    end_ms: int | None
    calories: float | None
    distance: float | None
    avg_bpm: float | None
    max_bpm: float | None
    min_bpm: float | None

    @classmethod
    def from_workout(cls, workout: Mapping[str, Any]) -> tuple["ActivitySession", ...]:
        sessions: list[ActivitySession] = []
        nested = workout.get("activities")
        rows = nested if isinstance(nested, list) and nested else [workout]
        for row in rows:
            if not isinstance(row, Mapping):
                continue
            cardio = _nested(row.get("cardio_metrics"))
            name = row.get("likely_name") or row.get("_workout_name") or row.get("name") or workout.get("name")
            start = row.get("start_time")
            end = row.get("end_time")
            sessions.append(
                cls(
                    name=name if isinstance(name, str) else None,
                    start_ms=int(start) if isinstance(start, (int, float)) else None,
                    end_ms=int(end) if isinstance(end, (int, float)) else None,
                    calories=_num(row.get("calories")),
                    distance=_num(row.get("distance")),
                    avg_bpm=_num(cardio.get("avg_bpm")),
                    max_bpm=_num(cardio.get("max_bpm")),
                    min_bpm=_num(cardio.get("min_bpm")),
                )
            )
        return tuple(sessions)
