"""Config flow for the Kaiser Smokehouse integration."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigFlow, ConfigFlowResult
from homeassistant.const import CONF_HOST
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .api import KaiserClient, KaiserError
from .const import DOMAIN

DATA_SCHEMA = vol.Schema({vol.Required(CONF_HOST): str})


class KaiserConfigFlow(ConfigFlow, domain=DOMAIN):
    """Handle the UI setup of a control unit."""

    VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        errors: dict[str, str] = {}

        if user_input is not None:
            host = user_input[CONF_HOST].strip().rstrip("/")
            host = host.removeprefix("http://").removeprefix("https://")

            await self.async_set_unique_id(host)
            self._abort_if_unique_id_configured()

            client = KaiserClient(host, async_get_clientsession(self.hass))
            try:
                await client.async_get_data()
            except KaiserError:
                errors["base"] = "cannot_connect"
            else:
                return self.async_create_entry(
                    title=f"Kaiser smokehouse ({host})",
                    data={CONF_HOST: host},
                )

        return self.async_show_form(
            step_id="user", data_schema=DATA_SCHEMA, errors=errors
        )
