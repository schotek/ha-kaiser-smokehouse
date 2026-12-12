"""Binary sensors for the Kaiser smokehouse."""

from __future__ import annotations

from homeassistant.components.binary_sensor import (
    BinarySensorDeviceClass,
    BinarySensorEntity,
)
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .coordinator import KaiserConfigEntry
from .entity import KaiserEntity


async def async_setup_entry(
    hass: HomeAssistant,
    entry: KaiserConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up binary sensors."""
    async_add_entities([KaiserHeatingSensor(entry.runtime_data)])


class KaiserHeatingSensor(KaiserEntity, BinarySensorEntity):
    """Whether the heating coil is currently on."""

    _attr_device_class = BinarySensorDeviceClass.HEAT

    def __init__(self, coordinator) -> None:
        super().__init__(coordinator, "heating")

    @property
    def is_on(self) -> bool:
        return self.coordinator.data.heating_on
