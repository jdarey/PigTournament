(function () {
  "use strict";

  var STORAGE_KEY = "bigpig.data.v2";
  var PLACEHOLDER = /^(drużyna|zwycięzca|nazwa drużyny|wolne miejsce|)$/i;
  var cloudTeams = [];
  var cloudTeamsSig = "";

  var BP_H = 96;
  var BP_G = 16;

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

  function loadData() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      return JSON.parse(raw) || {};
    } catch (e) { return {}; }
  }

  function getRounds() {
    var data = loadData();
    var rounds = Array.isArray(data.bracket) && data.bracket.length ? data.bracket : DEFAULT_BRACKET;
    if (cloudTeams.length) {
      rounds = JSON.parse(JSON.stringify(rounds));
      var qf = (rounds[0] && rounds[0].matches) || [];
      qf.forEach(function (m, i) {
        var a = cloudTeams[i * 2];
        var b = cloudTeams[i * 2 + 1];
        if (a && isPlaceholder(m.a)) m.a = a.name;
        if (b && isPlaceholder(m.b)) m.b = b.name;
      });
    }
    return { rounds: rounds, notes: data.notes || {} };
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

  var simOn = false;
  var picks = {};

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
        card.className = "bp-match";
        var mh = document.createElement("div");
        mh.className = "bp-match-head";
        var no = document.createElement("span");
        no.className = "bp-match-no";
        no.textContent = "Mecz " + (mi + 1);
        mh.appendChild(no);
        card.appendChild(mh);

        var seedA = r === 0 ? pad2(mi * 2 + 1) : "";
        var seedB = r === 0 ? pad2(mi * 2 + 2) : "";
        if (simOn) {
          if (picks[pickKey(r, mi)]) card.className += " is-decided";
          card.appendChild(simRow(r, mi, "a", rounds, seedA));
          card.appendChild(simRow(r, mi, "b", rounds, seedB));
        } else {
          var na = scoreNum(m.sa);
          var nb = scoreNum(m.sb);
          var haveScore = na !== null && nb !== null;
          var a = staticName(r, mi, "a", rounds);
          var b = staticName(r, mi, "b", rounds);
          card.appendChild(staticRow(a.name, m.sa, haveScore && na > nb, a.todo, seedA));
          card.appendChild(staticRow(b.name, m.sb, haveScore && nb > na, b.todo, seedB));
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
    if (status) status.textContent = simOn
      ? (hasPicks ? "Klikaj zwycięzców meczów — wybór możesz zmienić w każdej chwili." : "Włączony — klikaj drużyny, które wygrywają mecze.")
      : "Wyłączony — włącz i sprawdź, kto wygra turniej.";
    if (reset) reset.hidden = !simOn || !hasPicks;
    if (random) random.hidden = !simOn;
    if (hint) hint.hidden = !simOn;

    var champ = null;
    if (simOn && rounds.length) {
      var last = rounds.length - 1;
      var count = (rounds[last].matches || []).length;
      if (count) champ = winnerName(last, count - 1, rounds);
    }
    if (banner) banner.hidden = !champ;
    if (nameEl && champ) nameEl.textContent = "🐷 " + champ;
  }

  var simToggle = document.getElementById("bp-sim-toggle");
  if (simToggle) {
    simToggle.addEventListener("click", function () {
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

  (function loadCloud() {
    var cfg = window.SUPABASE_CONFIG || {};
    var url = String(cfg.url || "").replace(/\/+$/, "");
    var key = String(cfg.anonKey || "");
    if (!url || !key) return;
    var table = cfg.table || "site_content";
    var row = cfg.row || "main";
    fetch(url + "/rest/v1/" + table + "?id=eq." + encodeURIComponent(row) + "&select=data", {
      headers: { apikey: key, Authorization: "Bearer " + key },
      cache: "no-store"
    }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    }).then(function (rows) {
      if (!rows || !rows.length || !rows[0] || !rows[0].data) return;
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(rows[0].data)); } catch (e) { /* brak miejsca */ }
      renderBracket();
    }).catch(function () { /* brak chmury — zostają dane z tej przeglądarki */ });
  })();

  window.addEventListener("storage", function (e) {
    if (e.key === STORAGE_KEY) renderBracket();
  });

  function loadTeams() {
    var cfg = window.SUPABASE_CONFIG || {};
    var url = String(cfg.url || "").replace(/\/+$/, "");
    var key = String(cfg.anonKey || "");
    if (!url || !key) return;
    fetch(url + "/rest/v1/teams?select=name,tag,created_at,players(is_sub,faceit_elo)&status=eq.approved&order=created_at.desc", {
      headers: { apikey: key, Authorization: "Bearer " + key },
      cache: "no-store"
    }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    }).then(function (rows) {
      if (!Array.isArray(rows)) return;
      var nextTeams = rows.map(function (t) {
        var elos = (Array.isArray(t.players) ? t.players : [])
          .filter(function (p) { return p && p.is_sub !== true && p.faceit_elo !== null && p.faceit_elo !== undefined; })
          .map(function (p) { return Number(p.faceit_elo); })
          .filter(function (v) { return !isNaN(v); });
        var avgElo = elos.length ? Math.round(elos.reduce(function (a, b) { return a + b; }, 0) / elos.length) : null;
        return {
          name: String(t.name || "").trim(),
          tag: String(t.tag || "").trim(),
          avgElo: avgElo,
          createdAt: t.created_at || ""
        };
      }).filter(function (t) {
        return t.name && !/^wolne miejsce$/i.test(t.name);
      });
      nextTeams.sort(function (a, b) {
        if (a.avgElo === null && b.avgElo === null) return String(b.createdAt).localeCompare(String(a.createdAt));
        if (a.avgElo === null) return 1;
        if (b.avgElo === null) return -1;
        if (b.avgElo !== a.avgElo) return b.avgElo - a.avgElo;
        return String(b.createdAt).localeCompare(String(a.createdAt));
      });
      var sig = JSON.stringify(nextTeams);
      if (sig === cloudTeamsSig) return;
      cloudTeamsSig = sig;
      cloudTeams = nextTeams;
      renderBracket();
    }).catch(function () { /* tabela teams jeszcze nie istnieje — drabinka działa jak wcześniej */ });
  }

  loadTeams();
  setInterval(function () { if (!document.hidden) loadTeams(); }, 60000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) loadTeams(); });
})();
