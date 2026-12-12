"""Sensors for the Kaiser smokehouse."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorEntityDescription,
    SensorStateClass,
)
from homeassistant.const import PERCENTAGE, UnitOfTemperature
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .api import KaiserData
from .coordinator import KaiserConfigEntry
from .entity import KaiserEntity


@dataclass(frozen=True, kw_only=True)
class KaiserSensorDescription(SensorEntityDescription):
    """Sensor description with a value extractor."""

    value_fn: Callable[[KaiserData], float | None]


SENSORS: tuple[KaiserSensorDescription, ...] = (
    KaiserSensorDescription(
        key="chamber_temperature",
        device_class=SensorDeviceClass.TEMPERATURE,
        native_unit_of_measurement=UnitOfTemperature.CELSIUS,
        state_class=SensorStateClass.MEASUREMENT,
        suggested_display_precision=1,
        value_fn=lambda data: data.chamber_temperature,
    ),
    KaiserSensorDescription(
        key="probe1",
        device_class=SensorDeviceClass.TEMPERATURE,
        native_unit_of_measurement=UnitOfTemperature.CELSIUS,
        state_class=SensorStateClass.MEASUREMENT,
        suggested_display_precision=1,
        value_fn=lambda data: data.probe1,
    ),
    KaiserSensorDescription(
        key="probe2",
        device_class=SensorDeviceClass.TEMPERATURE,
        native_unit_of_measurement=UnitOfTemperature.CELSIUS,
        state_class=SensorStateClass.MEASUREMENT,
        suggested_display_precision=1,
        value_fn=lambda data: data.probe2,
    ),
    KaiserSensorDescription(
        key="fan",
        native_unit_of_measurement=PERCENTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        suggested_display_precision=0,
        value_fn=lambda data: data.fan,
    ),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: KaiserConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up sensors."""
    coordinator = entry.runtime_data
    async_add_entities(
        KaiserSensor(coordinator, description) for description in SENSORS
    )


class KaiserSensor(KaiserEntity, SensorEntity):
    """One value read from the unit."""

    entity_description: KaiserSensorDescription

    def __init__(self, coordinator, description: KaiserSensorDescription) -> None:
        self.entity_description = description
        super().__init__(coordinator, description.key)

    @property
    def native_value(self) -> float | None:
        return self.entity_description.value_fn(self.coordinator.data)

    @property
    def available(self) -> bool:
        # An unplugged probe reports localized text; show it as unavailable.
        return super().available and self.native_value is not None
