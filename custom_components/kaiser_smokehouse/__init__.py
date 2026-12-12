"""The Kaiser Smokehouse (unofficial) integration."""

from __future__ import annotations

import logging
from pathlib import Path

from homeassistant.components.http import StaticPathConfig
from homeassistant.const import CONF_HOST, EVENT_HOMEASSISTANT_STARTED, Platform
from homeassistant.core import CoreState, HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .api import KaiserClient
from .const import DOMAIN, FRONTEND_URL, VERSION
from .coordinator import KaiserConfigEntry, KaiserCoordinator

_LOGGER = logging.getLogger(__name__)

PLATFORMS: list[Platform] = [
    Platform.BINARY_SENSOR,
    Platform.NUMBER,
    Platform.SENSOR,
    Platform.SWITCH,
]


async def _async_register_resource(hass: HomeAssistant) -> None:
    """Add the card to Lovelace resources (storage mode only)."""
    versioned_url = f"{FRONTEND_URL}?v={VERSION}"
    lovelace = hass.data.get("lovelace")
    if isinstance(lovelace, dict):  # older cores kept a plain dict here
        resources = lovelace.get("resources")
    else:
        resources = getattr(lovelace, "resources", None)
    # Storage-mode resources support item creation; YAML mode does not.
    if resources is None or not hasattr(resources, "async_create_item"):
        _LOGGER.warning(
            "Cannot auto-register the Lovelace card (resources=%s); "
            "add %s as a module resource manually",
            type(resources).__name__,
            versioned_url,
        )
        return

    try:
        if not resources.loaded:
            await resources.async_load()
            resources.loaded = True
        for item in resources.async_items():
            if item["url"].split("?")[0] == FRONTEND_URL:
                if item["url"] != versioned_url:
                    await resources.async_update_item(
                        item["id"], {"url": versioned_url}
                    )
                return
        await resources.async_create_item(
            {"res_type": "module", "url": versioned_url}
        )
        _LOGGER.info("Registered Lovelace resource %s", versioned_url)
    except Exception:  # noqa: BLE001 - never block setup on the card
        _LOGGER.exception("Could not register the Lovelace card resource")


async def _async_register_frontend(hass: HomeAssistant) -> None:
    """Serve the bundled Lovelace card and register it as a resource."""
    if hass.data.get(f"{DOMAIN}_frontend_registered"):
        return
    hass.data[f"{DOMAIN}_frontend_registered"] = True

    card_path = Path(__file__).parent / "frontend" / "kaiser-smokehouse-card.js"
    await hass.http.async_register_static_paths(
        [StaticPathConfig(FRONTEND_URL, str(card_path), cache_headers=False)]
    )

    # Lovelace may not be ready while config entries are being set up,
    # so register the resource only once Home Assistant has fully started.
    if hass.state == CoreState.running:
        await _async_register_resource(hass)
    else:
        async def _on_started(_event) -> None:
            await _async_register_resource(hass)

        hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STARTED, _on_started)


async def async_setup_entry(hass: HomeAssistant, entry: KaiserConfigEntry) -> bool:
    """Set up the control unit from a config entry."""
    await _async_register_frontend(hass)

    client = KaiserClient(entry.data[CONF_HOST], async_get_clientsession(hass))
    coordinator = KaiserCoordinator(hass, entry, client)
    await coordinator.async_config_entry_first_refresh()

    entry.runtime_data = coordinator
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: KaiserConfigEntry) -> bool:
    """Unload a config entry."""
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
