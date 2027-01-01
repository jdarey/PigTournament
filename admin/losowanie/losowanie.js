(function () {
  "use strict";

  var AUTH_KEY = "bigpig.auth";
  var cfg = window.SUPABASE_CONFIG || {};
  var supaUrl = String(cfg.url || "").replace(/\/+$/, "");
  var supaKey = String(cfg.anonKey || "");
  var loginDomain = String(cfg.loginDomain || "");

  var auth = readAuth();
  var approvedTeams = [];
  var realApprovedTeams = [];
  var demoMode = false;
  var drawPlan = [];       // [{ team1, team2 | null }]
  var revealedCount = 0;   // ile par zostało już wylosowanych i odkrytych
  var roundLabel = "Ćwierćfinał";
  var roundAuto = true;    // automatyczna nazwa rundy dopasowana do liczby drużyn
  var drawMode = "random"; // "random" | "seeded"
  var isAnimating = false;
  var cancelAnim = false;
  var liveQueue = Promise.resolve();
  var liveTouched = false;
  var liveSavedRound = "";
  var liveSyncWarned = false;

  /* Elementy DOM */
  var authGate = document.getElementById("auth-gate");
  var authForm = document.getElementById("auth-form");
  var authMsg = document.getElementById("auth-status-msg");
  var authErr = document.getElementById("auth-error");
  var loginEmail = document.getElementById("login-email");
  var loginPass = document.getElementById("login-pass");
  var loginSubmit = document.getElementById("login-submit");

  var studio = document.getElementById("studio");
  var controlDock = document.getElementById("control-dock");
  var obsRestore = document.getElementById("obs-restore");
  var poolList = document.getElementById("pool-list");
  var poolCounter = document.getElementById("pool-counter");
  var pairsList = document.getElementById("pairs-list");
  var pairsCounter = document.getElementById("pairs-counter");
  var stageKicker = document.getElementById("stage-kicker");
  var stageSub = document.getElementById("stage-sub");
  var stageBar = document.getElementById("stage-bar");
  var stageMatchup = document.getElementById("stage-matchup");
  var stageBanner = document.getElementById("stage-banner");

  var slotA = document.getElementById("slot-a");
  var slotALogo = document.getElementById("slot-a-logo");
  var slotATag = document.getElementById("slot-a-tag");
  var slotAName = document.getElementById("slot-a-name");
  var slotAElo = document.getElementById("slot-a-elo");

  var slotB = document.getElementById("slot-b");
  var slotBLogo = document.getElementById("slot-b-logo");
  var slotBTag = document.getElementById("slot-b-tag");
  var slotBName = document.getElementById("slot-b-name");
  var slotBElo = document.getElementById("slot-b-elo");

  var badgeDemo = document.getElementById("badge-demo");
  var badgeRound = document.getElementById("badge-round");
  var badgeMode = document.getElementById("badge-mode");
  var badgeCount = document.getElementById("badge-count");

  var roundInput = document.getElementById("round-input");
  var replaceRoundCheck = document.getElementById("replace-round");
  var btnDemo = document.getElementById("btn-demo");
  var btnDrawPair = document.getElementById("btn-draw-pair");
  var btnDrawAll = document.getElementById("btn-draw-all");
  var btnReset = document.getElementById("btn-reset");
  var btnPublish = document.getElementById("btn-publish");
  var btnObs = document.getElementById("btn-obs");
  var btnObsExit = document.getElementById("btn-obs-exit");
  var btnFullscreen = document.getElementById("btn-fullscreen");
  var btnLogout = document.getElementById("btn-logout");

  /* Toast */
  var toastEl = document.getElementById("toast");
  var toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-visible"); }, 2600);
  }

  /* Auth helpers */
  function readAuth() {
    try {
      var raw = localStorage.getItem(AUTH_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      return parsed && parsed.access ? parsed : null;
    } catch (e) { return null; }
  }

  function writeAuth(val) {
    auth = val;
    try {
      if (val) localStorage.setItem(AUTH_KEY, JSON.stringify(val));
      else localStorage.removeItem(AUTH_KEY);
    } catch (e) { /* brak miejsca */ }
  }

  function emailFromLogin(val) {
    var v = String(val || "").trim();
    if (!v || v.indexOf("@") > -1) return v;
    return loginDomain ? v.toLowerCase() + "@" + loginDomain : v;
  }

  function authHeaders(extra) {
    var h = { apikey: supaKey, Authorization: "Bearer " + (auth ? auth.access : supaKey) };
    if (extra) Object.keys(extra).forEach(function (k) { h[k] = extra[k]; });
    return h;
  }

  function storeSession(json) {
    writeAuth({
      access: json.access_token,
      refresh: json.refresh_token,
      exp: Date.now() + (Number(json.expires_in) || 3600) * 1000
    });
  }

  function refreshSession() {
    if (!auth || !auth.refresh || !supaUrl || !supaKey) return Promise.resolve(false);
    return fetch(supaUrl + "/auth/v1/token?grant_type=refresh_token", {
      method: "POST",
      headers: { apikey: supaKey, "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: auth.refresh })
    }).then(function (res) {
      if (!res.ok) throw new Error("refresh");
      return res.json();
    }).then(function (json) {
      storeSession(json);
      return true;
    }).catch(function () {
      writeAuth(null);
      return false;
    });
  }

  function ensureFreshSession() {
    if (!auth) return Promise.resolve(false);
    if (auth.exp && auth.exp > Date.now() + 60000) return Promise.resolve(true);
    return refreshSession();
  }

  function verifyAdminSession() {
    if (!supaUrl || !supaKey) {
      return Promise.resolve({ ok: false, error: "Brak konfiguracji Supabase." });
    }
    return ensureFreshSession().then(function (valid) {
      if (!valid || !auth) return { ok: false };
      return fetch(supaUrl + "/auth/v1/user", { headers: authHeaders() })
        .then(function (res) {
          if (!res.ok) throw new Error("auth");
          return res.json();
        })
        .then(function (user) {
          var email = String((user && user.email) || "").trim().toLowerCase();
          if (!email) throw new Error("no-email");
          return fetch(
            supaUrl + "/rest/v1/admins?email=eq." + encodeURIComponent(email) + "&select=email",
            { headers: authHeaders(), cache: "no-store" }
          ).then(function (r) {
            if (r.status === 404) throw new Error("admins-missing");
            if (!r.ok) throw new Error("admins");
            return r.json();
          }).then(function (rows) {
            if (!Array.isArray(rows) || !rows.length) return { ok: false, error: "Konto (" + email + ") nie znajduje się na liście administratorów w tabeli public.admins." };
            return { ok: true, email: email };
          });
        })
        .catch(function (err) {
          var code = err && err.message;
          if (code === "auth") writeAuth(null);
          if (code === "admins-missing") {
            return { ok: false, keepSession: true, error: "Brak tabeli public.admins w Supabase — uruchom plik supabase-setup.sql w SQL Editor." };
          }
          return { ok: false, error: code === "admins" ? "Brak dostępu do tabeli public.admins (uruchom supabase-setup.sql w SQL Editor)." : null };
        });
    });
  }

  function showAuthGate(errText) {
    if (studio) studio.hidden = true;
    if (authGate) authGate.hidden = false;
    if (errText && authErr) {
      authErr.textContent = errText;
      authErr.hidden = false;
    } else if (authErr) {
      authErr.hidden = true;
    }
  }

  function unlockStudio() {
    if (authGate) authGate.hidden = true;
    if (studio) studio.hidden = false;
    loadApprovedTeams();
  }

  function initAuth() {
    if (!auth) {
      if (authMsg) authMsg.hidden = true;
      showAuthGate();
      return;
    }
    if (authMsg) {
      authMsg.textContent = "Sprawdzanie uprawnień administratora…";
      authMsg.hidden = false;
    }
    verifyAdminSession().then(function (res) {
      if (authMsg) authMsg.hidden = true;
      if (res.ok) unlockStudio();
      else showAuthGate(res.error);
    });
  }

  if (authForm) {
    authForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = emailFromLogin(loginEmail && loginEmail.value);
      var pass = String((loginPass && loginPass.value) || "");
      if (!email || !pass) { showAuthGate("Podaj login i hasło."); return; }
      if (authErr) authErr.hidden = true;
      if (loginSubmit) { loginSubmit.disabled = true; loginSubmit.textContent = "Logowanie…"; }
      fetch(supaUrl + "/auth/v1/token?grant_type=password", {
        method: "POST",
        headers: { apikey: supaKey, "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, password: pass })
      }).then(function (res) {
        return res.json().then(function (json) {
          if (!res.ok) {
            var msg = (json && (json.error_description || json.msg || json.message)) || "Nie udało się zalogować.";
            if (/invalid login credentials/i.test(msg)) msg = "Zły e-mail lub hasło.";
            else if (/email not confirmed/i.test(msg)) msg = "Najpierw potwierdź e-mail w Supabase.";
            else if (res.status === 429) msg = "Za dużo prób logowania. Poczekaj chwilę.";
            throw new Error(msg);
          }
          storeSession(json);
          return verifyAdminSession();
        });
      }).then(function (check) {
        if (loginSubmit) { loginSubmit.disabled = false; loginSubmit.textContent = "Zaloguj"; }
        if (loginPass) loginPass.value = "";
        if (!check.ok) {
          if (!check.keepSession) writeAuth(null);
          showAuthGate(check.error || "Brak uprawnień administratora.");
          return;
        }
        unlockStudio();
      }).catch(function (err) {
        if (loginSubmit) { loginSubmit.disabled = false; loginSubmit.textContent = "Zaloguj"; }
        showAuthGate((err && err.message) || "Nie udało się zalogować.");
      });
    });
  }

  if (btnLogout) {
    btnLogout.addEventListener("click", function () {
      var token = auth && auth.access;
      writeAuth(null);
      if (token) {
        fetch(supaUrl + "/auth/v1/logout", {
          method: "POST",
          headers: { apikey: supaKey, Authorization: "Bearer " + token }
        }).catch(function () { /* ignoruj */ });
      }
      cancelAnim = true;
      showAuthGate();
      toast("Wylogowano");
    });
  }

  /* Ładowanie drużyn i wyliczanie średniego ELO podstawowego składu */
  function teamMonogram(t) {
    var tag = String(t.tag || "").trim();
    if (tag) return tag.slice(0, 4).toUpperCase();
    var parts = String(t.name || "").trim().split(/\s+/).filter(Boolean);
    return (parts.slice(0, 2).map(function (w) { return w.charAt(0); }).join("") || "PT").toUpperCase();
  }

  function safeExternal(url) {
    var u = String(url || "").trim();
    return /^https:\/\//i.test(u) ? u : "";
  }

  function makeDemoEmblem(tag, c1, c2) {
    var svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 96 96'>" +
      "<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>" +
      "<stop offset='0%' stop-color='" + c1 + "'/><stop offset='100%' stop-color='" + c2 + "'/>" +
      "</linearGradient></defs>" +
      "<rect x='4' y='4' width='88' height='88' rx='22' fill='#111018' stroke='url(#g)' stroke-width='3'/>" +
      "<path d='M48 14L76 26v24c0 17-12 28-28 33C32 78 20 67 20 50V26z' fill='url(#g)' fill-opacity='.18' stroke='url(#g)' stroke-width='2'/>" +
      "<text x='48' y='56' text-anchor='middle' font-family='Arial,sans-serif' font-weight='800' font-size='22' fill='#ffffff'>" + tag + "</text>" +
      "</svg>";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  var DEMO_TEAMS = [
    { id: -9001, name: "Pig Squad", tag: "PIG", logoUrl: "../../assets/logo.png?v=20261228n", avgElo: 2140, monogram: "PIG" },
    { id: -9002, name: "Oksy Team", tag: "OKSY", logoUrl: "../../assets/logo-oksy.png", avgElo: 2065, monogram: "OKSY" },
    { id: -9003, name: "Vortex Five", tag: "VRTX", logoUrl: makeDemoEmblem("VRX", "#ef8fb8", "#9c56f6"), avgElo: 1990, monogram: "VRTX" },
    { id: -9004, name: "Nova Strike", tag: "NOVA", logoUrl: makeDemoEmblem("NVA", "#e6c391", "#d97757"), avgElo: 1935, monogram: "NOVA" },
    { id: -9005, name: "Wenth Team", tag: "WNTH", logoUrl: makeDemoEmblem("WTH", "#58c98a", "#2d9cdb"), avgElo: 1875, monogram: "WNTH" },
    { id: -9006, name: "Razor Clutch", tag: "RZR", logoUrl: makeDemoEmblem("RZR", "#ff5c77", "#ff9e5e"), avgElo: 1810, monogram: "RZR" },
    { id: -9007, name: "Apex Rush", tag: "APEX", logoUrl: makeDemoEmblem("APX", "#6ee7b7", "#3b82f6"), avgElo: 1745, monogram: "APEX" },
    { id: -9008, name: "Zero Ping", tag: "ZERO", logoUrl: makeDemoEmblem("ZRO", "#f472b6", "#e6c391"), avgElo: 1660, monogram: "ZERO" }
  ];

  function defaultRoundLabelFor(n) {
    if (n <= 2) return "Finał";
    if (n <= 4) return "Półfinał";
    if (n <= 8) return "Ćwierćfinał";
    if (n <= 16) return "1/8 finału";
    return "Runda 1";
  }

  function pluralDruzyny(n) {
    if (n === 1) return "drużyna";
    var d = n % 10, h = n % 100;
    if (d >= 2 && d <= 4 && !(h >= 12 && h <= 14)) return "drużyny";
    return "drużyn";
  }

  function syncRoundPresets() {
    document.querySelectorAll(".preset-btn").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-round") === roundLabel);
    });
  }

  function applyAutoRoundLabel() {
    if (!roundAuto || !approvedTeams.length) return;
    roundLabel = defaultRoundLabelFor(approvedTeams.length);
    if (roundInput) roundInput.value = roundLabel;
    syncRoundPresets();
  }

  function toggleDemoMode(force) {
    if (isAnimating) return;
    var next = typeof force === "boolean" ? force : !demoMode;
    demoMode = next;
    approvedTeams = demoMode ? DEMO_TEAMS.slice() : realApprovedTeams.slice();
    resetDraw(true);
    toast(demoMode ? "Załadowano 8 testowych drużyn (podgląd na żywo)" : "Przywrócono listę drużyn z Supabase");
  }

  function loadApprovedTeams() {
    if (!supaUrl || !supaKey) return;
    fetch(
      supaUrl + "/rest/v1/teams?select=id,name,tag,logo_url,status,players(is_sub,faceit_elo,faceit_level)&status=eq.approved&order=created_at.asc",
      { headers: authHeaders(), cache: "no-store" }
    ).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    }).then(function (rows) {
      realApprovedTeams = (Array.isArray(rows) ? rows : []).map(function (row) {
        var players = Array.isArray(row.players) ? row.players : [];
        var elos = players
          .filter(function (p) { return p && !p.is_sub && p.faceit_elo != null && !isNaN(Number(p.faceit_elo)); })
          .map(function (p) { return Number(p.faceit_elo); });
        var avgElo = elos.length ? Math.round(elos.reduce(function (a, b) { return a + b; }, 0) / elos.length) : null;
        return {
          id: Number(row.id),
          name: String(row.name || "").trim() || ("Drużyna #" + row.id),
          tag: String(row.tag || "").trim(),
          logoUrl: safeExternal(row.logo_url),
          avgElo: avgElo,
          monogram: teamMonogram(row)
        };
      });
      if (!demoMode) {
        approvedTeams = realApprovedTeams.slice();
        resetDraw(true);
      }
    }).catch(function () {
      toast("Nie udało się pobrać zatwierdzonych drużyn z Supabase");
      renderAll();
    });
  }

  /* Algorytm parowania z obsługą BYE (dla N niebędącego potęgą 2) i koszyków */
  function randInt(n) {
    if (!n || n < 1) return 0;
    if (window.crypto && window.crypto.getRandomValues) {
      var buf = new Uint32Array(1);
      window.crypto.getRandomValues(buf);
      return buf[0] % n;
    }
    return Math.floor(Math.random() * n);
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = randInt(i + 1);
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function buildDrawPlan(teams, mode) {
    if (!teams.length) return [];
    if (teams.length === 1) return [{ team1: teams[0], team2: null }];

    var n = teams.length;
    var pow2 = 1;
    while (pow2 < n) pow2 *= 2;
    var byeCount = pow2 - n; // liczba automatycznych wolnych losów
    var matchSlots = pow2 / 2;

    if (mode === "seeded") {
      var sorted = teams.slice().sort(function (a, b) {
        return (b.avgElo == null ? -1 : b.avgElo) - (a.avgElo == null ? -1 : a.avgElo);
      });
      var byeTeams = sorted.slice(0, byeCount);
      var rest = sorted.slice(byeCount);
      var half = Math.ceil(rest.length / 2);
      var pot1 = shuffle(rest.slice(0, half));
      var pot2 = shuffle(rest.slice(half));

      var seededMatches = [];
      for (var i = 0; i < pot1.length; i++) {
        seededMatches.push({ team1: pot1[i], team2: pot2[i] || null });
      }
      var byeEntries = byeTeams.map(function (t) { return { team1: t, team2: null }; });
      return distributeByes(seededMatches, byeEntries, matchSlots);
    }

    var pool = shuffle(teams);
    var realCount = n - matchSlots; // liczba realnych par 1v1
    var realMatches = [];
    for (var r = 0; r < realCount; r++) {
      realMatches.push({ team1: pool[r * 2], team2: pool[r * 2 + 1] });
    }
    var randomByes = [];
    for (var b = realCount * 2; b < pool.length; b++) {
      randomByes.push({ team1: pool[b], team2: null });
    }
    return distributeByes(realMatches, randomByes, matchSlots);
  }

  function distributeByes(realMatches, byeMatches, totalSlots) {
    if (!byeMatches.length) return realMatches;
    var result = new Array(totalSlots);
    // Rozkładamy BYE naprzemiennie, aby drabinka wyglądała równo
    var step = totalSlots / byeMatches.length;
    var byeIdx = 0;
    for (var i = 0; i < byeMatches.length; i++) {
      var pos = Math.min(totalSlots - 1, Math.round(i * step));
      while (result[pos] && pos < totalSlots - 1) pos++;
      result[pos] = byeMatches[byeIdx++];
    }
    var rIdx = 0;
    for (var s = 0; s < totalSlots; s++) {
      if (!result[s] && rIdx < realMatches.length) result[s] = realMatches[rIdx++];
    }
    return result.filter(Boolean);
  }

  /* Renderowanie UI */
  function makeLogoNode(team, cls) {
    var box = document.createElement("div");
    box.className = cls;
    if (team && team.logoUrl) {
      var img = document.createElement("img");
      img.src = team.logoUrl;
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      img.referrerPolicy = "no-referrer";
      img.addEventListener("error", function () {
        box.innerHTML = "";
        box.textContent = team.monogram;
      }, { once: true });
      box.appendChild(img);
    } else {
      box.textContent = team ? team.monogram : "?";
    }
    return box;
  }

  function setSlotCard(prefix, team, stateClass, isBye) {
    var card = prefix === "a" ? slotA : slotB;
    var logo = prefix === "a" ? slotALogo : slotBLogo;
    var tag = prefix === "a" ? slotATag : slotBTag;
    var name = prefix === "a" ? slotAName : slotBName;
    var elo = prefix === "a" ? slotAElo : slotBElo;

    card.className = "slot-card" + (stateClass ? " " + stateClass : "") + (isBye ? " is-bye" : "");
    logo.innerHTML = "";
    if (isBye) {
      var byeSpan = document.createElement("span");
      byeSpan.className = "slot-mono";
      byeSpan.textContent = "BYE";
      logo.appendChild(byeSpan);
      tag.textContent = "AUTOMATYCZNY AWANS";
      name.textContent = "Wolny los";
      elo.textContent = "Bez meczu w 1. rundzie";
      return;
    }
    if (!team) {
      var qSpan = document.createElement("span");
      qSpan.className = "slot-mono";
      qSpan.textContent = "?";
      logo.appendChild(qSpan);
      tag.textContent = "OCZEKUJE";
      name.textContent = "Gotowy do losowania";
      elo.textContent = "";
      return;
    }
    if (team.logoUrl) {
      var img = document.createElement("img");
      img.src = team.logoUrl;
      img.alt = team.name;
      img.loading = "lazy";
      img.decoding = "async";
      img.referrerPolicy = "no-referrer";
      img.addEventListener("error", function () {
        logo.innerHTML = "";
        var sp = document.createElement("span");
        sp.className = "slot-mono";
        sp.textContent = team.monogram;
        logo.appendChild(sp);
      }, { once: true });
      logo.appendChild(img);
    } else {
      var sp2 = document.createElement("span");
      sp2.className = "slot-mono";
      sp2.textContent = team.monogram;
      logo.appendChild(sp2);
    }
    tag.textContent = team.tag ? "[" + team.tag + "]" : "DRUŻYNA";
    name.textContent = team.name;
    elo.textContent = team.avgElo != null ? ("Śr. ELO: " + team.avgElo) : "";
  }

  function drawnTeamIdsSet() {
    var set = {};
    for (var i = 0; i < revealedCount; i++) {
      var p = drawPlan[i];
      if (!p) continue;
      if (p.team1) set[p.team1.id] = true;
      if (p.team2) set[p.team2.id] = true;
    }
    return set;
  }

  function renderPool(activeTeamId) {
    if (!poolList) return;
    poolList.innerHTML = "";
    var drawn = drawnTeamIdsSet();
    var displayList = approvedTeams.slice();
    if (drawMode === "seeded") {
      displayList.sort(function (a, b) {
        return (b.avgElo == null ? -1 : b.avgElo) - (a.avgElo == null ? -1 : a.avgElo);
      });
    }
    var half = Math.ceil(displayList.length / 2);
    var remaining = 0;

    displayList.forEach(function (team, idx) {
      var isDrawn = !!drawn[team.id];
      if (!isDrawn) remaining++;
      var item = document.createElement("div");
      item.className = "pool-item" + (isDrawn ? " is-drawn" : "") + (activeTeamId === team.id ? " is-active" : "");
      item.appendChild(makeLogoNode(team, "pool-logo"));

      var info = document.createElement("div");
      info.className = "pool-info";
      var nm = document.createElement("div");
      nm.className = "pool-name";
      nm.textContent = (team.tag ? "[" + team.tag + "] " : "") + team.name;
      info.appendChild(nm);

      var sub = document.createElement("div");
      sub.className = "pool-sub";
      if (drawMode === "seeded") {
        var pot = document.createElement("span");
        pot.className = "pot-pill" + (idx >= half ? " pot-pill--2" : "");
        pot.textContent = idx < half ? "Koszyk 1" : "Koszyk 2";
        sub.appendChild(pot);
      }
      var eloSpan = document.createElement("span");
      eloSpan.textContent = team.avgElo != null ? ("ELO " + team.avgElo) : "Brak ELO";
      sub.appendChild(eloSpan);
      info.appendChild(sub);
      item.appendChild(info);
      poolList.appendChild(item);
    });

    if (!displayList.length) {
      var empty = document.createElement("div");
      empty.className = "pool-empty";
      var msg = document.createElement("p");
      msg.textContent = "Brak zatwierdzonych drużyn (status = 'approved') w Supabase.";
      empty.appendChild(msg);
      var demoBtn = document.createElement("button");
      demoBtn.type = "button";
      demoBtn.className = "pool-empty-btn";
      demoBtn.textContent = "Załaduj 8 testowych drużyn";
      demoBtn.addEventListener("click", function () { toggleDemoMode(true); });
      empty.appendChild(demoBtn);
      poolList.appendChild(empty);
    }
    if (poolCounter) poolCounter.textContent = "Pozostało " + remaining + " / " + displayList.length;
  }

  function renderPairs() {
    if (!pairsList) return;
    pairsList.innerHTML = "";
    var total = drawPlan.length;
    for (var i = 0; i < total; i++) {
      var card = document.createElement("article");
      var isRevealed = i < revealedCount;
      var isLatest = isRevealed && i === revealedCount - 1;
      card.className = "pair-card" + (isRevealed ? "" : " is-empty") + (isLatest ? " is-latest" : "");

      var head = document.createElement("div");
      head.className = "pair-head";
      var lbl = document.createElement("span");
      lbl.textContent = "Mecz " + (i + 1) + " · " + roundLabel;
      var st = document.createElement("span");
      st.textContent = isRevealed ? (drawPlan[i].team2 ? "Wylosowano" : "BYE") : "Oczekuje…";
      head.appendChild(lbl);
      head.appendChild(st);
      card.appendChild(head);

      var row = document.createElement("div");
      row.className = "pair-row";
      if (isRevealed) {
        var p = drawPlan[i];
        var t1 = document.createElement("div");
        t1.className = "pair-team";
        t1.appendChild(makeLogoNode(p.team1, "pair-team-logo"));
        var n1 = document.createElement("span");
        n1.className = "pair-team-name";
        n1.textContent = (p.team1.tag ? "[" + p.team1.tag + "] " : "") + p.team1.name;
        t1.appendChild(n1);
        row.appendChild(t1);

        if (p.team2) {
          var vs = document.createElement("span");
          vs.className = "pair-vs";
          vs.textContent = "VS";
          row.appendChild(vs);

          var t2 = document.createElement("div");
          t2.className = "pair-team";
          t2.appendChild(makeLogoNode(p.team2, "pair-team-logo"));
          var n2 = document.createElement("span");
          n2.className = "pair-team-name";
          n2.textContent = (p.team2.tag ? "[" + p.team2.tag + "] " : "") + p.team2.name;
          t2.appendChild(n2);
          row.appendChild(t2);
        } else {
          var bye = document.createElement("span");
          bye.className = "pair-bye";
          bye.textContent = "WOLNY LOS";
          row.appendChild(bye);
        }
      } else {
        var placeholder = document.createElement("span");
        placeholder.style.cssText = "font-size:12px;color:var(--dim)";
        placeholder.textContent = "Oczekuje na losowanie pary…";
        row.appendChild(placeholder);
      }
      card.appendChild(row);
      pairsList.appendChild(card);
    }
    var latestEl = pairsList.querySelector(".pair-card.is-latest");
    if (latestEl && latestEl.scrollIntoView) {
      try { latestEl.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (e) { /* starsze przeglądarki */ }
    }
    if (pairsCounter) pairsCounter.textContent = revealedCount + " / " + total;
  }

  function syncControls() {
    var total = drawPlan.length;
    var done = total > 0 && revealedCount >= total;
    var pct = total > 0 ? Math.round((revealedCount / total) * 100) : 0;
    document.body.classList.toggle("is-drawing", isAnimating);
    if (stageBar) stageBar.style.width = pct + "%";
    if (badgeDemo) badgeDemo.hidden = !demoMode;
    if (badgeRound) badgeRound.textContent = roundLabel;
    if (badgeMode) badgeMode.textContent = drawMode === "seeded" ? "Koszyki ELO" : "Pełne losowanie";
    if (badgeCount) badgeCount.textContent = approvedTeams.length + " " + pluralDruzyny(approvedTeams.length);
    if (btnDemo) {
      btnDemo.disabled = isAnimating;
      btnDemo.classList.toggle("is-active", demoMode);
      btnDemo.textContent = demoMode ? ("Wróć do bazy (" + realApprovedTeams.length + ")") : "Testowe drużyny";
    }
    if (btnDrawPair) btnDrawPair.disabled = isAnimating || total === 0 || done;
    if (btnDrawAll) btnDrawAll.disabled = isAnimating || total === 0 || done;
    if (btnReset) btnReset.disabled = !isAnimating && revealedCount === 0 && stageBanner.hidden;
    if (btnPublish) {
      btnPublish.disabled = isAnimating || !done || demoMode;
      btnPublish.textContent = demoMode ? "Tryb testowy (bez zapisu)" : "Zapisz i wyślij na Discorda";
    }
  }

  function renderAll() {
    renderPool();
    renderPairs();
    syncControls();
  }

  function resetDraw(quiet) {
    cancelAnim = true;
    isAnimating = false;
    resetLiveSync();
    applyAutoRoundLabel();
    drawPlan = buildDrawPlan(approvedTeams, drawMode);
    revealedCount = 0;
    setSlotCard("a", null, "", false);
    setSlotCard("b", null, "", false);
    if (stageKicker) {
      stageKicker.textContent = approvedTeams.length
        ? (demoMode ? "Tryb testowy · Gotowe do losowania" : "Gotowe do losowania")
        : "Brak drużyn";
    }
    if (stageSub) {
      stageSub.textContent = approvedTeams.length
        ? "Kliknij „Losuj kolejną parę” (Spacja) lub „Wylosuj całą drabinkę”"
        : "Zatwierdź drużyny w Supabase albo włącz „Testowe drużyny”, aby zobaczyć podgląd.";
    }
    if (stageMatchup) stageMatchup.hidden = true;
    if (stageBanner) stageBanner.hidden = true;
    renderAll();
    if (!quiet) toast("Losowanie zresetowane");
  }

  /* Lekkie konfetti w canvas (requestAnimationFrame, automatyczne zatrzymanie) */
  var confettiCanvas = document.getElementById("confetti");
  var confettiRaf = null;
  function launchConfetti(count) {
    if (!confettiCanvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var ctx = confettiCanvas.getContext("2d");
    var w = confettiCanvas.width = window.innerWidth;
    var h = confettiCanvas.height = window.innerHeight;
    var colors = ["#ef8fb8", "#e6c391", "#ffffff", "#ff6db7"];
    var parts = [];
    for (var i = 0; i < (count || 46); i++) {
      parts.push({
        x: w * 0.5 + (Math.random() - 0.5) * 320,
        y: h * 0.44 + (Math.random() - 0.5) * 80,
        vx: (Math.random() - 0.5) * 11,
        vy: -Math.random() * 9 - 2,
        size: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        color: colors[i % colors.length],
        life: 1
      });
    }
    if (confettiRaf) cancelAnimationFrame(confettiRaf);
    function frame() {
      ctx.clearRect(0, 0, w, h);
      var alive = false;
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28;
        p.rot += p.vrot;
        p.life -= 0.014;
        if (p.life <= 0) continue;
        alive = true;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      }
      if (alive) confettiRaf = requestAnimationFrame(frame);
      else { ctx.clearRect(0, 0, w, h); confettiRaf = null; }
    }
    confettiRaf = requestAnimationFrame(frame);
  }

  /* Płynna animacja ruletki przez requestAnimationFrame */
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function tickFade(prefix, interval) {
    var card = prefix === "a" ? slotA : slotB;
    if (!card || !card.animate) return;
    var dur = Math.max(90, Math.min(180, Math.round(interval * 0.55)));
    card.animate(
      [
        { opacity: .58, transform: "translateY(-2px) scale(.994)" },
        { opacity: 1, transform: "none" }
      ],
      { duration: dur, easing: "cubic-bezier(.2,.7,.2,1)" }
    );
  }

  function spinSlot(prefix, candidates, targetTeam, durationMs) {
    return new Promise(function (resolve) {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !candidates.length) {
        setSlotCard(prefix, targetTeam, "is-locked", false);
        resolve();
        return;
      }
      var start = performance.now();
      var lastStep = 0;
      // Losowa kolejność w ruletce — żadna drużyna nie ma stałej pozycji
      var order = shuffle(candidates);
      var idx = randInt(order.length);

      function tick(now) {
        if (cancelAnim) { resolve(); return; }
        var t = Math.min(1, (now - start) / durationMs);
        // Zwalniający odstęp: 65 ms na starcie -> 585 ms pod koniec
        var interval = 65 + Math.pow(t, 2.6) * 520;
        if (now - lastStep >= interval) {
          lastStep = now;
          idx = (idx + 1) % order.length;
          var cand = order[idx];
          setSlotCard(prefix, cand, "is-spinning is-tick", false);
          tickFade(prefix, interval);
          renderPool(cand.id);
        }
        if (t < 1) {
          requestAnimationFrame(tick);
        } else {
          setSlotCard(prefix, targetTeam, "is-locked", false);
          renderPool(targetTeam ? targetTeam.id : null);
          resolve();
        }
      }
      requestAnimationFrame(tick);
    });
  }

  function remainingCandidates() {
    var drawn = drawnTeamIdsSet();
    var left = approvedTeams.filter(function (t) { return !drawn[t.id]; });
    return left.length ? left : approvedTeams.slice();
  }

  /* Zapis wylosowanej pary od razu do public.matches (drabinka na stronie aktualizuje się na żywo) */
  function deletePairingRound(label) {
    if (!auth || !supaUrl || !supaKey || !label) return Promise.resolve();
    return fetch(
      supaUrl + "/rest/v1/matches?round_label=eq." + encodeURIComponent(label) + "&status=eq.pairing",
      { method: "DELETE", headers: authHeaders() }
    ).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
    });
  }

  /* Automatyczne odświeżenie wiadomości #drabinka przez bezpieczną Edge Function bot-command */
  var botRefreshTimer = null;
  function notifyBracketChanged() {
    if (demoMode || !auth || !supaUrl || !supaKey) return;
    clearTimeout(botRefreshTimer);
    botRefreshTimer = setTimeout(function () {
      ensureFreshSession().then(function (ok) {
        if (!ok) return;
        return fetch(supaUrl + "/functions/v1/bot-command", {
          method: "POST",
          headers: authHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify({ action: "refresh_bracket", payload: {} })
        });
      }).catch(function () { /* ciche — błąd nie blokuje losowania */ });
    }, 1500);
  }

  function doSyncPairLive(pair, label) {
    if (!auth || !supaUrl || !supaKey || !pair || !pair.team1) return Promise.resolve();
    var prep = Promise.resolve();
    if (!liveTouched) {
      liveTouched = true;
      liveSavedRound = label;
      prep = deletePairingRound(label).catch(function () { /* polityka delete może być niedostępna */ });
    }
    var nowIso = new Date().toISOString();
    var row = {
      id: Date.now() * 100 + revealedCount + 1,
      team1_id: pair.team1.id,
      team2_id: pair.team2 ? pair.team2.id : null,
      round_label: label,
      scheduled_at: null,
      scheduled_label: pair.team2 ? "Do ustalenia" : "Wolny los (BYE)",
      team1_confirmed: false,
      team2_confirmed: false,
      status: "pairing",
      note: "Losowanie na żywo",
      created_at: nowIso,
      updated_at: nowIso
    };
    return prep.then(function () {
      return fetch(supaUrl + "/rest/v1/matches", {
        method: "POST",
        headers: authHeaders({ "Content-Type": "application/json", Prefer: "return=minimal" }),
        body: JSON.stringify([row])
      });
    }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      notifyBracketChanged();
    }).catch(function () {
      if (!liveSyncWarned) {
        liveSyncWarned = true;
        toast("Nie udało się zapisać pary na żywo — uruchom supabase-setup.sql (uprawnienia matches)");
      }
    });
  }

  function syncPairLive(pair) {
    if (demoMode || !pair) return;
    var label = roundLabel;
    liveQueue = liveQueue.then(function () { return doSyncPairLive(pair, label); });
  }

  function resetLiveSync() {
    var label = liveSavedRound;
    var wasTouched = liveTouched;
    liveTouched = false;
    liveSavedRound = "";
    if (!wasTouched || !label) return;
    liveQueue = liveQueue.then(function () {
      return deletePairingRound(label).catch(function () { /* ignoruj */ });
    });
  }

  async function drawNextPair() {
    if (isAnimating || revealedCount >= drawPlan.length) return;
    isAnimating = true;
    cancelAnim = false;
    if (stageBanner) stageBanner.hidden = true;
    if (stageMatchup) stageMatchup.hidden = true;
    syncControls();

    var pair = drawPlan[revealedCount];
    var matchNo = revealedCount + 1;
    if (stageKicker) stageKicker.textContent = roundLabel + " · Mecz " + matchNo + " z " + drawPlan.length;
    if (stageSub) stageSub.textContent = "Losowanie pary na żywo…";

    setSlotCard("a", null, "", false);
    setSlotCard("b", null, "", false);

    var candsA = remainingCandidates();
    await spinSlot("a", candsA, pair.team1, 5600);
    if (cancelAnim) { isAnimating = false; syncControls(); return; }

    await sleep(1500);
    if (cancelAnim) { isAnimating = false; syncControls(); return; }

    if (pair.team2) {
      var candsB = remainingCandidates().filter(function (t) { return t.id !== pair.team1.id; });
      await spinSlot("b", candsB.length ? candsB : candsA, pair.team2, 6200);
      if (cancelAnim) { isAnimating = false; syncControls(); return; }
      var matchTitle = (pair.team1.tag ? "[" + pair.team1.tag + "] " : "") + pair.team1.name + "  VS  " + (pair.team2.tag ? "[" + pair.team2.tag + "] " : "") + pair.team2.name;
      if (stageSub) stageSub.textContent = "Mecz #" + matchNo + " · Best of 3";
      if (stageMatchup) {
        stageMatchup.textContent = matchTitle;
        stageMatchup.hidden = false;
      }
    } else {
      setSlotCard("b", null, "is-locked", true);
      if (stageSub) stageSub.textContent = pair.team1.name + " otrzymuje wolny los (BYE) i przechodzi dalej!";
      if (stageMatchup) {
        stageMatchup.textContent = (pair.team1.tag ? "[" + pair.team1.tag + "] " : "") + pair.team1.name + "  →  WOLNY LOS";
        stageMatchup.hidden = false;
      }
      await sleep(6200);
      if (cancelAnim) { isAnimating = false; syncControls(); return; }
    }

    revealedCount++;
    syncPairLive(pair);
    launchConfetti(revealedCount >= drawPlan.length ? 110 : 56);
    await sleep(1700);
    isAnimating = false;
    if (revealedCount >= drawPlan.length && stageKicker) {
      stageKicker.textContent = "Drabinka wylosowana!";
    }
    renderAll();
  }

  async function drawAllPairs() {
    if (isAnimating || revealedCount >= drawPlan.length) return;
    cancelAnim = false;
    while (revealedCount < drawPlan.length && !cancelAnim) {
      await drawNextPair();
    }
    if (!cancelAnim) {
      if (stageKicker) stageKicker.textContent = "Wszystkie pary wylosowane!";
      if (stageSub) {
        stageSub.textContent = demoMode
          ? "Podgląd trybu testowego gotowy — wciśnij H dla pełnego kadru OBS."
          : "Gotowe do zapisu i publikacji na Discordzie.";
      }
    }
    renderAll();
  }

  /* Zapis przez bezpieczną Edge Function (service_role + DISCORD_WEBHOOK_URL tylko po stronie serwera) */
  function publishDraw() {
    if (demoMode) {
      toast("Tryb testowy — wróć do bazy, aby zapisać prawdziwe losowanie");
      return;
    }
    if (isAnimating || revealedCount < drawPlan.length || !drawPlan.length) return;
    if (!auth) { showAuthGate("Sesja wygasła — zaloguj się ponownie."); return; }

    btnPublish.disabled = true;
    btnPublish.textContent = "Zapisywanie i wysyłka…";
    if (stageBanner) stageBanner.hidden = true;

    ensureFreshSession().then(function (ok) {
      if (!ok) throw new Error("Sesja wygasła — zaloguj się ponownie.");
      return fetch(supaUrl + "/functions/v1/draw-bracket", {
        method: "POST",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({
          round_label: roundLabel,
          mode: drawMode,
          replace_round: !!(replaceRoundCheck && replaceRoundCheck.checked),
          send_discord: true,
          pairs: drawPlan.map(function (p) {
            return { team1_id: p.team1.id, team2_id: p.team2 ? p.team2.id : null };
          })
        })
      });
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (json) {
        if (!res.ok) {
          var errMsg = json.error || json.message || ("Błąd serwera (" + res.status + ")");
          if (res.status === 404) {
            errMsg = "Edge Function draw-bracket nie została jeszcze wdrożona w Supabase.";
          }
          throw new Error(errMsg);
        }
        return json;
      });
    }).then(function (res) {
      var count = Number(res.saved_count) || drawPlan.length;
      liveTouched = false;
      liveSavedRound = "";
      if (stageBanner) {
        stageBanner.hidden = false;
        stageBanner.className = "stage-banner" + (res.warning ? " is-warn" : "");
        stageBanner.textContent = res.warning
          ? ("Zapisano " + count + " meczów w public.matches. Uwaga: " + res.warning)
          : ("Zapisano " + count + " meczów w public.matches (status 'pairing') i wysłano ogłoszenie na Discorda!");
      }
      toast("Zapisano " + count + " meczów!");
      notifyBracketChanged();
    }).catch(function (err) {
      var msg = (err && err.message) || "Nie udało się zapisać losowania.";
      if (stageBanner) {
        stageBanner.hidden = false;
        stageBanner.className = "stage-banner is-warn";
        stageBanner.textContent = msg;
      }
      toast(msg);
    }).finally(function () {
      btnPublish.textContent = "Zapisz i wyślij na Discorda";
      syncControls();
    });
  }

  /* Obsługa przycisków */
  if (btnDemo) btnDemo.addEventListener("click", function () { toggleDemoMode(); });
  if (btnDrawPair) btnDrawPair.addEventListener("click", drawNextPair);
  if (btnDrawAll) btnDrawAll.addEventListener("click", drawAllPairs);
  if (btnReset) btnReset.addEventListener("click", function () {
    cancelAnim = true;
    resetDraw(false);
  });
  if (btnPublish) btnPublish.addEventListener("click", publishDraw);

  if (roundInput) {
    roundInput.addEventListener("input", function () {
      roundAuto = false;
      roundLabel = roundInput.value.trim() || "Ćwierćfinał";
      syncRoundPresets();
      renderPairs();
      syncControls();
    });
  }
  document.querySelectorAll(".preset-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      roundAuto = false;
      roundLabel = btn.getAttribute("data-round") || "Ćwierćfinał";
      if (roundInput) roundInput.value = roundLabel;
      syncRoundPresets();
      renderPairs();
      syncControls();
    });
  });

  document.querySelectorAll(".mode-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var next = btn.getAttribute("data-mode");
      if (next === drawMode || isAnimating) return;
      drawMode = next === "seeded" ? "seeded" : "random";
      document.querySelectorAll(".mode-btn").forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
      });
      resetDraw(true);
      toast(drawMode === "seeded" ? "Tryb: Koszyki ELO" : "Tryb: Pełne losowanie");
    });
  });

  function toggleObsMode(force) {
    var next = typeof force === "boolean" ? force : !document.body.classList.contains("is-obs");
    document.body.classList.toggle("is-obs", next);
    if (controlDock) controlDock.hidden = next;
    if (obsRestore) obsRestore.hidden = !next;
  }

  function syncFullscreenLabel() {
    if (!btnFullscreen) return;
    btnFullscreen.textContent = document.fullscreenElement ? "Wyjdź z pełnego ekranu [F]" : "Pełny ekran [F]";
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(function () { /* przeglądarka odmówiła */ });
      }
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(function () { /* ignoruj */ });
    }
  }
  if (btnFullscreen) btnFullscreen.addEventListener("click", toggleFullscreen);
  document.addEventListener("fullscreenchange", syncFullscreenLabel);
  syncFullscreenLabel();

  if (btnObs) btnObs.addEventListener("click", function () { toggleObsMode(true); });
  if (btnObsExit) btnObsExit.addEventListener("click", function () { toggleObsMode(false); });
  document.addEventListener("keydown", function (e) {
    var t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
    if (e.key === "h" || e.key === "H") { toggleObsMode(); return; }
    if ((e.key === "f" || e.key === "F") && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); toggleFullscreen(); return; }
    if (e.code === "Space" && (!studio || !studio.hidden) && !(t && t.tagName === "BUTTON")) {
      e.preventDefault();
      drawNextPair();
    }
  });

  initAuth();
})();
