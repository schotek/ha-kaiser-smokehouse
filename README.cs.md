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

### Plán

- [ ] Přibalená Lovelace karta: živý stav, průvodce uzením s profily z manuálu,
      pasterizační hlídka, celoobrazovkové upozornění s gongem a hlasem
- [ ] Chybové stavy (přehřátí, porucha čidla, dokončeno) jako eventy
- [ ] Automatické vyhledání jednotky v síti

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
