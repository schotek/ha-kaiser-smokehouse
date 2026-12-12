"""HTTP client for the Kaiser smokehouse control unit.

The unit serves all values as XML at ``GET /data.xml`` and accepts writes as
``POST /home`` with a ``name=<param>&value=<value>`` body — the same API its
own embedded web page uses. There is no authentication.
"""

from __future__ import annotations

import xml.etree.ElementTree as ET
from dataclasses import dataclass

import aiohttp

_TIMEOUT = aiohttp.ClientTimeout(total=10)


class KaiserError(Exception):
    """Communication with the control unit failed."""


@dataclass(frozen=True, slots=True)
class KaiserData:
    """One snapshot of the unit's state."""

    device_on: bool
    heating_on: bool
    chamber_temperature: float | None
    chamber_target: float | None
    probe1: float | None
    probe1_target: float | None
    probe1_target_enabled: bool
    probe2: float | None
    fan: float | None
    delta_t_enabled: bool
    language: str | None


def _as_float(raw: str | None) -> float | None:
    """Parse values like '2.2°C', '49°C', '100%'; localized text means n/a."""
    if raw is None:
        return None
    cleaned = raw.replace("°C", "").replace("%", "").replace(",", ".").strip()
    try:
        return float(cleaned)
    except ValueError:
        # e.g. "Nezapojena" / "Not connected" — probe unplugged
        return None


def _as_bool(raw: str | None) -> bool:
    return raw == "1"


class KaiserClient:
    """Minimal async client for the unit's HTTP API."""

    def __init__(self, host: str, session: aiohttp.ClientSession) -> None:
        self._session = session
        self._base = f"http://{host}"

    async def async_get_data(self) -> KaiserData:
        """Read and parse data.xml."""
        try:
            async with self._session.get(
                f"{self._base}/data.xml", timeout=_TIMEOUT
            ) as resp:
                resp.raise_for_status()
                text = await resp.text()
        except (aiohttp.ClientError, TimeoutError) as err:
            raise KaiserError(f"Cannot read data.xml: {err}") from err

        try:
            root = ET.fromstring(text)
        except ET.ParseError as err:
            raise KaiserError(f"Invalid XML from unit: {err}") from err

        params = {p.get("name"): p.get("value") for p in root.iter("Param")}
        if "deviceOn" not in params:
            raise KaiserError("Unexpected response: no deviceOn parameter")

        return KaiserData(
            device_on=_as_bool(params.get("deviceOn")),
            heating_on=_as_bool(params.get("heatingOn")),
            chamber_temperature=_as_float(params.get("currentTemperature")),
            chamber_target=_as_float(params.get("targetTemperature")),
            probe1=_as_float(params.get("probe1")),
            probe1_target=_as_float(params.get("probe1Target")),
            probe1_target_enabled=_as_bool(params.get("probe1TargetCheck")),
            probe2=_as_float(params.get("probe2")),
            fan=_as_float(params.get("fan")),
            delta_t_enabled=_as_bool(params.get("probe1DeltaTCheck")),
            language=params.get("language"),
        )

    async def async_set_value(self, name: str, value: int | str) -> None:
        """Write one parameter, the way the unit's own page does."""
        payload = f"name={name}&value={value}"
        try:
            async with self._session.post(
                f"{self._base}/home",
                data=payload,
                headers={"Content-Type": "text/html"},
                timeout=_TIMEOUT,
            ) as resp:
                resp.raise_for_status()
        except (aiohttp.ClientError, TimeoutError) as err:
            raise KaiserError(f"Cannot set {name}: {err}") from err
