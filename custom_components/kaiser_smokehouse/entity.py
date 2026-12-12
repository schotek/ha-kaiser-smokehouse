"""Base entity for the Kaiser smokehouse."""

from __future__ import annotations

from homeassistant.const import CONF_HOST
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN
from .coordinator import KaiserCoordinator


class KaiserEntity(CoordinatorEntity[KaiserCoordinator]):
    """Common device info and naming."""

    _attr_has_entity_name = True

    def __init__(self, coordinator: KaiserCoordinator, key: str) -> None:
        super().__init__(coordinator)
        entry = coordinator.config_entry
        host = entry.data[CONF_HOST]
        self._attr_unique_id = f"{entry.entry_id}_{key}"
        self._attr_translation_key = key
        # Stable, rename-proof handle for the bundled Lovelace card
        self._attr_extra_state_attributes = {"kaiser_key": key}
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)},
            name=entry.title,
            manufacturer="Kaiser",
            model="Smokehouse control unit (2024)",
            configuration_url=f"http://{host}",
        )
