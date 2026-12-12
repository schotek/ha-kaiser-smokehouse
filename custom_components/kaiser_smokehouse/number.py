"""Number entities (setpoints) for the Kaiser smokehouse."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass

from homeassistant.components.number import (
    NumberDeviceClass,
    NumberEntity,
    NumberEntityDescription,
    NumberMode,
)
from homeassistant.const import PERCENTAGE, UnitOfTemperature
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .api import KaiserData
from .const import (
    CHAMBER_TARGET_MAX,
    CHAMBER_TARGET_MIN,
    FAN_MAX,
    FAN_MIN,
    PARAM_CHAMBER_TARGET,
    PARAM_FAN,
    PARAM_PROBE1_TARGET,
    PROBE_TARGET_MAX,
    PROBE_TARGET_MIN,
)
from .coordinator import KaiserConfigEntry
from .entity import KaiserEntity


@dataclass(frozen=True, kw_only=True)
class KaiserNumberDescription(NumberEntityDescription):
    """Number description bound to one writable parameter."""

    param: str
    value_fn: Callable[[KaiserData], float | None]


NUMBERS: tuple[KaiserNumberDescription, ...] = (
    KaiserNumberDescription(
        key="chamber_target",
        param=PARAM_CHAMBER_TARGET,
        device_class=NumberDeviceClass.TEMPERATURE,
        native_unit_of_measurement=UnitOfTemperature.CELSIUS,
        native_min_value=CHAMBER_TARGET_MIN,
        native_max_value=CHAMBER_TARGET_MAX,
        native_step=1,
        mode=NumberMode.BOX,
        value_fn=lambda data: data.chamber_target,
    ),
    KaiserNumberDescription(
        key="probe1_target",
        param=PARAM_PROBE1_TARGET,
        device_class=NumberDeviceClass.TEMPERATURE,
        native_unit_of_measurement=UnitOfTemperature.CELSIUS,
        native_min_value=PROBE_TARGET_MIN,
        native_max_value=PROBE_TARGET_MAX,
        native_step=1,
        mode=NumberMode.BOX,
        value_fn=lambda data: data.probe1_target,
    ),
    KaiserNumberDescription(
        key="fan",
        param=PARAM_FAN,
        native_unit_of_measurement=PERCENTAGE,
        native_min_value=FAN_MIN,
        native_max_value=FAN_MAX,
        native_step=1,
        mode=NumberMode.SLIDER,
        value_fn=lambda data: data.fan,
    ),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: KaiserConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up numbers."""
    coordinator = entry.runtime_data
    async_add_entities(
        KaiserNumber(coordinator, description) for description in NUMBERS
    )


class KaiserNumber(KaiserEntity, NumberEntity):
    """One setpoint of the unit."""

    entity_description: KaiserNumberDescription

    def __init__(self, coordinator, description: KaiserNumberDescription) -> None:
        self.entity_description = description
        super().__init__(coordinator, description.key)

    @property
    def native_value(self) -> float | None:
        return self.entity_description.value_fn(self.coordinator.data)

    async def async_set_native_value(self, value: float) -> None:
        await self.coordinator.client.async_set_value(
            self.entity_description.param, int(round(value))
        )
        await self.coordinator.async_request_refresh()
