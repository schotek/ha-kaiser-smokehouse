# Kaiser Smokehouse pro Home Assistant (neoficiální)

Lokální integrace **Wi‑Fi řídicí jednotky udíren Kaiser** (model 2024, řídí i
vzduchový kompresor generátoru kouře SMOKEMEISTER) do Home Assistantu.

> **Upozornění:** Neoficiální komunitní integrace, bez vazby na výrobce.
> Používáš na vlastní riziko — ovládáš topné zařízení.

## Funkce

- Čistě **lokální** komunikace (žádný cloud, žádný účet)
- Teplota komory, dvě vpichové sondy, dmychadlo, stav topení
- Nastavení cíle komory (15–145 °C), cíle v jádře (45–95 °C) a výkonu dmychadla
- Zapnutí/vypnutí, auto‑vypnutí při dosažení jádra, režim delta‑T
- Nastavení z UI (config flow) — stačí IP adresa jednotky

- **Přibalená Lovelace karta** s průvodcem uzením — viz níže

### Plán

- [ ] Chybové stavy (přehřátí, porucha čidla) jako eventy
- [ ] Automatické vyhledání jednotky v síti

## Lovelace karta

Integrace rovnou obsahuje kartu na dashboard — servíruje a registruje se sama,
nic dalšího se neinstaluje. Přidáš ji z výběru karet (*Kaiser Smokehouse
Card*) nebo YAMLem:

```yaml
type: custom:kaiser-smokehouse-card
device: <id zařízení>   # vybereš ve vizuálním editoru
```

| Průvodce 1/3 | 2/3 | 3/3 |
| --- | --- | --- |
| ![Krok 1](docs/wizard-step1.png) | ![Krok 2](docs/wizard-step2.png) | ![Krok 3](docs/wizard-step3.png) |

Co umí: živý stav (komora/sondy/dmychadlo, světlé i tmavé téma, cs/en/de/fr),
**průvodce uzením** s profily z manuálu (studené profily nechají spirálu
vypnutou), **režim sušení** (30–60 min na 70 % cílové teploty bez kouře,
s upozorněním na pootevřená dvířka a gongem „zavři udírnu" při startu kouře),
volitelné rozpálení štěpky (100 % na 10 min), **pasterizační
hlídku** (65 °C → 7 min · 63 → 15 · 60 → 35 · 58 → 120) a celoobrazovková
upozornění s gongem a hlasem, opakovaná do potvrzení.

Pozn.: prohlížeč pustí zvuk až po prvním dotyku stránky — na nástěnném
tabletu stačí jednou klepnout (nebo „Vyzkoušet zvuk" v průvodci).

## Příprava

1. Jednotka je připojená na Wi‑Fi (dle manuálu: AP režim přes hotspot
   `SmokeHouseNet`, nebo párování přes WPS).
2. Znáš její IP adresu — zobrazí ji menu **SET** (nebo podržení otočného
   ovladače); na `http://<ip>` běží její vlastní webová stránka. Doporučuji
   jednotce vyhradit **DHCP rezervaci** v routeru, ať se adresa nemění.

## Instalace

### HACS (doporučeno)

1. Otevři **HACS** v Home Assistantu
2. Menu se třemi tečkami (vpravo nahoře) → **Custom repositories**
3. Repozitář: `https://github.com/schotek/ha-kaiser-smokehouse`, typ: **Integration** → **Přidat**
4. Vyhledej **Kaiser Smokehouse** a dej **Stáhnout**
5. **Restartuj Home Assistant** (Nastavení → Systém → Restartovat)

### Ručně

1. Stáhni [poslední release](https://github.com/schotek/ha-kaiser-smokehouse/releases)
   (nebo naklonuj repozitář)
2. Složku `custom_components/kaiser_smokehouse` zkopíruj do
   `config/custom_components/` své instalace HA
3. Restartuj Home Assistant

## Nastavení

1. **Nastavení → Zařízení a služby**
2. **Přidat integraci** → vyhledej **Kaiser Smokehouse**
3. Zadej IP adresu jednotky a potvrď

Objeví se zařízení *Kaiser smokehouse (tvoje IP)* se všemi entitami. Hodnoty se
obnovují každých 10 s; zápisy (cíle, přepínače) jdou do jednotky okamžitě —
ověříš je na jejím displeji nebo webové stránce.

![Zařízení v Home Assistantu](docs/device-page.jpg)

## Licence

[MIT](LICENSE)
