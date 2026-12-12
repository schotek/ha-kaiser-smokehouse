# Kaiser Smokehouse for Home Assistant (unofficial)

Local Home Assistant integration for the **Kaiser smokehouse Wi-Fi control unit**
(the 2024 controller sold with Kaiser smokehouses, also driving the SMOKEMEISTER
smoke generator air pump).

> **Disclaimer:** This is an independent, community-made integration. It is not
> affiliated with, endorsed by, or supported by the manufacturer. Use at your
> own risk — you are controlling a heating appliance.

| Device in Home Assistant | The unit's own web UI |
| --- | --- |
| ![Device page in Home Assistant](docs/device-page.jpg) | ![Control unit web interface](docs/unit-web-ui.jpg) |

## Features

- Fully **local polling** of the control unit (no cloud, no account)
- Chamber temperature, two meat probes, air pump level, heating state
- Set chamber target (15–145 °C), core target (45–95 °C) and air pump level
- Switch the unit on/off, toggle auto-shutoff at core target, toggle delta‑T mode
- Config flow — set up from the UI with just the unit's IP address

- **Bundled Lovelace card** with a guided smoking wizard, pasteurization
  watchdog and full-screen alerts — see below

### Roadmap

- [ ] Error states (overheating, sensor failure) as events
- [ ] Unit autodiscovery

## Lovelace card

The integration bundles a dashboard card. It is served and registered
automatically — no extra HACS frontend repository, no manual resource. Add it
from the card picker (*Kaiser Smokehouse Card*) or by YAML:

```yaml
type: custom:kaiser-smokehouse-card
device: <device id>   # pick the smokehouse in the visual editor
title: Smokehouse     # optional
sounds: true          # chime on this device
voice: true           # spoken announcement (cs/en/de/fr)
```

| Wizard – what are you smoking | Recommended values | Summary & start |
| --- | --- | --- |
| ![Step 1](docs/wizard-step1.png) | ![Step 2](docs/wizard-step2.png) | ![Step 3](docs/wizard-step3.png) |

| Light theme | Dark theme |
| --- | --- |
| ![Card](docs/card-idle.png) | ![Card dark](docs/card-dark.png) |

What it does:

- **Live state** — chamber vs. target, meat probes, air pump, heating;
  follows your Home Assistant theme and language
- **Guided smoking wizard** — profiles from the manufacturer's manual (trout,
  salmon, pork belly, poultry, sausages, cheese; cold-smoke profiles keep the
  heater off and use a timer instead), recommended chamber/core/air-pump
  values, delta‑T option and an optional chip-kindling phase
  (air pump 100 % for 10 minutes, then back to the profile value)
- **Drying mode** — optional pre-smoke phase (30–60 min) at 70 % of the
  chamber target with the air pump off; the card reminds you to keep the door
  ajar and, when drying ends, starts the smoke and tells you to close the
  smokehouse
- **Pasteurization watchdog** — once the core reaches the target it counts the
  required holding time (65 °C → 7 min · 63 → 15 · 60 → 35 · 58 → 120) and
  only then announces the smoking as done
- **Alerts** — full-screen overlay with a chime and a voice announcement,
  repeated until confirmed; also when the unit switches itself off or the
  connection is lost
- **Finish estimate** from the meat-probe temperature trend

Notes:

- Browsers unlock audio only after the page has been touched once — on a wall
  tablet, tap anywhere (or use *Test sound* in the wizard) after loading.
- The smoking session (profile, countdowns) is kept per display in the
  browser's local storage; the safety-relevant shutoff runs in the unit itself
  (auto shutoff at core target).
- For push notifications to your phone, pair it with a plain automation:

```yaml
automation:
  - alias: Smokehouse finished – push
    triggers:
      - trigger: numeric_state
        entity_id: sensor.<your_device>_meat_probe_1
        above: 62.5
        for: "00:15:00"
    actions:
      - action: notify.mobile_app_<your_phone>
        data:
          message: "Smoking finished — core target held."
```

## Prerequisites

1. The control unit is connected to your Wi‑Fi (see the unit's manual: AP mode
   via the `SmokeHouseNet` hotspot, or WPS pairing).
2. You know its IP address — it is shown in the unit's **SET** menu (or long-press
   the control knob), and opening `http://<ip>` in a browser shows the unit's
   own web page. Consider giving the unit a **DHCP reservation** in your router
   so the address never changes.

## Installation

### HACS (recommended)

1. Open **HACS** in Home Assistant
2. Three-dot menu (top right) → **Custom repositories**
3. Repository: `https://github.com/schotek/ha-kaiser-smokehouse`, type: **Integration** → **Add**
4. Search for **Kaiser Smokehouse**, open it and press **Download**
5. **Restart Home Assistant** (Settings → System → Restart)

### Manual

1. Download the [latest release](https://github.com/schotek/ha-kaiser-smokehouse/releases)
   (or clone this repository)
2. Copy the `custom_components/kaiser_smokehouse` folder into the
   `config/custom_components/` folder of your Home Assistant installation
3. Restart Home Assistant

## Setup

1. Go to **Settings → Devices & services**
2. Press **Add integration** and search for **Kaiser Smokehouse**
3. Enter the IP address of the control unit (e.g. `192.168.1.50`) and submit

A device called *Kaiser smokehouse (your IP)* appears with all entities. Values
refresh every 10 seconds; setpoints and switches are written to the unit
immediately — you can verify them on the unit's display or its own web page.

## Entities

| Entity | Type | Notes |
| --- | --- | --- |
| Chamber temperature | sensor | grey chamber sensor |
| Meat probe 1 / 2 | sensor | `unavailable` when not plugged in |
| Air pump | sensor + number | SMOKEMEISTER compressor level in % |
| Chamber target | number | 15–145 °C |
| Core target | number | 45–95 °C, main (red) probe |
| Power | switch | unit ON/OFF |
| Auto shutoff at core target | switch | heater stops when the core target is reached |
| Delta‑T mode | switch | chamber tracks core + max 20 °C |
| Heating | binary sensor | heating coil active |

## How it talks to the unit

The unit serves `GET /data.xml` with all values and accepts
`POST /home` with `name=<param>&value=<value>` — the same API its own web page
uses. No authentication is involved; keep the unit on a trusted network.

---

Česká verze (primární): [README.md](README.md)

## License

[MIT](LICENSE)
