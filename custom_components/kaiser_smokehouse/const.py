"""Constants for the Kaiser Smokehouse integration."""

DOMAIN = "kaiser_smokehouse"
VERSION = "0.3.0"  # keep in sync with manifest.json

DEFAULT_SCAN_INTERVAL = 10  # seconds

FRONTEND_URL = "/kaiser_smokehouse/kaiser-smokehouse-card.js"

# Ranges from the manufacturer's manual (2024 control unit)
CHAMBER_TARGET_MIN = 15.0
CHAMBER_TARGET_MAX = 145.0
PROBE_TARGET_MIN = 45.0
PROBE_TARGET_MAX = 95.0
FAN_MIN = 0.0
FAN_MAX = 150.0

# Writable parameter names of the unit's own HTTP API (POST /home)
PARAM_DEVICE_ON = "deviceOn"
PARAM_CHAMBER_TARGET = "targetTemperature"
PARAM_PROBE1_TARGET = "probe1Target"
PARAM_PROBE1_CHECK = "probe1Checkbox"
PARAM_DELTA_T_CHECK = "probe1DeltaTCheckbox"
PARAM_FAN = "fan"
