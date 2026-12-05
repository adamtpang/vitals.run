"""Small typed client for the documented Sensor Bio read endpoints.

Live calls require HTTP/2. `python -m pip install 'httpx[http2]'`.
Tests pass a transport and do not need a key or the network.

Organization mutations (invites, sign-up, login tokens, device lock) are
left out so a script cannot change the org.
"""

from __future__ import annotations

import os
from typing import Any, Mapping, Protocol

from .models import (
    ActivitySession,
    BiometricSample,
    DailyDetails,
    ScoresDay,
    SleepSession,
)

DEFAULT_BASE_URL = "https://api.sensorbio.com"


class SensorBioError(RuntimeError):
    def __init__(self, message: str, *, status: int | None = None) -> None:
        super().__init__(message)
        self.status = status


class Transport(Protocol):
    def request(
        self,
        method: str,
        path: str,
        *,
        params: Mapping[str, Any],
        headers: Mapping[str, str],
    ) -> dict[str, Any]:
        """Perform one call and return the parsed JSON object."""


class HttpxTransport:
    """HTTP/2 transport. Constructed only when a live call is made."""

    def __init__(self, base_url: str = DEFAULT_BASE_URL, timeout: float = 30.0) -> None:
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout

    def request(
        self,
        method: str,
        path: str,
        *,
        params: Mapping[str, Any],
        headers: Mapping[str, str],
    ) -> dict[str, Any]:
        try:
            import httpx
        except ImportError as exc:
            raise SensorBioError(
                "Live calls need HTTP/2. Install it with: python -m pip install 'httpx[http2]'"
            ) from exc
        url = self.base_url + path
        try:
            with httpx.Client(http2=True, timeout=self.timeout) as http:
                response = http.request(method, url, params=dict(params), headers=dict(headers))
        except Exception as exc:
            raise SensorBioError(f"HTTP/2 request failed for {method} {path}: {exc}") from exc
        if response.status_code >= 400:
            raise SensorBioError(
                f"HTTP {response.status_code} for {method} {path}: {response.text[:500]}",
                status=response.status_code,
            )
        try:
            body = response.json()
        except ValueError as exc:
            raise SensorBioError(
                f"Non-JSON response for {method} {path} ({response.headers.get('content-type', '')})"
            ) from exc
        if not isinstance(body, dict):
            raise SensorBioError(f"Expected a JSON object from {method} {path}")
        return body


class SensorBioClient:
    def __init__(
        self,
        api_key: str | None = None,
        *,
        access_token: str | None = None,
        base_url: str = DEFAULT_BASE_URL,
        transport: Transport | None = None,
    ) -> None:
        self.api_key = api_key.strip() if api_key else None
        self.access_token = access_token.strip() if access_token else None
        self.base_url = base_url.rstrip("/")
        self._transport = transport

    @classmethod
    def from_env(cls) -> "SensorBioClient":
        key = (os.environ.get("SENSORBIO_API_KEY") or "").strip()
        if not key:
            raise SensorBioError("SENSORBIO_API_KEY is not set")
        base = (os.environ.get("SENSORBIO_BASE_URL") or DEFAULT_BASE_URL).strip()
        return cls(api_key=key, base_url=base)

    def _transport_for(self) -> Transport:
        if self._transport is not None:
            return self._transport
        if not self.api_key and not self.access_token:
            raise SensorBioError("Pass api_key= or access_token=, or set SENSORBIO_API_KEY")
        return HttpxTransport(self.base_url)

    def _headers(self) -> dict[str, str]:
        headers = {"Accept": "application/json"}
        if self.api_key:
            headers["Authorization"] = f"APIKey {self.api_key}"
        elif self.access_token:
            headers["Authorization"] = f"Bearer {self.access_token}"
        return headers

    def _get(self, path: str, params: Mapping[str, Any] | None = None) -> dict[str, Any]:
        clean = {key: value for key, value in (params or {}).items() if value is not None}
        return self._transport_for().request("GET", path, params=clean, headers=self._headers())

    def get_biometrics(
        self,
        user_id: str,
        *,
        last_timestamp: int = 0,
        limit: int = 50,
        end_timestamp: int | None = None,
        max_pages: int = 20,
    ) -> list[BiometricSample]:
        """Follow `links.next` via `last-timestamp`. Stops after `max_pages`."""
        samples: list[BiometricSample] = []
        cursor = last_timestamp
        for _ in range(max_pages):
            page = self._get(
                "/v1/biometrics",
                {
                    "user_id": user_id,
                    "last-timestamp": cursor,
                    "limit": limit,
                    "end-timestamp": end_timestamp,
                },
            )
            rows = page.get("data") or []
            if not isinstance(rows, list) or not rows:
                break
            for row in rows:
                if isinstance(row, Mapping):
                    samples.append(BiometricSample.from_api(row))
            last = rows[-1].get("timestamp") if isinstance(rows[-1], Mapping) else None
            nxt = (page.get("links") or {}).get("next") if isinstance(page.get("links"), Mapping) else None
            if not nxt or last is None or int(last) == cursor:
                break
            cursor = int(last)
        return samples

    def get_sleep(self, user_id: str, date: str) -> list[SleepSession]:
        """One local date, `YYYY-MM-DD`. A day may hold more than one session."""
        body = self._get("/v1/sleep", {"user_id": user_id, "date": date})
        rows = body.get("data") or []
        if isinstance(rows, Mapping):
            rows = [rows]
        return [SleepSession.from_api(row) for row in rows if isinstance(row, Mapping)]

    def get_sleep_day(self, user_id: str, date: str) -> dict[str, Any]:
        """`GET /v1/sleep/details/day`. Stage list is `sleep_stages` when present."""
        return self._get("/v1/sleep/details/day", {"user_id": user_id, "date": date})

    def get_sleep_granular(self, user_id: str, date: str) -> dict[str, Any]:
        """`GET /v1/sleep/details/granular`. Query shape is unverified."""
        return self._get("/v1/sleep/details/granular", {"user_id": user_id, "date": date})

    def get_scores(self, user_id: str, date: str) -> ScoresDay:
        body = self._get("/v1/scores", {"user_id": user_id, "date": date})
        data = body.get("data")
        record = data if isinstance(data, Mapping) else body
        if "date" not in record:
            record = {**record, "date": date}
        return ScoresDay.from_api(record)

    def get_recovery_details(self, user_id: str, date: str) -> dict[str, Any]:
        """`GET /v1/scores/recovery/details`. Body beyond `score` is unverified."""
        return self._get("/v1/scores/recovery/details", {"user_id": user_id, "date": date})

    def get_steps(
        self,
        user_id: str,
        date: str,
        *,
        granularity: str = "day",
    ) -> dict[str, Any]:
        """`GET /v1/steps`. Response shape is unverified; the dict is the body."""
        return self._get(
            "/v1/steps",
            {"user_id": user_id, "date": date, "granularity": granularity},
        )

    def get_step_details(
        self,
        user_id: str,
        date: str,
        *,
        granularity: str = "day",
    ) -> DailyDetails:
        body = self._get(
            "/v1/step/details",
            {"user_id": user_id, "date": date, "granularity": granularity},
        )
        return DailyDetails.from_api(body)

    def get_calorie_details(
        self,
        user_id: str,
        date: str,
        *,
        granularity: str = "day",
    ) -> DailyDetails:
        body = self._get(
            "/v1/calorie/details",
            {"user_id": user_id, "date": date, "granularity": granularity},
        )
        return DailyDetails.from_api(body)

    def get_activities(
        self,
        user_id: str,
        *,
        last_timestamp: int = 0,
        limit: int = 50,
        max_pages: int = 20,
    ) -> list[ActivitySession]:
        sessions: list[ActivitySession] = []
        cursor = last_timestamp
        for _ in range(max_pages):
            page = self._get(
                "/v1/activities",
                {"user_id": user_id, "last-timestamp": cursor, "limit": limit},
            )
            rows = page.get("data") or []
            if not isinstance(rows, list) or not rows:
                break
            for row in rows:
                if isinstance(row, Mapping):
                    sessions.extend(ActivitySession.from_workout(row))
            last = rows[-1].get("timestamp") if isinstance(rows[-1], Mapping) else None
            nxt = (page.get("links") or {}).get("next") if isinstance(page.get("links"), Mapping) else None
            if not nxt or last is None or int(last) == cursor:
                break
            cursor = int(last)
        return sessions

    def get_user(self) -> dict[str, Any]:
        return self._get("/v1/user")

    def get_device_info(self, user_id: str | None = None) -> dict[str, Any]:
        return self._get("/v1/device-info", {"user_id": user_id})

    def list_org_users(
        self,
        *,
        page: int = 1,
        items_per_page: int = 100,
        query: str | None = None,
    ) -> dict[str, Any]:
        return self._get(
            "/v1/organizations/users",
            {"page": page, "items_per_page": items_per_page, "q": query},
        )
