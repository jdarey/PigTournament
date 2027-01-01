(function () {
  "use strict";

  var cfg = window.SUPABASE_CONFIG || {};
  var cloudUrl = String(cfg.url || "").replace(/\/+$/, "");
  var cloudKey = String(cfg.anonKey || "");
  var cloudReady = !!(cloudUrl && cloudKey);

  var listEl = document.getElementById("mec-list");
  var countEl = document.getElementById("mec-count");

  var state = {
    matches: [],
    teams: {},
    loaded: false,
    error: false
  };

  var STATUS_LABELS = {
    pairing: "Pary wylosowane",
    pending: "Oczekuje na zatwierdzenie",
    approved: "Termin zatwierdzony"
  };

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function teamLabel(id) {
    var t = state.teams[String(id)];
    if (!t) return "Drużyna #" + (id === null || id === undefined ? "?" : id);
    return (t.tag ? "[" + t.tag + "] " : "") + t.name;
  }

  function scheduleLabel(m) {
    if (m.scheduled_at) {
      var d = new Date(m.scheduled_at);
      if (!isNaN(d.getTime())) {
        try {
          return d.toLocaleString("pl-PL", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
        } catch (e) { /* starsze przeglądarki */ }
      }
    }
    return String(m.scheduled_label || "").trim() || "Termin do ustalenia";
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
      get(cloudUrl + "/rest/v1/matches?select=id,team1_id,team2_id,round_label,scheduled_at,scheduled_label,status,note&status=in.(pairing,pending,approved,finished)&order=scheduled_at.asc"),
      get(cloudUrl + "/rest/v1/match_results?select=match_id&limit=1000"),
      get(cloudUrl + "/rest/v1/teams?select=id,name,tag&status=eq.approved&limit=1000")
    ]).then(function (out) {
      var matches = Array.isArray(out[0]) ? out[0] : [];
      var results = Array.isArray(out[1]) ? out[1] : [];
      var teams = Array.isArray(out[2]) ? out[2] : [];

      var lookup = {};
      teams.forEach(function (t) {
        if (t && t.id !== null && t.id !== undefined) {
          lookup[String(t.id)] = { name: String(t.name || "").trim(), tag: String(t.tag || "").trim() };
        }
      });
      var resultIds = {};
      results.forEach(function (r) {
        if (r && r.match_id !== null && r.match_id !== undefined) resultIds[String(r.match_id)] = true;
      });

      var now = Date.now();
      matches = matches.filter(function (m) {
        if (!m || m.status === "rejected" || m.status === "finished") return false;
        if (resultIds[String(m.id)]) return false;
        if (m.team1_id === null || m.team1_id === undefined || !lookup[String(m.team1_id)]) return false;
        if (m.team2_id !== null && m.team2_id !== undefined && !lookup[String(m.team2_id)]) return false;
        if (!m.scheduled_at) return true;
        var t = Date.parse(m.scheduled_at);
        return isNaN(t) || t >= now - 6 * 3600 * 1000;
      });

      state.teams = lookup;
      state.matches = matches;
      state.loaded = true;
      state.error = false;
      render();
    }).catch(function () {
      state.loaded = true;
      state.error = true;
      render();
    });
  }

  function render() {
    if (!listEl) return;
    listEl.innerHTML = "";
    if (!state.loaded) return;
    if (state.error) {
      listEl.appendChild(el("p", "teams-empty", "Nie udało się wczytać meczów. Odśwież stronę za chwilę."));
      if (countEl) countEl.textContent = "";
      return;
    }
    if (countEl) {
      countEl.textContent = state.matches.length ? "Nadchodzące mecze: " + state.matches.length : "";
    }
    if (!state.matches.length) {
      listEl.appendChild(el("p", "teams-empty", "Brak zaplanowanych meczów. Pary pojawią się tutaj po wylosowaniu i zatwierdzeniu terminu."));
      return;
    }

    state.matches.forEach(function (m) {
      var row = el("article", "match-row");
      var meta = el("div", "match-meta");
      if (m.round_label) meta.appendChild(el("span", "match-round", m.round_label));
      if (m.status && STATUS_LABELS[m.status]) meta.appendChild(el("span", "match-status", STATUS_LABELS[m.status]));
      meta.appendChild(el("span", "match-time", scheduleLabel(m)));
      row.appendChild(meta);

      var sides = el("div", "match-sides");
      sides.appendChild(el("span", "match-team", teamLabel(m.team1_id)));
      sides.appendChild(el("span", "match-vs", "vs"));
      sides.appendChild(el("span", "match-team", teamLabel(m.team2_id)));
      row.appendChild(sides);

      if (m.note) row.appendChild(el("p", "match-note", m.note));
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
