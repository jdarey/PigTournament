// PIG TOURNAMENT — treści, panel edycji i animacje
(function () {
  "use strict";

  var STORAGE_KEY = "bigpig.data.v2";
  var MAP_POOL = ["Mirage", "Inferno", "Ancient", "Nuke", "Dust2", "Anubis", "Train"];

  /* ================= DANE DOMYŚLNE ================= */
  var DEFAULT_DATA = {
    badge: "Turniej Counter-Strike 2 · 16 stycznia 2027",
    lead: "PIG TOURNAMENT to jednodniowy turniej Counter-Strike 2 dla 8 drużyn. Gramy online, a zgłoszenia i cała komunikacja są na naszym Discordzie. Zbierz pięciu graczy, wejdź do drabinki i powalcz o tytuł.",
    hero: {
      primary: "Zgłoś drużynę", primaryHref: "#zapisy",
      secondary: "Zobacz harmonogram", secondaryHref: "#harmonogram"
    },
    sections: {
      schedule: { label: "Plan dnia", title: "Harmonogram", desc: "Cały turniej gramy jednego dnia — w sobotę 16 stycznia 2027. Odprawa, ćwierćfinały, półfinały i finał. Terminy meczów ustalacie na Discordzie." },
      format: { label: "Zasady gry", title: "Format rozgrywek", desc: "Osiem drużyn i drabinka pucharowa: ćwierćfinały, półfinały i finał. Ćwierćfinały gramy do jednej wygranej mapy (BO1), półfinały i finał do dwóch (BO3). Przed każdym meczem veto map." },
      teams: { label: "Lista startowa", title: "Drużyny", desc: "W turnieju zagra 8 drużyn. Zgłoszenia z kanału #zapisy trafiają na listę po kolei — kto pierwszy, ten lepszy." },
      prizes: { label: "Bez nagród", title: "Nagrody", desc: "W PIG TOURNAMENT nie ma nagród. Nie ma pucharu, medali ani wpisowego. Gramy dla dobrej zabawy i tytułu." },
      hall: { label: "Hall of Fame", title: "Historia zwycięzców", desc: "Każda edycja zostawia po sobie mistrza. Zapisujemy tu zwycięzców, składy i MVP — historia PIG TOURNAMENT rośnie z roku na rok." },
      faq: { label: "Pytania", title: "Częste pytania", desc: "Najważniejsze pytania o zapisy, wpisowe i przebieg turnieju. Więcej znajdziesz na Discordzie na kanale #regulamin." },
      signup: { label: "Zapisy", title: "Zbierz skład i wejdź do gry" }
    },
    notes: {
      schedule: "Plan dnia znajdziesz też na kanale #ogłoszenia na Discordzie.",
      maps: "W puli jest 7 map: Mirage, Inferno, Ancient, Nuke, Dust2, Anubis i Train. Veto odbywa się przed każdym meczem.",
      teams: "Lista startowa ma 8 miejsc. Zgłoszenia przyjmujemy na kanale #zapisy.",
      bracket: "Drabinka powstaje po zamknięciu zapisów. Wyniki i zmiany śledź na kanale #drabinka."
    },
    facts: { date: "16 stycznia 2027", start: "18:00", format: "5 vs 5", places: "8 drużyn" },
    info: [
      { title: "Counter-Strike 2", text: "Mecze 5 na 5 na serwerach turniejowych. Gramy online, w jednym dniu — bez dojazdów i spiny." },
      { title: "Drużyny", text: "8 drużyn po 5 graczy. Możesz zgłosić jednego rezerwowego, jeśli nagła sprawa wyłączy kogoś ze składu." },
      { title: "Wstęp wolny", text: "Udział jest darmowy. Liczy się dobra gra, kultura i chęć do zabawy." },
      { title: "Stream i Discord", text: "Zgłoszenia i komunikacja są na Discordzie, a finał komentujemy na żywo na Twitchu i YouTube." }
    ],
    schedule: [
      { time: "17:30", title: "Odprawa kapitanów", text: "Wpadnij na kanał głosowy Turniej VC. Potwierdzamy składy i losujemy pary ćwierćfinałów.", tag: "Przed grą" },
      { time: "18:00", title: "Ćwierćfinały", text: "Cztery mecze do jednej wygranej mapy (BO1). Godzinę meczu ustalacie na kanale #umawianie-terminów.", tag: "BO1" },
      { time: "19:30", title: "Półfinały", text: "Zwycięzcy ćwierćfinałów grają do dwóch wygranych map (BO3).", tag: "BO3" },
      { time: "21:00", title: "Finał", text: "Mecz o tytuł. Nagród nie ma, gramy dla zabawy. Finał komentujemy na żywo na streamie.", tag: "Finał" }
    ],
    format: [
      { title: "Ćwierćfinały", text: "Osiem drużyn, cztery mecze. Wygrywasz mapę — idziesz do półfinału. Przegrywasz — kończysz przygodę z turniejem.", bo: "BO1" },
      { title: "Półfinały", text: "Zwycięzcy ćwierćfinałów grają o miejsce w finale. Mecz do dwóch wygranych map.", bo: "BO3" },
      { title: "Finał", text: "Jeden mecz, jedno trofeum i tytuł PIG TOURNAMENT. Do dwóch wygranych map, na żywo ze streamem.", bo: "BO3" }
    ],
    maps: MAP_POOL.slice(),
    teams: [
      { name: "Wolne miejsce", tag: "Nazwa drużyny" }, { name: "Wolne miejsce", tag: "Nazwa drużyny" },
      { name: "Wolne miejsce", tag: "Nazwa drużyny" }, { name: "Wolne miejsce", tag: "Nazwa drużyny" },
      { name: "Wolne miejsce", tag: "Nazwa drużyny" }, { name: "Wolne miejsce", tag: "Nazwa drużyny" },
      { name: "Wolne miejsce", tag: "Nazwa drużyny" }, { name: "Wolne miejsce", tag: "Nazwa drużyny" }
    ],
    bracket: [
      { label: "Ćwierćfinały", matches: [
        { a: "Drużyna", b: "Drużyna", sa: "—", sb: "—" },
        { a: "Drużyna", b: "Drużyna", sa: "—", sb: "—" },
        { a: "Drużyna", b: "Drużyna", sa: "—", sb: "—" },
        { a: "Drużyna", b: "Drużyna", sa: "—", sb: "—" }
      ] },
      { label: "Półfinały", matches: [
        { a: "Zwycięzca", b: "Zwycięzca", sa: "—", sb: "—" },
        { a: "Zwycięzca", b: "Zwycięzca", sa: "—", sb: "—" }
      ] },
      { label: "Finał", matches: [
        { a: "Zwycięzca", b: "Zwycięzca", sa: "—", sb: "—" }
      ] }
    ],
    prizes: ["Nic nie ma do wygrania — tylko tytuł i dobra zabawa", "Nic do wygrania — liczy się dobra gra", "Nic do wygrania — liczy się dobra zabawa"],
    hall: [
      { edition: "Edycja 01", date: "16 stycznia 2027", team: "", players: "", mvp: "" }
    ],
    faq: [
      { q: "Jak zgłosić drużynę do turnieju?", a: "Wejdź na nasz Discord (discord.gg/DtMWKqE5pa) i napisz zgłoszenie na kanale #zapisy. Podaj nazwę drużyny, tag i pięciu graczy. Miejsca są 8 — decyduje kolejność zgłoszeń." },
      { q: "Ile wynosi wpisowe?", a: "0 zł. Udział w turnieju jest darmowy." },
      { q: "Kto może wziąć udział?", a: "Każdy, kto ma gotowy skład pięciu graczy. Jedna osoba może grać tylko w jednej drużynie." },
      { q: "Jak przekazać wynik meczu?", a: "Kapitan zwycięskiej drużyny wrzuca zrzut ekranu z wynikiem na kanał #drabinka. Termin meczu ustalacie na #umawianie-terminów." }
    ],
    signup: {
      url: "https://discord.gg/DtMWKqE5pa", label: "Otwórz Discord", note: "Zgłoszenie wklejasz na kanale #zapisy. Nie masz serwera? Dołącz: discord.gg/DtMWKqE5pa",
      lead: "Zgłoszenia przyjmujemy na naszym Discordzie. Wypełnij formularz, skopiuj gotową wiadomość i wklej ją na kanale #zapisy.",
      foot: "Gramy wesoło, ale fair. Szacunek dla rywali obowiązuje od pierwszej rundy."
    },
    live: {
      twitch: "https://www.twitch.tv/pig_tournament",
      youtube: "https://www.youtube.com/@PIGTOURNAMENT"
    },
    contact: "Discord: PIG Tournament CS2 — discord.gg/DtMWKqE5pa"
  };

  var FALLBACK = {
    "facts.date": "do uzupełnienia",
    "facts.start": "godzina",
    "facts.places": "liczba drużyn",
    "info.2.title": "Do uzupełnienia",
    "info.3.title": "Do uzupełnienia",
    "prizes.0": "nic do wygrania",
    "prizes.1": "nic do wygrania",
    "prizes.2": "nic do wygrania",
    "contact": "do uzupełnienia"
  };

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function getPath(obj, path) {
    return path.split(".").reduce(function (acc, key) { return acc == null ? acc : acc[key]; }, obj);
  }
  function setPath(obj, path, value) {
    var parts = path.split(".");
    var cur = obj;
    for (var i = 0; i < parts.length - 1; i++) {
      var key = /^\d+$/.test(parts[i]) ? Number(parts[i]) : parts[i];
      if (cur[key] == null) cur[key] = /^\d+$/.test(parts[i + 1]) ? [] : {};
      cur = cur[key];
    }
    var last = parts[parts.length - 1];
    cur[/^\d+$/.test(last) ? Number(last) : last] = value;
  }

  function formatDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
    var parts = value.split("-");
    try {
      return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
        .toLocaleDateString("pl-PL", { day: "numeric", month: "long", year: "numeric" });
    } catch (e) { return value; }
  }

  function isPlaceholderName(name) {
    return !name || /^(Drużyna|Zwycięzca|nazwa drużyny|Wolne miejsce)$/i.test(String(name).trim());
  }

  var data = load();

  function normalizeData(merged) {
    if (!Array.isArray(merged.info) || !merged.info[3]) return merged;
    if (!merged.info[3].title || /do uzupełnienia/i.test(merged.info[3].title)) merged.info[3].title = "Twitch i YouTube";
    if (!merged.info[3].text || /link do streama/i.test(merged.info[3].text)) merged.info[3].text = "Dwie transmisje na żywo w dniu turnieju.";
    return merged;
  }

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(DEFAULT_DATA);
      return normalizeData(merge(clone(DEFAULT_DATA), JSON.parse(raw)));
    } catch (e) {
      return clone(DEFAULT_DATA);
    }
  }

  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) { /* brak miejsca */ }
    saveCloud();
  }

  /* ================= CHMURA (SUPABASE) ================= */
  // Adres i klucz są w pliku supabase-config.js. Bez nich strona działa jak dawniej,
  // czyli zapisuje tylko w tej przeglądarce.
  var cloudCfg = window.SUPABASE_CONFIG || {};
  var cloudUrl = String(cloudCfg.url || "").replace(/\/+$/, "");
  var cloudKey = String(cloudCfg.anonKey || "");
  var cloudTable = cloudCfg.table || "site_content";
  var cloudRow = cloudCfg.row || "main";
  var cloudReady = !!(cloudUrl && cloudKey);
  var cloudBusy = false;
  var cloudDirty = false;

  /* ---------- logowanie (Supabase Auth) ---------- */
  var AUTH_KEY = "bigpig.auth";
  var auth = readAuth();

  function readAuth() {
    try {
      var raw = localStorage.getItem(AUTH_KEY);
      if (!raw) return null;
      var saved = JSON.parse(raw);
      return saved && saved.access ? saved : null;
    } catch (e) { return null; }
  }

  function writeAuth(value) {
    auth = value;
    try {
      if (value) localStorage.setItem(AUTH_KEY, JSON.stringify(value));
      else localStorage.removeItem(AUTH_KEY);
    } catch (e) { /* brak miejsca */ }
  }

  function authToken() { return auth && auth.access ? auth.access : cloudKey; }

  function cloudHeaders(extra, asAnon) {
    var h = { apikey: cloudKey, Authorization: "Bearer " + (asAnon ? cloudKey : authToken()) };
    if (extra) Object.keys(extra).forEach(function (k) { h[k] = extra[k]; });
    return h;
  }

  function authStore(json) {
    writeAuth({
      access: json.access_token,
      refresh: json.refresh_token,
      exp: Date.now() + (Number(json.expires_in) || 3600) * 1000
    });
  }

  // Krótki login bez @ zamienia się na e-mail z supabase-config.js (pole loginDomain).
  function emailFromLogin(value) {
    var v = String(value || "").trim();
    if (!v || v.indexOf("@") > -1) return v;
    var domain = String(cloudCfg.loginDomain || "");
    return domain ? v.toLowerCase() + "@" + domain : v;
  }

  function loginMessage(json, status) {
    var msg = (json && (json.error_description || json.msg || json.message)) || "";
    if (/invalid login credentials/i.test(msg)) return "Zły e-mail lub hasło.";
    if (/email not confirmed/i.test(msg)) return "Najpierw potwierdź e-mail w Supabase.";
    if (status === 429) return "Za dużo prób logowania. Poczekaj chwilę.";
    return msg || "Nie udało się zalogować.";
  }

  function signIn(email, password) {
    if (!cloudReady) return Promise.reject(new Error("Uzupełnij adres i klucz w supabase-config.js."));
    return fetch(cloudUrl + "/auth/v1/token?grant_type=password", {
      method: "POST",
      headers: { apikey: cloudKey, "Content-Type": "application/json" },
      body: JSON.stringify({ email: email, password: password })
    }).then(function (res) {
      return res.json().then(function (json) {
        if (!res.ok) throw new Error(loginMessage(json, res.status));
        authStore(json);
        return true;
      });
    });
  }

  function signOut() {
    var token = auth && auth.access;
    writeAuth(null);
    if (!cloudReady || !token) return;
    fetch(cloudUrl + "/auth/v1/logout", {
      method: "POST",
      headers: { apikey: cloudKey, Authorization: "Bearer " + token }
    }).catch(function () { /* sesja i tak wyczyszczona */ });
  }

  function refreshSession() {
    if (!auth || !auth.refresh) return Promise.resolve(false);
    return fetch(cloudUrl + "/auth/v1/token?grant_type=refresh_token", {
      method: "POST",
      headers: { apikey: cloudKey, "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: auth.refresh })
    }).then(function (res) {
      if (!res.ok) throw new Error("refresh");
      return res.json();
    }).then(function (json) { authStore(json); return true; })
      .catch(function () { writeAuth(null); return false; });
  }

  function ensureSession() {
    if (!auth) return Promise.resolve(false);
    if (auth.exp && auth.exp > Date.now() + 60000) return Promise.resolve(true);
    return refreshSession();
  }

  function setCloudStatus(text) {
    if (!statusEl || !cloudReady) return;
    statusEl.lastChild.textContent = text;
  }

  function saveCloud() {
    if (!cloudReady) return;
    if (!auth) { setCloudStatus("Zaloguj się, aby zapisywać w chmurze"); return; }
    if (cloudBusy) { cloudDirty = true; return; }
    cloudBusy = true;
    cloudDirty = false;
    fetch(cloudUrl + "/rest/v1/" + cloudTable + "?on_conflict=id", {
      method: "POST",
      headers: cloudHeaders({ "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" }),
      body: JSON.stringify([{ id: cloudRow, data: data }])
    }).then(function (res) {
      cloudBusy = false;
      if (res.status === 401) throw new Error("auth");
      if (res.status === 403) throw new Error("forbidden");
      if (!res.ok) throw new Error("HTTP " + res.status);
      setCloudStatus("Zapisano w chmurze");
      if (cloudDirty) saveCloud();
    }).catch(function (err) {
      cloudBusy = false;
      var code = err && err.message;
      if (code === "auth") {
        refreshSession().then(function (ok) {
          if (ok) { cloudDirty = true; saveCloud(); return; }
          syncLock();
          setCloudStatus("Sesja wygasła — zaloguj się ponownie");
        });
        return;
      }
      if (code === "forbidden") { setCloudStatus("Brak uprawnień do zapisu"); return; }
      setCloudStatus("Chmura nie odpowiada — zapis lokalny");
    });
  }

  function loadCloud() {
    if (!cloudReady) return;
    fetch(cloudUrl + "/rest/v1/" + cloudTable + "?id=eq." + encodeURIComponent(cloudRow) + "&select=data", {
      headers: cloudHeaders(null, true), cache: "no-store"
    }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    }).then(function (rows) {
      if (!rows || !rows.length || !rows[0] || !rows[0].data) { saveCloud(); return; }
      data = normalizeData(merge(clone(DEFAULT_DATA), rows[0].data));
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) { /* brak miejsca */ }
      applyAll();
      if (auth && admin && !admin.hidden) buildPanel();
      setCloudStatus("Wczytano z chmury");
    }).catch(function () {
      setCloudStatus("Chmura nie odpowiada — dane lokalne");
    });
  }

  function merge(base, extra) {
    if (Array.isArray(base)) return Array.isArray(extra) ? extra : base;
    if (base && typeof base === "object") {
      if (!extra || typeof extra !== "object") return base;
      Object.keys(base).forEach(function (k) { base[k] = merge(base[k], extra[k]); });
      return base;
    }
    return extra === undefined ? base : extra;
  }

  /* ================= RENDER STRONY ================= */
  function renderTexts() {
    document.querySelectorAll("[data-edit]").forEach(function (el) {
      var key = el.getAttribute("data-edit");
      var value = getPath(data, key);
      if (key === "facts.date") value = formatDate(value);
      if (!value && /^schedule\.\d+\.time$/.test(key)) value = "--:--";
      if ((value === undefined || value === null || value === "") && FALLBACK[key]) value = FALLBACK[key];
      if (value === undefined || value === null) return;
      el.textContent = value;
    });

    document.querySelectorAll("[data-edit-href]").forEach(function (el) {
      var href = getPath(data, el.getAttribute("data-edit-href"));
      if (href) el.setAttribute("href", href);
    });

    var link = document.getElementById("signup-link");
    if (link) {
      var url = data.signup.url || "#";
      link.setAttribute("href", url);
      if (/^https?:/i.test(url)) {
        link.removeAttribute("aria-disabled");
        link.setAttribute("target", "_blank");
        link.setAttribute("rel", "noopener");
      } else {
        link.setAttribute("aria-disabled", "true");
        link.removeAttribute("target");
        link.removeAttribute("rel");
      }
    }
  }

  var MAP_FILES = { mirage: 1, inferno: 1, ancient: 1, nuke: 1, dust2: 1, anubis: 1, train: 1 };

  function renderMaps() {
    var list = document.getElementById("maps");
    if (!list) return;
    list.innerHTML = "";
    (data.maps || []).forEach(function (name) {
      var li = document.createElement("li");
      var slug = String(name).toLowerCase().replace(/[^a-z0-9]/g, "");
      if (MAP_FILES[slug]) {
        var img = document.createElement("img");
        img.className = "map-ico";
        img.src = "assets/maps/de_" + slug + ".png";
        img.alt = "";
        img.width = 22;
        img.height = 22;
        img.loading = "lazy";
        li.appendChild(img);
      } else {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("class", "ico");
        svg.setAttribute("aria-hidden", "true");
        var use = document.createElementNS("http://www.w3.org/2000/svg", "use");
        use.setAttribute("href", "#i-map");
        svg.appendChild(use);
        li.appendChild(svg);
      }
      li.appendChild(document.createTextNode(name));
      list.appendChild(li);
    });
    if (!data.maps || !data.maps.length) {
      var empty = document.createElement("li");
      empty.className = "todo";
      empty.textContent = "Pula map do uzupełnienia";
      list.appendChild(empty);
    }
  }


  function renderTeams() {
    var box = document.getElementById("teams");
    if (!box) return;
    box.innerHTML = "";
    (data.teams || []).forEach(function (team, i) {
      var row = document.createElement("div");
      row.className = "team";
      var num = document.createElement("span");
      num.className = "team-slot";
      num.textContent = String(i + 1).padStart(2, "0");
      var inner = document.createElement("div");
      var name = document.createElement("b");
      name.textContent = team.name || "Wolne miejsce";
      var tag = document.createElement("small");
      tag.textContent = team.tag || "";
      inner.appendChild(name);
      inner.appendChild(tag);
      row.appendChild(num);
      row.appendChild(inner);
      box.appendChild(row);
    });
  }

  function renderHall() {
    var box = document.getElementById("hall");
    if (!box) return;
    box.innerHTML = "";
    (data.hall || []).forEach(function (item, i) {
      var row = document.createElement("article");
      row.className = "hall-item" + (i === 0 ? " hall-item--latest" : "");

      var meta = document.createElement("div");
      meta.className = "hall-meta";
      var edition = document.createElement("span");
      edition.className = "hall-edition";
      edition.textContent = item.edition || "Edycja";
      var date = document.createElement("span");
      date.className = "hall-date";
      date.textContent = item.date || "data do uzupełnienia";
      meta.appendChild(edition);
      meta.appendChild(date);

      var team = document.createElement("h3");
      team.textContent = item.team || "nazwa drużyny";
      if (isPlaceholderName(item.team)) team.className = "todo";

      var players = document.createElement("p");
      players.className = "hall-players";
      players.textContent = item.players || "skład do uzupełnienia";

      var mvp = document.createElement("span");
      mvp.className = "hall-mvp";
      mvp.textContent = item.mvp ? "MVP: " + item.mvp : "MVP do uzupełnienia";

      row.appendChild(meta);
      row.appendChild(team);
      row.appendChild(players);
      row.appendChild(mvp);
      box.appendChild(row);
    });
  }

  function renderFaq() {
    var box = document.getElementById("faq-list");
    if (!box) return;
    box.innerHTML = "";
    (data.faq || []).forEach(function (item) {
      var details = document.createElement("details");
      details.className = "faq-item";
      var summary = document.createElement("summary");
      var q = document.createElement("span");
      q.textContent = item.q;
      var icon = document.createElement("i");
      icon.className = "faq-icon";
      icon.setAttribute("aria-hidden", "true");
      summary.appendChild(q);
      summary.appendChild(icon);
      var answer = document.createElement("p");
      answer.className = "faq-answer";
      answer.textContent = item.a || "Odpowiedź do uzupełnienia.";
      details.appendChild(summary);
      details.appendChild(answer);
      box.appendChild(details);
    });
  }

  function markFilledValues() {
    document.querySelectorAll("[data-edit]").forEach(function (el) {
      var value = String(el.textContent || "").trim();
      var empty = !value || /^(do uzupełnienia|godzina|liczba drużyn|--:--)$/i.test(value);
      if (el.tagName !== "H1") el.classList.toggle("todo", empty);
    });
  }

  function applyAll() {
    renderTexts();
    renderMaps();
    renderTeams();
    renderHall();
    renderFaq();
    markFilledValues();
    refreshLive();
  }

  /* ================= PANEL EDYCJI ================= */
  var admin = document.getElementById("admin");
  var backdrop = document.getElementById("admin-backdrop");
  var adminBody = document.getElementById("admin-body");
  var tabsNav = document.getElementById("admin-tabs");
  var statusEl = document.getElementById("admin-status");
  var loginForm = document.getElementById("admin-login");
  var loginEmail = document.getElementById("al-email");
  var loginPass = document.getElementById("al-pass");
  var loginError = document.getElementById("al-error");
  var loginBtn = document.getElementById("al-submit");
  var lastFocus = null;
  var activeTab = "start";

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function field(labelText, key, type) {
    var wrap = el("label", "af");
    var span = el("span", "af-label", labelText);
    wrap.appendChild(span);
    var input = type === "area" ? el("textarea") : el("input");
    if (type !== "area") input.type = type === "date" ? "date" : type === "time" ? "time" : type === "url" ? "url" : "text";
    input.setAttribute("data-key", key);
    var value = getPath(data, key);
    if (type === "date") input.value = /^\d{4}-\d{2}-\d{2}$/.test(value || "") ? value : "";
    else input.value = value == null ? "" : value;
    if (type === "area") input.rows = 3;
    wrap.appendChild(input);
    return wrap;
  }

  function wide(node) { node.classList.add("af--wide"); return node; }

  function groupHead(title, desc) {
    var frag = document.createDocumentFragment();
    frag.appendChild(el("h3", "admin-group", title));
    if (desc) frag.appendChild(el("p", "admin-desc", desc));
    return frag;
  }

  function tab(id) {
    var sec = el("section", "admin-tab-panel");
    sec.setAttribute("data-tab", id);
    return sec;
  }

  function toolButton(label, onClick) {
    var b = el("button", "admin-tool", label);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  }

  function repeatList(listKey, fieldsFn, factory, addLabel) {
    var frag = document.createDocumentFragment();
    (data[listKey] || []).forEach(function (item, i) {
      var box = el("div", "af-box");
      fieldsFn(box, i);
      var remove = el("button", "af-remove", "Usuń");
      remove.type = "button";
      remove.addEventListener("click", function () {
        data[listKey].splice(i, 1);
        structChange();
      });
      box.appendChild(remove);
      frag.appendChild(box);
    });
    frag.appendChild(toolButton(addLabel || "+ Dodaj", function () {
      data[listKey].push(factory());
      structChange();
    }));
    return frag;
  }

  function buildStart(sec) {
    sec.appendChild(groupHead("Start", "To, co widać na samej górze strony."));
    var g = el("div", "af-grid");
    g.appendChild(field("Etykieta nad logo", "badge", "text"));
    g.appendChild(field("Format", "facts.format", "text"));
    g.appendChild(field("Data turnieju", "facts.date", "date"));
    g.appendChild(field("Godzina startu", "facts.start", "time"));
    g.appendChild(field("Liczba miejsc", "facts.places", "text"));
    g.appendChild(wide(field("Krótki opis", "lead", "area")));
    sec.appendChild(g);

    sec.appendChild(groupHead("Przyciski na starcie", "Tekst i link obu przycisków pod opisem."));
    var h = el("div", "af-grid");
    h.appendChild(field("Główny przycisk — tekst", "hero.primary", "text"));
    h.appendChild(field("Główny przycisk — link", "hero.primaryHref", "text"));
    h.appendChild(field("Drugi przycisk — tekst", "hero.secondary", "text"));
    h.appendChild(field("Drugi przycisk — link", "hero.secondaryHref", "text"));
    sec.appendChild(h);
  }

  function buildInfo(sec) {
    sec.appendChild(groupHead("Kafelki informacji", "Cztery krótkie informacje pod sekcją startową."));
    ["Gra", "Kto gra", "Wpisowe", "Transmisja"].forEach(function (label, i) {
      var g = el("div", "af-grid");
      g.appendChild(field(label + " — nagłówek", "info." + i + ".title", "text"));
      g.appendChild(field(label + " — opis", "info." + i + ".text", "text"));
      sec.appendChild(g);
    });
  }

  function addMinutes(hhmm, minutes) {
    var parts = /^(\d{1,2}):(\d{2})$/.exec(hhmm || "");
    var total = parts ? Number(parts[1]) * 60 + Number(parts[2]) + minutes : 18 * 60 + minutes;
    total = ((total % 1440) + 1440) % 1440;
    return String(Math.floor(total / 60)).padStart(2, "0") + ":" + String(total % 60).padStart(2, "0");
  }

  function buildSchedule(sec) {
    sec.appendChild(groupHead("Harmonogram", "Dodaj albo usuń punkty dnia. Godziny możesz wpisać ręcznie."));
    var tools = el("div", "admin-tools");
    tools.appendChild(toolButton("Ustaw godziny od startu (co 1 h)", function () {
      var start = data.facts.start || "18:00";
      data.schedule.forEach(function (row, i) { row.time = addMinutes(start, i * 60); });
      structChange();
      toast("Godziny uzupełnione");
    }));
    sec.appendChild(tools);
    sec.appendChild(repeatList("schedule", function (box, i) {
      var g = el("div", "af-grid");
      g.appendChild(field("Godzina", "schedule." + i + ".time", "time"));
      g.appendChild(field("Etykieta", "schedule." + i + ".tag", "text"));
      g.appendChild(wide(field("Nazwa", "schedule." + i + ".title", "text")));
      g.appendChild(wide(field("Opis", "schedule." + i + ".text", "area")));
      box.appendChild(g);
    }, function () {
      return { time: "--:--", title: "Nowy punkt", text: "", tag: "Mecze" };
    }, "+ Dodaj punkt"));
  }

  function buildFormat(sec) {
    sec.appendChild(groupHead("Format", "Etapy rozgrywek i pula map."));
    data.format.forEach(function (stage, i) {
      var g = el("div", "af-grid");
      g.appendChild(field("Etap " + (i + 1) + " — nazwa", "format." + i + ".title", "text"));
      g.appendChild(field("Etap " + (i + 1) + " — BO", "format." + i + ".bo", "text"));
      g.appendChild(wide(field("Etap " + (i + 1) + " — opis", "format." + i + ".text", "area")));
      sec.appendChild(g);
    });

    sec.appendChild(el("p", "admin-sub", "Pula map — kliknij, aby włączyć lub wyłączyć mapę."));
    var chips = el("div", "admin-chips");
    MAP_POOL.forEach(function (name) {
      var b = el("button", "admin-chip" + (data.maps.indexOf(name) > -1 ? " is-on" : ""), name);
      b.type = "button";
      b.addEventListener("click", function () {
        var at = data.maps.indexOf(name);
        if (at > -1) data.maps.splice(at, 1); else data.maps.push(name);
        data.maps.sort(function (a, b2) { return MAP_POOL.indexOf(a) - MAP_POOL.indexOf(b2); });
        applyAll();
        persist();
        b.classList.toggle("is-on", data.maps.indexOf(name) > -1);
      });
      chips.appendChild(b);
    });
    sec.appendChild(chips);
  }

  function buildTeams(sec) {
    sec.appendChild(groupHead("Drużyny", "Wklej nazwy drużyn, jedną w linii. Panel zrobi z nich listę."));
    var paste = el("textarea", "af-paste");
    paste.rows = 3;
    paste.placeholder = "Nazwa drużyny 1\nNazwa drużyny 2";
    sec.appendChild(paste);
    var tools = el("div", "admin-tools");
    tools.appendChild(toolButton("Uzupełnij listę z tekstu", function () {
      var lines = paste.value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
      if (!lines.length) { toast("Wpisz nazwy drużyn"); return; }
      data.teams = lines.map(function (name) { return { name: name, tag: "Skład do uzupełnienia" }; });
      structChange();
      toast("Dodano drużyny: " + lines.length);
    }));
    tools.appendChild(toolButton("Wyczyść listę", function () {
      data.teams = [];
      structChange();
    }));
    sec.appendChild(tools);
    sec.appendChild(repeatList("teams", function (box, i) {
      var g = el("div", "af-grid");
      g.appendChild(field("Nazwa", "teams." + i + ".name", "text"));
      g.appendChild(field("Tag / skład", "teams." + i + ".tag", "text"));
      box.appendChild(g);
    }, function () {
      return { name: "Wolne miejsce", tag: "Nazwa drużyny" };
    }, "+ Dodaj drużynę"));
  }

  function buildBracket(sec) {
    sec.appendChild(groupHead("Drabinka", "Wpisz nazwy i wyniki. Listę możesz uzupełnić automatycznie z drużyn."));
    var tools = el("div", "admin-tools");
    tools.appendChild(toolButton("Uzupełnij z listy drużyn", function () {
      var names = data.teams
        .map(function (t) { return t.name; })
        .filter(function (n) { return n && !/^wolne miejsce$/i.test(n); });
      if (!names.length) { toast("Najpierw dodaj drużyny"); return; }
      data.bracket[0].matches.forEach(function (m, i) {
        m.a = names[i * 2] || "Drużyna";
        m.b = names[i * 2 + 1] || "Drużyna";
        m.sa = "—";
        m.sb = "—";
      });
      data.bracket.slice(1).forEach(function (round) {
        round.matches.forEach(function (m) {
          m.a = "Zwycięzca";
          m.b = "Zwycięzca";
          m.sa = "—";
          m.sb = "—";
        });
      });
      structChange();
      toast("Drabinka uzupełniona");
    }));
    tools.appendChild(toolButton("Wyczyść drabinkę", function () {
      data.bracket[0].matches.forEach(function (m) { m.a = "Drużyna"; m.b = "Drużyna"; m.sa = "—"; m.sb = "—"; });
      data.bracket.slice(1).forEach(function (round) {
        round.matches.forEach(function (m) { m.a = "Zwycięzca"; m.b = "Zwycięzca"; m.sa = "—"; m.sb = "—"; });
      });
      structChange();
    }));
    sec.appendChild(tools);

    data.bracket.forEach(function (round, r) {
      sec.appendChild(el("p", "af-round", round.label));
      round.matches.forEach(function (m, mi) {
        var box = el("div", "af-box af-box--match");
        var base = "bracket." + r + ".matches." + mi;
        box.appendChild(field("Drużyna A", base + ".a", "text"));
        box.appendChild(field("Wynik A", base + ".sa", "text"));
        box.appendChild(field("Drużyna B", base + ".b", "text"));
        box.appendChild(field("Wynik B", base + ".sb", "text"));
        sec.appendChild(box);
      });
    });
  }

  function buildPrizes(sec) {
    sec.appendChild(groupHead("Nagrody", "Trzy miejsca na podium. Wpisz, co dostaje drużyna."));
    ["Pierwsze miejsce", "Drugie miejsce", "Trzecie miejsce"].forEach(function (label, i) {
      sec.appendChild(field(label, "prizes." + i, "text"));
    });
  }

  function buildHall(sec) {
    sec.appendChild(groupHead("Historia zwycięzców", "Kolejne edycje turnieju. Najnowsza edycja jest na górze."));
    sec.appendChild(repeatList("hall", function (box, i) {
      var g = el("div", "af-grid");
      g.appendChild(field("Edycja", "hall." + i + ".edition", "text"));
      g.appendChild(field("Data", "hall." + i + ".date", "text"));
      g.appendChild(wide(field("Drużyna", "hall." + i + ".team", "text")));
      g.appendChild(wide(field("Skład", "hall." + i + ".players", "text")));
      g.appendChild(field("MVP", "hall." + i + ".mvp", "text"));
      box.appendChild(g);
    }, function () {
      return { edition: "Edycja " + String((data.hall.length + 1)).padStart(2, "0"), date: "", team: "", players: "", mvp: "" };
    }, "+ Dodaj edycję"));
  }

  function buildFaq(sec) {
    sec.appendChild(groupHead("FAQ", "Pytania i odpowiedzi. Odpowiedź pokaże się po kliknięciu pytania."));
    sec.appendChild(repeatList("faq", function (box, i) {
      box.appendChild(field("Pytanie", "faq." + i + ".q", "text"));
      box.appendChild(field("Odpowiedź", "faq." + i + ".a", "area"));
    }, function () {
      return { q: "Nowe pytanie", a: "" };
    }, "+ Dodaj pytanie"));
  }

  function buildSignup(sec) {
    sec.appendChild(groupHead("Zapisy", "Nagłówek sekcji, opis i link do formularza."));
    var g = el("div", "af-grid");
    g.appendChild(field("Mała etykieta", "sections.signup.label", "text"));
    g.appendChild(wide(field("Nagłówek sekcji", "sections.signup.title", "text")));
    g.appendChild(wide(field("Opis sekcji", "signup.lead", "area")));
    sec.appendChild(g);

    sec.appendChild(groupHead("Formularz", "Link, przycisk i podpisy."));
    sec.appendChild(field("Link do formularza", "signup.url", "url"));
    sec.appendChild(field("Tekst przycisku", "signup.label", "text"));
    sec.appendChild(field("Podpis pod przyciskiem", "signup.note", "text"));
    sec.appendChild(field("Notka na dole", "signup.foot", "text"));
    sec.appendChild(field("Kontakt", "contact", "text"));

    sec.appendChild(groupHead("Live", "Linki do transmisji na Twitchu i YouTube."));
    var l = el("div", "af-grid");
    l.appendChild(field("Twitch", "live.twitch", "url"));
    l.appendChild(field("YouTube", "live.youtube", "url"));
    sec.appendChild(l);
  }

  function buildSections(sec) {
    sec.appendChild(groupHead("Nagłówki sekcji", "Etykieta, tytuł i opis każdej sekcji strony."));
    [
      ["schedule", "Harmonogram"],
      ["format", "Format"],
      ["teams", "Drużyny"],
      ["prizes", "Nagrody"],
      ["hall", "Historia"],
      ["faq", "FAQ"]
    ].forEach(function (pair) {
      var key = pair[0];
      var g = el("div", "af-grid");
      g.appendChild(field(pair[1] + " — mała etykieta", "sections." + key + ".label", "text"));
      g.appendChild(field(pair[1] + " — tytuł", "sections." + key + ".title", "text"));
      g.appendChild(wide(field(pair[1] + " — opis", "sections." + key + ".desc", "area")));
      sec.appendChild(g);
    });

    sec.appendChild(groupHead("Dopiski pod sekcjami", "Małe notki pod harmonogramem, mapami, drużynami i drabinką."));
    var n = el("div", "af-grid");
    n.appendChild(wide(field("Notka pod harmonogramem", "notes.schedule", "area")));
    n.appendChild(wide(field("Notka pod mapami", "notes.maps", "area")));
    n.appendChild(wide(field("Notka pod drużynami", "notes.teams", "area")));
    n.appendChild(wide(field("Notka pod drabinką", "notes.bracket", "area")));
    sec.appendChild(n);
  }

  var TABS = [
    { id: "start", label: "Start", build: buildStart },
    { id: "sections", label: "Sekcje", build: buildSections },
    { id: "info", label: "Informacje", build: buildInfo },
    { id: "schedule", label: "Harmonogram", build: buildSchedule },
    { id: "format", label: "Format", build: buildFormat },
    { id: "teams", label: "Drużyny", build: buildTeams },
    { id: "bracket", label: "Drabinka", build: buildBracket },
    { id: "prizes", label: "Nagrody", build: buildPrizes },
    { id: "hall", label: "Historia", build: buildHall },
    { id: "faq", label: "FAQ", build: buildFaq },
    { id: "signup", label: "Zapisy", build: buildSignup }
  ];

  function buildPanel() {
    adminBody.innerHTML = "";
    tabsNav.innerHTML = "";
    TABS.forEach(function (t) {
      var b = el("button", "admin-tab" + (t.id === activeTab ? " is-active" : ""), t.label);
      b.type = "button";
      b.addEventListener("click", function () { showTab(t.id); });
      tabsNav.appendChild(b);

      var sec = tab(t.id);
      t.build(sec);
      if (t.id !== activeTab) sec.hidden = true;
      adminBody.appendChild(sec);
    });
  }

  function showTab(id) {
    activeTab = id;
    Array.prototype.forEach.call(tabsNav.children, function (btn, i) {
      btn.classList.toggle("is-active", TABS[i].id === id);
    });
    Array.prototype.forEach.call(adminBody.children, function (sec) {
      sec.hidden = sec.getAttribute("data-tab") !== id;
    });
    adminBody.scrollTop = 0;
  }

  function setStatus(text, saving) {
    if (!statusEl) return;
    statusEl.lastChild.textContent = text;
    statusEl.classList.toggle("is-saving", !!saving);
  }

  var applyTimer, saveTimer;
  function scheduleApply() {
    setStatus("Zapisywanie…", true);
    clearTimeout(applyTimer);
    applyTimer = setTimeout(applyAll, 100);
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      persist();
      setStatus("Zapisano automatycznie", false);
    }, 550);
  }

  function structChange() {
    applyAll();
    persist();
    buildPanel();
    setStatus("Zapisano automatycznie", false);
  }

  if (admin) {
    adminBody.addEventListener("input", function (e) {
      var key = e.target.getAttribute && e.target.getAttribute("data-key");
      if (!key) return;
      setPath(data, key, e.target.value.trim());
      scheduleApply();
    });

    document.getElementById("admin-close").addEventListener("click", closeAdmin);
    var close2 = document.getElementById("admin-close-2");
    if (close2) close2.addEventListener("click", closeAdmin);
    backdrop.addEventListener("click", closeAdmin);

    if (loginForm) {
      loginForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var email = emailFromLogin(loginEmail && loginEmail.value);
        var pass = String((loginPass && loginPass.value) || "");
        if (!email || !pass) { showLoginError("Podaj login i hasło."); return; }
        hideLoginError();
        if (loginBtn) { loginBtn.disabled = true; loginBtn.textContent = "Logowanie…"; }
        signIn(email, pass).then(function () {
          if (loginBtn) { loginBtn.disabled = false; loginBtn.textContent = "Zaloguj"; }
          if (loginPass) loginPass.value = "";
          syncLock();
          buildPanel();
          setStatus("Zalogowano", false);
          toast("Zalogowano");
        }).catch(function (err) {
          if (loginBtn) { loginBtn.disabled = false; loginBtn.textContent = "Zaloguj"; }
          showLoginError(err && err.message ? err.message : "Nie udało się zalogować.");
        });
      });
    }

    var logoutBtn = document.getElementById("admin-logout");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", function () {
        signOut();
        syncLock();
        setStatus("Wylogowany", false);
        toast("Wylogowano");
        if (loginEmail) loginEmail.focus();
      });
    }

    document.getElementById("admin-reset").addEventListener("click", function () {
      if (!confirm("Przywrócić domyślne treści? Twoje zmiany w tej przeglądarce zostaną usunięte.")) return;
      localStorage.removeItem(STORAGE_KEY);
      data = clone(DEFAULT_DATA);
      activeTab = "start";
      applyAll();
      buildPanel();
      saveCloud();
      setStatus("Przywrócono domyślne", false);
      toast("Przywrócono domyślne");
    });

    var copyBtn = document.getElementById("admin-copy-link");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var url = location.origin + location.pathname + "#edit";
        function done() { toast("Link do panelu skopiowany"); }
        function fallback() {
          var tmp = document.createElement("input");
          tmp.value = url;
          document.body.appendChild(tmp);
          tmp.select();
          try { document.execCommand("copy"); done(); } catch (e) { toast("Nie udało się skopiować linku"); }
          tmp.remove();
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(done, fallback);
        } else {
          fallback();
        }
      });
    }

    document.getElementById("admin-export").addEventListener("click", function () {
      var blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "big-pig-dane.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
      toast("Wyeksportowano JSON");
    });

    document.getElementById("admin-import").addEventListener("change", function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var parsed = JSON.parse(String(reader.result));
          data = merge(clone(DEFAULT_DATA), parsed);
          persist();
          applyAll();
          buildPanel();
          setStatus("Zaimportowano dane", false);
          toast("Zaimportowano dane");
        } catch (err) {
          toast("Nie udało się odczytać pliku");
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    });

    document.addEventListener("keydown", function (e) {
      if (e.ctrlKey && e.shiftKey && (e.key === "E" || e.key === "e")) {
        e.preventDefault();
        if (admin.hidden) openAdmin(); else closeAdmin();
      }
      if (e.key === "Escape" && !admin.hidden) closeAdmin();
    });

    if (location.hash === "#edit" || location.hash === "#panel") {
      activeTab = "start";
      openAdmin();
    }

    var clicks = 0, clickTimer;
    var brand = document.getElementById("secret-brand");
    if (brand) {
      brand.addEventListener("click", function () {
        clicks += 1;
        clearTimeout(clickTimer);
        clickTimer = setTimeout(function () { clicks = 0; }, 1200);
        if (clicks >= 5) { clicks = 0; openAdmin(); }
      });
    }
  }

  function syncLock() {
    if (!admin) return;
    var locked = !auth;
    admin.classList.toggle("is-locked", locked);
    if (loginForm) loginForm.hidden = !locked;
    if (!locked) hideLoginError();
  }

  function showLoginError(msg) {
    if (!loginError) return;
    loginError.textContent = msg;
    loginError.hidden = false;
  }

  function hideLoginError() {
    if (!loginError) return;
    loginError.hidden = true;
    loginError.textContent = "";
  }

  function openAdmin() {
    if (!admin || !admin.hidden) return;
    lastFocus = document.activeElement;
    syncLock();
    if (auth) buildPanel();
    admin.hidden = false;
    backdrop.hidden = false;
    requestAnimationFrame(function () {
      admin.classList.add("is-open");
      backdrop.classList.add("is-open");
    });
    admin.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    setStatus(auth ? "Zalogowano" : "Wymagane logowanie", false);
    var first = auth ? admin.querySelector("[data-key]") : loginEmail;
    if (first) setTimeout(function () { first.focus(); }, 260);
  }

  function closeAdmin() {
    if (!admin || admin.hidden) return;
    admin.classList.remove("is-open");
    backdrop.classList.remove("is-open");
    if (document.activeElement && admin.contains(document.activeElement)) document.activeElement.blur();
    admin.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    setTimeout(function () {
      admin.hidden = true;
      backdrop.hidden = true;
    }, 280);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  var toastEl = document.getElementById("toast");
  var toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-visible"); }, 2200);
  }

  /* ================= NAWIGACJA ================= */
  var burger = document.getElementById("nav-burger");
  var links = document.getElementById("nav-links");
  if (burger && links) {
    burger.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? "Zamknij menu" : "Otwórz menu");
    });
    links.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        links.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
  }

  var rok = document.getElementById("rok");
  if (rok) rok.textContent = String(new Date().getFullYear());
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-links a"));
  if ("IntersectionObserver" in window && sections.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { navObserver.observe(s); });
  }

  /* ================= ANIMACJE (płynne pojawianie) ================= */
  var revealEls = document.querySelectorAll(
    ".sec-head, .info-panel, .facts, .steps, .timeline, .format-grid, .discord-grid, .rules, .teams, .prizes, .hall, .faq, .signup, .bracket-teaser"
  );
  if (!reduceMotion && "IntersectionObserver" in window) {
    document.documentElement.classList.add("anim");
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    revealEls.forEach(function (node) {
      node.classList.add("reveal-up");
      revealObserver.observe(node);
    });
    // elementy widoczne od razu po wejściu na stronę pokazują się bez czekania na przewijanie
    var revealNow = function () {
      var vh = window.innerHeight || 800;
      revealEls.forEach(function (node) {
        if (node.getBoundingClientRect().top < vh * 0.92) {
          node.classList.add("is-in");
          revealObserver.unobserve(node);
        }
      });
    };
    if (window.requestAnimationFrame) window.requestAnimationFrame(revealNow); else revealNow();
    window.addEventListener("load", revealNow);
  }

  /* pasek postępu przewijania */
  var progress = document.getElementById("progress");
  if (progress) {
    var barQueued = false;
    var updateBar = function () {
      barQueued = false;
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progress.style.transform = "scaleX(" + (0.02 + p * 0.98).toFixed(4) + ")";
    };
    window.addEventListener("scroll", function () {
      if (barQueued) return;
      barQueued = true;
      window.requestAnimationFrame(updateBar);
    }, { passive: true });
    window.addEventListener("resize", updateBar);
    updateBar();
  }

  /* delikatna poświata, która płynnie idzie za kursorem na całej stronie */
  var glow = document.getElementById("hero-glow");
  if (glow) glow.style.transform = "translate(-9999px,-9999px)";
  if (glow && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    var gx = 0, gy = 0, gcx = 0, gcy = 0, gRaf = null, gStarted = false;
    var gLoop = function () {
      gcx += (gx - gcx) * 0.12;
      gcy += (gy - gcy) * 0.12;
      glow.style.transform = "translate(" + (gcx - 360).toFixed(1) + "px," + (gcy - 360).toFixed(1) + "px)";
      if (Math.abs(gx - gcx) > 0.5 || Math.abs(gy - gcy) > 0.5) gRaf = window.requestAnimationFrame(gLoop);
      else gRaf = null;
    };
    // position: fixed, więc wystarczą współrzędne okna — poświata działa na każdej sekcji
    document.addEventListener("pointermove", function (e) {
      gx = e.clientX;
      gy = e.clientY;
      if (!gStarted) { gStarted = true; gcx = gx; gcy = gy; }
      if (!gRaf) gRaf = window.requestAnimationFrame(gLoop);
    }, { passive: true });
  }

  /* ================= PASEK LIVE (Twitch / YouTube) ================= */
  var liveBar = document.getElementById("live-bar");
  var liveTxt = document.getElementById("live-bar-txt");
  var liveLinks = document.getElementById("live-bar-links");
  var liveSig = null;
  var liveSeq = 0;

  function liveKey(url, platform) {
    if (!url || !/^https?:\/\//i.test(url)) return "";
    try {
      var u = new URL(url);
      var host = u.hostname.replace(/^www\./i, "").toLowerCase();
      var parts = u.pathname.split("/").filter(Boolean);
      if (!parts.length) return "";
      if (platform === "twitch") {
        if (!/(^|\.)twitch\.tv$/.test(host)) return "";
        if (/^(videos|directory|downloads|p|settings|search)$/i.test(parts[0])) return "";
        return parts[0].replace(/^@/, "");
      }
      if (platform === "youtube") {
        if (!/(^|\.)(youtube\.com|youtu\.be)$/.test(host)) return "";
        if (parts[0].charAt(0) === "@") return parts[0].slice(1);
        if (/^(channel|c|user)$/i.test(parts[0]) && parts[1]) return parts[1];
      }
    } catch (e) { /* zły link */ }
    return "";
  }

  function renderLive(items) {
    if (!liveBar || !liveTxt || !liveLinks) return;
    if (!items.length) {
      liveBar.hidden = true;
      document.documentElement.classList.remove("has-live");
      return;
    }
    liveLinks.innerHTML = "";
    items.forEach(function (item) {
      var a = document.createElement("a");
      a.className = "livebar-link";
      a.href = item.href;
      a.target = "_blank";
      a.rel = "noopener";
      a.setAttribute("aria-label", "Oglądaj na żywo: " + item.name);
      var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("class", "ico");
      svg.setAttribute("aria-hidden", "true");
      var use = document.createElementNS("http://www.w3.org/2000/svg", "use");
      use.setAttribute("href", item.platform === "twitch" ? "#i-twitch" : "#i-youtube");
      svg.appendChild(use);
      a.appendChild(svg);
      a.appendChild(document.createTextNode(item.name));
      liveLinks.appendChild(a);
    });
    liveTxt.textContent = "Trwa transmisja na żywo: " + items.map(function (i) { return i.name; }).join(" i ");
    liveBar.hidden = false;
    document.documentElement.classList.add("has-live");
  }

  function checkTwitch(login) {
    return fetch("https://gql.twitch.tv/gql", {
      method: "POST",
      headers: { "Client-ID": "kimne78kx3ncx6brgo4mv6wki5h1ko", "Content-Type": "application/json" },
      body: JSON.stringify({
        query: "query($login:String!){user(login:$login){stream{id}}}",
        variables: { login: login.toLowerCase() }
      })
    })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (json) { return !!(json && json.data && json.data.user && json.data.user.stream); })
      .catch(function () { return false; });
  }

  function checkYouTube(key) {
    var target = /^UC[A-Za-z0-9_-]{20,}$/.test(key)
      ? "https://www.youtube.com/channel/" + key + "/live"
      : "https://www.youtube.com/@" + key + "/live";
    return fetch("https://r.jina.ai/" + target)
      .then(function (res) { return res.ok ? res.text() : ""; })
      .then(function (text) { return /watching now/i.test(text); })
      .catch(function () { return false; });
  }

  function checkLive() {
    if (!liveBar) return;
    var seq = ++liveSeq;
    var liveItems = [];
    var jobs = [];
    var tw = liveKey(getPath(data, "live.twitch"), "twitch");
    var yt = liveKey(getPath(data, "live.youtube"), "youtube");
    if (tw) {
      jobs.push(checkTwitch(tw).then(function (on) {
        if (on) liveItems.push({ platform: "twitch", name: "Twitch", href: getPath(data, "live.twitch") });
      }));
    }
    if (yt) {
      jobs.push(checkYouTube(yt).then(function (on) {
        if (on) liveItems.push({ platform: "youtube", name: "YouTube", href: getPath(data, "live.youtube") });
      }));
    }
    Promise.all(jobs).then(function () {
      if (seq !== liveSeq) return;
      renderLive(liveItems);
    });
  }

  function refreshLive() {
    if (!liveBar) return;
    var sig = String(getPath(data, "live.twitch") || "") + "|" + String(getPath(data, "live.youtube") || "");
    if (sig === liveSig) return;
    liveSig = sig;
    checkLive();
  }

  if (liveBar) {
    setInterval(function () { if (!document.hidden) checkLive(); }, 60000);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) checkLive(); });
  }

  /* ================= EASTER EGGI ================= */
  var konami = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  var konamiPos = 0;
  var typed = "";

  function togglePigMode() {
    var on = document.documentElement.classList.toggle("pig-mode");
    toast(on ? "🐷 PIG MODE włączony!" : "🐷 PIG MODE wyłączony");
  }

  function oink() {
    toast("🐷 Oink oink!");
    var el = document.querySelector(".hero-logo");
    if (el) {
      el.classList.remove("is-oinking");
      void el.offsetWidth;
      el.classList.add("is-oinking");
      setTimeout(function () { el.classList.remove("is-oinking"); }, 900);
    }
  }

  document.addEventListener("keydown", function (e) {
    var t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
    var key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (key === konami[konamiPos]) {
      konamiPos++;
      if (konamiPos === konami.length) { konamiPos = 0; togglePigMode(); }
    } else {
      konamiPos = key === konami[0] ? 1 : 0;
    }
    if (/^[a-z]$/i.test(key)) {
      typed = (typed + key.toLowerCase()).slice(-8);
      if (typed.slice(-4) === "oink") { typed = ""; oink(); }
    }
  });

  var eggLogo = document.querySelector(".hero-logo");
  var eggClicks = 0, eggTimer;
  if (eggLogo) {
    eggLogo.addEventListener("click", function () {
      eggClicks++;
      clearTimeout(eggTimer);
      eggTimer = setTimeout(function () { eggClicks = 0; }, 1500);
      if (eggClicks >= 5) { eggClicks = 0; oink(); }
    });
  }

  try {
    console.log("%c🐷 PIG TOURNAMENT — szukasz easter egga? Wpisz „oink” albo kod Konami: ↑↑↓↓←→←→BA.", "color:#ff4fa8;font-size:13px;font-weight:600");
  } catch (e) { /* brak konsoli */ }

  /* ================= FORMULARZ ZAPISÓW (Discord) ================= */
  var signupForm = document.getElementById("signup-form");
  if (signupForm) {
    var sfError = document.getElementById("sf-error");
    var sfResult = document.getElementById("sf-result");
    var sfPreview = document.getElementById("sf-preview");
    var sfCopy = document.getElementById("sf-copy");
    var sfEdit = document.getElementById("sf-edit");

    var sfFail = function (msg, field) {
      if (sfError) { sfError.textContent = msg; sfError.hidden = false; }
      if (field && field.focus) field.focus();
    };

    signupForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (sfError) sfError.hidden = true;
      var f = signupForm.elements;
      var team = (f.team.value || "").trim();
      var tag = (f.tag.value || "").trim().replace(/^\[|\]$/g, "").toUpperCase();
      var captain = (f.captain.value || "").trim();
      var playersRaw = (f.players.value || "").split(/[,\n;]+/).map(function (s) { return s.trim(); }).filter(Boolean);
      var sub = (f.sub.value || "").trim();

      if (!team) return sfFail("Podaj nazwę drużyny.", f.team);
      if (!tag) return sfFail("Podaj tag drużyny (do 5 znaków).", f.tag);
      if (!captain) return sfFail("Podaj nick kapitana na Discordzie.", f.captain);
      if (playersRaw.length < 5) return sfFail("Podaj nicki pięciu graczy (oddziel je przecinkami).", f.players);
      if (playersRaw.length > 6) return sfFail("W składzie może być pięciu graczy i jeden rezerwowy.", f.players);
      if (!f.rules.checked) return sfFail("Potwierdź, że znasz regulamin i grasz fair.", f.rules);

      var reserve = sub || (playersRaw.length === 6 ? playersRaw[5] : "");
      var lines = [
        "🐷 PIG TOURNAMENT — ZGŁOSZENIE DRUŻYNY",
        "",
        "Drużyna: " + team + " [" + tag + "]",
        "Kapitan: " + captain,
        "Skład: " + playersRaw.slice(0, 5).join(", ")
      ];
      if (reserve) lines.push("Rezerwowy: " + reserve);
      lines.push("");
      lines.push("Turniej: sobota 16 stycznia 2027, start 18:00");
      lines.push("Akceptuję regulamin: tak");

      if (sfPreview) sfPreview.textContent = lines.join("\n");
      if (sfResult) sfResult.hidden = false;
      signupForm.classList.add("is-done");
      if (sfResult && sfResult.scrollIntoView) {
        sfResult.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
      }
      if (sfCopy && sfCopy.focus) sfCopy.focus({ preventScroll: true });
    });

    if (sfEdit) {
      sfEdit.addEventListener("click", function () {
        if (sfResult) sfResult.hidden = true;
        signupForm.classList.remove("is-done");
        if (signupForm.elements.team && signupForm.elements.team.focus) signupForm.elements.team.focus();
      });
    }

    if (sfCopy) {
      sfCopy.addEventListener("click", function () {
        var text = sfPreview ? sfPreview.textContent : "";
        var ok = function () { toast("Skopiowano zgłoszenie — wklej je na kanale #zapisy"); };
        var fallback = function () {
          try {
            var ta = document.createElement("textarea");
            ta.value = text;
            ta.setAttribute("readonly", "");
            ta.style.cssText = "position:fixed;left:-9999px;top:0;";
            document.body.appendChild(ta);
            ta.select();
            var done = document.execCommand("copy");
            document.body.removeChild(ta);
            if (done) ok(); else toast("Zaznacz tekst i skopiuj ręcznie (Ctrl+C)");
          } catch (err) {
            toast("Zaznacz tekst i skopiuj ręcznie (Ctrl+C)");
          }
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(ok, fallback);
        } else {
          fallback();
        }
      });
    }
  }

  applyAll();
  loadCloud();
  ensureSession().then(syncLock, syncLock);
})();
