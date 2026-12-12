/* kaiser-smokehouse-card
 * Lovelace card for the Kaiser Smokehouse integration (unofficial).
 * Live state, guided smoking wizard, pasteurization watchdog and
 * full-screen alerts with chime + voice. No build step, no dependencies.
 */
(() => {
  const CARD_VERSION = "0.4.0";

  // Core temperature → minimum holding time (minutes). From the manual.
  const PASTEURIZATION = [
    [65, 7],
    [63, 15],
    [60, 35],
    [58, 120],
  ];

  // Profiles from the manual's smoking-time table.
  const PROFILES = [
    { id: "trout",   chamber: 75, range: [70, 80], core: 60,  fan: 50, hours: "2–3 h",  cold: false, durH: 2.5 },
    { id: "salmon",  chamber: 22, range: [20, 25], core: null, fan: 25, hours: "4–8 h",  cold: true,  durH: 6 },
    { id: "pork",    chamber: 70, range: [65, 75], core: 63,  fan: 50, hours: "8–12 h", cold: false, durH: 10 },
    { id: "poultry", chamber: 85, range: [80, 90], core: 74,  fan: 50, hours: "3–4 h",  cold: false, durH: 3.5 },
    { id: "sausage", chamber: 65, range: [60, 70], core: 64,  fan: 50, hours: "5–6 h",  cold: false, durH: 5.5 },
    { id: "cheese",  chamber: 22, range: [20, 25], core: null, fan: 25, hours: "2–4 h",  cold: true,  durH: 3 },
    { id: "custom",  chamber: 70, range: [15, 145], core: 63, fan: 50, hours: "—",      cold: false, durH: 4 },
  ];

  const STR = {
    en: {
      title: "Smokehouse", off: "OFF", smoking: "SMOKING", heating: "Heating",
      chamber: "Chamber", probe1: "Meat probe 1", probe2: "Meat probe 2", fan: "Air pump",
      not_connected: "not connected", target: "target", turn_on: "Turn on", turn_off: "Turn off",
      wizard: "Smoking wizard", end: "End session", of: "of",
      step1: "What are you smoking?", cold: "COLD", custom: "Custom",
      back: "Back", next: "Continue", cancel: "Cancel", start: "Start smoking",
      step2: "Recommended values", chamber_t: "Chamber target", core_t: "Core target",
      fan_t: "Air pump", delta: "Delta-T mode", delta_hint: "gentle ramp, chamber ≤ core + 20 °C",
      pasteur_hint: (t, m) => `pasteurization: hold ${t} °C for ${m} min`,
      pasteur_none: "below 58 °C — no pasteurization guarantee",
      duration: "Smoking time", dur_hint: "cold smoke — timer only",
      tip: (h) => `Approx. duration ${h}. Smoking is done by core temperature, not time.`,
      step3: "Summary & start", profile: "Profile", auto_off: "Auto shutoff", yes: "yes", no: "no",
      kindle: "Kindle chips first (air pump 100 % for 10 min)",
      sound: "Chime on this tablet", voice: "Voice announcement", test: "Test sound",
      start_note: "The unit will be configured and switched on.",
      pasteur: "PASTEURIZATION", pasteur_wait: (t, m) => `waiting for ${t} °C core, then hold ${m} min`,
      pasteur_run: (mm) => `holding… ${mm} remaining`, pasteur_done: "done — safe to eat",
      kindling: (mm) => `Kindling — air pump 100 %, ${mm} left`,
      eta: "Estimated finish", eta_na: "estimating…", timer: (mm) => `Timer: ${mm} remaining`,
      watch: "End of smoking", watch_probe: "Core probe", watch_timer: "Timer",
      no_probe: "probe not connected", off_after: "Switch the unit off when time is up",
      timer_wait: (h) => `Timer ${h} h starts after drying`,
      timer_off_msg: "The set time is up — the smokehouse has been switched off.",
      timer_note: "The timer runs on this display — keep the dashboard open.",
      dry: "Dry before smoking", dry_hint: "chamber at 70 % of target, no smoke", dry_row: "Drying",
      dry_box: (tc, mm) => `DRYING — chamber at ${tc} °C, keep the door ajar, ${mm} left`,
      dry_start_title: "DRYING MODE", dry_start_msg: "Keep the smokehouse door slightly open — the meat is drying now.",
      dry_end_title: "CLOSE THE SMOKEHOUSE", dry_end_msg: "Drying finished — the air pump and smoke are starting.",
      v_dry_start: "Drying mode. Keep the door slightly open.",
      v_dry_end: "Drying finished. Please close the smokehouse.",
      done_title: "SMOKING FINISHED", done_msg: "Core target reached and held for the required time.",
      timer_title: "TIMER FINISHED", timer_msg: "The set smoking time is over.",
      unit_off_title: "UNIT SWITCHED OFF", unit_off_msg: "The unit reached the core target and switched off.",
      conn_title: "CONNECTION LOST", conn_msg: "The smokehouse is not responding.",
      ok: "Got it", snooze: "Snooze 5 min",
      v_done: "Smoking is finished.", v_timer: "The smoking timer is finished.",
      v_off: "The smokehouse switched off.", v_conn: "Warning. Connection to the smokehouse was lost.",
      profiles: { trout: "Medium trout", salmon: "Salmon", pork: "Pork belly / neck", poultry: "Chicken / duck breast", sausage: "Homemade sausages", cheese: "Cheese / tofu", custom: "Custom settings" },
    },
    cs: {
      title: "Udírna", off: "VYPNUTO", smoking: "UZENÍ", heating: "Topí",
      chamber: "Komora", probe1: "Vpichová sonda 1", probe2: "Vpichová sonda 2", fan: "Dmychadlo",
      not_connected: "nezapojena", target: "cíl", turn_on: "Zapnout", turn_off: "Vypnout",
      wizard: "Průvodce uzením", end: "Ukončit uzení", of: "z",
      step1: "Co udíte?", cold: "STUDENÉ", custom: "Vlastní",
      back: "Zpět", next: "Pokračovat", cancel: "Zrušit", start: "Spustit uzení",
      step2: "Doporučené hodnoty", chamber_t: "Cíl komory", core_t: "Cíl v jádře",
      fan_t: "Dmychadlo", delta: "Režim delta T", delta_hint: "šetrný náběh, komora ≤ jádro + 20 °C",
      pasteur_hint: (t, m) => `pasterizace: držet ${t} °C po ${m} min`,
      pasteur_none: "pod 58 °C — bez záruky pasterizace",
      duration: "Délka uzení", dur_hint: "studený kouř — jen časovač",
      tip: (h) => `Orientační doba ${h}. Uzení řídí teplota jádra, ne čas.`,
      step3: "Souhrn a start", profile: "Profil", auto_off: "Auto-vypnutí", yes: "ano", no: "ne",
      kindle: "Nejdřív rozpálit štěpku (dmychadlo 100 % na 10 min)",
      sound: "Gong na tomto tabletu", voice: "Hlasové oznámení", test: "Vyzkoušet zvuk",
      start_note: "Jednotka se nastaví a zapne.",
      pasteur: "PASTERIZACE", pasteur_wait: (t, m) => `čeká na ${t} °C v jádře, pak držet ${m} min`,
      pasteur_run: (mm) => `drží se… zbývá ${mm}`, pasteur_done: "hotovo — bezpečně prohřáto",
      kindling: (mm) => `Rozpalování štěpky — dmychadlo 100 %, zbývá ${mm}`,
      eta: "Odhad dokončení", eta_na: "počítám…", timer: (mm) => `Časovač: zbývá ${mm}`,
      watch: "Konec uzení", watch_probe: "Sonda v jádře", watch_timer: "Časovač",
      no_probe: "sonda není zapojena", off_after: "Po uplynutí vypnout udírnu",
      timer_wait: (h) => `Časovač ${h} h se spustí po dosušení`,
      timer_off_msg: "Nastavený čas uplynul — udírna je vypnutá.",
      timer_note: "Časovač běží na tomto displeji — nech dashboard otevřený.",
      dry: "Sušení před uzením", dry_hint: "komora na 70 % cíle, bez kouře", dry_row: "Sušení",
      dry_box: (tc, mm) => `SUŠENÍ — komora na ${tc} °C, dvířka pootevřená, zbývá ${mm}`,
      dry_start_title: "REŽIM SUŠENÍ", dry_start_msg: "Nech dvířka udírny pootevřená — maso se teď osouší.",
      dry_end_title: "ZAVŘI UDÍRNU", dry_end_msg: "Sušení dokončeno — spouštím dmychadlo a kouř.",
      v_dry_start: "Režim sušení. Nech dvířka pootevřená.",
      v_dry_end: "Sušení dokončeno. Zavři prosím udírnu.",
      done_title: "UZENÍ DOKONČENO", done_msg: "Jádro dosáhlo cíle a drželo ho po požadovanou dobu.",
      timer_title: "ČASOVAČ DOBĚHL", timer_msg: "Nastavený čas uzení uplynul.",
      unit_off_title: "JEDNOTKA VYPNULA", unit_off_msg: "Jednotka dosáhla cíle v jádře a vypnula se.",
      conn_title: "ZTRÁTA SPOJENÍ", conn_msg: "Udírna neodpovídá.",
      ok: "Rozumím", snooze: "Odložit o 5 min",
      v_done: "Uzení je dokončeno.", v_timer: "Časovač uzení doběhl.",
      v_off: "Udírna se vypnula.", v_conn: "Pozor. Ztratilo se spojení s udírnou.",
      profiles: { trout: "Střední pstruh", salmon: "Losos", pork: "Vepřový bok / krkovice", poultry: "Kuřecí / kachní prsa", sausage: "Domácí klobásy", cheese: "Sýr / tofu", custom: "Vlastní nastavení" },
    },
    de: {
      title: "Räucherofen", off: "AUS", smoking: "RÄUCHERN", heating: "Heizt",
      chamber: "Kammer", probe1: "Einstechfühler 1", probe2: "Einstechfühler 2", fan: "Luftpumpe",
      not_connected: "nicht verbunden", target: "Ziel", turn_on: "Einschalten", turn_off: "Ausschalten",
      wizard: "Räucher-Assistent", end: "Beenden", of: "von",
      step1: "Was räuchern Sie?", cold: "KALT", custom: "Eigene",
      back: "Zurück", next: "Weiter", cancel: "Abbrechen", start: "Räuchern starten",
      step2: "Empfohlene Werte", chamber_t: "Kammer-Ziel", core_t: "Kern-Ziel",
      fan_t: "Luftpumpe", delta: "Delta-T-Modus", delta_hint: "sanfter Anstieg, Kammer ≤ Kern + 20 °C",
      pasteur_hint: (t, m) => `Pasteurisierung: ${t} °C für ${m} min halten`,
      pasteur_none: "unter 58 °C — keine Pasteurisierung",
      duration: "Räucherzeit", dur_hint: "Kalträuchern — nur Timer",
      tip: (h) => `Dauer ca. ${h}. Entscheidend ist die Kerntemperatur, nicht die Zeit.`,
      step3: "Zusammenfassung", profile: "Profil", auto_off: "Auto-Abschaltung", yes: "ja", no: "nein",
      kindle: "Erst Späne entfachen (Pumpe 100 % für 10 min)",
      sound: "Gong auf diesem Tablet", voice: "Sprachansage", test: "Ton testen",
      start_note: "Die Einheit wird konfiguriert und eingeschaltet.",
      pasteur: "PASTEURISIERUNG", pasteur_wait: (t, m) => `wartet auf ${t} °C Kern, dann ${m} min halten`,
      pasteur_run: (mm) => `hält… noch ${mm}`, pasteur_done: "fertig — sicher durcherhitzt",
      kindling: (mm) => `Entfachen — Pumpe 100 %, noch ${mm}`,
      eta: "Voraussichtlich fertig", eta_na: "berechne…", timer: (mm) => `Timer: noch ${mm}`,
      watch: "Ende des Räucherns", watch_probe: "Kernfühler", watch_timer: "Timer",
      no_probe: "Fühler nicht verbunden", off_after: "Nach Ablauf die Einheit ausschalten",
      timer_wait: (h) => `Timer ${h} h startet nach dem Trocknen`,
      timer_off_msg: "Die Zeit ist um — der Räucherofen wurde ausgeschaltet.",
      timer_note: "Der Timer läuft auf diesem Display — Dashboard offen lassen.",
      dry: "Trocknen vor dem Räuchern", dry_hint: "Kammer auf 70 % des Ziels, ohne Rauch", dry_row: "Trocknen",
      dry_box: (tc, mm) => `TROCKNEN — Kammer auf ${tc} °C, Tür einen Spalt offen, noch ${mm}`,
      dry_start_title: "TROCKNUNGSMODUS", dry_start_msg: "Tür einen Spalt offen lassen — das Fleisch trocknet jetzt.",
      dry_end_title: "RÄUCHEROFEN SCHLIESSEN", dry_end_msg: "Trocknen fertig — Pumpe und Rauch starten.",
      v_dry_start: "Trocknungsmodus. Tür einen Spalt offen lassen.",
      v_dry_end: "Trocknen fertig. Bitte den Räucherofen schließen.",
      done_title: "RÄUCHERN FERTIG", done_msg: "Kernziel erreicht und gehalten.",
      timer_title: "TIMER ABGELAUFEN", timer_msg: "Die eingestellte Zeit ist um.",
      unit_off_title: "EINHEIT AUS", unit_off_msg: "Kernziel erreicht, Einheit hat abgeschaltet.",
      conn_title: "VERBINDUNG VERLOREN", conn_msg: "Der Räucherofen antwortet nicht.",
      ok: "Verstanden", snooze: "5 min später",
      v_done: "Das Räuchern ist fertig.", v_timer: "Der Timer ist abgelaufen.",
      v_off: "Der Räucherofen hat abgeschaltet.", v_conn: "Achtung. Verbindung zum Räucherofen verloren.",
      profiles: { trout: "Mittlere Forelle", salmon: "Lachs", pork: "Schweinebauch / Nacken", poultry: "Hähnchen- / Entenbrust", sausage: "Hausgemachte Würste", cheese: "Käse / Tofu", custom: "Eigene Werte" },
    },
    fr: {
      title: "Fumoir", off: "ARRÊT", smoking: "FUMAGE", heating: "Chauffe",
      chamber: "Chambre", probe1: "Sonde 1", probe2: "Sonde 2", fan: "Compresseur",
      not_connected: "non connectée", target: "cible", turn_on: "Allumer", turn_off: "Éteindre",
      wizard: "Assistant fumage", end: "Terminer", of: "sur",
      step1: "Que fumez-vous ?", cold: "FROID", custom: "Personnalisé",
      back: "Retour", next: "Continuer", cancel: "Annuler", start: "Démarrer",
      step2: "Valeurs recommandées", chamber_t: "Cible chambre", core_t: "Cible à cœur",
      fan_t: "Compresseur", delta: "Mode delta T", delta_hint: "montée douce, chambre ≤ cœur + 20 °C",
      pasteur_hint: (t, m) => `pasteurisation : tenir ${t} °C pendant ${m} min`,
      pasteur_none: "sous 58 °C — pas de pasteurisation",
      duration: "Durée de fumage", dur_hint: "fumage à froid — minuterie seule",
      tip: (h) => `Durée indicative ${h}. C'est la température à cœur qui compte.`,
      step3: "Résumé et départ", profile: "Profil", auto_off: "Arrêt auto", yes: "oui", no: "non",
      kindle: "Allumer les copeaux d'abord (100 % pendant 10 min)",
      sound: "Gong sur cette tablette", voice: "Annonce vocale", test: "Tester le son",
      start_note: "L'unité sera configurée et allumée.",
      pasteur: "PASTEURISATION", pasteur_wait: (t, m) => `attend ${t} °C à cœur, puis ${m} min`,
      pasteur_run: (mm) => `en cours… reste ${mm}`, pasteur_done: "terminé — cuisson sûre",
      kindling: (mm) => `Allumage — compresseur 100 %, reste ${mm}`,
      eta: "Fin estimée", eta_na: "calcul…", timer: (mm) => `Minuterie : reste ${mm}`,
      watch: "Fin du fumage", watch_probe: "Sonde à cœur", watch_timer: "Minuterie",
      no_probe: "sonde non connectée", off_after: "Éteindre l'unité à la fin",
      timer_wait: (h) => `La minuterie ${h} h démarre après le séchage`,
      timer_off_msg: "Temps écoulé — le fumoir a été éteint.",
      timer_note: "La minuterie tourne sur cet écran — gardez le tableau de bord ouvert.",
      dry: "Séchage avant fumage", dry_hint: "chambre à 70 % de la cible, sans fumée", dry_row: "Séchage",
      dry_box: (tc, mm) => `SÉCHAGE — chambre à ${tc} °C, porte entrouverte, reste ${mm}`,
      dry_start_title: "MODE SÉCHAGE", dry_start_msg: "Laissez la porte entrouverte — la viande sèche.",
      dry_end_title: "FERMEZ LE FUMOIR", dry_end_msg: "Séchage terminé — compresseur et fumée démarrent.",
      v_dry_start: "Mode séchage. Laissez la porte entrouverte.",
      v_dry_end: "Séchage terminé. Fermez le fumoir.",
      done_title: "FUMAGE TERMINÉ", done_msg: "Cible à cœur atteinte et maintenue.",
      timer_title: "MINUTERIE FINIE", timer_msg: "Le temps réglé est écoulé.",
      unit_off_title: "UNITÉ ÉTEINTE", unit_off_msg: "Cible atteinte, l'unité s'est éteinte.",
      conn_title: "CONNEXION PERDUE", conn_msg: "Le fumoir ne répond pas.",
      ok: "Compris", snooze: "Reporter 5 min",
      v_done: "Le fumage est terminé.", v_timer: "La minuterie est terminée.",
      v_off: "Le fumoir s'est éteint.", v_conn: "Attention. Connexion au fumoir perdue.",
      profiles: { trout: "Truite moyenne", salmon: "Saumon", pork: "Poitrine / échine de porc", poultry: "Poulet / canard", sausage: "Saucisses maison", cheese: "Fromage / tofu", custom: "Personnalisé" },
    },
  };

  const VOICE_LANG = { cs: "cs-CZ", en: "en-US", de: "de-DE", fr: "fr-FR" };
  const fmtMin = (ms) => {
    const m = Math.max(0, Math.ceil(ms / 60000));
    return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
  };

  class KaiserSmokehouseCard extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this._entities = null;
      this._wiz = null;
      this._alert = null;
      this._etaSamples = [];
      this._unavailSince = null;
      this._prevPower = null;
    }

    static getConfigElement() {
      return document.createElement("kaiser-smokehouse-card-editor");
    }
    static getStubConfig() {
      return { device: "", sounds: true, voice: true };
    }
    setConfig(config) {
      if (!config.device) throw new Error("Please pick the smokehouse device");
      this._config = { sounds: true, voice: true, ...config };
      this._entities = null;
    }
    getCardSize() { return 6; }

    set hass(hass) {
      this._hass = hass;
      this._entities = null; // re-resolve: probes gain kaiser_key when plugged in
      if (!this._rendered) { this._render(); this._rendered = true; }
      this._update();
    }

    connectedCallback() {
      if (!this._tick) this._tick = setInterval(() => this._onTick(), 1000);
    }
    disconnectedCallback() {
      clearInterval(this._tick); this._tick = null;
    }

    /* ---------- helpers ---------- */

    _lang() {
      const l = (this._hass && this._hass.language || "en").split("-")[0];
      return STR[l] ? l : "en";
    }
    _t(key, ...args) {
      const v = STR[this._lang()][key] ?? STR.en[key] ?? key;
      return typeof v === "function" ? v(...args) : v;
    }
    _pname(id) { return STR[this._lang()].profiles[id] || id; }

    _map() {
      if (this._entities) return this._entities;
      const map = {};
      for (const [id, e] of Object.entries(this._hass.entities || {})) {
        if (e.device_id !== this._config.device) continue;
        const st = this._hass.states[id];
        const key = st && st.attributes && st.attributes.kaiser_key;
        if (key) map[`${id.split(".")[0]}:${key}`] = id;
      }
      if (Object.keys(map).length) this._entities = map;
      return map;
    }

    _moreInfo(key) {
      const id = this._map()[key];
      if (!id) return;
      this.dispatchEvent(new CustomEvent("hass-more-info", {
        detail: { entityId: id }, bubbles: true, composed: true,
      }));
    }
    _st(key) {
      const id = this._map()[key];
      return id ? this._hass.states[id] : undefined;
    }
    _num(key) {
      const st = this._st(key);
      if (!st) return null;
      const n = Number(st.state);
      return isFinite(n) ? n : null;
    }
    _on(key) {
      const st = this._st(key);
      return !!st && st.state === "on";
    }
    _avail() {
      const st = this._st("sensor:chamber_temperature");
      return !!st && st.state !== "unavailable" && st.state !== "unknown";
    }
    _call(domain, service, key, data = {}) {
      const id = this._map()[key];
      if (id) return this._hass.callService(domain, service, { entity_id: id, ...data });
    }

    /* session persistence */
    _sKey() { return `kaiser-card-${this._config.device}`; }
    _session() {
      if (this._sess !== undefined) return this._sess;
      try { this._sess = JSON.parse(localStorage.getItem(this._sKey())) || null; }
      catch (e) { this._sess = null; }
      return this._sess;
    }
    _saveSession(s) {
      this._sess = s;
      try {
        if (s) localStorage.setItem(this._sKey(), JSON.stringify(s));
        else localStorage.removeItem(this._sKey());
      } catch (e) { /* private mode */ }
    }

    /* ---------- audio & voice ---------- */

    _ensureAudio() {
      try {
        if (!this._audio) this._audio = new (window.AudioContext || window.webkitAudioContext)();
        if (this._audio.state === "suspended") this._audio.resume();
      } catch (e) { /* no audio */ }
    }
    _gong() {
      if (!this._config.sounds) return;
      this._ensureAudio();
      const ctx = this._audio;
      if (!ctx || ctx.state !== "running") return;
      [[523.25, 0], [659.25, 0.28], [783.99, 0.56]].forEach(([f, dt]) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine"; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, ctx.currentTime + dt);
        g.gain.exponentialRampToValueAtTime(0.4, ctx.currentTime + dt + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dt + 1.2);
        o.connect(g).connect(ctx.destination);
        o.start(ctx.currentTime + dt); o.stop(ctx.currentTime + dt + 1.3);
      });
    }
    _speak(text) {
      if (!this._config.voice || !window.speechSynthesis) return;
      try {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = VOICE_LANG[this._lang()] || "en-US";
        u.rate = 0.95;
        window.speechSynthesis.speak(u);
      } catch (e) { /* no tts */ }
    }

    /* ---------- alerts ---------- */

    _fireAlert(type, msgKey) {
      if (this._alert && this._alert.type === type) return;
      const map = {
        done:      { title: "done_title",      msg: "done_msg",      voice: "v_done",      cls: "ok" },
        timer:     { title: "timer_title",     msg: "timer_msg",     voice: "v_timer",     cls: "ok" },
        unitoff:   { title: "unit_off_title",  msg: "unit_off_msg",  voice: "v_off",       cls: "ok" },
        conn:      { title: "conn_title",      msg: "conn_msg",      voice: "v_conn",      cls: "err" },
        dry_start: { title: "dry_start_title", msg: "dry_start_msg", voice: "v_dry_start", cls: "ok", once: true },
        dry_end:   { title: "dry_end_title",   msg: "dry_end_msg",   voice: "v_dry_end",   cls: "ok" },
      };
      this._alert = { type, ...map[type], ...(msgKey ? { msg: msgKey } : {}), firedAt: Date.now(), lastRing: 0 };
      this._renderAlert();
      this._ring();
    }
    _ring() {
      if (!this._alert) return;
      this._alert.lastRing = Date.now();
      this._gong();
      setTimeout(() => this._speak(this._t(this._alert ? this._alert.voice : "v_done")), 1400);
    }
    _dismissAlert(snoozeMs) {
      const a = this._alert;
      this._alert = null;
      const ov = this.shadowRoot.getElementById("alert-ov");
      if (ov) ov.remove();
      if (snoozeMs && a) setTimeout(() => { this._fireAlert(a.type); }, snoozeMs);
    }
    _renderAlert() {
      const old = this.shadowRoot.getElementById("alert-ov");
      if (old) old.remove();
      if (!this._alert) return;
      const a = this._alert;
      const div = document.createElement("div");
      div.id = "alert-ov";
      div.className = "ovl";
      div.innerHTML = `
        <div class="modal ${a.cls}">
          <div class="mico">${a.cls === "ok"
            ? '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
            : '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v9m0 4h.01" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>'}</div>
          <h2>${this._t(a.title)}</h2>
          <p>${this._t(a.msg)}</p>
          <button class="btn primary" id="al-ok">${this._t("ok")}</button>
          <button class="btn link" id="al-snooze">${this._t("snooze")}</button>
        </div>`;
      div.querySelector("#al-ok").addEventListener("click", () => this._dismissAlert());
      div.querySelector("#al-snooze").addEventListener("click", () => this._dismissAlert(5 * 60000));
      this.shadowRoot.appendChild(div);
    }

    /* ---------- watchdogs (1s tick) ---------- */

    _onTick() {
      if (!this._hass || !this._rendered) return;
      const s = this._session();
      const now = Date.now();

      // repeat alert sound every 30 s until confirmed
      if (this._alert && !this._alert.once && now - this._alert.lastRing > 30000) this._ring();

      if (!s) { this._updateDyn(); return; }

      // drying phase end: raise to full target, start smoke, tell the user
      if (s.dryUntil && now >= s.dryUntil) {
        s.dryUntil = null;
        this._call("number", "set_value", "number:chamber_target", { value: s.fullChamber });
        if (s.deltaTAfter) this._call("switch", "turn_on", "switch:delta_t");
        if (s.dryKindle) {
          s.kindleUntil = now + 10 * 60000;
          this._call("number", "set_value", "number:fan", { value: 100 });
        } else {
          this._call("number", "set_value", "number:fan", { value: s.fanAfter });
        }
        if (s.timerMin && !s.timerEnd) s.timerEnd = now + s.timerMin * 60000;
        this._saveSession(s);
        this._fireAlert("dry_end");
      }

      // kindling phase end
      if (s.kindleUntil && now >= s.kindleUntil) {
        this._call("number", "set_value", "number:fan", { value: s.fanAfter });
        s.kindleUntil = null;
        this._saveSession(s);
      }

      // smoking timer (cold profiles, or warm smoking without a probe)
      if (s.timerEnd && now >= s.timerEnd && !s.timerDone) {
        s.timerDone = true;
        this._saveSession(s);
        if (s.offAfter) this._call("switch", "turn_off", "switch:power");
        this._fireAlert("timer", s.offAfter ? "timer_off_msg" : null);
      }

      // pasteurization watchdog
      if (s.coreTarget && !s.pastDone) {
        const probe = this._num("sensor:probe1");
        const req = this._pastMinutes(s.coreTarget);
        if (req && probe != null) {
          if (probe >= s.coreTarget) {
            if (!s.pastSince) { s.pastSince = now; this._saveSession(s); }
            else if (now - s.pastSince >= req * 60000) {
              s.pastDone = true;
              this._saveSession(s);
              this._fireAlert("done");
            }
          } else if (probe < s.coreTarget - 1 && s.pastSince) {
            s.pastSince = null; this._saveSession(s);
          }
        }
      }

      // connection watchdog
      if (!this._avail()) {
        if (!this._unavailSince) this._unavailSince = now;
        else if (now - this._unavailSince > 60000) this._fireAlert("conn");
      } else {
        this._unavailSince = null;
        if (this._alert && this._alert.type === "conn") this._dismissAlert();
      }

      this._updateDyn();
    }

    _pastMinutes(target) {
      for (const [t, m] of PASTEURIZATION) if (target >= t) return m;
      return null;
    }

    /* ETA from probe trend */
    _sampleEta() {
      const s = this._session();
      if (!s || !s.coreTarget) return;
      const v = this._num("sensor:probe1");
      if (v == null) return;
      const now = Date.now();
      const a = this._etaSamples;
      if (!a.length || now - a[a.length - 1].t > 30000) {
        a.push({ t: now, v });
        while (a.length && now - a[0].t > 40 * 60000) a.shift();
      }
    }
    _eta() {
      const s = this._session();
      const a = this._etaSamples;
      if (!s || !s.coreTarget || a.length < 4) return null;
      const first = a[0], last = a[a.length - 1];
      const dt = (last.t - first.t) / 60000;
      if (dt < 8) return null;
      const slope = (last.v - first.v) / dt; // °C per minute
      if (slope < 0.02) return null;
      const minLeft = (s.coreTarget - last.v) / slope;
      if (minLeft <= 0) return null;
      return new Date(Date.now() + minLeft * 60000);
    }

    /* ---------- static skeleton ---------- */

    _render() {
      this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; }
        ha-card { padding: 16px; }
        .hdr { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
        .hdr .name { font-size: 1.1rem; font-weight: 600; }
        .pill { border-radius: 100px; padding: 4px 12px; font-size: 0.72rem; font-weight: 700; letter-spacing: 0.06em;
                background: var(--secondary-background-color); color: var(--secondary-text-color); }
        .pill.on { background: rgba(230, 126, 34, 0.18); color: #c96a10; }
        .big { font-size: 2.6rem; font-weight: 700; line-height: 1.1; }
        .big small { font-size: 1.1rem; color: var(--secondary-text-color); font-weight: 500; }
        .lbl { font-size: 0.7rem; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--secondary-text-color); }
        .bars { display: grid; gap: 10px; margin: 12px 0; }
        .bar-row .top { display: flex; justify-content: space-between; font-size: 0.85rem; margin-bottom: 4px; }
        .bar-row .top b { font-variant-numeric: tabular-nums; }
        .track { height: 7px; border-radius: 4px; background: var(--divider-color); overflow: hidden; }
        .fill { height: 100%; width: 0; border-radius: 4px; background: var(--primary-color); transition: width 0.6s; }
        .fill.amber { background: #e67e22; }
        .rows { margin: 4px 0; }
        .row { display: flex; justify-content: space-between; padding: 7px 0; border-top: 1px solid var(--divider-color); font-size: 0.88rem; }
        .row span:first-child { color: var(--secondary-text-color); }
        .row b { font-variant-numeric: tabular-nums; font-weight: 600; }
        .chips { display: flex; gap: 6px; flex-wrap: wrap; margin: 8px 0; }
        .chip { border-radius: 100px; padding: 3px 10px; font-size: 0.72rem; font-weight: 600;
                background: var(--secondary-background-color); color: var(--secondary-text-color); }
        .chip.hot { background: rgba(230, 126, 34, 0.18); color: #c96a10; }
        .box { border-radius: 10px; padding: 9px 12px; font-size: 0.82rem; margin: 8px 0;
               background: rgba(230, 126, 34, 0.1); border: 1px solid rgba(230, 126, 34, 0.35); }
        .box.okb { background: rgba(46, 160, 67, 0.12); border-color: rgba(46, 160, 67, 0.4); }
        .box b { letter-spacing: 0.08em; font-size: 0.7rem; }
        .btns { display: flex; gap: 8px; margin-top: 12px; }
        .btn { flex: 1; font-family: inherit; font-size: 0.85rem; font-weight: 600; padding: 11px 8px;
               border-radius: 10px; border: 1px solid var(--divider-color); cursor: pointer;
               background: var(--card-background-color); color: var(--primary-text-color); }
        .btn.primary { background: var(--primary-color); border-color: var(--primary-color); color: var(--text-primary-color, #fff); }
        .btn.warn { color: var(--error-color, #d64545); border-color: currentColor; }
        .btn.link { background: none; border: none; font-size: 0.8rem; color: var(--secondary-text-color); }
        .btn:active { opacity: 0.75; }
        .hidden { display: none !important; }

        /* overlays */
        .ovl { position: fixed; inset: 0; z-index: 9999; background: rgba(10, 12, 16, 0.72);
               display: flex; align-items: center; justify-content: center; padding: 18px; }
        .modal { background: var(--card-background-color); color: var(--primary-text-color);
                 border-radius: 18px; padding: 24px; max-width: 380px; width: 100%; text-align: center;
                 box-shadow: 0 18px 60px rgba(0,0,0,0.45); }
        .modal h2 { margin: 10px 0 6px; font-size: 1.25rem; letter-spacing: 0.03em; }
        .modal p { margin: 0 0 16px; color: var(--secondary-text-color); font-size: 0.9rem; }
        .modal .btn { width: 100%; margin-top: 4px; }
        .mico { width: 58px; height: 58px; border-radius: 50%; margin: 0 auto;
                display: flex; align-items: center; justify-content: center; }
        .modal.ok .mico { background: rgba(46, 160, 67, 0.15); color: #2ea043; }
        .modal.err .mico { background: rgba(214, 69, 69, 0.15); color: #d64545; }

        /* wizard */
        .wiz { background: var(--card-background-color); color: var(--primary-text-color);
               border-radius: 18px; padding: 20px; max-width: 420px; width: 100%; max-height: 92vh; overflow-y: auto;
               box-shadow: 0 18px 60px rgba(0,0,0,0.45); text-align: left; }
        .wiz h2 { margin: 0; font-size: 1rem; letter-spacing: 0.04em; display: flex; justify-content: space-between; align-items: center; }
        .steps { display: flex; gap: 5px; }
        .seg { display: flex; gap: 4px; }
        .seg button { font-family: inherit; font-size: 0.72rem; font-weight: 700; padding: 7px 10px;
                      border-radius: 9px; border: 1px solid var(--divider-color); background: none;
                      color: var(--secondary-text-color); cursor: pointer; white-space: nowrap; }
        .seg button.sel { background: var(--primary-color); border-color: var(--primary-color);
                          color: var(--text-primary-color, #fff); }
        .dot { width: 20px; height: 20px; border-radius: 50%; font-size: 0.7rem; font-weight: 700;
               display: flex; align-items: center; justify-content: center;
               background: var(--secondary-background-color); color: var(--secondary-text-color); }
        .dot.cur { background: var(--primary-color); color: var(--text-primary-color, #fff); }
        .dot.done { background: #2ea043; color: #fff; }
        .wiz h3 { margin: 12px 0; font-size: 1.15rem; }
        .ptiles { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; }
        .ptile { border: 1px solid var(--divider-color); border-radius: 12px; padding: 11px; cursor: pointer;
                 background: none; text-align: left; font-family: inherit; color: var(--primary-text-color); }
        .ptile .n { font-size: 0.86rem; font-weight: 600; }
        .ptile .d { font-size: 0.74rem; color: var(--secondary-text-color); margin-top: 2px; }
        .ptile .cold { display: inline-block; margin-top: 4px; border-radius: 100px; padding: 1px 7px;
                       font-size: 0.6rem; font-weight: 800; letter-spacing: 0.06em;
                       background: rgba(59, 130, 246, 0.15); color: #3b82f6; }
        .ptile.sel { border: 2px solid var(--primary-color); padding: 10px; }
        .ptile.span2 { grid-column: span 2; text-align: center; border-style: dashed; }
        .set { border: 1px solid var(--divider-color); border-radius: 12px; padding: 10px 12px;
               display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 9px; }
        .set .k { font-size: 0.82rem; font-weight: 600; }
        .set .h { font-size: 0.7rem; color: var(--secondary-text-color); }
        .stp { display: flex; align-items: center; gap: 8px; }
        .stp button { width: 32px; height: 32px; border-radius: 9px; border: 1px solid var(--divider-color);
                      background: none; color: var(--primary-text-color); font-size: 1rem; font-weight: 700; cursor: pointer; }
        .stp b { min-width: 58px; text-align: center; font-size: 1rem; font-variant-numeric: tabular-nums; }
        .tgl { width: 44px; height: 24px; border-radius: 100px; border: none; cursor: pointer; position: relative;
               background: var(--divider-color); transition: background 0.2s; flex: none; }
        .tgl::after { content: ""; position: absolute; top: 2px; left: 2px; width: 20px; height: 20px;
                      border-radius: 50%; background: #fff; transition: left 0.2s; }
        .tgl.on { background: var(--primary-color); }
        .tgl.on::after { left: 22px; }
        .opt { display: flex; align-items: center; gap: 10px; padding: 7px 0; font-size: 0.85rem; }
        .opt .tgl { margin-left: auto; }
        .tipbox { border-radius: 10px; padding: 9px 12px; font-size: 0.8rem; margin: 10px 0;
                  background: var(--secondary-background-color); color: var(--secondary-text-color); }
        .sum .row { font-size: 0.85rem; }
        .note { font-size: 0.74rem; color: var(--secondary-text-color); text-align: center; margin-top: 8px; }
      </style>
      <ha-card>
        <div class="hdr">
          <span class="name" id="c-title">Udírna</span>
          <span class="pill" id="c-pill">—</span>
        </div>
        <div id="c-idle" class="u" data-key="sensor:chamber_temperature">
          <div class="lbl" id="l-chamber">—</div>
          <div class="big"><span id="c-temp">–</span><small> °C</small></div>
        </div>
        <div id="c-active" class="hidden">
          <div class="chips" id="c-chips"></div>
          <div class="bars">
            <div class="bar-row u" data-key="sensor:chamber_temperature">
              <div class="top"><span id="l-ch2">—</span><b id="c-ch-val">–</b></div>
              <div class="track"><div class="fill" id="c-ch-fill"></div></div>
            </div>
            <div class="bar-row u" id="c-core-row" data-key="sensor:probe1">
              <div class="top"><span id="l-core">—</span><b id="c-core-val">–</b></div>
              <div class="track"><div class="fill amber" id="c-core-fill"></div></div>
            </div>
          </div>
          <div class="box hidden" id="c-dry"></div>
          <div class="box hidden" id="c-past"></div>
          <div class="box hidden" id="c-kindle"></div>
          <div class="box okb hidden" id="c-timerbox"></div>
          <div class="row" id="c-eta-row"><span id="l-eta">—</span><b id="c-eta">–</b></div>
        </div>
        <div class="rows" id="c-rows"></div>
        <div class="btns">
          <button class="btn" id="b-power">—</button>
          <button class="btn primary" id="b-wiz">—</button>
          <button class="btn warn hidden" id="b-end">—</button>
        </div>
      </ha-card>`;

      /* tap on a value opens the HA detail dialog (graph; slider for numbers) */
      this.shadowRoot.querySelector("ha-card").addEventListener("click", (ev) => {
        const el = ev.target && ev.target.closest ? ev.target.closest("[data-key]") : null;
        if (el) { this._ensureAudio(); this._moreInfo(el.dataset.key); }
      });

      this.shadowRoot.getElementById("b-power").addEventListener("click", () => {
        this._ensureAudio();
        const on = this._on("switch:power");
        this._call("switch", on ? "turn_off" : "turn_on", "switch:power");
      });
      this.shadowRoot.getElementById("b-wiz").addEventListener("click", () => {
        this._ensureAudio();
        this._openWizard();
      });
      this.shadowRoot.getElementById("b-end").addEventListener("click", () => {
        this._ensureAudio();
        this._call("switch", "turn_off", "switch:power");
        this._saveSession(null);
        this._etaSamples = [];
        this._update();
      });
    }

    /* ---------- dynamic update ---------- */

    _update() {
      if (!this.shadowRoot.getElementById("c-title")) return;
      const S = this.shadowRoot;
      const t = (k, ...a) => this._t(k, ...a);

      S.getElementById("c-title").textContent = this._config.title || t("title");
      S.getElementById("l-chamber").textContent = t("chamber");
      S.getElementById("l-ch2").textContent = t("chamber");
      S.getElementById("l-core").textContent = t("probe1");
      S.getElementById("l-eta").textContent = t("eta");

      const powerOn = this._on("switch:power");
      const s = this._session();

      // unit switched itself off while a session with auto-off ran
      if (this._prevPower === true && powerOn === false && s && s.coreTarget && !s.pastDone) {
        this._fireAlert("unitoff");
      }
      this._prevPower = powerOn;

      const pill = S.getElementById("c-pill");
      pill.textContent = powerOn
        ? (s && s.profileId ? `${t("smoking")} · ${this._pname(s.profileId).toUpperCase()}` : t("smoking"))
        : t("off");
      pill.classList.toggle("on", powerOn);

      const active = powerOn && !!s;
      S.getElementById("c-idle").classList.toggle("hidden", active);
      S.getElementById("c-active").classList.toggle("hidden", !active);
      S.getElementById("b-end").classList.toggle("hidden", !s);
      S.getElementById("b-power").textContent = powerOn ? t("turn_off") : t("turn_on");
      S.getElementById("b-wiz").textContent = t("wizard");
      S.getElementById("b-end").textContent = t("end");

      /* info rows (tap opens detail: sensors show a graph, numbers a slider) */
      const rows = [];
      const probe1 = this._num("sensor:probe1");
      const probe2 = this._num("sensor:probe2");
      const fan = this._num("sensor:fan");
      const chTarget = this._num("number:chamber_target");
      if (!active) {
        rows.push([t("probe1"), probe1 == null ? t("not_connected") : `${probe1.toLocaleString(this._hass.language)} °C`, "sensor:probe1"]);
        rows.push([t("probe2"), probe2 == null ? t("not_connected") : `${probe2.toLocaleString(this._hass.language)} °C`, "sensor:probe2"]);
      } else if (probe2 != null) {
        rows.push([t("probe2"), `${probe2.toLocaleString(this._hass.language)} °C`, "sensor:probe2"]);
      }
      rows.push([t("fan"), fan == null ? "—" : `${fan} %`, "number:fan"]);
      if (!active && chTarget != null) rows.push([`${t("chamber")} · ${t("target")}`, `${chTarget} °C`, "number:chamber_target"]);
      S.getElementById("c-rows").innerHTML = rows
        .map(([k, v, key]) => `<div class="row u" data-key="${key}"><span>${k}</span><b>${v}</b></div>`)
        .join("");

      this._sampleEta();
      this._updateDyn();
    }

    _updateDyn() {
      const S = this.shadowRoot;
      if (!S.getElementById("c-title")) return;
      const t = (k, ...a) => this._t(k, ...a);
      const s = this._session();
      const now = Date.now();

      const chamber = this._num("sensor:chamber_temperature");
      S.getElementById("c-temp").textContent =
        chamber == null ? "–" : chamber.toLocaleString(this._hass.language, { maximumFractionDigits: 1 });

      const active = this._on("switch:power") && !!s;
      if (!active) return;

      const chT = this._num("number:chamber_target");
      const probe1 = this._num("sensor:probe1");

      S.getElementById("c-ch-val").textContent =
        `${chamber ?? "–"} / ${chT ?? "–"} °C`;
      S.getElementById("c-ch-fill").style.width =
        chamber != null && chT ? Math.min(100, (chamber / chT) * 100) + "%" : "0";

      const coreRow = S.getElementById("c-core-row");
      if (s.coreTarget) {
        coreRow.classList.remove("hidden");
        S.getElementById("c-core-val").textContent =
          `${probe1 == null ? "–" : probe1} / ${s.coreTarget} °C`;
        S.getElementById("c-core-fill").style.width =
          probe1 != null ? Math.min(100, (probe1 / s.coreTarget) * 100) + "%" : "0";
      } else coreRow.classList.add("hidden");

      /* chips */
      const chips = [];
      if (this._on("binary_sensor:heating")) chips.push([t("heating"), "hot"]);
      if (this._on("switch:delta_t")) chips.push(["δT", ""]);
      const fan = this._num("sensor:fan");
      if (fan != null) chips.push([`${t("fan")} ${fan} %`, "u", "number:fan"]);
      S.getElementById("c-chips").innerHTML = chips
        .map(([c, cls, key]) => `<span class="chip ${cls}"${key ? ` data-key="${key}"` : ""}>${c}</span>`)
        .join("");

      /* drying box */
      const dryBox = S.getElementById("c-dry");
      if (s.dryUntil && s.dryUntil > now) {
        dryBox.classList.remove("hidden");
        dryBox.innerHTML = t("dry_box", Math.round(s.fullChamber * 0.7), fmtMin(s.dryUntil - now));
      } else dryBox.classList.add("hidden");

      /* pasteurization box */
      const past = S.getElementById("c-past");
      if (s.coreTarget) {
        const req = this._pastMinutes(s.coreTarget);
        past.classList.remove("hidden");
        if (!req) {
          past.innerHTML = `<b>${t("pasteur")}</b><br>${t("pasteur_none")}`;
          past.classList.remove("okb");
        } else if (s.pastDone) {
          past.innerHTML = `<b>${t("pasteur")}</b><br>${t("pasteur_done")}`;
          past.classList.add("okb");
        } else if (s.pastSince) {
          const left = req * 60000 - (now - s.pastSince);
          past.innerHTML = `<b>${t("pasteur")}</b><br>${t("pasteur_run", fmtMin(left))}`;
          past.classList.remove("okb");
        } else {
          past.innerHTML = `<b>${t("pasteur")}</b><br>${t("pasteur_wait", s.coreTarget, req)}`;
          past.classList.remove("okb");
        }
      } else past.classList.add("hidden");

      /* kindle box */
      const kin = S.getElementById("c-kindle");
      if (s.kindleUntil && s.kindleUntil > now) {
        kin.classList.remove("hidden");
        kin.innerHTML = t("kindling", fmtMin(s.kindleUntil - now));
      } else kin.classList.add("hidden");

      /* smoking timer box */
      const tb = S.getElementById("c-timerbox");
      if (s.timerEnd && !s.timerDone) {
        tb.classList.remove("hidden");
        tb.innerHTML = t("timer", fmtMin(s.timerEnd - now));
      } else if (s.timerMin && !s.timerEnd && s.dryUntil) {
        tb.classList.remove("hidden");
        tb.innerHTML = t("timer_wait", (s.timerMin / 60).toLocaleString(this._hass.language));
      } else tb.classList.add("hidden");

      /* ETA */
      const etaRow = S.getElementById("c-eta-row");
      if (s.coreTarget && !s.pastDone) {
        etaRow.classList.remove("hidden");
        const eta = this._eta();
        S.getElementById("c-eta").textContent = eta
          ? eta.toLocaleTimeString(this._hass.language, { hour: "2-digit", minute: "2-digit" })
          : t("eta_na");
      } else etaRow.classList.add("hidden");
    }

    /* ---------- wizard ---------- */

    _openWizard() {
      const def = PROFILES[2]; // pork pre-selected
      this._wiz = {
        step: 1, profile: def.id, chamber: def.chamber, core: def.core,
        fan: def.fan, deltaT: false, kindle: true, durH: def.durH,
        dry: false, dryMin: 45,
        // without a plugged-in probe the end of smoking is watched by a timer
        watch: this._num("sensor:probe1") != null ? "probe" : "timer",
        offAfter: true,
      };
      this._renderWizard();
    }
    _closeWizard() {
      this._wiz = null;
      const ov = this.shadowRoot.getElementById("wiz-ov");
      if (ov) ov.remove();
    }

    _renderWizard() {
      const old = this.shadowRoot.getElementById("wiz-ov");
      if (old) old.remove();
      if (!this._wiz) return;
      const w = this._wiz;
      const t = (k, ...a) => this._t(k, ...a);
      const prof = PROFILES.find((p) => p.id === w.profile);

      const dots = [1, 2, 3]
        .map((i) => `<span class="dot ${i === w.step ? "cur" : i < w.step ? "done" : ""}">${i}</span>`)
        .join("");

      let body = "";
      if (w.step === 1) {
        body = `
          <h3>${t("step1")}</h3>
          <div class="ptiles">
            ${PROFILES.map((p) => p.id === "custom"
              ? `<button class="ptile span2 ${w.profile === p.id ? "sel" : ""}" data-p="${p.id}"><span class="n">+ ${this._pname(p.id)}</span></button>`
              : `<button class="ptile ${w.profile === p.id ? "sel" : ""}" data-p="${p.id}">
                   <span class="n">${this._pname(p.id)}</span>
                   <div class="d">${p.range[0]}–${p.range[1]} °C · ${p.hours}</div>
                   ${p.cold ? `<span class="cold">${t("cold")}</span>` : ""}
                 </button>`).join("")}
          </div>`;
      } else if (w.step === 2) {
        const req = w.core ? this._pastMinutes(w.core) : null;
        const probeOk = this._num("sensor:probe1") != null;
        const lang = this._hass.language;
        const durationRow = `
          <div class="set">
            <div><div class="k">${t("duration")}</div><div class="h">${prof.cold ? t("dur_hint") : prof.hours}</div></div>
            <div class="stp"><button data-a="durH:-0.5">−</button><b>${w.durH.toLocaleString(lang)} h</b><button data-a="durH:0.5">+</button></div>
          </div>`;
        body = `
          <h3>${t("step2")} <small style="color:var(--secondary-text-color);font-weight:400">· ${this._pname(w.profile)}</small></h3>
          <div class="set">
            <div><div class="k">${t("chamber_t")}</div><div class="h">${prof.range[0]}–${prof.range[1]} °C</div></div>
            <div class="stp"><button data-a="chamber:-1">−</button><b>${w.chamber} °C</b><button data-a="chamber:1">+</button></div>
          </div>
          ${prof.cold ? durationRow : `
          <div class="set">
            <div><div class="k">${t("watch")}</div><div class="h">${probeOk ? "" : t("no_probe")}</div></div>
            <div class="seg">
              <button class="${w.watch === "probe" ? "sel" : ""}" data-a="watch:probe">${t("watch_probe")}</button>
              <button class="${w.watch === "timer" ? "sel" : ""}" data-a="watch:timer">${t("watch_timer")}</button>
            </div>
          </div>
          ${w.watch === "probe" ? `
          <div class="set">
            <div><div class="k">${t("core_t")}</div>
              <div class="h">${w.core ? (req ? t("pasteur_hint", w.core, req) : t("pasteur_none")) : "—"}</div></div>
            <div class="stp"><button data-a="core:-1">−</button><b>${w.core} °C</b><button data-a="core:1">+</button></div>
          </div>` : durationRow}`}
          <div class="set">
            <div><div class="k">${t("fan_t")}</div><div class="h">0–150 %</div></div>
            <div class="stp"><button data-a="fan:-5">−</button><b>${w.fan} %</b><button data-a="fan:5">+</button></div>
          </div>
          ${prof.cold ? "" : `
          ${w.watch === "probe" ? `
          <div class="set">
            <div><div class="k">${t("delta")}</div><div class="h">${t("delta_hint")}</div></div>
            <button class="tgl ${w.deltaT ? "on" : ""}" data-a="deltaT" aria-label="${t("delta")}"></button>
          </div>` : ""}
          <div class="set">
            <div><div class="k">${t("dry")}</div><div class="h">${t("dry_hint")}</div></div>
            <button class="tgl ${w.dry ? "on" : ""}" data-a="dry" aria-label="${t("dry")}"></button>
          </div>
          ${w.dry ? `
          <div class="set">
            <div><div class="k">${t("dry_row")}</div><div class="h">30–60 min</div></div>
            <div class="stp"><button data-a="dryMin:-15">−</button><b>${w.dryMin} min</b><button data-a="dryMin:15">+</button></div>
          </div>` : ""}`}
          <div class="tipbox">${t("tip", prof.hours)}</div>`;
      } else {
        const timerMode = prof.cold || w.watch === "timer";
        const req = !timerMode && w.core ? this._pastMinutes(w.core) : null;
        const lang = this._hass.language;
        body = `
          <h3>${t("step3")}</h3>
          <div class="sum">
            <div class="row"><span>${t("profile")}</span><b>${this._pname(w.profile)}</b></div>
            <div class="row"><span>${t("chamber_t")}</span><b>${w.chamber} °C</b></div>
            ${timerMode
              ? `<div class="row"><span>${t("duration")}</span><b>${w.durH.toLocaleString(lang)} h</b></div>`
              : `<div class="row"><span>${t("core_t")}</span><b>${w.core} °C${req ? ` + ${req} min` : ""}</b></div>`}
            ${!prof.cold && w.dry ? `<div class="row"><span>${t("dry_row")}</span><b>${w.dryMin} min · ${Math.round(w.chamber * 0.7)} °C</b></div>` : ""}
            <div class="row"><span>${t("fan_t")}</span><b>${w.fan} %</b></div>
            <div class="row"><span>${t("auto_off")}</span><b>${timerMode ? (w.offAfter ? t("yes") : t("no")) : t("yes")}</b></div>
          </div>
          <div class="opt"><span>${t("kindle")}</span><button class="tgl ${w.kindle ? "on" : ""}" data-a="kindle" aria-label="${t("kindle")}"></button></div>
          ${timerMode ? `<div class="opt"><span>${t("off_after")}</span><button class="tgl ${w.offAfter ? "on" : ""}" data-a="offAfter" aria-label="${t("off_after")}"></button></div>` : ""}
          <div class="opt"><span>${t("sound")} / ${t("voice")}</span>
            <button class="btn link" data-a="test" style="margin-left:auto;flex:none">${t("test")}</button></div>
          <div class="note">${t("start_note")}${timerMode ? " " + t("timer_note") : ""}</div>`;
      }

      const nav = w.step === 3
        ? `<button class="btn" data-a="back">${t("back")}</button>
           <button class="btn primary" data-a="start">${t("start")}</button>`
        : `<button class="btn" data-a="${w.step === 1 ? "cancel" : "back"}">${w.step === 1 ? t("cancel") : t("back")}</button>
           <button class="btn primary" data-a="next">${t("next")}</button>`;

      const div = document.createElement("div");
      div.id = "wiz-ov";
      div.className = "ovl";
      div.innerHTML = `
        <div class="wiz">
          <h2>${t("wizard").toUpperCase()}<span class="steps">${dots}</span></h2>
          ${body}
          <div class="btns">${nav}</div>
        </div>`;

      div.addEventListener("click", (ev) => {
        const el = ev.target.closest("[data-p],[data-a]");
        if (!el) return;
        if (el.dataset.p) {
          const p = PROFILES.find((x) => x.id === el.dataset.p);
          Object.assign(w, { profile: p.id, chamber: p.chamber, core: p.core, fan: p.fan, durH: p.durH || 4, deltaT: false });
          this._renderWizard();
          return;
        }
        const [act, argS] = el.dataset.a.split(":");
        const arg = Number(argS);
        const prof2 = PROFILES.find((x) => x.id === w.profile);
        if (act === "cancel") return this._closeWizard();
        if (act === "back") { w.step -= 1; return this._renderWizard(); }
        if (act === "next") { w.step += 1; return this._renderWizard(); }
        if (act === "watch") { w.watch = argS; this._renderWizard(); return; }
        if (act === "chamber") w.chamber = Math.min(145, Math.max(15, w.chamber + arg));
        if (act === "core") w.core = Math.min(95, Math.max(45, (w.core ?? 63) + arg));
        if (act === "fan") w.fan = Math.min(150, Math.max(0, w.fan + arg));
        if (act === "durH") w.durH = Math.min(24, Math.max(0.5, w.durH + arg));
        if (act === "dryMin") w.dryMin = Math.min(60, Math.max(30, w.dryMin + arg));
        if (act === "deltaT") w.deltaT = !w.deltaT;
        if (act === "dry") w.dry = !w.dry;
        if (act === "kindle") w.kindle = !w.kindle;
        if (act === "offAfter") w.offAfter = !w.offAfter;
        if (act === "test") { this._ensureAudio(); this._gong(); setTimeout(() => this._speak(this._t("v_done")), 1400); return; }
        if (act === "start") return this._startSmoking();
        this._renderWizard();
      });

      this.shadowRoot.appendChild(div);
    }

    async _startSmoking() {
      const w = this._wiz;
      const prof = PROFILES.find((p) => p.id === w.profile);
      const dry = !prof.cold && w.dry;
      // cold profiles, and warm smoking without a plugged-in core probe,
      // are watched by a timer instead of the core temperature
      const timerMode = prof.cold || w.watch === "timer";
      this._ensureAudio();

      const session = {
        profileId: w.profile,
        startedAt: Date.now(),
        coreTarget: timerMode ? null : w.core,
        pastSince: null, pastDone: false,
        kindleUntil: !dry && w.kindle ? Date.now() + 10 * 60000 : null,
        fanAfter: w.fan,
        timerMin: timerMode ? w.durH * 60 : null,
        timerEnd: timerMode && !dry ? Date.now() + w.durH * 3600000 : null,
        timerDone: false,
        offAfter: timerMode ? w.offAfter : false,
        // drying phase: 70 % of the chamber target, no smoke, door ajar
        dryUntil: dry ? Date.now() + w.dryMin * 60000 : null,
        fullChamber: w.chamber,
        dryKindle: dry ? w.kindle : false,
        deltaTAfter: dry && !timerMode ? w.deltaT : false,
      };

      try {
        await this._call("number", "set_value", "number:chamber_target", {
          value: dry ? Math.max(15, Math.round(w.chamber * 0.7)) : w.chamber,
        });
        if (!timerMode) {
          await this._call("number", "set_value", "number:probe1_target", { value: w.core });
          await this._call("switch", "turn_on", "switch:probe1_target_enabled");
          await this._call("switch", !dry && w.deltaT ? "turn_on" : "turn_off", "switch:delta_t");
        } else {
          await this._call("switch", "turn_off", "switch:probe1_target_enabled");
          await this._call("switch", "turn_off", "switch:delta_t");
        }
        await this._call("number", "set_value", "number:fan", {
          value: dry ? 0 : w.kindle ? 100 : w.fan,
        });
        await this._call("switch", "turn_on", "switch:power");
      } catch (e) {
        console.warn("kaiser-smokehouse-card: start failed", e);
      }

      this._etaSamples = [];
      this._saveSession(session);
      this._closeWizard();
      this._update();
      if (dry) this._fireAlert("dry_start");
    }
  }

  /* ---------- editor ---------- */

  class KaiserSmokehouseCardEditor extends HTMLElement {
    setConfig(config) { this._config = { ...config }; this._renderForm(); }
    set hass(hass) { this._hass = hass; this._renderForm(); }
    _renderForm() {
      if (!this._hass || !this._config) return;
      if (!this._form) {
        this._form = document.createElement("ha-form");
        this._form.computeLabel = (s) =>
          ({ device: "Smokehouse device", title: "Title (optional)", sounds: "Chime on finish", voice: "Voice announcement" }[s.name] || s.name);
        this._form.addEventListener("value-changed", (ev) => {
          this._config = ev.detail.value;
          this.dispatchEvent(new CustomEvent("config-changed", {
            detail: { config: this._config }, bubbles: true, composed: true,
          }));
        });
        this.appendChild(this._form);
      }
      this._form.hass = this._hass;
      this._form.data = this._config;
      this._form.schema = [
        { name: "device", required: true, selector: { device: { integration: "kaiser_smokehouse" } } },
        { name: "title", selector: { text: {} } },
        { name: "sounds", selector: { boolean: {} } },
        { name: "voice", selector: { boolean: {} } },
      ];
    }
  }

  customElements.define("kaiser-smokehouse-card", KaiserSmokehouseCard);
  customElements.define("kaiser-smokehouse-card-editor", KaiserSmokehouseCardEditor);

  window.customCards = window.customCards || [];
  window.customCards.push({
    type: "kaiser-smokehouse-card",
    name: "Kaiser Smokehouse Card",
    description: "Live state, guided smoking wizard, pasteurization watchdog and alerts.",
    preview: false,
  });

  console.info(
    `%c KAISER-SMOKEHOUSE-CARD %c v${CARD_VERSION} `,
    "background:#c96a10;color:#fff;font-weight:700", "background:#222;color:#c96a10"
  );
})();
