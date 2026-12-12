# Kaiser Smokehouse pro Home Assistant (neoficiální)

Lokální integrace **Wi‑Fi řídicí jednotky udíren Kaiser** (model 2024 — řídí
topnou spirálu a vzduchový kompresor generátoru kouře SMOKEMEISTER) do Home
Assistantu.

> **Upozornění:** Nezávislá komunitní integrace, bez vazby na výrobce a bez
> jeho podpory. Používáš na vlastní riziko — ovládáš topné zařízení.

| Zařízení v Home Assistantu | Vlastní web jednotky |
| --- | --- |
| ![Zařízení v HA](docs/device-page.jpg) | ![Web jednotky](docs/unit-web-ui.jpg) |

*Vlevo zařízení se všemi entitami v Home Assistantu, vpravo vestavěné webové
rozhraní jednotky — integrace mluví stejným API, jen lokálně a bez cloudu.*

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

Integrace rovnou obsahuje kartu na dashboard. Servíruje a registruje se
sama — žádné další repo v HACS, žádné ruční přidávání resource. Přidáš ji
z výběru karet (*Kaiser Smokehouse Card*) nebo YAMLem:

```yaml
type: custom:kaiser-smokehouse-card
device: <id zařízení>   # vybereš ve vizuálním editoru
title: Udírna           # volitelné
sounds: true            # gong na tomto zařízení
voice: true             # hlasové oznámení (cs/en/de/fr)
```

| Krok 1 · Co udíte? | Krok 2 · Doporučené hodnoty | Krok 3 · Souhrn a start |
| --- | --- | --- |
| ![Výběr profilu](docs/wizard-step1.png) | ![Doporučené hodnoty](docs/wizard-step2.png) | ![Souhrn a start](docs/wizard-step3.png) |

*Krok 1: šest profilů z manuálu výrobce (studené uzení označeno) + vlastní
nastavení. Krok 2: předvyplněné hodnoty a volba hlídání konce — **sonda
v jádře**, nebo **časovač** (bez zapojené sondy se předvybere sám) — plus
režim sušení. Krok 3: souhrn, rozpálení štěpky, auto‑vypnutí po časovači
a zkouška zvuku.*

| Světlé téma | Tmavé téma |
| --- | --- |
| ![Karta ve světlém tématu](docs/card-idle.png) | ![Karta v tmavém tématu](docs/card-dark.png) |

*Karta v klidovém stavu. Klepnutí na hodnotu otevře detail s historií —
u teplot graf, u dmychadla a cíle komory rovnou posuvník.*

Co umí:

- **Živý stav** — komora vs. cíl, sondy, dmychadlo, topení; přebírá téma
  i jazyk Home Assistantu
- **Průvodce uzením** — profily z manuálu výrobce (pstruh, losos, vepřový
  bok, drůbež, klobásy, sýr; studené profily nechají spirálu vypnutou a jedou
  na časovač), doporučené hodnoty komory/jádra/dmychadla, volba delta‑T
  a volitelné rozpálení štěpky (dmychadlo 100 % na 10 minut, pak zpět)
- **Konec uzení sondou, nebo časovačem** — bez zapojené vpichové sondy
  (malé ryby, sýry…) hlídá konec uzení časovač (0,5–24 h), který po uplynutí
  může udírnu sám vypnout; se zapnutým sušením se časovač spouští až po
  dosušení
- **Režim sušení** — volitelná fáze před kouřem (30–60 min) na 70 % cílové
  teploty bez dmychadla; karta připomene pootevřená dvířka a po dosušení
  spustí kouř s výzvou „zavři udírnu"
- **Pasterizační hlídka** — po dosažení cíle v jádře odpočítá povinnou dobu
  držení (65 °C → 7 min · 63 → 15 · 60 → 35 · 58 → 120) a teprve pak ohlásí
  uzení za dokončené
- **Upozornění** — celoobrazovkové okno s gongem a hlasovým oznámením,
  opakuje se do potvrzení; také při samovypnutí jednotky nebo ztrátě spojení
- **Odhad dokončení** z trendu teploty sondy

Poznámky:

- Prohlížeč pustí zvuk až po prvním dotyku stránky — na nástěnném tabletu
  stačí po načtení jednou klepnout (nebo „Vyzkoušet zvuk" v průvodci).
- Relace uzení (profil, odpočty) se drží v prohlížeči daného displeje;
  bezpečnostní vypnutí při dosažení jádra běží v samotné jednotce.
- Push na mobil vyřeší běžná automatizace:

```yaml
automation:
  - alias: Uzení dokončeno – push
    triggers:
      - trigger: numeric_state
        entity_id: sensor.<tvoje_zarizeni>_vpichova_sonda_1
        above: 62.5
        for: "00:15:00"
    actions:
      - action: notify.mobile_app_<tvuj_telefon>
        data:
          message: "Uzení dokončeno — jádro drželo cíl."
```

## Příprava

1. Jednotka je připojená na tvou Wi‑Fi (dle manuálu: AP režim přes hotspot
   `SmokeHouseNet`, nebo párování přes WPS).
2. Znáš její IP adresu — zobrazí ji menu **SET** a na `http://<ip>` běží její
   vlastní webová stránka. Doporučuji jednotce vyhradit **DHCP rezervaci**
   v routeru, ať se adresa nemění.

## Instalace

### HACS (doporučeno)

1. Otevři **HACS** v Home Assistantu
2. Menu se třemi tečkami (vpravo nahoře) → **Custom repositories**
3. Repozitář `https://github.com/schotek/ha-kaiser-smokehouse`, typ
   **Integration** → **Přidat**
4. Vyhledej **Kaiser Smokehouse** a dej **Stáhnout**
5. **Restartuj Home Assistant** (Nastavení → Systém → Restartovat)

### Ručně

1. Stáhni [poslední release](https://github.com/schotek/ha-kaiser-smokehouse/releases)
   (nebo naklonuj repozitář)
2. Složku `custom_components/kaiser_smokehouse` zkopíruj do
   `config/custom_components/` své instalace
3. Restartuj Home Assistant

## Nastavení

1. **Nastavení → Zařízení a služby → Přidat integraci → Kaiser Smokehouse**
2. Zadej IP adresu jednotky a potvrď

Objeví se zařízení *Kaiser smokehouse (tvoje IP)* se všemi entitami. Hodnoty
se obnovují každých 10 s; zápisy (cíle, přepínače) jdou do jednotky okamžitě —
ověříš je na jejím displeji nebo webové stránce.

## Entity

| Entita | Typ | Poznámka |
| --- | --- | --- |
| Teplota komory | sensor | šedé čidlo v udírně |
| Vpichová sonda 1 / 2 | sensor | `nedostupná`, když není zapojená |
| Dmychadlo | sensor + number | kompresor SMOKEMEISTER v % |
| Cílová teplota komory | number | 15–145 °C |
| Cílová teplota jádra | number | 45–95 °C, hlavní (červená) sonda |
| Napájení | switch | zapnutí/vypnutí jednotky |
| Auto-vypnutí při dosažení jádra | switch | spirála vypne po dosažení cíle |
| Režim delta T | switch | komora drží jádro + max. 20 °C |
| Topení | binary sensor | spirála právě topí |

## Jak mluví s jednotkou

Jednotka servíruje `GET /data.xml` se všemi hodnotami a přijímá
`POST /home` s tělem `name=<param>&value=<hodnota>` — stejné API používá její
vlastní webová stránka. Bez autentizace; drž jednotku v důvěryhodné síti.

---

English version: [README.en.md](README.en.md)

## Licence

[MIT](LICENSE)
