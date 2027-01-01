(function () {
  "use strict";

  var cfg = window.SUPABASE_CONFIG || {};
  var cloudUrl = String(cfg.url || "").replace(/\/+$/, "");
  var cloudKey = String(cfg.anonKey || "");
  var cloudReady = !!(cloudUrl && cloudKey);

  var listEl = document.getElementById("wyn-list");
  var filterEl = document.getElementById("wyn-filters");
  var countEl = document.getElementById("wyn-count");

  var state = {
    results: [],
    teams: {},
    rounds: {},
    activeRound: "",
    loaded: false,
    error: false
  };

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function safeExternal(value) {
    var url = String(value == null ? "" : value).trim();
    return /^https:\/\//i.test(url) ? url : "";
  }

  function teamLabel(id) {
    var t = state.teams[String(id)];
    if (!t) return "Drużyna #" + (id === null || id === undefined ? "?" : id);
    return (t.tag ? "[" + t.tag + "] " : "") + t.name;
  }

  function formatDate(value) {
    if (!value) return "";
    var d = new Date(value);
    if (isNaN(d.getTime())) return "";
    try {
      return d.toLocaleString("pl-PL", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
    } catch (e) { return ""; }
  }

  function get(url) {
    return fetch(url, {
      headers: { apikey: cloudKey, Authorization: "Bearer " + cloudKey },
      cache: "no-store"
    }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    });
  }

  function fetchAll() {
    if (!cloudReady) {
      state.loaded = true;
      state.error = true;
      render();
      return;
    }
    Promise.all([
      get(cloudUrl + "/rest/v1/match_results?select=match_id,team1_id,team2_id,winner_team_id,score1,score2,map_name,faceit_url,created_at&order=created_at.desc&limit=200"),
      get(cloudUrl + "/rest/v1/teams?select=id,name,tag&status=eq.approved&limit=1000"),
      get(cloudUrl + "/rest/v1/matches?select=id,round_label")
    ]).then(function (out) {
      var results = Array.isArray(out[0]) ? out[0] : [];
      var teams = Array.isArray(out[1]) ? out[1] : [];
      var matches = Array.isArray(out[2]) ? out[2] : [];

      var lookup = {};
      teams.forEach(function (t) {
        if (t && t.id !== null && t.id !== undefined) {
          lookup[String(t.id)] = { name: String(t.name || "").trim(), tag: String(t.tag || "").trim() };
        }
      });
      var roundById = {};
      matches.forEach(function (m) {
        if (m && m.id !== null && m.id !== undefined && m.round_label) {
          roundById[String(m.id)] = String(m.round_label);
        }
      });

      results = results.filter(function (r) {
        if (!r || r.team1_id === null || r.team1_id === undefined || r.team2_id === null || r.team2_id === undefined) return false;
        return !!lookup[String(r.team1_id)] && !!lookup[String(r.team2_id)];
      });
      results.map(function (r) {
        r._round = r.match_id !== null && r.match_id !== undefined ? (roundById[String(r.match_id)] || "") : "";
        return r;
      });
      results.sort(function (a, b) { return String(b.created_at || "").localeCompare(String(a.created_at || "")); });

      state.teams = lookup;
      state.rounds = roundById;
      state.results = results;
      state.loaded = true;
      state.error = false;
      if (state.activeRound && results.every(function (r) { return r._round !== state.activeRound; })) {
        state.activeRound = "";
      }
      render();
    }).catch(function () {
      state.loaded = true;
      state.error = true;
      render();
    });
  }

  function renderFilters() {
    if (!filterEl) return;
    filterEl.innerHTML = "";
    var labels = [];
    state.results.forEach(function (r) {
      if (r._round && labels.indexOf(r._round) === -1) labels.push(r._round);
    });
    if (!labels.length) return;

    function chip(label, value) {
      var b = el("button", "wyn-chip" + (state.activeRound === value ? " is-on" : ""), label);
      b.type = "button";
      b.addEventListener("click", function () {
        state.activeRound = value;
        render();
      });
      return b;
    }
    filterEl.appendChild(chip("Wszystkie", ""));
    labels.forEach(function (label) { filterEl.appendChild(chip(label, label)); });
  }

  function render() {
    if (!listEl) return;
    renderFilters();
    listEl.innerHTML = "";

    if (!state.loaded) return;
    if (state.error) {
      listEl.appendChild(el("p", "teams-empty", "Nie udało się wczytać wyników. Odśwież stronę za chwilę."));
      if (countEl) countEl.textContent = "";
      return;
    }
    var rows = state.results.filter(function (r) {
      return !state.activeRound || r._round === state.activeRound;
    });
    if (countEl) {
      countEl.textContent = state.results.length
        ? "Wyniki: " + rows.length + (state.activeRound ? " · runda: " + state.activeRound : "")
        : "";
    }
    if (!rows.length) {
      listEl.appendChild(el("p", "teams-empty", state.activeRound
        ? "Brak wyników w tej rundzie."
        : "Brak rozegranych meczów. Wyniki pojawią się tutaj automatycznie."));
      return;
    }

    rows.forEach(function (r) {
      var row = el("article", "match-row match-row--result");
      var meta = el("div", "match-meta");
      if (r._round) meta.appendChild(el("span", "match-round", r._round));
      if (r.map_name) meta.appendChild(el("span", "match-map", r.map_name));
      var faceit = safeExternal(r.faceit_url);
      if (faceit) {
        var link = el("a", "match-faceit", "Pokój FACEIT");
        link.href = faceit;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        meta.appendChild(link);
      }
      var when = formatDate(r.created_at);
      if (when) meta.appendChild(el("span", "match-time", when));
      row.appendChild(meta);

      var sides = el("div", "match-sides");
      var id1 = String(r.team1_id), id2 = String(r.team2_id);
      var win = r.winner_team_id === null || r.winner_team_id === undefined ? "" : String(r.winner_team_id);
      if (!win && r.score1 !== null && r.score1 !== undefined && r.score2 !== null && r.score2 !== undefined && Number(r.score1) !== Number(r.score2)) {
        win = Number(r.score1) > Number(r.score2) ? id1 : id2;
      }
      var n1 = el("span", "match-team" + (win && win === id1 ? " is-winner" : ""), teamLabel(r.team1_id));
      var sc = el("span", "match-score", (r.score1 === null || r.score1 === undefined ? "—" : r.score1) + " : " + (r.score2 === null || r.score2 === undefined ? "—" : r.score2));
      var n2 = el("span", "match-team" + (win && win === id2 ? " is-winner" : ""), teamLabel(r.team2_id));
      sides.appendChild(n1);
      sides.appendChild(sc);
      sides.appendChild(n2);
      row.appendChild(sides);
      listEl.appendChild(row);
    });
  }

  var burger = document.getElementById("nav-burger");
  var links = document.getElementById("nav-links");
  if (burger && links) {
    burger.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
  var rok = document.getElementById("rok");
  if (rok) rok.textContent = String(new Date().getFullYear());

  render();
  fetchAll();
  setInterval(function () {
    if (!document.hidden) fetchAll();
  }, 60000);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) fetchAll();
  });
})();
