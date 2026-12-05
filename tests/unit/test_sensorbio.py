import os
from datetime import datetime, timezone

import pytest

from sensorbio.client import SensorBioClient, SensorBioError
from sensorbio.export import load_export
from sensorbio.models import epoch_to_datetime

FIXTURE_ZIP = os.path.join(
    os.path.dirname(__file__), "..", "..", "sensorbio", "fixtures", "synthetic_export.zip"
)
FIXTURE_DIR = os.path.join(
    os.path.dirname(__file__), "..", "..", "sensorbio", "fixtures", "synthetic"
)


class FakeTransport:
    def __init__(self, pages):
        self.pages = list(pages)
        self.calls = []

    def request(self, method, path, *, params, headers):
        self.calls.append({"method": method, "path": path, "params": dict(params), "headers": dict(headers)})
        if not self.pages:
            return {}
        page = self.pages.pop(0)
        if isinstance(page, Exception):
            raise page
        return page


def test_biometrics_follow_last_timestamp_and_stop_without_next():
    transport = FakeTransport(
        [
            {
                "data": [
                    {"timestamp": 1000, "bpm": 60, "hrv": 40, "spo2": 98, "brpm": 14},
                    {"timestamp": 2000, "bpm": 61, "hrv": None, "spo2": 97, "brpm": 15},
                ],
                "links": {"next": "https://api.sensorbio.com/v1/biometrics?last-timestamp=2000"},
            },
            {
                "data": [{"timestamp": 3000, "bpm": 59, "hrv": 42, "spo2": 98, "brpm": 13}],
                "links": {},
            },
        ]
    )
    client = SensorBioClient(transport=transport)
    samples = client.get_biometrics("user-1", last_timestamp=0, limit=2)

    assert [sample.timestamp_ms for sample in samples] == [1000, 2000, 3000]
    assert samples[0].bpm == 60
    assert samples[0].recorded_at == datetime(1970, 1, 1, 0, 0, 1, tzinfo=timezone.utc)
    assert samples[1].hrv is None
    assert transport.calls[0]["params"] == {"user_id": "user-1", "last-timestamp": 0, "limit": 2}
    assert transport.calls[1]["params"]["last-timestamp"] == 2000
    assert "Authorization" not in transport.calls[0]["headers"]


def test_sleep_seconds_and_millis_and_empty_nests():
    assert epoch_to_datetime(1_700_000_000) == datetime(2023, 11, 14, 22, 13, 20, tzinfo=timezone.utc)
    assert epoch_to_datetime(1_700_000_000_000) == epoch_to_datetime(1_700_000_000)

    transport = FakeTransport(
        [
            {
                "data": [
                    {
                        "start_timestamp": 1_700_000_000,
                        "end_timestamp": 1_700_028_000,
                        "deep_sleep_mins": 70,
                        "light_sleep_mins": 210,
                        "rem_sleep_mins": 90,
                        "awake_time_mins": 15,
                        "biometrics": {},
                        "score": {"value": 81},
                    }
                ]
            }
        ]
    )
    sessions = SensorBioClient(transport=transport).get_sleep("user-1", "2026-11-29")
    assert len(sessions) == 1
    assert sessions[0].start == datetime(2023, 11, 14, 22, 13, 20, tzinfo=timezone.utc)
    assert sessions[0].score == 81
    assert sessions[0].resting_bpm is None
    assert sessions[0].deep_sleep_mins == 70
    assert transport.calls[0]["path"] == "/v1/sleep"
    assert transport.calls[0]["params"] == {"user_id": "user-1", "date": "2026-11-29"}


def test_scores_step_details_and_activities():
    transport = FakeTransport(
        [
            {
                "data": {
                    "recovery": {"value": 72, "stage": "steady"},
                    "activity": {"value": 60},
                    "sleep": {"value": 80, "biometrics": {"resting_bpm": 52, "resting_hrv": 47}},
                }
            },
            {
                "date": "2026-11-29",
                "granularity": "day",
                "metrics": [{"name": "Steps", "value": 8400, "unit": "count"}],
            },
            {
                "data": [
                    {
                        "timestamp": 50,
                        "name": "session",
                        "activities": [
                            {
                                "likely_name": "walk",
                                "start_time": 10,
                                "end_time": 20,
                                "calories": 90,
                                "cardio_metrics": {"avg_bpm": 110, "max_bpm": 140, "min_bpm": 80},
                            }
                        ],
                    }
                ],
                "links": {},
            },
        ]
    )
    client = SensorBioClient(api_key="test-key", transport=transport)
    scores = client.get_scores("user-1", "2026-11-29")
    steps = client.get_step_details("user-1", "2026-11-29")
    activities = client.get_activities("user-1")

    assert scores.recovery == 72
    assert scores.recovery_stage == "steady"
    assert scores.resting_hrv == 47
    assert scores.date == "2026-11-29"
    assert steps.metrics[0].name == "Steps"
    assert steps.metrics[0].value == 8400
    assert activities[0].name == "walk"
    assert activities[0].avg_bpm == 110
    assert transport.calls[0]["headers"]["Authorization"] == "APIKey test-key"


def test_from_env_rejects_a_blank_key(monkeypatch):
    monkeypatch.delenv("SENSORBIO_API_KEY", raising=False)
    with pytest.raises(SensorBioError, match="SENSORBIO_API_KEY"):
        SensorBioClient.from_env()
    monkeypatch.setenv("SENSORBIO_API_KEY", "   ")
    with pytest.raises(SensorBioError, match="SENSORBIO_API_KEY"):
        SensorBioClient.from_env()


def test_live_client_requires_a_key():
    with pytest.raises(SensorBioError, match="SENSORBIO_API_KEY"):
        SensorBioClient().get_user()


def test_error_does_not_echo_the_key():
    class Boom:
        def request(self, method, path, *, params, headers):
            raise SensorBioError("HTTP 464 for GET /v1/biometrics", status=464)

    client = SensorBioClient(api_key="sbak_secret_value", transport=Boom())
    with pytest.raises(SensorBioError, match="464") as caught:
        client.get_biometrics("user-1")
    assert "sbak_secret_value" not in str(caught.value)
    assert caught.value.status == 464


def test_synthetic_zip_parses_without_a_key():
    bundle = load_export(FIXTURE_ZIP)
    assert bundle.synthetic
    assert any("SYNTHETIC" in note for note in bundle.notes)
    assert len(bundle.ppg) == 100
    assert bundle.ppg[0].ir is None
    assert bundle.ppg[5].ir is not None
    assert bundle.ppg[0].ts_ns == 1_700_000_000_000 * 1_000_000
    assert bundle.ppg[45].green == 50000
    assert bundle.accel[0].z == 9.7
    assert bundle.accel[0].ts_ns == bundle.ppg[0].ts_ns
    assert bundle.accel[45].x == 6.0
    assert len(bundle.metrics) == 15
    assert bundle.metrics[0].metric == "resting_bpm"
    rows = bundle.as_rows()
    assert {row["kind"] for row in rows} == {"ppg", "accel", "metric"}
    assert any("milliseconds" in note for note in bundle.notes)
    assert any("nanoseconds" in note for note in bundle.notes)


def test_directory_and_wide_csv(tmp_path):
    wide = tmp_path / "day.csv"
    wide.write_text("date,resting_bpm,sleep_score\n2026-11-29,54,80\n", encoding="utf-8")
    bundle = load_export(tmp_path)
    assert {(row.metric, row.value) for row in bundle.metrics} == {("resting_bpm", 54), ("sleep_score", 80)}

    loose = load_export(FIXTURE_DIR)
    assert loose.synthetic
    assert len(loose.ppg) == 100


def test_sdk_style_nanosecond_header(tmp_path):
    path = tmp_path / "imu.csv"
    path.write_text("ts(ns),x,y,z\n1700000000000000000,0,0,9.8\n", encoding="utf-8")
    bundle = load_export(path)
    assert bundle.accel[0].ts_ns == 1_700_000_000_000_000_000
    assert any("ts(ns)" in note for note in bundle.notes)
