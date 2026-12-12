"""Data update coordinator for the Kaiser smokehouse."""

from __future__ import annotations

import logging
from datetime import timedelta

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.update_coordinator import (
    DataUpdateCoordinator,
    UpdateFailed,
)

from .api import KaiserClient, KaiserData, KaiserError
from .const import DEFAULT_SCAN_INTERVAL, DOMAIN

_LOGGER = logging.getLogger(__name__)

type KaiserConfigEntry = ConfigEntry[KaiserCoordinator]


class KaiserCoordinator(DataUpdateCoordinator[KaiserData]):
    """Polls the unit's data.xml on a fixed interval."""

    config_entry: KaiserConfigEntry

    def __init__(
        self,
        hass: HomeAssistant,
        entry: KaiserConfigEntry,
        client: KaiserClient,
    ) -> None:
        super().__init__(
            hass,
            _LOGGER,
            name=DOMAIN,
            config_entry=entry,
            update_interval=timedelta(seconds=DEFAULT_SCAN_INTERVAL),
        )
        self.client = client

    async def _async_update_data(self) -> KaiserData:
        try:
            return await self.client.async_get_data()
        except KaiserError as err:
            raise UpdateFailed(str(err)) from err
