(function () {
  "use strict";

  var STORAGE_KEY = "bigpig.data.v2";
  var AUTH_KEY = "bigpig.auth";
  var PLACEHOLDER = /^(drużyna|zwycięzca|nazwa drużyny|wolne miejsce|)$/i;
  var BP_H = 96;
  var BP_G = 16;
  var SCORE_CYCLE = ["—", "0", "1", "2"];

  var DEFAULT_BRACKET = [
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
  ];

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  function normalizeRounds(raw) {
    var out = clone(DEFAULT_BRACKET);
    if (!Array.isArray(raw) || !raw.length) return out;
    for (var r = 0; r < out.length; r++) {
      var srcRound = raw[r];
      if (!srcRound || !Array.isArray(srcRound.matches)) continue;
      if (srcRound.label) out[r].label = String(srcRound.label);
      for (var m = 0; m < out[r].matches.length; m++) {
        var sm = srcRound.matches[m];
        if (!sm) continue;
        out[r].matches[m] = {
          a: sm.a != null ? String(sm.a) : out[r].matches[m].a,
          b: sm.b != null ? String(sm.b) : out[r].matches[m].b,
          sa: sm.sa != null && sm.sa !== "" ? String(sm.sa) : "—",
          sb: sm.sb != null && sm.sb !== "" ? String(sm.sb) : "—"
        };
      }
    }
    return out;
  }

  function loadData() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      var d = JSON.parse(raw) || {};
      if (d.notes && d.notes.bracket === "Drabinka powstaje po zamknięciu zapisów. Wyniki i zmiany śledź na kanale #drabinka.") {
        d.notes.bracket = "Drabinka powstaje po losowaniu par na oficjalnym live. Wyniki i zmiany śledź na kanale #drabinka.";
      }
      return d;
    } catch (e) { return {}; }
  }

  var cloudCfg = window.SUPABASE_CONFIG || {};
  var cloudUrl = String(cloudCfg.url || "").replace(/\/+$/, "");
  var cloudKey = String(cloudCfg.anonKey || "");
  var cloudTable = cloudCfg.table || "site_content";
  var cloudRow = cloudCfg.row || "main";
  var cloudReady = !!(cloudUrl && cloudKey);

  var auth = readAuth();
  var cloudSiteData = null;
  var workingRounds = null;
  var localDirty = false;
  var cloudBusy = false;
  var cloudDirty = false;
  var saveTimer = null;

  var approvedTeams = [];
  var teamsLoaded = false;
  var teamsLoading = false;
  var teamsError = false;

  var simOn = false;
  var editOn = false;
  var picks = {};
  var pickerTarget = null;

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
    if (!cloudReady) return Promise.reject(new Error("Brak konfiguracji Supabase."));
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

  function setAdminStatus(text, saving) {
    var el = document.getElementById("bp-admin-status");
    if (!el) return;
    if (el.lastChild) el.lastChild.textContent = text;
    el.classList.toggle("is-saving", !!saving);
  }

  function getRounds() {
    var stored = loadData();
    if (!workingRounds) {
      workingRounds = normalizeRounds(
        Array.isArray(stored.bracket) && stored.bracket.length ? stored.bracket : DEFAULT_BRACKET
      );
    }
    return { rounds: workingRounds, notes: stored.notes || {} };
  }

  function saveLocalBracket() {
    var base = loadData();
    if (cloudSiteData && typeof cloudSiteData === "object") {
      base = clone(cloudSiteData);
    }
    base.bracket = clone(workingRounds || DEFAULT_BRACKET);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(base)); } catch (e) { /* brak miejsca */ }
  }

  function saveCloudBracket() {
    if (!cloudReady || !workingRounds) return;
    if (!auth) { setAdminStatus("Zapis lokalny (brak logowania)", false); return; }
    if (cloudBusy) { cloudDirty = true; return; }
    cloudBusy = true;
    cloudDirty = false;
    setAdminStatus("Zapisywanie w chmurze…", true);

    ensureSession().then(function (ok) {
      if (!ok) throw new Error("auth");
      return fetch(cloudUrl + "/rest/v1/" + cloudTable + "?id=eq." + encodeURIComponent(cloudRow) + "&select=data", {
        headers: cloudHeaders(null, true),
        cache: "no-store"
      });
    }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    }).then(function (rows) {
      var latest = (rows && rows.length && rows[0] && rows[0].data && typeof rows[0].data === "object")
        ? rows[0].data
        : (cloudSiteData && typeof cloudSiteData === "object" ? clone(cloudSiteData) : loadData());
      latest.bracket = clone(workingRounds);
      cloudSiteData = clone(latest);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(latest)); } catch (e) { /* brak miejsca */ }
      return fetch(cloudUrl + "/rest/v1/" + cloudTable + "?on_conflict=id", {
        method: "POST",
        headers: cloudHeaders({ "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" }),
        body: JSON.stringify([{ id: cloudRow, data: latest }])
      });
    }).then(function (res) {
      cloudBusy = false;
      if (res.status === 401) throw new Error("auth");
      if (res.status === 403) throw new Error("forbidden");
      if (!res.ok) throw new Error("HTTP " + res.status);
      setAdminStatus("Zapisano w chmurze", false);
      if (cloudDirty) saveCloudBracket();
    }).catch(function (err) {
      cloudBusy = false;
      var code = err && err.message;
      if (code === "auth") {
        refreshSession().then(function (ok) {
          if (ok) { cloudDirty = true; saveCloudBracket(); return; }
          syncAdminUI();
          setAdminStatus("Sesja wygasła — zaloguj się ponownie", false);
          toast("Sesja wygasła — zaloguj się ponownie");
        });
        return;
      }
      if (code === "forbidden") { setAdminStatus("Brak uprawnień do zapisu", false); return; }
      setAdminStatus("Błąd chmury — zapisano lokalnie", false);
    });
  }

  function schedulePersist() {
    localDirty = true;
    saveLocalBracket();
    if (!auth) {
      setAdminStatus("Zapisano lokalnie", false);
      return;
    }
    setAdminStatus("Zapisywanie…", true);
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveCloudBracket, 350);
  }

  function isPlaceholder(name) {
    return !name || PLACEHOLDER.test(String(name).trim());
  }

  function scoreNum(value) {
    var n = parseInt(String(value == null ? "" : value).trim(), 10);
    return isNaN(n) ? null : n;
  }

  function pad2(n) { return String(n).padStart(2, "0"); }

  function pluralMecze(n) {
    if (n === 1) return "mecz";
    var d = n % 10, h = n % 100;
    if (d >= 2 && d <= 4 && !(h >= 12 && h <= 14)) return "mecze";
    return "meczów";
  }

  function safeExternal(value) {
    var url = String(value == null ? "" : value).trim();
    return /^https:\/\//i.test(url) ? url : "";
  }

  function foldText(value) {
    var s = String(value == null ? "" : value).toLowerCase();
    try { s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); } catch (e) { /* starsze przeglądarki */ }
    return s.replace(/ł/g, "l");
  }

  function teamMonogram(team) {
    var tag = String(team.tag || "").trim();
    if (tag) return tag.slice(0, 4).toUpperCase();
    var parts = String(team.name || "").trim().split(/\s+/).filter(Boolean);
    var initials = parts.slice(0, 2).map(function (w) { return w.charAt(0); }).join("");
    return (initials || "PT").toUpperCase();
  }

  function fetchTeams() {
    if (!cloudReady || teamsLoading) return;
    teamsLoading = true;
    fetch(cloudUrl + "/rest/v1/teams?select=id,name,tag,logo_url,created_at,players(faceit_elo,is_sub)&status=eq.approved&order=created_at.desc", {
      headers: cloudHeaders(null, true),
      cache: "no-store"
    }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    }).then(function (rows) {
      teamsLoading = false;
      teamsLoaded = true;
      teamsError = false;
      if (!Array.isArray(rows)) return;
      approvedTeams = rows.map(function (row) {
        var players = Array.isArray(row.players) ? row.players : [];
        var elos = players.filter(function (p) { return p && !p.is_sub && p.faceit_elo != null && !isNaN(Number(p.faceit_elo)); })
          .map(function (p) { return Math.round(Number(p.faceit_elo)); });
        var avgElo = elos.length ? Math.round(elos.reduce(function (a, b) { return a + b; }, 0) / elos.length) : null;
        var name = String(row.name || "").trim();
        var tag = String(row.tag || "").trim();
        return {
          id: row.id,
          name: name,
          tag: tag,
          logoUrl: safeExternal(row.logo_url),
          avgElo: avgElo,
          monogram: teamMonogram({ name: name, tag: tag }),
          search: foldText(name + " " + tag)
        };
      }).filter(function (t) { return t.name; })
        .sort(function (a, b) {
          if (a.avgElo === null && b.avgElo === null) return 0;
          if (a.avgElo === null) return 1;
          if (b.avgElo === null) return -1;
          return b.avgElo - a.avgElo;
        });
      renderPickerList();
    }).catch(function () {
      teamsLoading = false;
      teamsLoaded = true;
      teamsError = true;
      renderPickerList();
    });
  }

  function pickKey(r, m) { return r + "-" + m; }

  function slotPlaceholder(r, m, slot) {
    var prev = 2 * m + (slot === "a" ? 0 : 1);
    return r === 0 ? "Drużyna " + pad2(prev + 1) : "Zwycięzca meczu " + (prev + 1);
  }

  function teamLabel(r, m, slot, rounds) {
    var round = rounds[r];
    var match = round && round.matches && round.matches[m];
    if (!match) return null;
    if (r === 0) {
      var raw = slot === "a" ? match.a : match.b;
      if (isPlaceholder(raw)) return "Drużyna " + pad2(m * 2 + (slot === "a" ? 1 : 2));
      return raw || "Drużyna";
    }
    var prev = 2 * m + (slot === "a" ? 0 : 1);
    if (!picks[pickKey(r - 1, prev)]) return null;
    return winnerName(r - 1, prev, rounds);
  }

  function winnerName(r, m, rounds) {
    var p = picks[pickKey(r, m)];
    if (!p) return null;
    return teamLabel(r, m, p, rounds);
  }

  function staticName(r, m, slot, rounds) {
    var round = rounds[r];
    var match = round && round.matches && round.matches[m];
    var raw = match ? (slot === "a" ? match.a : match.b) : "";
    if (isPlaceholder(raw)) return { name: slotPlaceholder(r, m, slot), todo: true };
    return { name: raw, todo: false };
  }

  function propagateWinner(rounds, r, m, winner) {
    if (r + 1 >= rounds.length) return;
    var nm = Math.floor(m / 2);
    var ns = m % 2 === 0 ? "a" : "b";
    var nextMatch = rounds[r + 1] && rounds[r + 1].matches && rounds[r + 1].matches[nm];
    if (!nextMatch) return;
    var nextVal = winner || "Zwycięzca";
    if (nextMatch[ns] !== nextVal) {
      nextMatch[ns] = nextVal;
      nextMatch.sa = "—";
      nextMatch.sb = "—";
      propagateWinner(rounds, r + 1, nm, null);
    }
  }

  function toggleMatchWinner(r, m, slot) {
    var rounds = getRounds().rounds;
    var match = rounds[r] && rounds[r].matches && rounds[r].matches[m];
    if (!match) return;
    var name = slot === "a" ? match.a : match.b;
    if (isPlaceholder(name)) return;
    var na = scoreNum(match.sa);
    var nb = scoreNum(match.sb);
    var alreadyWon = na !== null && nb !== null && (slot === "a" ? na > nb : nb > na);
    if (alreadyWon) {
      match.sa = "—";
      match.sb = "—";
      propagateWinner(rounds, r, m, null);
    } else {
      var otherNum = slot === "a" ? nb : na;
      var loserScore = (otherNum === 0 || otherNum === 1) ? String(otherNum) : "0";
      if (slot === "a") {
        match.sa = "2";
        match.sb = loserScore;
      } else {
        match.sb = "2";
        match.sa = loserScore;
      }
      propagateWinner(rounds, r, m, name);
    }
    schedulePersist();
    renderBracket();
  }

  function cycleMatchScore(r, m, slot) {
    var rounds = getRounds().rounds;
    var match = rounds[r] && rounds[r].matches && rounds[r].matches[m];
    if (!match) return;
    var name = slot === "a" ? match.a : match.b;
    if (isPlaceholder(name)) return;
    var key = slot === "a" ? "sa" : "sb";
    var cur = String(match[key] == null ? "—" : match[key]).trim();
    var idx = SCORE_CYCLE.indexOf(cur);
    var nextVal = SCORE_CYCLE[(idx + 1) % SCORE_CYCLE.length];
    match[key] = nextVal;
    var na = scoreNum(match.sa);
    var nb = scoreNum(match.sb);
    if (na !== null && nb !== null && na !== nb) {
      var winName = na > nb ? match.a : match.b;
      propagateWinner(rounds, r, m, isPlaceholder(winName) ? null : winName);
    } else {
      propagateWinner(rounds, r, m, null);
    }
    schedulePersist();
    renderBracket();
  }

  function assignSlotName(r, m, slot, newName) {
    var rounds = getRounds().rounds;
    var match = rounds[r] && rounds[r].matches && rounds[r].matches[m];
    if (!match) return;
    var clean = String(newName || "").trim();
    var fallback = r === 0 ? "Drużyna" : "Zwycięzca";
    var nextVal = clean || fallback;
    var curVal = slot === "a" ? match.a : match.b;

    if (clean && r === 0) {
      var foldNew = foldText(clean);
      for (var om = 0; om < rounds[0].matches.length; om++) {
        ["a", "b"].forEach(function (os) {
          if (om === m && os === slot) return;
          var other = rounds[0].matches[om][os];
          if (!isPlaceholder(other) && foldText(other) === foldNew) {
            rounds[0].matches[om][os] = isPlaceholder(curVal) ? "Drużyna" : curVal;
            rounds[0].matches[om].sa = "—";
            rounds[0].matches[om].sb = "—";
            propagateWinner(rounds, 0, om, null);
          }
        });
      }
    }

    if (curVal !== nextVal) {
      match[slot] = nextVal;
      match.sa = "—";
      match.sb = "—";
      propagateWinner(rounds, r, m, null);
    }
    schedulePersist();
    renderBracket();
  }

  function staticRow(name, score, winner, todo, seed) {
    var row = document.createElement("div");
    row.className = "bp-team" + (todo ? " is-todo" : "") + (winner ? " is-winner" : "");
    if (seed) {
      var seedEl = document.createElement("span");
      seedEl.className = "bp-seed";
      seedEl.textContent = seed;
      row.appendChild(seedEl);
    }
    var label = document.createElement("span");
    label.className = "bp-name";
    label.textContent = name || "—";
    var value = document.createElement("span");
    value.className = "bp-score";
    value.textContent = score === "" || score === undefined || score === null ? "—" : score;
    row.appendChild(label);
    row.appendChild(value);
    return row;
  }

  function editRow(r, m, slot, rounds, seed) {
    var match = rounds[r].matches[m];
    var raw = slot === "a" ? match.a : match.b;
    var todo = isPlaceholder(raw);
    var score = slot === "a" ? match.sa : match.sb;
    var na = scoreNum(match.sa);
    var nb = scoreNum(match.sb);
    var haveScore = na !== null && nb !== null;
    var winner = !todo && haveScore && (slot === "a" ? na > nb : nb > na);

    var row = document.createElement("div");
    row.className = "bp-team bp-team--edit" + (todo ? " is-todo" : "") + (winner ? " is-winner" : "");

    if (seed) {
      var seedEl = document.createElement("span");
      seedEl.className = "bp-seed";
      seedEl.textContent = seed;
      row.appendChild(seedEl);
    }

    var pickBtn = document.createElement("button");
    pickBtn.type = "button";
    pickBtn.className = "bp-pick-btn";
    pickBtn.title = r === 0 ? "Wybierz drużynę z listy lub wpisz nazwę" : "Zmień drużynę ręcznie";
    var nameSpan = document.createElement("span");
    nameSpan.className = "bp-name";
    nameSpan.textContent = todo ? (r === 0 ? "Wybierz drużynę" : slotPlaceholder(r, m, slot)) : raw;
    var caret = document.createElement("span");
    caret.className = "bp-pick-caret";
    caret.setAttribute("aria-hidden", "true");
    caret.textContent = "▾";
    pickBtn.appendChild(nameSpan);
    pickBtn.appendChild(caret);
    pickBtn.addEventListener("click", function () { openPicker(r, m, slot); });

    var scoreBtn = document.createElement("button");
    scoreBtn.type = "button";
    scoreBtn.className = "bp-score bp-score-btn";
    scoreBtn.disabled = todo;
    scoreBtn.textContent = score === "" || score === undefined || score === null ? "—" : score;
    scoreBtn.title = todo ? "Najpierw wybierz drużynę" : "Kliknij, aby zmienić wynik (— / 0 / 1 / 2)";
    scoreBtn.addEventListener("click", function () { cycleMatchScore(r, m, slot); });

    var winBtn = document.createElement("button");
    winBtn.type = "button";
    winBtn.className = "bp-win-btn" + (winner ? " is-active" : "");
    winBtn.disabled = todo;
    winBtn.setAttribute("aria-pressed", winner ? "true" : "false");
    winBtn.title = todo ? "Najpierw wybierz drużynę" : (winner ? "Cofnij zwycięzcę" : "Oznacz zwycięzcę i przenieś dalej");
    winBtn.textContent = "✓";
    winBtn.addEventListener("click", function () { toggleMatchWinner(r, m, slot); });

    row.appendChild(pickBtn);
    row.appendChild(scoreBtn);
    row.appendChild(winBtn);
    return row;
  }

  function simRow(r, m, slot, rounds, seed) {
    var name = teamLabel(r, m, slot, rounds);
    var picked = picks[pickKey(r, m)] === slot;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "bp-team" + (name ? "" : " is-todo") + (picked ? " is-picked" : "");
    btn.disabled = !name;
    if (seed) {
      var seedEl = document.createElement("span");
      seedEl.className = "bp-seed";
      seedEl.textContent = seed;
      btn.appendChild(seedEl);
    }
    btn.setAttribute("aria-pressed", picked ? "true" : "false");
    btn.setAttribute("aria-label", name ? "Wybierz zwycięzcę: " + name : "Miejsce czeka na zwycięzcę poprzedniego meczu");
    var label = document.createElement("span");
    label.className = "bp-name";
    label.textContent = name || slotPlaceholder(r, m, slot);
    var badge = document.createElement("span");
    badge.className = "bp-score";
    badge.textContent = picked ? "✓" : "–";
    btn.appendChild(label);
    btn.appendChild(badge);
    if (name) {
      btn.addEventListener("click", function () {
        var key = pickKey(r, m);
        if (picks[key] === slot) delete picks[key]; else picks[key] = slot;
        Object.keys(picks).forEach(function (k) {
          var rr = parseInt(k.split("-")[0], 10);
          if (rr > r) delete picks[k];
        });
        renderBracket();
      });
    }
    return btn;
  }

  function renderBracket() {
    var root = document.getElementById("bp-root");
    if (!root) return;
    var info = getRounds();
    var rounds = info.rounds;

    root.innerHTML = "";
    var list = document.createElement("ol");
    list.className = "bp-rounds";
    list.style.gridTemplateColumns = "repeat(" + Math.max(rounds.length, 1) + ", minmax(0, 1fr))";

    var n0 = ((rounds[0] || {}).matches || []).length || 1;
    var total = n0 * BP_H + (n0 - 1) * BP_G;

    rounds.forEach(function (round, r) {
      var isFinal = r === rounds.length - 1;
      var isToFinal = r === rounds.length - 2;
      var matchesData = round.matches || [];

      var col = document.createElement("li");
      col.className = "bp-round" + (isFinal ? " bp-round--final" : "") + (isToFinal ? " bp-round--tofinal" : "");

      var head = document.createElement("header");
      head.className = "bp-round-head";
      var num = document.createElement("span");
      num.className = "bp-round-num";
      num.textContent = pad2(r + 1);
      var box = document.createElement("div");
      box.className = "bp-round-info";
      var title = document.createElement("h2");
      if (isFinal) {
        var ico = document.createElement("span");
        ico.className = "bp-round-ico";
        ico.innerHTML = '<svg class="ico" aria-hidden="true"><use href="#i-trophy"></use></svg>';
        title.appendChild(ico);
      }
      title.appendChild(document.createTextNode(round.label || "Runda"));
      var sub = document.createElement("span");
      sub.className = "bp-round-sub";
      sub.textContent = matchesData.length + " " + pluralMecze(matchesData.length) + (isFinal ? " · o tytuł" : "");
      box.appendChild(title);
      box.appendChild(sub);
      head.appendChild(num);
      head.appendChild(box);
      col.appendChild(head);

      var matches = document.createElement("div");
      matches.className = "bp-matches";
      var slot = total / (matchesData.length || 1);
      matches.style.setProperty("--bp-slot", slot + "px");
      matches.style.setProperty("--bp-h", BP_H + "px");
      matches.style.setProperty("--bp-g", BP_G + "px");

      matchesData.forEach(function (m, mi) {
        var card = document.createElement("article");
        card.className = "bp-match" + (editOn ? " is-editing" : "");
        var mh = document.createElement("div");
        mh.className = "bp-match-head";
        var no = document.createElement("span");
        no.className = "bp-match-no";
        no.textContent = "Mecz " + (mi + 1);
        mh.appendChild(no);
        card.appendChild(mh);

        var seedA = r === 0 ? pad2(mi * 2 + 1) : "";
        var seedB = r === 0 ? pad2(mi * 2 + 2) : "";
        if (editOn) {
          var na0 = scoreNum(m.sa);
          var nb0 = scoreNum(m.sb);
          if (na0 !== null && nb0 !== null && na0 !== nb0) card.className += " is-decided";
          card.appendChild(editRow(r, mi, "a", rounds, seedA));
          card.appendChild(editRow(r, mi, "b", rounds, seedB));
        } else if (simOn) {
          if (picks[pickKey(r, mi)]) card.className += " is-decided";
          card.appendChild(simRow(r, mi, "a", rounds, seedA));
          card.appendChild(simRow(r, mi, "b", rounds, seedB));
        } else {
          var na = scoreNum(m.sa);
          var nb = scoreNum(m.sb);
          var haveScore = na !== null && nb !== null;
          var a = staticName(r, mi, "a", rounds);
          var b = staticName(r, mi, "b", rounds);
          card.appendChild(staticRow(a.name, m.sa, haveScore && na > nb && !a.todo, a.todo, seedA));
          card.appendChild(staticRow(b.name, m.sb, haveScore && nb > na && !b.todo, b.todo, seedB));
        }

        if (!isFinal && mi % 2 === 0 && mi + 1 < matchesData.length) {
          var rail = document.createElement("span");
          rail.className = "bp-rail";
          rail.setAttribute("aria-hidden", "true");
          card.appendChild(rail);
        }
        matches.appendChild(card);
      });

      col.appendChild(matches);
      list.appendChild(col);
    });

    root.appendChild(list);

    var note = document.getElementById("bp-note");
    if (note && info.notes && info.notes.bracket) note.textContent = info.notes.bracket;

    updateSimUI(rounds);
    syncAdminUI();
  }

  function finalWinnerName(rounds) {
    if (!rounds.length) return null;
    var last = rounds[rounds.length - 1];
    var fm = last.matches && last.matches[0];
    if (!fm) return null;
    var na = scoreNum(fm.sa);
    var nb = scoreNum(fm.sb);
    if (na === null || nb === null || na === nb) return null;
    var name = na > nb ? fm.a : fm.b;
    return isPlaceholder(name) ? null : name;
  }

  function updateSimUI(rounds) {
    var toggle = document.getElementById("bp-sim-toggle");
    var label = document.getElementById("bp-sim-label");
    var status = document.getElementById("bp-sim-status");
    var reset = document.getElementById("bp-sim-reset");
    var random = document.getElementById("bp-sim-random");
    var hint = document.getElementById("bp-sim-hint");
    var banner = document.getElementById("bp-champion");
    var nameEl = document.getElementById("bp-champion-name");
    var hasPicks = Object.keys(picks).length > 0;

    if (toggle) toggle.setAttribute("aria-pressed", simOn ? "true" : "false");
    if (label) label.textContent = simOn ? "Symulator włączony" : "Symulator";
    if (status) {
      if (editOn) {
        status.textContent = "Tryb edycji — klikaj miejsca i zwycięzców bezpośrednio na drabince.";
      } else if (simOn) {
        status.textContent = hasPicks
          ? "Klikaj zwycięzców meczów — wybór możesz zmienić w każdej chwili."
          : "Włączony — klikaj drużyny, które wygrywają mecze.";
      } else {
        status.textContent = "Wyłączony — włącz i sprawdź, kto wygra turniej.";
      }
    }
    if (reset) reset.hidden = !simOn || !hasPicks || editOn;
    if (random) random.hidden = !simOn || editOn;
    if (hint) hint.hidden = !simOn || editOn;

    var champ = null;
    if (simOn && rounds.length) {
      var last = rounds.length - 1;
      var count = (rounds[last].matches || []).length;
      if (count) champ = winnerName(last, count - 1, rounds);
    } else {
      champ = finalWinnerName(rounds);
    }
    if (banner) banner.hidden = !champ;
    if (nameEl && champ) nameEl.textContent = "🐷 " + champ;
  }

  function syncAdminUI() {
    var editToggle = document.getElementById("bp-edit-toggle");
    var editLabel = document.getElementById("bp-edit-label");
    var adminBar = document.getElementById("bp-adminbar");
    var editHint = document.getElementById("bp-edit-hint");
    var simToggle = document.getElementById("bp-sim-toggle");

    var loggedIn = !!auth;
    if (editToggle) {
      editToggle.hidden = !loggedIn;
      editToggle.setAttribute("aria-pressed", editOn ? "true" : "false");
    }
    if (editLabel) editLabel.textContent = editOn ? "Edycja włączona" : "Edycja drabinki";
    if (adminBar) adminBar.hidden = !editOn;
    if (editHint) editHint.hidden = !editOn;
    if (simToggle) simToggle.disabled = false;
  }

  function setEditMode(on) {
    if (on && !auth) { openLoginModal(); return; }
    editOn = !!on;
    if (editOn) {
      simOn = false;
      picks = {};
      fetchTeams();
    } else {
      closePicker();
    }
    renderBracket();
  }

  /* Picker modal */
  var picker = document.getElementById("bp-picker");
  var pickerBackdrop = document.getElementById("bp-picker-backdrop");
  var pickerTitle = document.getElementById("bp-picker-title");
  var pickerInput = document.getElementById("bp-picker-input");
  var pickerList = document.getElementById("bp-picker-list");

  function findSlotInQf(rounds, teamName) {
    var target = foldText(teamName);
    if (!target || !rounds[0]) return null;
    for (var m = 0; m < rounds[0].matches.length; m++) {
      if (!isPlaceholder(rounds[0].matches[m].a) && foldText(rounds[0].matches[m].a) === target) return { m: m, slot: "a" };
      if (!isPlaceholder(rounds[0].matches[m].b) && foldText(rounds[0].matches[m].b) === target) return { m: m, slot: "b" };
    }
    return null;
  }

  function renderPickerList() {
    if (!pickerList || !pickerTarget) return;
    pickerList.innerHTML = "";
    var rounds = getRounds().rounds;
    var curMatch = rounds[pickerTarget.r] && rounds[pickerTarget.r].matches[pickerTarget.m];
    var curName = curMatch ? (pickerTarget.slot === "a" ? curMatch.a : curMatch.b) : "";
    var q = foldText(pickerInput ? pickerInput.value : "").trim();

    if (!teamsLoaded && teamsLoading) {
      var loading = document.createElement("p");
      loading.className = "bp-picker-empty";
      loading.textContent = "Wczytywanie zatwierdzonych drużyn z bazy…";
      pickerList.appendChild(loading);
      return;
    }

    var filtered = approvedTeams.filter(function (t) {
      return !q || t.search.indexOf(q) > -1;
    });

    if (!filtered.length) {
      var empty = document.createElement("p");
      empty.className = "bp-picker-empty";
      empty.textContent = teamsError
        ? "Nie udało się pobrać drużyn z Supabase. Możesz wpisać nazwę powyżej."
        : (approvedTeams.length
          ? "Brak drużyn pasujących do wpisu — kliknij „Ustaw”, żeby użyć własnej nazwy."
          : "Brak zatwierdzonych drużyn w bazie. Wpisz własną nazwę powyżej i kliknij „Ustaw”.");
      pickerList.appendChild(empty);
      return;
    }

    filtered.forEach(function (team) {
      var btn = document.createElement("button");
      btn.type = "button";
      var isCurrent = !isPlaceholder(curName) && foldText(curName) === foldText(team.name);
      var placed = pickerTarget.r === 0 ? findSlotInQf(rounds, team.name) : null;
      var inOther = placed && !(placed.m === pickerTarget.m && placed.slot === pickerTarget.slot);
      btn.className = "bp-picker-item" + (isCurrent ? " is-current" : "") + (inOther ? " is-placed" : "");

      var av = document.createElement("span");
      av.className = "bp-picker-av";
      if (team.logoUrl) {
        var img = document.createElement("img");
        img.src = team.logoUrl;
        img.alt = "";
        img.referrerPolicy = "no-referrer";
        img.addEventListener("error", function () {
          av.innerHTML = "";
          av.textContent = team.monogram;
        }, { once: true });
        av.appendChild(img);
      } else {
        av.textContent = team.monogram;
      }
      btn.appendChild(av);

      var info = document.createElement("span");
      info.className = "bp-picker-info";
      var title = document.createElement("strong");
      title.textContent = (team.tag ? "[" + team.tag + "] " : "") + team.name;
      info.appendChild(title);
      if (team.avgElo !== null) {
        var sub = document.createElement("small");
        sub.textContent = "Śr. ELO " + team.avgElo;
        info.appendChild(sub);
      }
      btn.appendChild(info);

      if (isCurrent) {
        var tag = document.createElement("span");
        tag.className = "bp-picker-badge is-current";
        tag.textContent = "Wybrana";
        btn.appendChild(tag);
      } else if (inOther) {
        var tag2 = document.createElement("span");
        tag2.className = "bp-picker-badge";
        tag2.textContent = "Mecz " + (placed.m + 1) + " (zamień)";
        btn.appendChild(tag2);
      }

      btn.addEventListener("click", function () {
        var t = pickerTarget;
        closePicker();
        assignSlotName(t.r, t.m, t.slot, team.name);
      });
      pickerList.appendChild(btn);
    });
  }

  function openPicker(r, m, slot) {
    if (!picker || !pickerBackdrop) return;
    pickerTarget = { r: r, m: m, slot: slot };
    var rounds = getRounds().rounds;
    var rLabel = (rounds[r] && rounds[r].label) || "Runda";
    if (pickerTitle) pickerTitle.textContent = rLabel + " · Mecz " + (m + 1) + " (" + (slot === "a" ? "góra" : "dół") + ")";
    if (pickerInput) pickerInput.value = "";
    picker.hidden = false;
    pickerBackdrop.hidden = false;
    if (!teamsLoaded && !teamsLoading) fetchTeams();
    renderPickerList();
    if (pickerInput) setTimeout(function () { pickerInput.focus(); }, 30);
  }

  function closePicker() {
    pickerTarget = null;
    if (picker) picker.hidden = true;
    if (pickerBackdrop) pickerBackdrop.hidden = true;
  }

  /* Login modal */
  var loginModal = document.getElementById("bp-login-modal");
  var loginBackdrop = document.getElementById("bp-login-backdrop");
  var loginForm = document.getElementById("bp-login-form");
  var loginEmail = document.getElementById("bp-al-email");
  var loginPass = document.getElementById("bp-al-pass");
  var loginErr = document.getElementById("bp-al-error");
  var loginBtn = document.getElementById("bp-al-submit");

  function openLoginModal() {
    if (!loginModal || !loginBackdrop) return;
    if (loginErr) { loginErr.hidden = true; loginErr.textContent = ""; }
    loginModal.hidden = false;
    loginBackdrop.hidden = false;
    if (loginEmail) setTimeout(function () { loginEmail.focus(); }, 30);
  }

  function closeLoginModal() {
    if (loginModal) loginModal.hidden = true;
    if (loginBackdrop) loginBackdrop.hidden = true;
  }

  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = emailFromLogin(loginEmail && loginEmail.value);
      var pass = String((loginPass && loginPass.value) || "");
      if (!email || !pass) {
        if (loginErr) { loginErr.textContent = "Podaj login i hasło."; loginErr.hidden = false; }
        return;
      }
      if (loginErr) loginErr.hidden = true;
      if (loginBtn) { loginBtn.disabled = true; loginBtn.textContent = "Logowanie…"; }
      signIn(email, pass).then(function () {
        if (loginBtn) { loginBtn.disabled = false; loginBtn.textContent = "Zaloguj"; }
        if (loginPass) loginPass.value = "";
        closeLoginModal();
        setAdminStatus("Zalogowano", false);
        toast("Zalogowano — tryb edycji drabinki włączony");
        setEditMode(true);
      }).catch(function (err) {
        if (loginBtn) { loginBtn.disabled = false; loginBtn.textContent = "Zaloguj"; }
        if (loginErr) {
          loginErr.textContent = err && err.message ? err.message : "Nie udało się zalogować.";
          loginErr.hidden = false;
        }
      });
    });
  }

  var loginClose = document.getElementById("bp-login-close");
  var loginCancel = document.getElementById("bp-login-cancel");
  if (loginClose) loginClose.addEventListener("click", closeLoginModal);
  if (loginCancel) loginCancel.addEventListener("click", closeLoginModal);
  if (loginBackdrop) loginBackdrop.addEventListener("click", closeLoginModal);

  var pickerClose = document.getElementById("bp-picker-close");
  var pickerSet = document.getElementById("bp-picker-set");
  var pickerClear = document.getElementById("bp-picker-clear");
  if (pickerClose) pickerClose.addEventListener("click", closePicker);
  if (pickerBackdrop) pickerBackdrop.addEventListener("click", closePicker);
  if (pickerInput) {
    pickerInput.addEventListener("input", renderPickerList);
    pickerInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && pickerTarget) {
        e.preventDefault();
        var v = pickerInput.value.trim();
        if (!v) return;
        var t = pickerTarget;
        closePicker();
        assignSlotName(t.r, t.m, t.slot, v);
      }
    });
  }
  if (pickerSet) {
    pickerSet.addEventListener("click", function () {
      if (!pickerTarget || !pickerInput) return;
      var v = pickerInput.value.trim();
      if (!v) { toast("Wpisz nazwę drużyny albo wybierz z listy"); return; }
      var t = pickerTarget;
      closePicker();
      assignSlotName(t.r, t.m, t.slot, v);
    });
  }
  if (pickerClear) {
    pickerClear.addEventListener("click", function () {
      if (!pickerTarget) return;
      var t = pickerTarget;
      closePicker();
      assignSlotName(t.r, t.m, t.slot, "");
    });
  }

  /* Sim & Admin bar buttons */
  var simToggle = document.getElementById("bp-sim-toggle");
  if (simToggle) {
    simToggle.addEventListener("click", function () {
      if (editOn) {
        editOn = false;
        closePicker();
      }
      simOn = !simOn;
      if (!simOn) picks = {};
      renderBracket();
      if (simOn) toast("Symulator: klikaj drużyny, żeby wybrać zwycięzców");
    });
  }
  var simReset = document.getElementById("bp-sim-reset");
  if (simReset) {
    simReset.addEventListener("click", function () {
      picks = {};
      renderBracket();
      toast("Wyczyszczono wybory");
    });
  }
  var simRandom = document.getElementById("bp-sim-random");
  if (simRandom) {
    simRandom.addEventListener("click", function () {
      picks = {};
      var rounds = getRounds().rounds;
      rounds.forEach(function (round, r) {
        (round.matches || []).forEach(function (m, mi) {
          picks[pickKey(r, mi)] = Math.random() < 0.5 ? "a" : "b";
        });
      });
      renderBracket();
      toast("Wylosowano zwycięzców");
    });
  }

  var editToggle = document.getElementById("bp-edit-toggle");
  if (editToggle) {
    editToggle.addEventListener("click", function () { setEditMode(!editOn); });
  }

  var editFill = document.getElementById("bp-edit-fill");
  if (editFill) {
    editFill.addEventListener("click", function () {
      var names = approvedTeams.map(function (t) { return t.name; });
      if (!names.length) {
        fetchTeams();
        toast(teamsLoaded ? "Brak zatwierdzonych drużyn w bazie" : "Wczytywanie drużyn…");
        return;
      }
      var rounds = getRounds().rounds;
      rounds[0].matches.forEach(function (m, i) {
        m.a = names[i * 2] || "Drużyna";
        m.b = names[i * 2 + 1] || "Drużyna";
        m.sa = "—";
        m.sb = "—";
      });
      rounds.slice(1).forEach(function (round) {
        round.matches.forEach(function (m) {
          m.a = "Zwycięzca";
          m.b = "Zwycięzca";
          m.sa = "—";
          m.sb = "—";
        });
      });
      schedulePersist();
      renderBracket();
      toast("Wstawiono drużyny do ćwierćfinałów");
    });
  }

  var editShuffle = document.getElementById("bp-edit-shuffle");
  if (editShuffle) {
    editShuffle.addEventListener("click", function () {
      var rounds = getRounds().rounds;
      var pool = approvedTeams.length
        ? approvedTeams.map(function (t) { return t.name; })
        : rounds[0].matches.reduce(function (acc, m) {
            if (!isPlaceholder(m.a)) acc.push(m.a);
            if (!isPlaceholder(m.b)) acc.push(m.b);
            return acc;
          }, []);
      if (pool.length < 2) {
        toast("Dodaj przynajmniej 2 drużyny, aby wylosować pary");
        return;
      }
      var shuffled = pool.slice();
      for (var i = shuffled.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = shuffled[i];
        shuffled[i] = shuffled[j];
        shuffled[j] = tmp;
      }
      rounds[0].matches.forEach(function (m, idx) {
        m.a = shuffled[idx * 2] || "Drużyna";
        m.b = shuffled[idx * 2 + 1] || "Drużyna";
        m.sa = "—";
        m.sb = "—";
      });
      rounds.slice(1).forEach(function (round) {
        round.matches.forEach(function (m) {
          m.a = "Zwycięzca";
          m.b = "Zwycięzca";
          m.sa = "—";
          m.sb = "—";
        });
      });
      schedulePersist();
      renderBracket();
      toast("Pary ćwierćfinałów wylosowane");
    });
  }

  var editClear = document.getElementById("bp-edit-clear");
  if (editClear) {
    editClear.addEventListener("click", function () {
      workingRounds = clone(DEFAULT_BRACKET);
      schedulePersist();
      renderBracket();
      toast("Drabinka wyczyszczona");
    });
  }

  var editLogout = document.getElementById("bp-edit-logout");
  if (editLogout) {
    editLogout.addEventListener("click", function () {
      signOut();
      setEditMode(false);
      toast("Wylogowano");
    });
  }

  function triggerAdmin() {
    if (auth) setEditMode(!editOn);
    else openLoginModal();
  }

  var openAdminBtn = document.getElementById("bp-open-admin");
  if (openAdminBtn) openAdminBtn.addEventListener("click", triggerAdmin);

  var clicks = 0, clickTimer;
  var brand = document.getElementById("secret-brand");
  if (brand) {
    brand.addEventListener("click", function () {
      clicks += 1;
      clearTimeout(clickTimer);
      clickTimer = setTimeout(function () { clicks = 0; }, 1200);
      if (clicks >= 5) { clicks = 0; triggerAdmin(); }
    });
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

  var konami = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  var konamiPos = 0;
  var typed = "";

  function togglePigMode() {
    var on = document.documentElement.classList.toggle("pig-mode");
    toast(on ? "🐷 PIG MODE włączony!" : "🐷 PIG MODE wyłączony");
  }

  function oink() {
    toast("🐷 Oink oink!");
    var el = document.querySelector(".bp-title");
    if (el) {
      el.classList.remove("is-oinking");
      void el.offsetWidth;
      el.classList.add("is-oinking");
      setTimeout(function () { el.classList.remove("is-oinking"); }, 900);
    }
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (picker && !picker.hidden) { closePicker(); return; }
      if (loginModal && !loginModal.hidden) { closeLoginModal(); return; }
    }
    if (e.ctrlKey && e.shiftKey && (e.key === "E" || e.key === "e")) {
      e.preventDefault();
      triggerAdmin();
      return;
    }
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

  try {
    console.log("%c🐷 PIG TOURNAMENT — szukasz easter egga? Wpisz „oink” albo kod Konami: ↑↑↓↓←→←→BA.", "color:#ef8fb8;font-size:13px;font-weight:600");
  } catch (e) { /* brak konsoli */ }

  renderBracket();
  if (auth) fetchTeams();

  if (location.hash === "#edit" || location.hash === "#panel") {
    if (auth) setEditMode(true);
    else openLoginModal();
  }

  (function loadCloud() {
    if (!cloudReady) return;
    fetch(cloudUrl + "/rest/v1/" + cloudTable + "?id=eq." + encodeURIComponent(cloudRow) + "&select=data", {
      headers: cloudHeaders(null, true),
      cache: "no-store"
    }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    }).then(function (rows) {
      if (!rows || !rows.length || !rows[0] || !rows[0].data) return;
      cloudSiteData = clone(rows[0].data);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(rows[0].data)); } catch (e) { /* brak miejsca */ }
      if (!localDirty) {
        workingRounds = normalizeRounds(
          Array.isArray(rows[0].data.bracket) && rows[0].data.bracket.length ? rows[0].data.bracket : DEFAULT_BRACKET
        );
        renderBracket();
      }
    }).catch(function () { /* brak chmury — zostają dane z tej przeglądarki */ });
  })();

  window.addEventListener("storage", function (e) {
    if (e.key === AUTH_KEY) {
      auth = readAuth();
      if (!auth && editOn) setEditMode(false);
      else syncAdminUI();
      return;
    }
    if (e.key === STORAGE_KEY) {
      var d = loadData();
      workingRounds = normalizeRounds(Array.isArray(d.bracket) && d.bracket.length ? d.bracket : DEFAULT_BRACKET);
      renderBracket();
    }
  });

})();
