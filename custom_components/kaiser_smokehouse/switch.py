"""Switches for the Kaiser smokehouse."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from typing import Any

from homeassistant.components.switch import SwitchEntity, SwitchEntityDescription
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .api import KaiserData
from .const import PARAM_DELTA_T_CHECK, PARAM_DEVICE_ON, PARAM_PROBE1_CHECK
from .coordinator import KaiserConfigEntry
from .entity import KaiserEntity


@dataclass(frozen=True, kw_only=True)
class KaiserSwitchDescription(SwitchEntityDescription):
    """Switch description bound to one writable parameter."""

    param: str
    is_on_fn: Callable[[KaiserData], bool]


SWITCHES: tuple[KaiserSwitchDescription, ...] = (
    KaiserSwitchDescription(
        key="power",
        param=PARAM_DEVICE_ON,
        is_on_fn=lambda data: data.device_on,
    ),
    KaiserSwitchDescription(
        key="probe1_target_enabled",
        param=PARAM_PROBE1_CHECK,
        is_on_fn=lambda data: data.probe1_target_enabled,
        entity_registry_enabled_default=True,
    ),
    KaiserSwitchDescription(
        key="delta_t",
        param=PARAM_DELTA_T_CHECK,
        is_on_fn=lambda data: data.delta_t_enabled,
    ),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: KaiserConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up switches."""
    coordinator = entry.runtime_data
    async_add_entities(
        KaiserSwitch(coordinator, description) for description in SWITCHES
    )


class KaiserSwitch(KaiserEntity, SwitchEntity):
    """One on/off parameter of the unit."""

    entity_description: KaiserSwitchDescription

    def __init__(self, coordinator, description: KaiserSwitchDescription) -> None:
        self.entity_description = description
        super().__init__(coordinator, description.key)

    @property
    def is_on(self) -> bool:
        return self.entity_description.is_on_fn(self.coordinator.data)

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self._async_set(1)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self._async_set(0)

    async def _async_set(self, value: int) -> None:
        await self.coordinator.client.async_set_value(
            self.entity_description.param, value
        )
        await self.coordinator.async_request_refresh()
