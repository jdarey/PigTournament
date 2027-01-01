(function () {
  "use strict";

  var STORAGE_KEY = "bigpig.data.v2";
  var MAP_POOL = ["Mirage", "Inferno", "Ancient", "Nuke", "Dust2", "Anubis", "Train", "Cache"];

  var DEFAULT_DATA = {
    badge: "Turniej Counter-Strike 2 · rundy tygodniowe",
    lead: "PIG TOURNAMENT to turniej Counter-Strike 2 dla drużyn 5 na 5. Gramy w pełni online w drabince pucharowej: każda runda trwa tydzień, a wszystkie mecze to BO3. Liczba rund zależy od liczby zgłoszonych drużyn. Zapisy i cała komunikacja odbywają się na Discordzie.",
    hero: {
      primary: "Zapisz drużynę na Discordzie", primaryHref: "https://discord.gg/F2PPxBFXDT",
      secondary: "Zobacz drużyny", secondaryHref: "#druzyny"
    },
    sections: {
      schedule: { label: "Na bieżąco", title: "Mecze i wyniki", desc: "Nadchodzące mecze i ostatnie wyniki pobierane automatycznie z bazy turnieju. Terminy ustalacie z rywalami na kanale #umawianie-terminów." },
      format: { label: "Zasady gry", title: "Format rozgrywek", desc: "Drabinka pucharowa, wszystkie mecze BO3 z veto map. Liczba rund zależy od liczby zgłoszonych drużyn: im więcej drużyn, tym więcej rund przed finałem." },
      teams: { label: "Lista startowa", title: "Drużyny", desc: "Zatwierdzone drużyny i ich składy. Kliknij kartę, aby zobaczyć zawodników." },
      prizes: { hidden: true, label: "Gramy o chwałę", title: "Nagrody", desc: "W PIG TOURNAMENT wpisowe wynosi 0 zł, a nagród rzeczowych nie ma. Stawką jest tytuł Mistrza PIG TOURNAMENT, miejsce w historii turnieju i prawo do chwalenia się na Discordzie. Dla nas to nagroda najcenniejsza." },
      hall: { label: "Hall of Fame", title: "Historia zwycięzców", desc: "Każda edycja zostawia po sobie mistrza. Zapisujemy tu zwycięzców, składy i MVP — historia PIG TOURNAMENT rośnie z roku na rok." },
      faq: { label: "Pytania", title: "Częste pytania", desc: "Najczęstsze pytania o przebieg gry, transmisje i sprawy organizacyjne. Pełny regulamin jest na kanale #regulamin i w zakładce Regulamin." },
      signup: { label: "Zapisy", title: "Jak się zapisać" }
    },
    notes: {
      schedule: "Aktualności i komunikaty znajdziesz na kanale #ogłoszenia, a pełną drabinkę z wynikami na #drabinka oraz w zakładce Drabinka.",
      maps: "Veto map odbywa się przed każdym meczem. Pula map może się zmienić przed startem turnieju.",
      teams: "Lista aktualizuje się automatycznie po zatwierdzeniu drużyny. Szukasz ekipy? Zajrzyj na kanał #szukam-drużyny na Discordzie.",
      bracket: "Pełna drabinka z wynikami jest na stronie i na kanale #drabinka."
    },
    facts: { date: "rundy tygodniowe", start: "terminy na Discordzie", format: "5 vs 5", places: "wg zgłoszeń" },
    startAt: "",
    info: [
      { title: "Counter-Strike 2", text: "Turniej Counter-Strike 2 rozgrywany w pełni online. Mecze 5 na 5 na serwerach turniejowych." },
      { title: "Drużyny", text: "Składy 5 + 2: kapitan, czterech graczy i do dwóch rezerwowych. Warunki dla zawodników znajdziesz w sekcji Wymagania." },
      { title: "Wstęp wolny", text: "Wpisowe wynosi 0 zł, a nagród rzeczowych nie ma. Gramy o tytuł Mistrza PIG TOURNAMENT i miejsce w historii." },
      { title: "Stream i Discord", text: "Wybrane mecze komentujemy na żywo na Twitchu i YouTube, gdy są wolni komentatorzy." }
    ],
    schedule: [
      { time: "Etap 1", title: "Losowanie i start rundy", text: "Po losowaniu par macie tydzień (7 dni) na dogadanie terminu z rywalem i rozegranie meczu. Pary od razu trafiają do drabinki.", tag: "Na żywo" },
      { time: "Etap 2", title: "Mecz w ciągu tygodnia", text: "Termin ustalacie na kanale #umawianie-terminów. Mecz gramy BO3, a wynik trafia do drabinki. Po tygodniu zaczyna się kolejna runda.", tag: "BO3" },
      { time: "Etap 3", title: "Kolejne rundy", text: "Zwycięzcy awansują do następnej rundy, która znowu trwa tydzień. Liczba rund zależy od liczby zgłoszonych drużyn.", tag: "BO3" },
      { time: "Etap 4", title: "Finał", text: "Mecz o tytuł PIG TOURNAMENT do dwóch wygranych map, w tygodniu finału. Komentarz na żywo, jeśli komentatorzy są wolni.", tag: "Finał" }
    ],
    format: [
      { title: "Pierwsze rundy", text: "Pary losujemy na oficjalnym live i od razu trafiają do drabinki. Każda para ma tydzień (7 dni) na ustalenie terminu na #umawianie-terminów i rozegranie meczu.", bo: "BO3" },
      { title: "Kolejne rundy", text: "Kolejne rundy grają zwycięzcy poprzednich par. Termin każdego meczu ustalacie z rywalem na #umawianie-terminów, a wynik trafia do drabinki.", bo: "BO3" },
      { title: "Finał", text: "Jeden mecz o tytuł Mistrza PIG TOURNAMENT. Do dwóch wygranych map, z komentarzem na żywo, gdy komentatorzy są wolni.", bo: "BO3" }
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
    prizes: [
      "Tytuł Mistrza PIG TOURNAMENT, miejsce w Hall of Fame i prawo do chwalenia się na Discordzie",
      "Tytuł wicemistrza, miejsce w historii i dobra gra, którą wspomina się dłużej niż niejedno trofeum",
      "Miejsce na podium i satysfakcja z wygranych map"
    ],
    sponsors: [],
    hall: [
      { edition: "Edycja 01", date: "2027", team: "", players: "", mvp: "" }
    ],
    faq: [
      { q: "Jak przekazać wynik meczu?", a: "Wynik meczu w Hubie FACEIT pojawia się automatycznie na Discordzie i na stronie turnieju. Jeśli wyniku brakuje lub drużyny się nie dopasowały, zgłoś to administracji na Discordzie. Termin z rywalami ustalacie komendą /termin-meczu." },
      { q: "Czy gracz może grać w dwóch drużynach?", a: "Nie. Jeden gracz, konto Steam i konto FACEIT mogą należeć tylko do jednej drużyny." },
      { q: "Czy można zmienić skład po zatwierdzeniu?", a: "Zmiany w składzie lub dodanie rezerwowego po zatwierdzeniu drużyny wymagają zgody administracji." },
      { q: "Czy mogę grać z kamerą?", a: "Kamerka jest opcjonalna — możesz też przesłać własne zdjęcie, żeby stream wyglądał bardziej profesjonalnie. Osoby pełnoletnie decydują o swoim wizerunku samodzielnie. Osoby poniżej 18 lat potrzebują pisemnej zgody rodzica lub opiekuna: rodzic drukuje oświadczenie ze strony, podpisuje je odręcznie i wysyła zdjęcie telefonem. Zgodę można wycofać w każdej chwili." },
      { q: "Czy mecze są streamowane?", a: "Nie wszystkie. Wybrane mecze komentujemy na Twitchu i YouTube, gdy są wolni komentatorzy." },
      { q: "Czy spóźnienie oznacza walkower?", a: "Tak. Niezgłoszone spóźnienie powyżej 15 minut oznacza walkower i wykluczenie z turnieju. Podczas gry cała drużyna musi być na swoim kanale głosowym na Discordzie." },
      { q: "Czy osoby niepełnoletnie mogą grać?", a: "Tak, za zgodą rodzica lub opiekuna prawnego. Wzór oświadczenia do druku znajdziesz w zakładce Zgoda rodzica." }
    ],
    signup: {
      url: "https://discord.gg/F2PPxBFXDT", label: "Zapisz drużynę na Discordzie", note: "Nie masz jeszcze konta na serwerze? Dołącz: discord.gg/F2PPxBFXDT",
      lead: "Zgłoszenia przyjmujemy wyłącznie na Discordzie, na kanale #zapisy. Kapitan klika „Zarejestruj drużynę” i przechodzi przez kreator bota.",
      foot: "Gramy wesoło, ale fair. Szacunek dla rywali obowiązuje od pierwszej rundy."
    },
    live: {
      twitch: "https://www.twitch.tv/pig_tournament",
      youtube: "https://www.youtube.com/channel/UC9eTwJLZ7oM3g8M8aooESFw",
      instagram: "https://www.instagram.com/pigtournament/",
      tiktok: "https://www.tiktok.com/@pigtournament"
    },
    contact: "pigtournament@gmail.com"
  };

  var FALLBACK = {
    "facts.date": "do uzupełnienia",
    "facts.start": "godzina",
    "facts.places": "liczba drużyn",
    "info.2.title": "Do uzupełnienia",
    "info.3.title": "Do uzupełnienia",
    "prizes.0": "Tytuł i miejsce w historii",
    "prizes.1": "Tytuł wicemistrza i dobra gra",
    "prizes.2": "Miejsce na podium",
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

  function safeHref(value) {
    var url = String(value == null ? "" : value).trim();
    if (!url) return "";
    if (url.charAt(0) === "#" || url.charAt(0) === "/") return url;
    if (/^(https?:|mailto:)/i.test(url)) return url;
    if (/^[a-z0-9._~\/-]+(\?[^\s]*)?(#\S*)?$/i.test(url)) return url;
    return "";
  }
  function sponsorHref(value) {
    var raw = String(value == null ? "" : value).trim();
    if (!raw) return "";
    if (/^mailto:/i.test(raw)) return safeHref(raw);
    if (/^https?:\/\//i.test(raw)) return safeHref(raw);
    if (/^[a-z0-9-]+(\.[a-z0-9-]+)+([\/:?#][^\s]*)?$/i.test(raw)) return safeHref("https://" + raw);
    return "";
  }

  function isPlaceholderName(name) {
    return !name || /^(Drużyna|Zwycięzca|nazwa drużyny|Wolne miejsce)$/i.test(String(name).trim());
  }

  var data = load();

  function normalizeData(merged) {
    if (typeof merged.startAt !== "string") merged.startAt = "";
    if (merged.startAt && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(merged.startAt)) merged.startAt = "";
    if (!merged.sections) merged.sections = {};
    if (!merged.sections.prizes) merged.sections.prizes = clone(DEFAULT_DATA.sections.prizes);
    if (typeof merged.sections.prizes.hidden !== "boolean") merged.sections.prizes.hidden = true;
    merged.sponsors = (Array.isArray(merged.sponsors) ? merged.sponsors : [])
      .filter(function (s) { return s && typeof s === "object"; })
      .map(function (s) {
        var logo = String(s.logo || "").trim();
        if (!/^(data:image\/|https?:\/\/)/i.test(logo)) logo = "";
        var size = Number(s.size);
        if (!isFinite(size) || size <= 0) size = 40;
        size = Math.max(16, Math.min(280, Math.round(size)));
        return {
          name: String(s.name || "").slice(0, 80),
          logo: logo,
          url: sponsorHref(s.url),
          size: size
        };
      });
    if (!Array.isArray(merged.maps)) merged.maps = MAP_POOL.slice();
    if (merged.maps.indexOf("Cache") === -1) merged.maps.push("Cache");
    merged.maps.sort(function (a, b) { return MAP_POOL.indexOf(a) - MAP_POOL.indexOf(b); });
    if (merged.notes && typeof merged.notes.maps === "string" && /^W puli jest \d+ map:/i.test(merged.notes.maps)) {
      merged.notes.maps = DEFAULT_DATA.notes.maps;
    }
    if (Array.isArray(merged.info) && merged.info[3]) {
      if (!merged.info[3].title || /do uzupełnienia/i.test(merged.info[3].title)) merged.info[3].title = "Twitch i YouTube";
      if (!merged.info[3].text || /link do streama/i.test(merged.info[3].text)) merged.info[3].text = "Dwie transmisje na żywo w dniu turnieju.";
    }
    function swap(obj, key, oldText, newText) {
      if (obj && obj[key] === oldText) obj[key] = newText;
    }
    if (merged.sections && merged.sections.teams) {
      swap(merged.sections.teams, "desc",
        "W turnieju zagra 8 drużyn. Zgłoszenia z kanału #zapisy trafiają na listę po kolei — kto pierwszy, ten lepszy.",
        "W turnieju zagra 8 drużyn. Zgłoszenia przez bota na Discordzie trafiają na listę po weryfikacji i zatwierdzeniu przez admina.");
    }
    if (merged.sections && merged.sections.prizes) {
      swap(merged.sections.prizes, "label", "Bez nagród", "Gramy o chwałę");
      swap(merged.sections.prizes, "desc",
        "W PIG TOURNAMENT nie ma nagród. Nie ma pucharu, medali ani wpisowego. Gramy dla dobrej zabawy i tytułu.",
        "W PIG TOURNAMENT wpisowe wynosi 0 zł, a nagród rzeczowych nie ma. Stawką jest tytuł Mistrza PIG TOURNAMENT, miejsce w historii turnieju i prawo do chwalenia się na Discordzie. Dla nas to nagroda najcenniejsza.");
    }
    if (Array.isArray(merged.prizes)) {
      if (merged.prizes[0] === "Nic nie ma do wygrania — tylko tytuł i dobra zabawa")
        merged.prizes[0] = "Tytuł Mistrza PIG TOURNAMENT, miejsce w Hall of Fame i prawo do chwalenia się na Discordzie";
      if (merged.prizes[1] === "Nic do wygrania — liczy się dobra gra")
        merged.prizes[1] = "Tytuł wicemistrza, miejsce w historii i dobra gra, którą wspomina się dłużej niż niejedno trofeum";
      if (merged.prizes[2] === "Nic do wygrania — liczy się dobra zabawa")
        merged.prizes[2] = "Miejsce na podium i satysfakcja z wygranych map";
    }
    if (merged.sections && merged.sections.schedule) {
      swap(merged.sections.schedule, "desc",
        "Cały turniej gramy jednego dnia — w sobotę 16 stycznia 2027. Odprawa, ćwierćfinały, półfinały i finał. Terminy meczów ustalacie na Discordzie.",
        "Cały turniej gramy jednego dnia — w sobotę 16 stycznia 2027. Odprawa, oficjalny live z losowania par, a potem ćwierćfinały, półfinały i finał. Wszystkie mecze gramy BO3, a terminy ustalacie na Discordzie.");
    }
    if (merged.sections && merged.sections.format) {
      swap(merged.sections.format, "desc",
        "Osiem drużyn i drabinka pucharowa: ćwierćfinały, półfinały i finał. Ćwierćfinały gramy do jednej wygranej mapy (BO1), półfinały i finał do dwóch (BO3). Przed każdym meczem veto map.",
        "Osiem drużyn i drabinka pucharowa: ćwierćfinały, półfinały i finał. Wszystkie mecze gramy do dwóch wygranych map (BO3). Przed każdym meczem veto map.");
    }
    if (Array.isArray(merged.format) && merged.format[1]) {
      swap(merged.format[1], "title", "Półfinały", DEFAULT_DATA.format[1].title);
      swap(merged.format[1], "text",
        "Zwycięzcy pierwszych rund grają o miejsce w finale. Termin ustalacie z rywalem na #umawianie-terminów, a wynik trafia do drabinki.",
        DEFAULT_DATA.format[1].text);
      swap(merged.format[1], "text",
        "Zwycięzcy grają dalej, aż zostaną dwie drużyny. Termin każdego meczu ustalacie z rywalem na #umawianie-terminów, a wynik trafia do drabinki.",
        DEFAULT_DATA.format[1].text);
    }
    if (Array.isArray(merged.format) && merged.format[2]) {
      swap(merged.format[2], "text",
        "Jeden mecz, jedno trofeum i tytuł PIG TOURNAMENT. Do dwóch wygranych map, na żywo ze streamem.",
        "Jeden mecz, tytuł PIG TOURNAMENT i miejsce w historii. Do dwóch wygranych map, na żywo ze streamem.");
      swap(merged.format[2], "text",
        "Jeden mecz, tytuł PIG TOURNAMENT i miejsce w historii. Do dwóch wygranych map, na żywo ze streamem.",
        "Jeden mecz, tytuł PIG TOURNAMENT i miejsce w historii. Do dwóch wygranych map, z komentarzem na żywo, jeśli komentatorzy są wolni.");
    }
    if (Array.isArray(merged.format) && merged.format[0]) {
      swap(merged.format[0], "bo", "BO1", "BO3");
      swap(merged.format[0], "text",
        "Osiem drużyn, cztery mecze. Wygrywasz mapę — idziesz do półfinału. Przegrywasz — kończysz przygodę z turniejem.",
        "Osiem drużyn, cztery mecze. Wygrywasz dwie mapy — idziesz do półfinału. Przegrywasz — kończysz przygodę z turniejem.");
    }
    if (merged.notes) {
      swap(merged.notes, "teams",
        "Lista startowa ma 8 miejsc. Zgłoszenia przyjmujemy na kanale #zapisy.",
        "Lista startowa ma 8 miejsc. Zgłoszenia: przycisk „Zarejestruj drużynę” na kanale #zapisy — wymagane min. 75 meczów FACEIT i akceptacja admina.");
      swap(merged.notes, "bracket",
        "Drabinka powstaje po zamknięciu zapisów. Wyniki i zmiany śledź na kanale #drabinka.",
        "Drabinka powstaje po losowaniu par na oficjalnym live. Wyniki i zmiany śledź na kanale #drabinka.");
    }
    if (Array.isArray(merged.info) && merged.info[1]) {
      swap(merged.info[1], "text",
        "8 drużyn po 5 graczy. Możesz zgłosić jednego rezerwowego, jeśli nagła sprawa wyłączy kogoś ze składu.",
        "8 drużyn po 5 graczy + 1–2 rezerwowych. Każdy gracz musi mieć konto FACEIT i min. 75 rozegranych meczów CS2.");
      swap(merged.info[1], "text",
        "8 drużyn po 5 graczy + 1–2 rezerwowych. Każdy gracz musi mieć konto FACEIT i min. 75 rozegranych meczów CS2.",
        "8 drużyn po 5 graczy i opcjonalnie 1–2 rezerwowych. Każdy gracz musi mieć konto FACEIT i min. 75 rozegranych meczów CS2.");
      swap(merged.info[1], "text",
        "8 drużyn po 5 graczy i opcjonalnie 1–2 rezerwowych. Każdy gracz musi mieć konto FACEIT i min. 75 rozegranych meczów CS2.",
        "8 drużyn po 5 głównych zawodników i 2 rezerwowych. W trakcie meczu bez coachów. Każdy gracz musi mieć konto FACEIT i min. 75 rozegranych meczów CS2.");
    }
    if (Array.isArray(merged.info) && merged.info[3]) {
      swap(merged.info[3], "text",
        "Zgłoszenia i komunikacja są na Discordzie, a finał komentujemy na żywo na Twitchu i YouTube.",
        "Zgłoszenia i komunikacja są na Discordzie. Wybrane mecze komentujemy na żywo na Twitchu i YouTube, gdy są wolni komentatorzy.");
    }
    if (Array.isArray(merged.schedule) && merged.schedule[0]) {
      swap(merged.schedule[0], "text",
        "Wpadnij na kanał głosowy Turniej VC. Potwierdzamy składy i losujemy pary ćwierćfinałów.",
        "Wpadnij na kanał głosowy Turniej VC. Potwierdzamy składy i sprawdzamy pary ćwierćfinałów — ustawiamy je według średniego ELO.");
      swap(merged.schedule[0], "title", "Odprawa kapitanów", "Odprawa i losowanie par");
      swap(merged.schedule[0], "tag", "Przed grą", "Na żywo");
      swap(merged.schedule[0], "text",
        "Wpadnij na kanał głosowy Turniej VC. Potwierdzamy składy i sprawdzamy pary ćwierćfinałów — ustawiamy je według średniego ELO.",
        "Odprawa kapitanów na Turniej VC i oficjalny live z losowania par ćwierćfinałów. Pary od razu trafiają do drabinki.");
    }
    if (Array.isArray(merged.schedule) && merged.schedule[1]) {
      swap(merged.schedule[1], "text",
        "Cztery mecze do jednej wygranej mapy (BO1). Godzinę meczu ustalacie na kanale #umawianie-terminów.",
        "Cztery mecze do jednej wygranej mapy (BO1). Dokładną godzinę swojego meczu ustalacie na kanale #umawianie-terminów.");
      swap(merged.schedule[1], "text",
        "Cztery mecze do jednej wygranej mapy (BO1). Dokładną godzinę swojego meczu ustalacie na kanale #umawianie-terminów.",
        "Cztery mecze do dwóch wygranych map. Dokładny termin meczu ustalacie z rywalem na kanale #umawianie-terminów.");
      swap(merged.schedule[1], "tag", "BO1", "BO3");
    }
    if (Array.isArray(merged.schedule) && merged.schedule[2]) {
      swap(merged.schedule[2], "text",
        "Zwycięzcy ćwierćfinałów grają do dwóch wygranych map (BO3).",
        "Zwycięzcy ćwierćfinałów grają do dwóch wygranych map (BO3). Termin ustalacie z rywalem na kanale #umawianie-terminów.");
    }
    if (Array.isArray(merged.schedule) && merged.schedule[3]) {
      swap(merged.schedule[3], "text",
        "Mecz o tytuł. Nagród nie ma, gramy dla zabawy. Finał komentujemy na żywo na streamie.",
        "Mecz o tytuł i miejsce w historii. Finał komentujemy na żywo na streamie.");
      swap(merged.schedule[3], "text",
        "Mecz o tytuł i miejsce w historii. Finał komentujemy na żywo na streamie.",
        "Mecz o tytuł do dwóch wygranych map. Komentarz na żywo, jeśli komentatorzy są wolni.");
    }
    var oldOneDay = /jednodniow|jednego dnia|jednym dniu|16 stycznia 2027|Plan dnia/i;
    function oldWeeksText(s) {
      s = String(s || "");
      return oldOneDay.test(s) || (/kilka tygodni/i.test(s) && !/tydzień|tygodniow|7 dni/i.test(s));
    }
    if (merged.badge && oldWeeksText(merged.badge)) merged.badge = DEFAULT_DATA.badge;
    if (merged.lead && oldWeeksText(merged.lead)) merged.lead = DEFAULT_DATA.lead;
    if (merged.sections && merged.sections.schedule && (oldWeeksText(merged.sections.schedule.label) || oldWeeksText(merged.sections.schedule.desc))) {
      merged.sections.schedule = clone(DEFAULT_DATA.sections.schedule);
    }
    if (merged.sections && merged.sections.format && oldWeeksText(merged.sections.format.desc) && !/7 dni/i.test(merged.sections.format.desc || "")) {
      merged.sections.format.desc = DEFAULT_DATA.sections.format.desc;
    }
    if (merged.notes && merged.notes.schedule && (oldOneDay.test(merged.notes.schedule) || /#ogłoszenia i #drabinka/.test(merged.notes.schedule))) merged.notes.schedule = DEFAULT_DATA.notes.schedule;
    if (merged.facts) {
      if (!merged.facts.date || oldOneDay.test(merged.facts.date)) merged.facts.date = DEFAULT_DATA.facts.date;
      if (!merged.facts.start || oldOneDay.test(merged.facts.start) || merged.facts.start === "18:00") merged.facts.start = DEFAULT_DATA.facts.start;
    }
    var oldFixedTeams = /8 drużyn|8 miejsc|ośmiu|osiem drużyn/i;
    if (merged.lead && oldFixedTeams.test(merged.lead)) merged.lead = DEFAULT_DATA.lead;
    if (merged.sections && merged.sections.format && oldFixedTeams.test(merged.sections.format.desc || "")) merged.sections.format.desc = DEFAULT_DATA.sections.format.desc;
    if (merged.sections && merged.sections.teams && oldFixedTeams.test(merged.sections.teams.desc || "")) merged.sections.teams.desc = DEFAULT_DATA.sections.teams.desc;
    if (merged.notes && merged.notes.teams && oldFixedTeams.test(merged.notes.teams)) merged.notes.teams = DEFAULT_DATA.notes.teams;
    if (merged.facts && oldFixedTeams.test(merged.facts.places || "")) merged.facts.places = DEFAULT_DATA.facts.places;
    if (Array.isArray(merged.info) && merged.info[0] && oldOneDay.test(merged.info[0].text || "")) merged.info[0].text = DEFAULT_DATA.info[0].text;
    if (Array.isArray(merged.info) && merged.info[1] && /8 drużyn/i.test(merged.info[1].text || "")) merged.info[1].text = DEFAULT_DATA.info[1].text;
    if (Array.isArray(merged.format) && merged.format[0] && (oldFixedTeams.test(merged.format[0].text || "") || /^Ćwierćfinały$/i.test(merged.format[0].title || "") || !/tydzień|tygodniow/i.test(merged.format[0].text || ""))) merged.format[0] = clone(DEFAULT_DATA.format[0]);
    function oldScheduleRow(row) {
      if (!row) return false;
      var tm = String(row.time || "").trim();
      var title = String(row.title || "");
      var text = String(row.text || "");
      if (/^\d{1,2}:\d{2}$/.test(tm) || /Odprawa|^Ćwierćfinały$|^Zapisy i losowanie par$|^Pierwsza runda$/.test(title)) return true;
      return /Odprawa kapitanów|Cztery mecze|jednego dnia/i.test(text) || (/kilka tygodni/i.test(text) && !/tydzień|tygodniow|7 dni/i.test(text));
    }
    if (Array.isArray(merged.schedule) && merged.schedule.some(oldScheduleRow)) {
      merged.schedule = clone(DEFAULT_DATA.schedule);
    }
    if (/^2027-01-16T/.test(merged.startAt || "")) merged.startAt = "";
    if (merged.hero) {
      if (merged.hero.primary === "Zgłoś drużynę") merged.hero.primary = "Zapisz drużynę na Discordzie";
      merged.hero.primaryHref = "https://discord.gg/F2PPxBFXDT";
      if (merged.hero.secondary === "Zobacz harmonogram") merged.hero.secondary = "Zobacz drużyny";
      if (merged.hero.secondaryHref === "#harmonogram" || !merged.hero.secondaryHref) merged.hero.secondaryHref = "#druzyny";
    }
    if (Array.isArray(merged.info) && merged.info[1]) {
      if (/75/.test(merged.info[1].text || "") && !/7\s*LVL/i.test(merged.info[1].text || "")) merged.info[1].text = DEFAULT_DATA.info[1].text;
    }
    if (merged.notes && typeof merged.notes.teams === "string" && /75/.test(merged.notes.teams) && !/7\s*LVL/i.test(merged.notes.teams)) {
      merged.notes.teams = DEFAULT_DATA.notes.teams;
    }
    if (Array.isArray(merged.faq)) {
      merged.faq.forEach(function (item) {
        if (!item) return;
        if (item.q === "Czy mogę grać z kamerą?") item.a = "Kamerka jest opcjonalna — możesz też przesłać własne zdjęcie, żeby stream wyglądał bardziej profesjonalnie. Osoby pełnoletnie decydują o swoim wizerunku samodzielnie. Osoby poniżej 18 lat potrzebują pisemnej zgody rodzica lub opiekuna: rodzic drukuje oświadczenie ze strony, podpisuje je odręcznie i wysyła zdjęcie telefonem. Zgodę można wycofać w każdej chwili.";
      });
    }
    if (merged.signup) {
      swap(merged.signup, "label", "Otwórz Discord", "Zapisz drużynę na Discordzie");
      swap(merged.signup, "lead",
        "Zgłoszenia przyjmujemy na naszym Discordzie. Wypełnij formularz, skopiuj gotową wiadomość i wklej ją na kanale #zapisy.",
        "Zgłoszenia przyjmujemy przez bota na Discordzie. Wejdź na kanał #zapisy i kliknij „Zarejestruj drużynę”. Bot poprowadzi cię przez wybór składu, dane drużyny, linki Steam i weryfikację FACEIT.");
      swap(merged.signup, "note",
        "Zgłoszenie wklejasz na kanale #zapisy. Nie masz serwera? Dołącz: discord.gg/F2PPxBFXDT",
        "Przycisk „Zarejestruj drużynę” znajdziesz na kanale #zapisy. Nie masz serwera? Dołącz: discord.gg/F2PPxBFXDT");
      swap(merged.signup, "note",
        "Przycisk „Zarejestruj drużynę” znajdziesz na kanale #zapisy. Nie masz serwera? Dołącz: discord.gg/F2PPxBFXDT",
        "Przycisk „Zarejestruj drużynę” znajdziesz na kanale #zapisy. Nie ma cię jeszcze na serwerze? Dołącz: discord.gg/F2PPxBFXDT");
    }
    if (Array.isArray(merged.faq)) {
      merged.faq.forEach(function (item) {
        swap(item, "a",
          "Wejdź na nasz Discord (discord.gg/F2PPxBFXDT) i napisz zgłoszenie na kanale #zapisy. Podaj nazwę drużyny, tag i pięciu graczy. Miejsca są 8 — decyduje kolejność zgłoszeń.",
          "Wejdź na nasz Discord (discord.gg/F2PPxBFXDT), otwórz kanał #zapisy i kliknij „Zarejestruj drużynę”. Kapitan wybiera z listy 4 graczy i 1–2 rezerwowych, podaje nazwę, tag i linki Steam. Bot sam sprawdzi konta FACEIT, unikalność graczy i nazwę, a admin zatwierdzi drużynę. Po akceptacji pojawi się ona na stronie i na kanale #lista-drużyn.");
        swap(item, "a",
          "Każdy, kto ma gotowy skład pięciu graczy. Jedna osoba może grać tylko w jednej drużynie.",
          "Każdy, kto ma skład pięciu graczy i opcjonalnie 1–2 rezerwowych. Każdy gracz musi mieć konto FACEIT i min. 75 rozegranych meczów CS2. Jedna osoba może grać tylko w jednej drużynie.");
        swap(item, "a",
          "Wejdź na nasz Discord (discord.gg/F2PPxBFXDT), otwórz kanał #zapisy i kliknij „Zarejestruj drużynę”. Kapitan wybiera z listy 4 graczy i 1–2 rezerwowych, podaje nazwę, tag i linki Steam. Bot sam sprawdzi konta FACEIT, unikalność graczy i nazwę, a admin zatwierdzi drużynę. Po akceptacji pojawi się ona na stronie i na kanale #lista-drużyn.",
          "Wejdź na nasz Discord (discord.gg/F2PPxBFXDT), otwórz kanał #zapisy i kliknij „Zarejestruj drużynę”. Kapitan wybiera z listy 4 graczy (razem z nim jest 5) i 2 rezerwowych, podaje nazwę, tag i linki Steam. Bot sam sprawdzi konta FACEIT, unikalność graczy i nazwę, a admin zatwierdzi drużynę. Po akceptacji pojawi się ona na stronie i na kanale #lista-drużyn.");
        swap(item, "a",
          "Każdy, kto ma skład pięciu graczy i opcjonalnie 1–2 rezerwowych. Każdy gracz musi mieć konto FACEIT i min. 75 rozegranych meczów CS2. Jedna osoba może grać tylko w jednej drużynie.",
          "Każdy, kto ma skład pięciu głównych zawodników i dwóch rezerwowych. Każdy gracz musi mieć konto FACEIT i min. 75 rozegranych meczów CS2. Jedna osoba może grać tylko w jednej drużynie.");
        swap(item, "a",
          "Kapitan zwycięskiej drużyny wrzuca zrzut ekranu z wynikiem na kanał #drabinka. Termin meczu ustalacie na #umawianie-terminów.",
          "Kapitan zwycięskiej drużyny wysyła zrzut ekranu z wynikiem na kanał #drabinka lub bezpośrednio do administracji. Termin meczu ustalacie z rywalem na #umawianie-terminów.");
        if (item.q === "Jak przekazać wynik meczu?" && !/pojawia się automatycznie/i.test(item.a || "")) {
          item.a = "Wynik meczu rozegranego w Hubie FACEIT pojawia się automatycznie na Discordzie i na stronie turnieju. Jeśli wyniku nie ma lub drużyny się nie dopasowały, zgłoś to administracji na Discordzie. Termin meczu ustalacie z rywalami na Discordzie (komenda /termin-meczu).";
        }
        if (item.q === "Jakie są wymagania wobec drużyny?" && /1024|WebP|bot skaluje|bot zapisuje/i.test(item.a || "")) {
          item.a = "Skład 5+2 (5 podstawowych z kapitanem i do 2 rezerwowych), min. 75 meczów CS2 na FACEIT dla każdego gracza, maks. 7 LVL FACEIT (dotyczy też rezerwowych), obowiązkowy FACEIT Anti-Cheat przed każdym meczem, obowiązkowe logo drużyny oraz unikalne konta graczy, Steam i FACEIT. Osoby poniżej 18 lat grają za zgodą rodzica lub opiekuna.";
        }
      });
      var oldFaqQuestions = {
        "Jak zgłosić drużynę do turnieju?": 1,
        "Ile wynosi wpisowe?": 1,
        "Kto może wziąć udział?": 1,
        "Jakie są wymagania wobec drużyny?": 1,
        "Jak wygląda drabinka?": 1,
        "Ile czasu mam na rozegranie meczu?": 1
      };
      var customFaq = merged.faq.filter(function (item) {
        return item && !oldFaqQuestions[String(item.q || "").trim()];
      }).filter(function (item) {
        return !DEFAULT_DATA.faq.some(function (d) { return d.q === item.q; });
      });
      merged.faq = clone(DEFAULT_DATA.faq).concat(customFaq);
    }
    if (merged.live) {
      if (!merged.live.youtube || merged.live.youtube === "https://www.youtube.com/@PIGTOURNAMENT")
        merged.live.youtube = DEFAULT_DATA.live.youtube;
      if (!merged.live.instagram) merged.live.instagram = DEFAULT_DATA.live.instagram;
      if (!merged.live.tiktok) merged.live.tiktok = DEFAULT_DATA.live.tiktok;
    }
    swap(merged, "lead",
      "PIG TOURNAMENT to turniej Counter-Strike 2. Gramy online w rundach tygodniowych — po losowaniu macie tydzień na ustalenie terminu i rozegranie meczu, a potem startuje kolejna runda. Liczba rund zależy od liczby zgłoszonych drużyn. Zgłoszenia i cała komunikacja są na naszym Discordzie. Zbierz pięciu graczy, wejdź do drabinki i powalcz o tytuł.",
      DEFAULT_DATA.lead);
    if (Array.isArray(merged.info)) {
      swap(merged.info[0], "text", "Mecze 5 na 5 na serwerach turniejowych. Gramy online w rundach tygodniowych — po losowaniu macie tydzień na rozegranie meczu, potem kolejna runda. Terminy ustalacie z rywalami na Discordzie.", DEFAULT_DATA.info[0].text);
      swap(merged.info[1], "text", "Drużyny grają 5 na 5: pięciu podstawowych zawodników (w tym kapitan) i do dwóch rezerwowych. Każdy gracz i rezerwowy musi mieć konto FACEIT, min. 75 rozegranych meczów CS2 i maks. 7 LVL FACEIT. Obowiązkowy FACEIT Anti-Cheat i unikalne konta.", DEFAULT_DATA.info[1].text);
      swap(merged.info[2], "text", "Udział jest darmowy. Liczy się dobra gra, kultura i chęć do zabawy.", DEFAULT_DATA.info[2].text);
      swap(merged.info[3], "text", "Zgłoszenia i komunikacja są na Discordzie. Wybrane mecze komentujemy na żywo na Twitchu i YouTube, gdy są wolni komentatorzy.", DEFAULT_DATA.info[3].text);
    }
    if (merged.sections) {
      if (merged.sections.schedule) {
        swap(merged.sections.schedule, "label", "Przebieg turnieju", DEFAULT_DATA.sections.schedule.label);
        swap(merged.sections.schedule, "title", "Harmonogram", DEFAULT_DATA.sections.schedule.title);
        swap(merged.sections.schedule, "desc", "Każda runda trwa tydzień. Po losowaniu par macie 7 dni na ustalenie terminu z rywalem i rozegranie meczu BO3. Po tym czasie startuje kolejna runda. Liczba rund zależy od liczby zgłoszonych drużyn.", DEFAULT_DATA.sections.schedule.desc);
      }
      if (merged.sections.format) {
        swap(merged.sections.format, "desc", "Drabinka pucharowa: pierwsze rundy, półfinały i finał — liczba rund zależy od liczby zgłoszonych drużyn. Każda runda trwa tydzień: macie 7 dni na ustalenie terminu i rozegranie meczu BO3. Przed każdym meczem veto map.", DEFAULT_DATA.sections.format.desc);
        swap(merged.sections.format, "desc", "Drabinka pucharowa: wygrywasz — awansujesz, przegrywasz — odpadasz. Wszystkie mecze to BO3 z veto map. Liczba rund zależy od liczby zgłoszonych drużyn.", DEFAULT_DATA.sections.format.desc);
        swap(merged.sections.format, "desc", "Drabinka pucharowa: wygrywasz — awansujesz, przegrywasz — odpadasz. Wszystkie mecze to BO3 z veto map. Liczba rund zależy od liczby zgłoszonych drużyn: im więcej drużyn, tym więcej rund przed finałem.", DEFAULT_DATA.sections.format.desc);
      }
      if (merged.sections.faq) swap(merged.sections.faq, "desc", "Najważniejsze pytania o zapisy, wpisowe i przebieg turnieju. Więcej znajdziesz na Discordzie na kanale #regulamin.", DEFAULT_DATA.sections.faq.desc);
      if (merged.sections.teams) swap(merged.sections.teams, "desc", "Zgłoszenia przez bota na Discordzie trafiają na listę po weryfikacji i zatwierdzeniu przez admina. Liczba drużyn zależy od zgłoszeń.", DEFAULT_DATA.sections.teams.desc);
      if (merged.sections.signup) swap(merged.sections.signup, "title", "Zbierz skład i wejdź do gry", DEFAULT_DATA.sections.signup.title);
    }
    if (merged.notes) {
      swap(merged.notes, "schedule", "Terminy meczów ustalacie na kanale #umawianie-terminów, a aktualny harmonogram rund znajdziesz na kanałach #ogłoszenia i #drabinka na Discordzie.", DEFAULT_DATA.notes.schedule);
      swap(merged.notes, "teams", "Zgłoszenia: przycisk „Zarejestruj drużynę” na kanale #zapisy — wymagane: min. 75 meczów CS2 na FACEIT, maks. 7 LVL FACEIT (także rezerwowi), FACEIT Anti-Cheat, logo drużyny i akceptacja admina.", DEFAULT_DATA.notes.teams);
      swap(merged.notes, "bracket", "Drabinka powstaje po losowaniu par na oficjalnym live. Wyniki i zmiany śledź na kanale #drabinka.", DEFAULT_DATA.notes.bracket);
      if (/^W puli jest \d+ map:/i.test(merged.notes.maps || "")) merged.notes.maps = DEFAULT_DATA.notes.maps;
    }
    if (Array.isArray(merged.format)) {
      swap(merged.format[0], "text", "Każda runda trwa tydzień. W tym czasie ustalacie termin z rywalem i gracie mecz BO3 — wygrywasz i idziesz dalej. Liczba rund zależy od liczby zgłoszonych drużyn.", DEFAULT_DATA.format[0].text);
      swap(merged.format[1], "text", "Zwycięzcy ćwierćfinałów grają o miejsce w finale. Mecz do dwóch wygranych map.", DEFAULT_DATA.format[1].text);
      swap(merged.format[2], "text", "Jeden mecz, tytuł PIG TOURNAMENT i miejsce w historii. Do dwóch wygranych map, z komentarzem na żywo, jeśli komentatorzy są wolni.", DEFAULT_DATA.format[2].text);
    }
    if (merged.signup) {
      swap(merged.signup, "lead", "Zgłoszenia przyjmujemy przez bota na Discordzie. Wejdź na kanał #zapisy i kliknij „Zarejestruj drużynę”. Bot poprowadzi cię przez wybór składu, dane drużyny, linki Steam i weryfikację FACEIT.", DEFAULT_DATA.signup.lead);
      swap(merged.signup, "note", "Przycisk „Zarejestruj drużynę” znajdziesz na kanale #zapisy. Nie ma cię jeszcze na serwerze? Dołącz: discord.gg/F2PPxBFXDT", DEFAULT_DATA.signup.note);
    }
    merged = mapStrings(merged, function (s) {
      return s
        .split("discord.gg/fKummHSbfQ").join("discord.gg/F2PPxBFXDT")
        .split("discord.gg/Y9qBWsFUsh").join("discord.gg/F2PPxBFXDT")
        .split("discord.gg/DtMWKqE5pa").join("discord.gg/F2PPxBFXDT");
    });
    return merged;
  }

  function mapStrings(node, fn) {
    if (typeof node === "string") return fn(node);
    if (Array.isArray(node)) {
      for (var i = 0; i < node.length; i++) node[i] = mapStrings(node[i], fn);
      return node;
    }
    if (node && typeof node === "object") {
      Object.keys(node).forEach(function (k) { node[k] = mapStrings(node[k], fn); });
    }
    return node;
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

  var cloudCfg = window.SUPABASE_CONFIG || {};
  var cloudUrl = String(cloudCfg.url || "").replace(/\/+$/, "");
  var cloudKey = String(cloudCfg.anonKey || "");
  var cloudTable = cloudCfg.table || "site_content";
  var cloudRow = cloudCfg.row || "main";
  var cloudReady = !!(cloudUrl && cloudKey);
  var cloudBusy = false;
  var cloudDirty = false;
  var cloudTeams = null;
  var cloudTeamsSig = "";
  var cloudTeamsLoaded = false;
  var cloudTeamsError = false;
  var teamsQuery = "";
  var openTeamId = null;
  var realtimeWs = null;
  var realtimeRef = 0;
  var realtimeBeat = null;
  var realtimeRetry = null;
  var teamsRefreshTimer = null;
  var cloudMatches = [];
  var cloudResults = [];
  var cloudTeamNames = {};
  var cloudMatchesSig = "";
  var cloudMatchesLoaded = false;
  var cloudMatchesError = false;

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

  function setCloudStatus(text, saving) {
    if (!statusEl || !cloudReady) return;
    setStatus(text, saving);
  }

  function saveCloud() {
    if (!cloudReady) return;
    if (!auth) { setCloudStatus("Zaloguj się, aby zapisywać w chmurze", false); return; }
    if (cloudBusy) { cloudDirty = true; return; }
    cloudBusy = true;
    cloudDirty = false;
    setCloudStatus("Zapisywanie w chmurze…", true);
    fetch(cloudUrl + "/rest/v1/" + cloudTable + "?on_conflict=id", {
      method: "POST",
      headers: cloudHeaders({ "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" }),
      body: JSON.stringify([{ id: cloudRow, data: data }])
    }).then(function (res) {
      cloudBusy = false;
      if (res.status === 401) throw new Error("auth");
      if (res.status === 403) throw new Error("forbidden");
      if (!res.ok) throw new Error("HTTP " + res.status);
      if (cloudDirty) { saveCloud(); return; }
      setCloudStatus("Zapisano w chmurze", false);
    }).catch(function (err) {
      cloudBusy = false;
      var code = err && err.message;
      if (code === "auth") {
        refreshSession().then(function (ok) {
          if (ok) { cloudDirty = true; saveCloud(); return; }
          syncLock();
          setCloudStatus("Sesja wygasła — zaloguj się ponownie", false);
          toast("Sesja wygasła — zaloguj się ponownie");
          openLoginModal();
        });
        return;
      }
      if (code === "forbidden") {
        setCloudStatus("Brak uprawnień do zapisu", false);
        toast("Brak uprawnień do zapisu w chmurze");
        return;
      }
      setCloudStatus("Chmura nie odpowiada — zapis lokalny", false);
      toast("Błąd zapisu w chmurze — zapisano tylko lokalnie");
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
      var next = normalizeData(merge(clone(DEFAULT_DATA), rows[0].data));
      var changed = JSON.stringify(next) !== JSON.stringify(data);
      data = next;
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) { /* brak miejsca */ }
      if (changed) applyAll();
      if (auth && admin && !admin.hidden) buildPanel();
      setCloudStatus("Wczytano z chmury");
    }).catch(function () {
      setCloudStatus("Chmura nie odpowiada — dane lokalne");
    });
  }

  function displayTeams() {
    return cloudTeams || [];
  }

  function toInt(value) {
    if (value === null || value === undefined || value === "") return null;
    var n = Number(value);
    return isNaN(n) ? null : Math.round(n);
  }

  function safeExternal(value) {
    var url = safeHref(value);
    return /^https:\/\//i.test(url) ? url : "";
  }

  function foldText(value) {
    var s = String(value == null ? "" : value).toLowerCase();
    try { s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); } catch (e) { /* starsze przeglądarki */ }
    return s.replace(/ł/g, "l");
  }

  function matchesWords(n) {
    if (n === 1) return "mecz";
    var d = n % 10, h = n % 100;
    if (d >= 2 && d <= 4 && !(h >= 12 && h <= 14)) return "mecze";
    return "meczów";
  }

  function normalizeTeam(row) {
    var raw = Array.isArray(row.players) ? row.players.slice() : [];
    var players = raw.map(function (p) {
      var level = toInt(p.faceit_level);
      if (level !== null && level < 1) level = null;
      if (level !== null && level > 10) level = 10;
      return {
        name: String(p.discord_name || "").trim() || "Gracz",
        isCaptain: p.is_captain === true,
        isSub: p.is_sub === true,
        steamUrl: safeExternal(p.steam_url),
        faceitUrl: safeExternal(p.faceit_url),
        faceitLevel: level,
        faceitElo: toInt(p.faceit_elo),
        faceitMatches: toInt(p.faceit_matches)
      };
    });
    var starters = players.filter(function (p) { return !p.isSub; });
    var subs = players.filter(function (p) { return p.isSub; });
    starters.sort(function (a, b) { return (b.isCaptain ? 1 : 0) - (a.isCaptain ? 1 : 0); });
    subs.sort(function (a, b) { return (b.isCaptain ? 1 : 0) - (a.isCaptain ? 1 : 0); });
    var elos = starters.filter(function (p) { return p.faceitElo !== null; }).map(function (p) { return p.faceitElo; });
    var avgElo = elos.length ? Math.round(elos.reduce(function (a, b) { return a + b; }, 0) / elos.length) : null;
    var name = String(row.name || "").trim();
    var tag = String(row.tag || "").trim();
    var search = foldText([name, tag].concat(players.map(function (p) { return p.name; })).join(" "));
    return {
      id: row.id,
      name: name,
      tag: tag,
      logoUrl: safeExternal(row.logo_url),
      createdAt: row.created_at || "",
      players: players,
      starters: starters,
      subs: subs,
      avgElo: avgElo,
      search: search
    };
  }

  function sortTeams(list) {
    return list.slice().sort(function (a, b) {
      if (a.avgElo === null && b.avgElo === null) return String(b.createdAt).localeCompare(String(a.createdAt));
      if (a.avgElo === null) return 1;
      if (b.avgElo === null) return -1;
      if (b.avgElo !== a.avgElo) return b.avgElo - a.avgElo;
      return String(b.createdAt).localeCompare(String(a.createdAt));
    });
  }

  function fetchCloudTeams() {
    if (!cloudReady) return;
    fetch(cloudUrl + "/rest/v1/teams?select=id,name,tag,captain_id,status,logo_url,created_at,players(id,team_id,discord_name,is_captain,is_sub,steam_url,faceit_url,faceit_matches,faceit_level,faceit_elo)&status=eq.approved&order=created_at.desc", {
      headers: cloudHeaders(null, true), cache: "no-store"
    }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    }).then(function (rows) {
      if (!Array.isArray(rows)) throw new Error("bad data");
      var nextTeams = sortTeams(rows.map(normalizeTeam).filter(function (t) { return t.name; }));
      var sig = JSON.stringify(nextTeams);
      var wasLoaded = cloudTeamsLoaded;
      var hadError = cloudTeamsError;
      cloudTeamsLoaded = true;
      cloudTeamsError = false;
      if (sig !== cloudTeamsSig || !wasLoaded || hadError) {
        cloudTeamsSig = sig;
        cloudTeams = nextTeams;
        renderTeams();
        if (cloudMatchesLoaded) renderSchedule();
        if (admin && !admin.hidden && activeTab === "bot") buildPanel();
      }
    }).catch(function () {
      var wasLoaded = cloudTeamsLoaded;
      cloudTeamsLoaded = true;
      cloudTeamsError = true;
      if (!wasLoaded || !cloudTeams || !cloudTeams.length) renderTeams();
    });
  }

  function fetchCloudMatches() {
    if (!cloudReady) return;
    var headers = cloudHeaders(null, true);
    function get(url) {
      return fetch(url, { headers: headers, cache: "no-store" }).then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      });
    }
    Promise.all([
      get(cloudUrl + "/rest/v1/matches?select=id,team1_id,team2_id,round_label,scheduled_at,scheduled_label,status,note&status=in.(pairing,pending,approved,finished)&order=scheduled_at.asc"),
      get(cloudUrl + "/rest/v1/match_results?select=match_id,team1_id,team2_id,winner_team_id,score1,score2,map_name,faceit_url,created_at&order=created_at.desc&limit=3"),
      get(cloudUrl + "/rest/v1/teams?select=id,name,tag&status=eq.approved&limit=1000")
    ]).then(function (out) {
      var matches = Array.isArray(out[0]) ? out[0] : [];
      var results = Array.isArray(out[1]) ? out[1] : [];
      var names = Array.isArray(out[2]) ? out[2] : [];
      var lookup = {};
      names.forEach(function (row) {
        if (row && row.id !== null && row.id !== undefined && row.name) {
          lookup[String(row.id)] = { name: String(row.name), tag: String(row.tag || "") };
        }
      });
      cloudTeamNames = lookup;
      var now = Date.now();
      matches = matches.filter(function (m) {
        if (!m || m.status === "rejected") return false;
        if (m.team1_id === null || m.team1_id === undefined || !lookup[String(m.team1_id)]) return false;
        if (m.team2_id !== null && m.team2_id !== undefined && !lookup[String(m.team2_id)]) return false;
        if (!m.scheduled_at) return true;
        var t = Date.parse(m.scheduled_at);
        return isNaN(t) || t >= now - 6 * 3600 * 1000;
      });
      results = results.filter(function (r) {
        if (!r || r.team1_id === null || r.team1_id === undefined || r.team2_id === null || r.team2_id === undefined) return false;
        return !!lookup[String(r.team1_id)] && !!lookup[String(r.team2_id)];
      });
      matches.sort(function (a, b) {
        var ta = a.scheduled_at ? Date.parse(a.scheduled_at) : Infinity;
        var tb = b.scheduled_at ? Date.parse(b.scheduled_at) : Infinity;
        if (ta === tb) ta = tb = 0;
        return ta - tb;
      });
      results.sort(function (a, b) { return String(b.created_at || "").localeCompare(String(a.created_at || "")); });
      var sig = JSON.stringify([matches, results, lookup]);
      cloudMatchesLoaded = true;
      cloudMatchesError = false;
      if (sig !== cloudMatchesSig) {
        cloudMatchesSig = sig;
        cloudMatches = matches;
        cloudResults = results;
        renderSchedule();
      }
    }).catch(function () {
      var wasLoaded = cloudMatchesLoaded;
      cloudMatchesLoaded = true;
      cloudMatchesError = true;
      if (!wasLoaded) renderSchedule();
    });
  }

  /* Bot Discord — wysyłka zadań przez bezpieczną Edge Function bot-command */
  var botState = { busy: false, id: null, action: "", status: "", error: "", processedAt: "" };
  var botPollTimer = null;

  function botStatusLabel(status) {
    if (status === "pending") return "Oczekuje w kolejce";
    if (status === "processing") return "Bot przetwarza";
    if (status === "done") return "Gotowe";
    if (status === "error") return "Błąd";
    return status || "—";
  }

  function updateBotStatusUI() {
    var box = document.getElementById("bot-status");
    if (!box) return;
    box.innerHTML = "";
    if (botState.busy) {
      box.appendChild(el("p", "bot-status-line", "Wysyłanie zadania do bota…"));
      return;
    }
    if (botState.id === null && !botState.error) {
      box.appendChild(el("p", "bot-status-hint", "Brak wysłanych zadań."));
      return;
    }
    if (botState.id !== null) {
      var line = el("p", "bot-status-line");
      line.appendChild(el("b", null, "Zadanie #" + botState.id + " (" + botState.action + "): "));
      line.appendChild(document.createTextNode(botStatusLabel(botState.status)));
      box.appendChild(line);
      if (botState.status === "error" && botState.error) {
        box.appendChild(el("p", "bot-status-error", botState.error));
      } else if (botState.status === "done" && botState.processedAt) {
        box.appendChild(el("p", "bot-status-hint", "Wykonano: " + botState.processedAt));
      }
    } else if (botState.error) {
      box.appendChild(el("p", "bot-status-error", botState.error));
    }
  }

  function updateBotButtonState() {
    var btn = document.getElementById("bot-send");
    if (!btn) return;
    btn.disabled = botState.busy;
    btn.textContent = botState.busy ? "Wysyłanie…" : "Wyślij do bota Discord";
  }

  function botEdgeCall(method, query, body) {
    if (!cloudReady) return Promise.reject(new Error("Brak konfiguracji Supabase."));
    var url = cloudUrl + "/functions/v1/bot-command" + (query || "");
    var opts = {
      method: method,
      headers: cloudHeaders({ "Content-Type": "application/json" }),
      cache: "no-store"
    };
    if (body !== undefined) opts.body = JSON.stringify(body);
    return ensureSession().then(function (ok) {
      if (!ok) throw new Error("Sesja wygasła — zaloguj się ponownie.");
      return fetch(url, opts).then(function (res) {
        if (res.status !== 401) return res;
        return refreshSession().then(function (refreshed) {
          if (!refreshed) throw new Error("Sesja wygasła — zaloguj się ponownie.");
          opts.headers = cloudHeaders({ "Content-Type": "application/json" });
          return fetch(url, opts);
        });
      });
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (json) {
        if (!res.ok) {
          var msg = (json && (json.error || json.message)) || ("Błąd serwera (" + res.status + ")");
          if (res.status === 404) msg = "Edge Function bot-command nie jest wdrożona w Supabase.";
          throw new Error(msg);
        }
        return json;
      });
    });
  }

  function stopBotPolling() {
    clearTimeout(botPollTimer);
    botPollTimer = null;
  }

  function startBotPolling(id) {
    stopBotPolling();
    var tries = 0;
    function poll() {
      botEdgeCall("GET", "?id=" + encodeURIComponent(String(id))).then(function (json) {
        var cmd = json && json.command ? json.command : null;
        if (!cmd) return;
        botState.status = cmd.status || botState.status;
        botState.error = cmd.error || "";
        botState.processedAt = cmd.processed_at || "";
        updateBotStatusUI();
        if (botState.status === "done" || botState.status === "error") {
          stopBotPolling();
          return;
        }
        tries++;
        if (tries < 60) botPollTimer = setTimeout(poll, 2000);
      }).catch(function () {
        tries++;
        if (tries < 60) botPollTimer = setTimeout(poll, 4000);
      });
    }
    botPollTimer = setTimeout(poll, 1500);
  }

  function sendBotCommand(action, payload) {
    if (botState.busy) return Promise.reject(new Error("Trwa wysyłanie poprzedniego zadania."));
    stopBotPolling();
    botState.busy = true;
    botState.id = null;
    botState.action = action;
    botState.status = "";
    botState.error = "";
    botState.processedAt = "";
    updateBotStatusUI();
    updateBotButtonState();
    return botEdgeCall("POST", "", { action: action, payload: payload || {} }).then(function (json) {
      botState.busy = false;
      var cmd = json && json.command ? json.command : {};
      botState.id = cmd.id !== null && cmd.id !== undefined ? cmd.id : null;
      botState.status = cmd.status || "pending";
      botState.error = cmd.error || "";
      botState.processedAt = cmd.processed_at || "";
      updateBotStatusUI();
      updateBotButtonState();
      toast("Zadanie wysłane do bota Discord");
      if (botState.id !== null) startBotPolling(botState.id);
      return cmd;
    }).catch(function (err) {
      botState.busy = false;
      botState.error = (err && err.message) || "Nie udało się wysłać zadania.";
      updateBotStatusUI();
      updateBotButtonState();
      toast(botState.error);
      throw err;
    });
  }

  function scheduleCloudRefresh() {
    clearTimeout(teamsRefreshTimer);
    teamsRefreshTimer = setTimeout(function () {
      fetchCloudTeams();
      fetchCloudMatches();
    }, 700);
  }

  function connectTeamsRealtime() {
    if (!cloudReady || !window.WebSocket || realtimeWs) return;
    var wsUrl = cloudUrl.replace(/^http/i, "ws") + "/realtime/v1/websocket?apikey=" + encodeURIComponent(cloudKey) + "&vsn=1.0.0";
    try { realtimeWs = new WebSocket(wsUrl); } catch (e) { realtimeWs = null; return; }
    realtimeWs.addEventListener("open", function () {
      ["teams", "players", "matches", "match_results"].forEach(function (table) {
        realtimeRef += 1;
        realtimeWs.send(JSON.stringify({
          topic: "realtime:public:" + table,
          event: "phx_join",
          payload: {
            config: { postgres_changes: [{ event: "*", schema: "public", table: table }] },
            access_token: cloudKey
          },
          ref: String(realtimeRef)
        }));
      });
      clearInterval(realtimeBeat);
      realtimeBeat = setInterval(function () {
        if (!realtimeWs || realtimeWs.readyState !== 1) return;
        realtimeRef += 1;
        realtimeWs.send(JSON.stringify({ topic: "phoenix", event: "heartbeat", payload: {}, ref: String(realtimeRef) }));
      }, 25000);
    });
    realtimeWs.addEventListener("message", function (ev) {
      var msg;
      try { msg = JSON.parse(ev.data); } catch (e) { return; }
      if (!msg) return;
      if (msg.event === "postgres_changes") { scheduleCloudRefresh(); return; }
    });
    realtimeWs.addEventListener("close", function () {
      clearInterval(realtimeBeat);
      realtimeWs = null;
      clearTimeout(realtimeRetry);
      realtimeRetry = setTimeout(connectTeamsRealtime, 5000);
    });
    realtimeWs.addEventListener("error", function () {
      try { if (realtimeWs) realtimeWs.close(); } catch (e) { /* ponowne połączenie za chwilę */ }
    });
  }

  function cleanupRealtime() {
    clearInterval(realtimeBeat);
    clearTimeout(realtimeRetry);
    clearTimeout(teamsRefreshTimer);
    realtimeBeat = null;
    realtimeRetry = null;
    if (realtimeWs) {
      var ws = realtimeWs;
      realtimeWs = null;
      try { ws.close(); } catch (e) { /* ok */ }
    }
  }

  function teamLookup() {
    var map = {};
    (cloudTeams || []).forEach(function (t) {
      if (t.id !== undefined && t.id !== null) map[String(t.id)] = t;
    });
    return map;
  }

  function teamDisplay(map, id) {
    var t = map[String(id)] || cloudTeamNames[String(id)];
    if (!t) return "Drużyna #" + (id === null || id === undefined ? "?" : id);
    return (t.tag ? "[" + t.tag + "] " : "") + t.name;
  }

  function scheduleLabel(m) {
    if (m.scheduled_label) return m.scheduled_label;
    if (!m.scheduled_at) return "Termin do ustalenia";
    var d = new Date(m.scheduled_at);
    if (isNaN(d.getTime())) return "Termin do ustalenia";
    try {
      return d.toLocaleString("pl-PL", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
    } catch (e) { return String(m.scheduled_label || ""); }
  }

  function renderSchedule() {
    var upBox = document.getElementById("upcoming-list");
    var resBox = document.getElementById("results-list");
    if (!upBox && !resBox) return;
    var byId = teamLookup();
    function empty(box, text) {
      box.innerHTML = "";
      var p = document.createElement("p");
      p.className = "teams-empty";
      p.textContent = text;
      box.appendChild(p);
    }
    if (!cloudMatchesLoaded) return;
    if (cloudMatchesError && !cloudMatches.length && !cloudResults.length) {
      if (upBox) empty(upBox, "Nie udało się wczytać meczów. Odśwież stronę za chwilę.");
      if (resBox) empty(resBox, "Nie udało się wczytać wyników. Odśwież stronę za chwilę.");
      return;
    }
    if (upBox) {
      var resultIds = {};
      cloudResults.forEach(function (r) {
        if (r && r.match_id !== null && r.match_id !== undefined) resultIds[String(r.match_id)] = true;
      });
      var upcoming = cloudMatches.filter(function (m) {
        return m && m.status !== "finished" && !resultIds[String(m.id)];
      }).slice(0, 3);
      if (!upcoming.length) {
        empty(upBox, "Brak zaplanowanych meczów. Pary pojawią się tu po wylosowaniu i zatwierdzeniu terminu.");
      } else {
        upBox.innerHTML = "";
        var statusLabels = { pairing: "Pary wylosowane", pending: "Oczekuje na zatwierdzenie", approved: "Termin zatwierdzony" };
        upcoming.forEach(function (m) {
          var row = document.createElement("article");
          row.className = "match-row";
          var meta = document.createElement("div");
          meta.className = "match-meta";
          if (m.round_label) {
            var rl = document.createElement("span");
            rl.className = "match-round";
            rl.textContent = m.round_label;
            meta.appendChild(rl);
          }
          if (m.status && statusLabels[m.status]) {
            var st = document.createElement("span");
            st.className = "match-status";
            st.textContent = statusLabels[m.status];
            meta.appendChild(st);
          }
          var when = document.createElement("span");
          when.className = "match-time";
          when.textContent = scheduleLabel(m);
          meta.appendChild(when);
          row.appendChild(meta);
          var sides = document.createElement("div");
          sides.className = "match-sides";
          [m.team1_id, m.team2_id].forEach(function (id, idx) {
            if (idx === 1) {
              var vs = document.createElement("span");
              vs.className = "match-vs";
              vs.textContent = "vs";
              sides.appendChild(vs);
            }
            var name = document.createElement("span");
            name.className = "match-team";
            name.textContent = teamDisplay(byId, id);
            sides.appendChild(name);
          });
          row.appendChild(sides);
          if (m.note) {
            var note = document.createElement("p");
            note.className = "match-note";
            note.textContent = m.note;
            row.appendChild(note);
          }
          upBox.appendChild(row);
        });
      }
    }
    if (resBox) {
      if (!cloudResults.length) {
        empty(resBox, "Brak rozegranych meczów. Wyniki pojawią się tutaj automatycznie.");
      } else {
        resBox.innerHTML = "";
        cloudResults.slice(0, 3).forEach(function (r) {
          var row = document.createElement("article");
          row.className = "match-row match-row--result";
          var meta = document.createElement("div");
          meta.className = "match-meta";
          if (r.map_name) {
            var map = document.createElement("span");
            map.className = "match-map";
            map.textContent = r.map_name;
            meta.appendChild(map);
          }
          if (r.faceit_url && /^https:\/\//i.test(r.faceit_url)) {
            var link = document.createElement("a");
            link.className = "match-faceit";
            link.href = r.faceit_url;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = "Pokój FACEIT";
            meta.appendChild(link);
          }
          row.appendChild(meta);
          var sides = document.createElement("div");
          sides.className = "match-sides";
          var id1 = String(r.team1_id), id2 = String(r.team2_id), win = r.winner_team_id === null || r.winner_team_id === undefined ? "" : String(r.winner_team_id);
          if (!win && r.score1 !== null && r.score1 !== undefined && r.score2 !== null && r.score2 !== undefined && Number(r.score1) !== Number(r.score2)) {
            win = Number(r.score1) > Number(r.score2) ? id1 : id2;
          }
          var n1 = document.createElement("span");
          n1.className = "match-team" + (win && win === id1 ? " is-winner" : "");
          n1.textContent = teamDisplay(byId, r.team1_id);
          var sc = document.createElement("span");
          sc.className = "match-score";
          sc.textContent = (r.score1 === null || r.score1 === undefined ? "—" : r.score1) + " : " + (r.score2 === null || r.score2 === undefined ? "—" : r.score2);
          var n2 = document.createElement("span");
          n2.className = "match-team" + (win && win === id2 ? " is-winner" : "");
          n2.textContent = teamDisplay(byId, r.team2_id);
          sides.appendChild(n1);
          sides.appendChild(sc);
          sides.appendChild(n2);
          row.appendChild(sides);
          resBox.appendChild(row);
        });
      }
    }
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
      var href = safeHref(getPath(data, el.getAttribute("data-edit-href")));
      if (href) el.setAttribute("href", href);
    });

    var link = document.getElementById("signup-link");
    if (link) {
      var url = safeHref(data.signup.url) || "#";
      link.setAttribute("href", url);
      if (/^https?:\/\//i.test(url)) {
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

  var MAP_FILES = { mirage: 1, inferno: 1, ancient: 1, nuke: 1, dust2: 1, anubis: 1, train: 1, cache: 1 };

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
        img.src = "assets/maps/de_" + slug + ".png?v=20261228n";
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


  function teamMonogram(team) {
    var tag = String(team.tag || "").trim();
    if (tag) return tag.slice(0, 4).toUpperCase();
    var parts = String(team.name || "").trim().split(/\s+/).filter(Boolean);
    var initials = parts.slice(0, 2).map(function (w) { return w.charAt(0); }).join("");
    return (initials || "PT").toUpperCase();
  }

  function teamLogoNode(team) {
    var wrap = document.createElement("div");
    wrap.className = "team-logo";
    var mono = document.createElement("span");
    mono.className = "team-mono";
    mono.setAttribute("aria-hidden", "true");
    mono.textContent = teamMonogram(team);
    if (team.logoUrl) {
      var img = document.createElement("img");
      img.alt = "Logo drużyny " + team.name;
      img.width = 66;
      img.height = 66;
      img.loading = "lazy";
      img.decoding = "async";
      img.referrerPolicy = "no-referrer";
      if (/^https:\/\/[a-z0-9-]+\.supabase\.co\//i.test(team.logoUrl)) img.crossOrigin = "anonymous";
      img.addEventListener("load", function () { enhanceLoadedImage(img, 66, false); }, { once: true });
      img.addEventListener("error", function () {
        if (img.parentNode === wrap) wrap.replaceChild(mono, img);
      }, { once: true });
      img.src = team.logoUrl;
      wrap.appendChild(img);
    } else {
      wrap.appendChild(mono);
    }
    return wrap;
  }

  var ICON_CROWN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-1.6 10H4.6L3 8z"/></svg>';
  var ICON_STEAM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658c.545-.371 1.203-.59 1.912-.59.063 0 .125.004.188.006l2.861-4.142V8.91c0-2.495 2.028-4.524 4.524-4.524 2.494 0 4.524 2.031 4.524 4.527s-2.03 4.525-4.524 4.525h-.105l-4.076 2.911c0 .052.004.105.004.159 0 1.875-1.515 3.396-3.39 3.396-1.635 0-3.016-1.173-3.331-2.727L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.605 0 11.979 0zM7.54 18.21l-1.473-.61c.262.543.714.999 1.314 1.25 1.297.539 2.793-.076 3.332-1.375.263-.63.264-1.319.005-1.949s-.75-1.121-1.377-1.383c-.624-.26-1.29-.249-1.878-.03l1.523.63c.956.4 1.409 1.5 1.009 2.455-.397.957-1.497 1.41-2.454 1.012H7.54zm11.415-9.303c0-1.662-1.353-3.015-3.015-3.015-1.665 0-3.015 1.353-3.015 3.015 0 1.665 1.35 3.015 3.015 3.015 1.663 0 3.015-1.35 3.015-3.015zm-5.273-.005c0-1.252 1.013-2.266 2.265-2.266 1.249 0 2.266 1.014 2.266 2.266 0 1.251-1.017 2.265-2.266 2.265-1.253 0-2.265-1.014-2.265-2.265z"/></svg>';
  var ICON_FACEIT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23.999 2.705a.167.167 0 00-.312-.1 1141.27 1141.27 0 00-6.053 9.375H.218c-.221 0-.301.282-.11.352 7.227 2.73 17.667 6.836 23.5 9.134.15.06.39-.08.39-.18z"/></svg>';

  function playerLink(label, href, cls, icon) {
    var a = document.createElement("a");
    a.className = "player-link " + cls;
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.title = label;
    a.innerHTML = icon;
    var span = document.createElement("span");
    span.textContent = label;
    a.appendChild(span);
    return a;
  }

  function faceitBadge(level) {
    var badge = document.createElement("span");
    badge.className = "faceit-badge";
    badge.title = "FACEIT poziom " + level;
    var img = document.createElement("img");
    img.src = "assets/faceit/level-" + level + ".svg";
    img.alt = "FACEIT poziom " + level;
    img.width = 26;
    img.height = 26;
    img.decoding = "async";
    badge.appendChild(img);
    return badge;
  }

  function statChip(value, label, cls) {
    var chip = document.createElement("span");
    chip.className = "stat-chip" + (cls ? " " + cls : "");
    var val = document.createElement("b");
    val.textContent = value;
    chip.appendChild(val);
    if (label) {
      var lab = document.createElement("span");
      lab.className = "stat-chip-label";
      lab.textContent = label;
      chip.appendChild(lab);
    }
    return chip;
  }

  function playerRow(p, team) {
    var li = document.createElement("li");
    li.className = "player-row" + (p.isCaptain ? " is-captain" : "") + (p.isSub ? " is-sub" : "");

    var avatar = document.createElement("span");
    avatar.className = "player-avatar";
    avatar.setAttribute("aria-hidden", "true");
    var initial = (String(p.name || "?").trim().charAt(0) || "?").toUpperCase();
    if (team && team.logoUrl) {
      var logo = document.createElement("img");
      logo.alt = "";
      logo.width = 40;
      logo.height = 40;
      logo.loading = "lazy";
      logo.decoding = "async";
      logo.referrerPolicy = "no-referrer";
      if (/^https:\/\/[a-z0-9-]+\.supabase\.co\//i.test(team.logoUrl)) logo.crossOrigin = "anonymous";
      logo.addEventListener("load", function () { enhanceLoadedImage(logo, 40, true); }, { once: true });
      logo.addEventListener("error", function () {
        avatar.classList.remove("player-avatar--logo");
        avatar.textContent = initial;
      }, { once: true });
      logo.src = team.logoUrl;
      avatar.classList.add("player-avatar--logo");
      avatar.appendChild(logo);
    } else {
      avatar.textContent = initial;
    }
    li.appendChild(avatar);

    var info = document.createElement("div");
    info.className = "player-info";
    var top = document.createElement("div");
    top.className = "player-top";
    var name = document.createElement("span");
    name.className = "player-name";
    name.textContent = p.name;
    top.appendChild(name);
    if (p.isCaptain) {
      var cap = document.createElement("span");
      cap.className = "player-badge player-badge--captain";
      cap.innerHTML = ICON_CROWN;
      var capTxt = document.createElement("span");
      capTxt.textContent = "Kapitan";
      cap.appendChild(capTxt);
      top.appendChild(cap);
    }
    if (p.isSub) {
      var sub = document.createElement("span");
      sub.className = "player-badge player-badge--sub";
      sub.textContent = "Rezerwowy";
      top.appendChild(sub);
    }
    info.appendChild(top);

    var meta = document.createElement("div");
    meta.className = "player-meta";
    if (p.faceitLevel !== null) meta.appendChild(faceitBadge(p.faceitLevel));
    if (p.faceitElo !== null) meta.appendChild(statChip(String(p.faceitElo), "ELO", "stat-chip--elo"));
    if (p.faceitMatches !== null) meta.appendChild(statChip(String(p.faceitMatches), matchesWords(p.faceitMatches), "stat-chip--matches"));
    if (meta.childNodes.length) info.appendChild(meta);
    li.appendChild(info);

    var links = document.createElement("div");
    links.className = "player-links";
    if (p.steamUrl) links.appendChild(playerLink("Steam", p.steamUrl, "player-link--steam", ICON_STEAM));
    if (p.faceitUrl) links.appendChild(playerLink("FACEIT", p.faceitUrl, "player-link--faceit", ICON_FACEIT));
    if (links.childNodes.length) li.appendChild(links);
    return li;
  }

  function rosterBlock(title, players, caption, team) {
    var block = document.createElement("div");
    block.className = "team-roster";
    var head = document.createElement("div");
    head.className = "team-roster-head";
    var h = document.createElement("span");
    h.textContent = title;
    head.appendChild(h);
    if (caption) {
      var c = document.createElement("span");
      c.textContent = caption;
      head.appendChild(c);
    }
    block.appendChild(head);
    var ul = document.createElement("ul");
    ul.className = "roster-list";
    if (players.length) {
      players.forEach(function (p) { ul.appendChild(playerRow(p, team)); });
    } else {
      var li = document.createElement("li");
      li.className = "player-row";
      li.textContent = "Skład do uzupełnienia.";
      ul.appendChild(li);
    }
    block.appendChild(ul);
    return block;
  }

  function buildTeamCard(team) {
    var key = team.id !== undefined && team.id !== null ? String(team.id) : team.name;
    var isOpen = openTeamId === key;
    var card = document.createElement("article");
    card.className = "team-card" + (isOpen ? " is-open" : "");
    card.setAttribute("data-team-id", key);

    var bodyId = "team-body-" + key.replace(/[^a-zA-Z0-9_-]/g, "-");
    var head = document.createElement("header");
    head.className = "team-card-head";
    head.setAttribute("role", "button");
    head.setAttribute("tabindex", "0");
    head.setAttribute("aria-expanded", isOpen ? "true" : "false");
    head.setAttribute("aria-controls", bodyId);
    head.title = isOpen ? "Ukryj skład" : "Pokaż skład";
    head.appendChild(teamLogoNode(team));

    var title = document.createElement("div");
    title.className = "team-card-title";
    var h3 = document.createElement("h3");
    h3.className = "team-card-name";
    if (team.tag) {
      var tag = document.createElement("span");
      tag.className = "team-tag";
      tag.textContent = "[" + team.tag + "]";
      h3.appendChild(tag);
    }
    h3.appendChild(document.createTextNode(team.name || "Drużyna"));
    title.appendChild(h3);

    var sub = document.createElement("div");
    sub.className = "team-card-sub";
    var eloPill = document.createElement("span");
    eloPill.className = "team-pill team-pill--elo";
    eloPill.appendChild(document.createTextNode("Śr. ELO "));
    var eloVal = document.createElement("b");
    eloVal.textContent = team.avgElo !== null ? String(team.avgElo) : "—";
    eloPill.appendChild(eloVal);
    if (team.avgElo === null) eloPill.title = "Brak danych ELO w składzie podstawowym";
    sub.appendChild(eloPill);

    var sizePill = document.createElement("span");
    sizePill.className = "team-pill";
    sizePill.textContent = team.starters.length + (team.starters.length === 1 ? " gracz" : " graczy") +
      (team.subs.length ? " + " + team.subs.length + " rezerw." : "");
    sub.appendChild(sizePill);
    title.appendChild(sub);
    head.appendChild(title);

    var chev = document.createElement("span");
    chev.className = "team-card-chev";
    chev.setAttribute("aria-hidden", "true");
    chev.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>';
    head.appendChild(chev);

    function toggle() {
      var next = openTeamId !== key;
      openTeamId = next ? key : null;
      var cards = document.querySelectorAll(".team-card");
      for (var i = 0; i < cards.length; i++) {
        var on = next && cards[i].getAttribute("data-team-id") === key;
        cards[i].classList.toggle("is-open", on);
        var h = cards[i].querySelector(".team-card-head");
        if (h) {
          h.setAttribute("aria-expanded", on ? "true" : "false");
          h.title = on ? "Ukryj skład" : "Pokaż skład";
        }
        var b = cards[i].querySelector(".team-card-body");
        if (b) {
          b.hidden = !on;
          b.setAttribute("aria-hidden", on ? "false" : "true");
        }
      }
    }
    head.addEventListener("click", toggle);
    head.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
        e.preventDefault();
        toggle();
      }
    });
    card.appendChild(head);

    var body = document.createElement("div");
    body.className = "team-card-body";
    body.id = bodyId;
    body.hidden = !isOpen;
    body.setAttribute("aria-hidden", isOpen ? "false" : "true");
    var inner = document.createElement("div");
    inner.className = "team-card-body-in";
    inner.appendChild(rosterBlock("Skład podstawowy", team.starters, team.starters.length + " / 5", team));
    if (team.subs.length) {
      var subs = rosterBlock("Rezerwowi", team.subs, String(team.subs.length), team);
      subs.className = "team-roster team-subs";
      inner.appendChild(subs);
    }
    body.appendChild(inner);
    card.appendChild(body);
    return card;
  }

  function visibleCloudTeams() {
    var list = cloudTeams || [];
    var q = foldText(teamsQuery).trim();
    if (!q) return list.slice();
    return list.filter(function (t) { return t.search.indexOf(q) > -1; });
  }

  var cdTimer = null;
  function countdownTarget() {
    var raw = String(data.startAt || "").trim();
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(raw)) return NaN;
    return new Date(raw).getTime();
  }
  function renderCountdown() {
    var box = document.getElementById("countdown");
    if (!box) return;
    function tick() {
      var target = countdownTarget();
      var diff = isNaN(target) ? -1 : target - Date.now();
      if (diff <= 0) {
        box.hidden = true;
        if (cdTimer) { clearInterval(cdTimer); cdTimer = null; }
        return;
      }
      box.hidden = false;
      var s = Math.floor(diff / 1000);
      var d = Math.floor(s / 86400); s -= d * 86400;
      var h = Math.floor(s / 3600); s -= h * 3600;
      var m = Math.floor(s / 60); s -= m * 60;
      var set = function (id, v) { var n = document.getElementById(id); if (n) n.textContent = String(v).padStart(2, "0"); };
      set("cd-d", d); set("cd-h", h); set("cd-m", m); set("cd-s", s);
    }
    tick();
    if (!cdTimer) cdTimer = setInterval(tick, 1000);
  }

  function renderTeams() {
    var box = document.getElementById("teams");
    if (!box) return;
    box.innerHTML = "";

    var countEl = document.getElementById("teams-count");
    var all = cloudTeams || [];
    var shown = visibleCloudTeams();
    var q = String(teamsQuery || "").trim();
    if (countEl) {
      var label = "Zapisane drużyny: " + (cloudTeamsLoaded ? String(all.length) : "—");
      if (cloudTeamsLoaded && q) label += " · pasujące: " + shown.length;
      countEl.textContent = label;
    }

    function emptyMessage(text) {
      var p = document.createElement("p");
      p.className = "teams-empty";
      p.textContent = text;
      box.appendChild(p);
    }

    if (!cloudTeamsLoaded) {
      box.innerHTML = "";
      for (var si = 0; si < 4; si++) {
        var sk = document.createElement("div");
        sk.className = "team-card team-skel";
        sk.setAttribute("aria-hidden", "true");
        sk.innerHTML = '<div class="skel-row"><span class="skel skel-logo"></span><span class="skel-lines"><span class="skel skel-line"></span><span class="skel skel-line skel-line--short"></span></span></div><span class="skel skel-line skel-line--wide"></span>';
        box.appendChild(sk);
      }
      return;
    }
    if (cloudTeamsError && !all.length) { emptyMessage("Nie udało się wczytać drużyn. Odśwież stronę za chwilę."); return; }
    if (!all.length) { emptyMessage("Brak zatwierdzonych drużyn. Zgłoszenia i zatwierdzanie odbywają się przez bota na Discordzie."); return; }
    if (!shown.length) { emptyMessage("Brak drużyn pasujących do wyszukiwania."); return; }
    shown.forEach(function (team) { box.appendChild(buildTeamCard(team)); });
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

  var sponsorTrimCache = {};
  function trimLogoCanvas(img, maxW, maxH) {
    var w = img.naturalWidth || img.width || 1;
    var h = img.naturalHeight || img.height || 1;
    var aScale = Math.min(1, 1600 / Math.max(w, h));
    var aw = Math.max(1, Math.round(w * aScale));
    var ah = Math.max(1, Math.round(h * aScale));
    var c = document.createElement("canvas");
    c.width = aw;
    c.height = ah;
    var ctx = c.getContext("2d");
    ctx.drawImage(img, 0, 0, aw, ah);
    var sx = 0, sy = 0, sw = aw, sh = ah;
    try {
      var px = ctx.getImageData(0, 0, aw, ah).data;
      var corners = [[0, 0], [aw - 1, 0], [0, ah - 1], [aw - 1, ah - 1]];
      var hasTransparentCorner = corners.some(function (pt) {
        return px[(pt[1] * aw + pt[0]) * 4 + 3] <= 12;
      });
      var trimWhiteBg = !hasTransparentCorner && corners.every(function (pt) {
        var ci = (pt[1] * aw + pt[0]) * 4;
        return px[ci + 3] > 240 && px[ci] > 242 && px[ci + 1] > 242 && px[ci + 2] > 242;
      });
      var minX = aw, minY = ah, maxX = -1, maxY = -1;
      for (var y = 0; y < ah; y++) {
        for (var x = 0; x < aw; x++) {
          var i = (y * aw + x) * 4;
          if (px[i + 3] <= 12) continue;
          if (trimWhiteBg && px[i] > 242 && px[i + 1] > 242 && px[i + 2] > 242) continue;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
      if (maxX >= minX && maxY >= minY) {
        var padX = Math.round((maxX - minX + 1) * 0.05);
        var padY = Math.round((maxY - minY + 1) * 0.1);
        var nx = Math.max(0, minX - padX);
        var ny = Math.max(0, minY - padY);
        var ex = Math.min(aw - 1, maxX + padX);
        var ey = Math.min(ah - 1, maxY + padY);
        var nw = ex - nx + 1, nh = ey - ny + 1;
        if (nw < aw * 0.98 || nh < ah * 0.98) { sx = nx; sy = ny; sw = nw; sh = nh; }
      }
    } catch (e) { /* brak dostępu do canvas — zostaje całe logo */ }
    var outScale = Math.min(1, maxW / sw, maxH / sh);
    var cw = Math.max(1, Math.round(sw * outScale));
    var ch = Math.max(1, Math.round(sh * outScale));
    var out = document.createElement("canvas");
    out.width = cw;
    out.height = ch;
    out.getContext("2d").drawImage(c, sx, sy, sw, sh, 0, 0, cw, ch);
    return out;
  }
  function logoDataUrl(canvas) {
    var out = canvas.toDataURL("image/webp", 0.92);
    if (out.indexOf("data:image/webp") !== 0) out = canvas.toDataURL("image/png");
    return out;
  }

  /* Powiększanie logo wysokiej jakości: filtr Lanczos 3 + wyostrzanie (unsharp mask) */
  function lanczos3(x) {
    if (x === 0) return 1;
    if (x <= -3 || x >= 3) return 0;
    var px = Math.PI * x;
    return (Math.sin(px) / px) * (Math.sin(px / 3) / (px / 3));
  }
  function upscaleCanvas(srcCanvas, dw, dh) {
    var sw = srcCanvas.width, sh = srcCanvas.height;
    var sd = srcCanvas.getContext("2d").getImageData(0, 0, sw, sh).data;
    var n = sw * sh;
    var r0 = new Float32Array(n), g0 = new Float32Array(n), b0 = new Float32Array(n), a0 = new Float32Array(n);
    for (var i = 0; i < n; i++) {
      var al = sd[i * 4 + 3] / 255;
      r0[i] = sd[i * 4] * al;
      g0[i] = sd[i * 4 + 1] * al;
      b0[i] = sd[i * 4 + 2] * al;
      a0[i] = al;
    }
    var hR = new Float32Array(dw * sh), hG = new Float32Array(dw * sh), hB = new Float32Array(dw * sh), hA = new Float32Array(dw * sh);
    var sx = sw / dw, kx = Math.max(1, sx), supX = 3 * kx;
    for (var x = 0; x < dw; x++) {
      var cx = (x + 0.5) * sx - 0.5;
      var x0 = Math.max(0, Math.floor(cx - supX)), x1 = Math.min(sw - 1, Math.ceil(cx + supX));
      var wxs = [], ixs = [], sumX = 0;
      for (var xi = x0; xi <= x1; xi++) { var wx = lanczos3((xi - cx) / kx); wxs.push(wx); ixs.push(xi); sumX += wx; }
      var invX = 1 / (sumX || 1);
      for (var y = 0; y < sh; y++) {
        var rr = 0, gg = 0, bb = 0, aa = 0, off = y * sw;
        for (var k = 0; k < wxs.length; k++) {
          var p = off + ixs[k], wgt = wxs[k];
          rr += r0[p] * wgt; gg += g0[p] * wgt; bb += b0[p] * wgt; aa += a0[p] * wgt;
        }
        var o = y * dw + x;
        hR[o] = rr * invX; hG[o] = gg * invX; hB[o] = bb * invX; hA[o] = aa * invX;
      }
    }
    var sy = sh / dh, ky = Math.max(1, sy), supY = 3 * ky;
    var oR = new Float32Array(dw * dh), oG = new Float32Array(dw * dh), oB = new Float32Array(dw * dh), oA = new Float32Array(dw * dh);
    for (var oy = 0; oy < dh; oy++) {
      var cy = (oy + 0.5) * sy - 0.5;
      var y0 = Math.max(0, Math.floor(cy - supY)), y1 = Math.min(sh - 1, Math.ceil(cy + supY));
      var wys = [], iys = [], sumY = 0;
      for (var yi = y0; yi <= y1; yi++) { var wy = lanczos3((yi - cy) / ky); wys.push(wy); iys.push(yi); sumY += wy; }
      var invY = 1 / (sumY || 1);
      for (var ox = 0; ox < dw; ox++) {
        var r2 = 0, g2 = 0, b2 = 0, a2 = 0;
        for (var k2 = 0; k2 < wys.length; k2++) {
          var p2 = iys[k2] * dw + ox, w2 = wys[k2];
          r2 += hR[p2] * w2; g2 += hG[p2] * w2; b2 += hB[p2] * w2; a2 += hA[p2] * w2;
        }
        var o2 = oy * dw + ox, av = a2 * invY;
        oA[o2] = av;
        if (av > 0.002) {
          oR[o2] = Math.max(0, Math.min(255, r2 * invY / av));
          oG[o2] = Math.max(0, Math.min(255, g2 * invY / av));
          oB[o2] = Math.max(0, Math.min(255, b2 * invY / av));
        }
      }
    }
    var m = dw * dh;
    var pR = new Float32Array(m), pG = new Float32Array(m), pB = new Float32Array(m);
    for (var q0 = 0; q0 < m; q0++) {
      var aVal = oA[q0];
      pR[q0] = oR[q0] * aVal;
      pG[q0] = oG[q0] * aVal;
      pB[q0] = oB[q0] * aVal;
    }
    var tR = new Float32Array(m), tG = new Float32Array(m), tB = new Float32Array(m), tA = new Float32Array(m);
    var sR = new Float32Array(m), sG = new Float32Array(m), sB = new Float32Array(m), sA = new Float32Array(m);
    for (var y3 = 0; y3 < dh; y3++) {
      for (var x3 = 0; x3 < dw; x3++) {
        var q = y3 * dw + x3;
        var xl = x3 > 0 ? q - 1 : q, xr = x3 < dw - 1 ? q + 1 : q;
        tR[q] = pR[xl] + 2 * pR[q] + pR[xr];
        tG[q] = pG[xl] + 2 * pG[q] + pG[xr];
        tB[q] = pB[xl] + 2 * pB[q] + pB[xr];
        tA[q] = oA[xl] + 2 * oA[q] + oA[xr];
      }
    }
    for (var y4 = 0; y4 < dh; y4++) {
      for (var x4 = 0; x4 < dw; x4++) {
        var q4 = y4 * dw + x4;
        var yu = y4 > 0 ? q4 - dw : q4, yd = y4 < dh - 1 ? q4 + dw : q4;
        sR[q4] = tR[yu] + 2 * tR[q4] + tR[yd];
        sG[q4] = tG[yu] + 2 * tG[q4] + tG[yd];
        sB[q4] = tB[yu] + 2 * tB[q4] + tB[yd];
        sA[q4] = tA[yu] + 2 * tA[q4] + tA[yd];
      }
    }
    var out = document.createElement("canvas");
    out.width = dw;
    out.height = dh;
    var ctx = out.getContext("2d");
    var imgData = ctx.createImageData(dw, dh);
    var od = imgData.data;
    var sharp = 0.65, sharpA = 0.45;
    for (var q5 = 0; q5 < m; q5++) {
      var wSum = sA[q5];
      var avgR = wSum > 0.002 ? sR[q5] / wSum : oR[q5];
      var avgG = wSum > 0.002 ? sG[q5] / wSum : oG[q5];
      var avgB = wSum > 0.002 ? sB[q5] / wSum : oB[q5];
      var avgA = wSum * 0.0625;
      od[q5 * 4] = Math.max(0, Math.min(255, Math.round(oR[q5] + sharp * (oR[q5] - avgR))));
      od[q5 * 4 + 1] = Math.max(0, Math.min(255, Math.round(oG[q5] + sharp * (oG[q5] - avgG))));
      od[q5 * 4 + 2] = Math.max(0, Math.min(255, Math.round(oB[q5] + sharp * (oB[q5] - avgB))));
      od[q5 * 4 + 3] = Math.max(0, Math.min(255, Math.round((oA[q5] + sharpA * (oA[q5] - avgA)) * 255)));
    }
    ctx.putImageData(imgData, 0, 0);
    return out;
  }
  var enhanceCache = {};
  function enhanceLoadedImage(img, targetCssW, isCover) {
    if (!img || img.getAttribute("data-enh") === "1") return;
    img.setAttribute("data-enh", "1");
    var nw = img.naturalWidth || 0, nh = img.naturalHeight || 0;
    if (!nw || !nh) return;
    var rect = img.getBoundingClientRect();
    var cssW = targetCssW || rect.width || 0;
    if (!cssW) return;
    var dpr = Math.min(3, window.devicePixelRatio || 1);
    var needW = Math.round(cssW * dpr);
    var refDim = isCover ? Math.min(nw, nh) : Math.max(nw, nh);
    if (refDim >= needW * 0.98) return;
    var f = Math.min(8, needW / refDim);
    var dw = Math.min(2000, Math.round(nw * f));
    var dh = Math.min(2000, Math.max(1, Math.round(nh * f)));
    if (dw * dh > 4000000) return;
    var ck = (img.currentSrc || img.src) + "|" + dw + "x" + dh;
    if (enhanceCache[ck]) { img.src = enhanceCache[ck]; return; }
    try {
      var c = document.createElement("canvas");
      c.width = nw;
      c.height = nh;
      c.getContext("2d").drawImage(img, 0, 0);
      var up = upscaleCanvas(c, dw, dh);
      var url = up.toDataURL("image/webp", 0.93);
      if (url.indexOf("data:image/webp") !== 0) url = up.toDataURL("image/png");
      enhanceCache[ck] = url;
      img.src = url;
    } catch (e) { /* obraz z innej domeny bez CORS — zostaje oryginał */ }
  }

  function applySponsorImgSize(img, size) {
    var nw = img.naturalWidth || 0;
    var nh = img.naturalHeight || 0;
    if (nw > 0 && nh > 0) {
      var box = img.closest ? img.closest(".sponsor-logos") : null;
      var avail = box && box.clientWidth ? box.clientWidth : 520;
      var w = Math.min(520, Math.max(1, Math.round(size * (nw / nh))), Math.max(40, avail));
      var h = Math.max(1, Math.round(w * nh / nw));
      img.style.width = w + "px";
      img.style.height = h + "px";
    } else {
      img.style.width = "";
      img.style.height = size + "px";
    }
  }

  var sponsorNodes = [];

  function buildSponsorNode(item) {
    var size = Math.max(16, Math.min(280, Number(item.size) || 40));
    var name = String(item.name || "").trim();
    var logo = String(item.logo || "").trim();
    var node;
    if (/^(data:image\/|https?:\/\/)/i.test(logo)) {
      node = el("span", "sponsor-logo sponsor-logo--img");
      var img = document.createElement("img");
      img.alt = name || "Logo sponsora";
      img.decoding = "async";
      img.setAttribute("data-size", String(size));
      img.style.height = size + "px";
      if (/^https:\/\/[a-z0-9-]+\.supabase\.co\//i.test(logo)) img.crossOrigin = "anonymous";
      img.addEventListener("load", function () {
        applySponsorImgSize(img, size);
        if (img.getAttribute("data-trim") === "1") return;
        img.setAttribute("data-trim", "1");
        if (/^data:image\/svg\+xml/i.test(logo)) return;
        try {
          var dpr = Math.min(3, window.devicePixelRatio || 1);
          var canvas = trimLogoCanvas(img, 1400, 560);
          var shownW = Math.min(520, size * (canvas.width / Math.max(1, canvas.height)));
          var needW = Math.round(shownW * dpr);
          var nw = canvas.width;
          var didCrop = canvas.width !== (img.naturalWidth || canvas.width) || canvas.height !== (img.naturalHeight || canvas.height);
          var didUpscale = false;
          if (nw > 0 && needW > nw * 1.02) {
            var f = Math.min(8, needW / nw);
            var dw = Math.min(1800, Math.round(nw * f));
            var dh = Math.min(1800, Math.max(1, Math.round(canvas.height * f)));
            if (dw * dh <= 3000000) {
              canvas = upscaleCanvas(canvas, dw, dh);
              didUpscale = true;
            }
          }
          if (!didCrop && !didUpscale) return;
          var ck = logo + "|" + canvas.width + "x" + canvas.height;
          var trimmed = sponsorTrimCache[ck];
          if (!trimmed) {
            trimmed = logoDataUrl(canvas);
            sponsorTrimCache[ck] = trimmed;
          }
          if (trimmed && trimmed !== img.src) {
            img.setAttribute("data-original", logo);
            img.src = trimmed;
          }
        } catch (e) { /* bez przycinania */ }
      });
      img.addEventListener("error", function () {
        var original = img.getAttribute("data-original");
        if (original && img.getAttribute("src") !== original) {
          img.removeAttribute("data-original");
          img.src = original;
          return;
        }
        var fb = el("span", "sponsor-logo", name || "Logo");
        fb.style.height = Math.max(36, size) + "px";
        if (node.parentNode) node.parentNode.replaceChild(fb, node);
      });
      img.src = logo;
      node.appendChild(img);
    } else {
      node = el("span", "sponsor-logo", name || "Logo");
    }
    return node;
  }

  function setSponsorLink(a, item, href) {
    var name = String(item.name || "").trim();
    a.className = "sponsor-link";
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.title = (name ? name + " — " : "") + href.replace(/^mailto:/i, "");
    a.setAttribute("aria-label", name ? "Sponsor: " + name : "Otwórz stronę sponsora");
  }

  function renderSponsors() {
    var box = document.getElementById("sponsor-logos");
    if (!box) return;
    var list = Array.isArray(data.sponsors) ? data.sponsors : [];
    if (!list.length) {
      box.innerHTML = "";
      box.removeAttribute("data-sig");
      sponsorNodes = [];
      var emptyA = document.createElement("a");
      emptyA.className = "sponsor-link";
      emptyA.href = safeHref(data.signup && data.signup.url) || "https://discord.gg/F2PPxBFXDT";
      emptyA.target = "_blank";
      emptyA.rel = "noopener noreferrer";
      emptyA.title = "Zostań sponsorem na Discordzie";
      emptyA.appendChild(el("span", "sponsor-logo", "Twoje logo"));
      box.appendChild(emptyA);
      return;
    }
    var sig = list.map(function (item) {
      return [item.name || "", item.logo || "", item.size || ""].join("~");
    }).join("\n");
    if (box.getAttribute("data-sig") !== sig || sponsorNodes.length !== list.length) {
      box.innerHTML = "";
      box.setAttribute("data-sig", sig);
      sponsorNodes = list.map(buildSponsorNode);
    }
    list.forEach(function (item, i) {
      var node = sponsorNodes[i];
      var href = sponsorHref(item.url);
      var cur = box.children[i] || null;
      if (href) {
        if (cur && cur.tagName === "A") {
          setSponsorLink(cur, item, href);
        } else {
          var a = document.createElement("a");
          setSponsorLink(a, item, href);
          a.appendChild(node);
          if (cur && cur.parentNode === box) box.replaceChild(a, cur);
          else box.insertBefore(a, box.children[i] || null);
        }
      } else if (cur && cur !== node) {
        box.replaceChild(node, cur);
      } else if (!cur) {
        box.appendChild(node);
      }
    });
  }

  function applySectionVisibility() {
    var hidePrizes = !(data.sections && data.sections.prizes && data.sections.prizes.hidden === false);
    var prizeSec = document.getElementById("nagrody");
    if (prizeSec) prizeSec.hidden = hidePrizes;
    document.querySelectorAll('a[href="#nagrody"], a[href="index.html#nagrody"]').forEach(function (a) {
      a.hidden = hidePrizes;
    });
  }

  function setupCalendarLink() {
    var link = document.getElementById("add-to-calendar");
    if (!link) return;
    var label = document.getElementById("add-to-calendar-label");
    var ua = navigator.userAgent || "";
    var isApple = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (isApple) {
      link.href = "pig-tournament.ics";
      link.removeAttribute("target");
      link.removeAttribute("download");
      if (label) label.textContent = "Dodaj do Kalendarza Apple";
      return;
    }
    var text = "PIG TOURNAMENT — turniej Counter-Strike 2";
    var details = "Turniej CS2 — wszystkie mecze BO3.\nRundy tygodniowe: po losowaniu drużyny mają tydzień (7 dni) na ustalenie terminu i rozegranie meczu, potem kolejna runda.\nLiczba rund zależy od liczby zgłoszonych drużyn. Terminy ustalane na Discordzie.\nDiscord: https://discord.gg/F2PPxBFXDT\nStrona: https://pigtournament.podu.dev/";
    link.href = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(text) +
      "&dates=20270116/20270301&details=" + encodeURIComponent(details) +
      "&location=" + encodeURIComponent("Discord — PIG Tournament CS2");
    link.target = "_blank";
    link.rel = "noopener";
    if (label) label.textContent = "Dodaj do Kalendarza Google";
  }

  function applyAll() {
    setupCalendarLink();
    renderTexts();
    renderMaps();
    renderCountdown();
    renderTeams();
    renderHall();
    renderFaq();
    renderSponsors();
    applySectionVisibility();
    markFilledValues();
    refreshLive();
  }

  var admin = document.getElementById("admin");
  var backdrop = document.getElementById("admin-backdrop");
  var adminBody = document.getElementById("admin-body");
  var tabsNav = document.getElementById("admin-tabs");
  var statusEl = document.getElementById("admin-status");
  var loginModal = document.getElementById("al-modal");
  var loginBackdrop = document.getElementById("al-backdrop");
  var loginForm = document.getElementById("admin-login");
  var loginEmail = document.getElementById("al-email");
  var loginPass = document.getElementById("al-pass");
  var loginError = document.getElementById("al-error");
  var loginBtn = document.getElementById("al-submit");
  var loginClose = document.getElementById("al-close");
  var loginCancel = document.getElementById("al-cancel");
  var openAdminBtn = document.getElementById("open-admin-btn");
  var lastFocus = null;
  var activeTab = "start";

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function field(labelText, key, type, placeholder) {
    var wrap = el("label", "af");
    var span = el("span", "af-label", labelText);
    wrap.appendChild(span);
    var input = type === "area" ? el("textarea") : el("input");
    if (type !== "area") input.type = type === "date" ? "date" : type === "time" ? "time" : type === "url" ? "url" : type === "number" ? "number" : type === "datetime" ? "datetime-local" : "text";
    if (type === "number") { input.min = "16"; input.max = "280"; input.step = "1"; }
    if (placeholder) input.placeholder = placeholder;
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
    g.appendChild(field("Rundy / data", "facts.date", "text"));
    g.appendChild(field("Terminy", "facts.start", "text"));
    g.appendChild(field("Drużyny", "facts.places", "text"));
    g.appendChild(field("Odliczanie (opcjonalnie)", "startAt", "datetime"));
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
    sec.appendChild(groupHead("Drużyny", "Lista pochodzi z bazy Supabase (tabela teams, status approved)."));
    var count = cloudTeams ? cloudTeams.length : 0;
    sec.appendChild(el("p", "admin-sub", !cloudTeamsLoaded
      ? "Wczytywanie drużyn z bazy..."
      : (cloudTeamsError
        ? "Nie udało się wczytać drużyn z bazy. Odśwież stronę za chwilę."
        : "Zatwierdzonych drużyn: " + count + ". Strona jest tylko do odczytu — drużyny dodaje i zatwierdza bot na Discordzie.")));
  }

  function botTeamSelect(id) {
    var wrap = el("label", "af");
    wrap.appendChild(el("span", "af-label", id === "bot-team1" ? "Drużyna 1" : (id === "bot-team2" ? "Drużyna 2" : "Drużyna do usunięcia")));
    var sel = el("select");
    sel.id = id;
    var teams = displayTeams().filter(function (t) { return t && t.id !== null && t.id !== undefined; });
    if (!teams.length) {
      var empty = el("option", null, cloudTeamsLoaded ? "Brak zatwierdzonych drużyn" : "Wczytywanie drużyn…");
      empty.value = "";
      sel.appendChild(empty);
    } else {
      teams.forEach(function (t) {
        var opt = el("option", null, (t.tag ? "[" + t.tag + "] " : "") + t.name + " (#" + t.id + ")");
        opt.value = String(t.id);
        sel.appendChild(opt);
      });
    }
    wrap.appendChild(sel);
    return wrap;
  }

  function buildBot(sec) {
    sec.appendChild(groupHead("Bot Discord", "Wyślij zadanie do bota. Zadanie trafia do kolejki bot_commands przez zabezpieczoną Edge Function — klucz service_role nigdy nie opuszcza serwera."));

    var actionWrap = el("label", "af");
    actionWrap.appendChild(el("span", "af-label", "Akcja"));
    var actionSel = el("select");
    actionSel.id = "bot-action";
    [
      ["sync_teams", "Pełna synchronizacja drużyn (sync_teams)"],
      ["refresh_bracket", "Odśwież wiadomość #drabinka (refresh_bracket)"],
      ["create_pairing", "Utwórz parę meczową i kanał (create_pairing)"],
      ["delete_team", "Usuń drużynę z Discorda i bazy (delete_team)"],
      ["announce_message", "Wyślij ogłoszenie / embed (announce_message)"]
    ].forEach(function (pair) {
      var opt = el("option", null, pair[1]);
      opt.value = pair[0];
      actionSel.appendChild(opt);
    });
    actionWrap.appendChild(actionSel);
    sec.appendChild(actionWrap);

    var pairingFields = el("div", "af-grid");
    pairingFields.appendChild(botTeamSelect("bot-team1"));
    pairingFields.appendChild(botTeamSelect("bot-team2"));
    var roundWrap = el("label", "af af--wide");
    roundWrap.appendChild(el("span", "af-label", "Nazwa rundy (round_label)"));
    var roundInput = el("input");
    roundInput.type = "text";
    roundInput.id = "bot-round-label";
    roundInput.value = "Ćwierćfinał";
    roundInput.maxLength = 60;
    roundWrap.appendChild(roundInput);
    pairingFields.appendChild(roundWrap);
    sec.appendChild(pairingFields);

    var deleteFields = el("div", "af-grid");
    deleteFields.appendChild(botTeamSelect("bot-delete-team"));
    sec.appendChild(deleteFields);

    var announceFields = el("div", "af-grid");
    var channelWrap = el("label", "af");
    channelWrap.appendChild(el("span", "af-label", "Kanał"));
    var channelSel = el("select");
    channelSel.id = "bot-channel";
    [["wyniki", "#wyniki"], ["terminy", "#terminy"], ["zmiany", "#zmiany"]].forEach(function (pair) {
      var opt = el("option", null, pair[1]);
      opt.value = pair[0];
      channelSel.appendChild(opt);
    });
    channelWrap.appendChild(channelSel);
    announceFields.appendChild(channelWrap);
    var titleWrap = el("label", "af");
    titleWrap.appendChild(el("span", "af-label", "Tytuł"));
    var titleInput = el("input");
    titleInput.type = "text";
    titleInput.id = "bot-title";
    titleInput.maxLength = 200;
    titleWrap.appendChild(titleInput);
    announceFields.appendChild(titleWrap);
    var descWrap = el("label", "af af--wide");
    descWrap.appendChild(el("span", "af-label", "Treść ogłoszenia"));
    var descInput = el("textarea");
    descInput.id = "bot-description";
    descInput.rows = 4;
    descWrap.appendChild(descInput);
    announceFields.appendChild(descWrap);
    sec.appendChild(announceFields);

    function syncBotFields() {
      var a = actionSel.value;
      pairingFields.hidden = a !== "create_pairing";
      deleteFields.hidden = a !== "delete_team";
      announceFields.hidden = a !== "announce_message";
    }
    actionSel.addEventListener("change", syncBotFields);
    syncBotFields();

    var tools = el("div", "admin-tools");
    var sendBtn = el("button", "admin-btn admin-btn--primary", "Wyślij do bota Discord");
    sendBtn.type = "button";
    sendBtn.id = "bot-send";
    tools.appendChild(sendBtn);
    sec.appendChild(tools);

    sendBtn.addEventListener("click", function () {
      if (botState.busy) return;
      var action = actionSel.value;
      var payload = {};
      if (action === "create_pairing") {
        var t1 = Number(document.getElementById("bot-team1").value);
        var t2 = Number(document.getElementById("bot-team2").value);
        var label = String(document.getElementById("bot-round-label").value || "").trim();
        if (!t1 || !t2) { toast("Wybierz obie zatwierdzone drużyny"); return; }
        if (t1 === t2) { toast("Drużyna nie może grać sama ze sobą"); return; }
        if (!label) { toast("Podaj nazwę rundy"); return; }
        payload = { team1_id: t1, team2_id: t2, round_label: label };
      } else if (action === "delete_team") {
        var tid = Number(document.getElementById("bot-delete-team").value);
        if (!tid) { toast("Wybierz drużynę do usunięcia"); return; }
        if (!confirm("Usunąć drużynę #" + tid + " z Discorda i bazy? Tej operacji nie można cofnąć.")) return;
        payload = { team_id: tid };
      } else if (action === "announce_message") {
        var channel = document.getElementById("bot-channel").value;
        var title = String(document.getElementById("bot-title").value || "").trim();
        var description = String(document.getElementById("bot-description").value || "").trim();
        if (!title || !description) { toast("Podaj tytuł i treść ogłoszenia"); return; }
        payload = { channel: channel, title: title, description: description };
      }
      sendBotCommand(action, payload).catch(function () { /* błąd pokazany w statusie i toast */ });
    });

    var statusBox = el("div", "bot-status");
    statusBox.id = "bot-status";
    sec.appendChild(statusBox);
    updateBotStatusUI();
    updateBotButtonState();
  }

  function buildBracket(sec) {
    sec.appendChild(groupHead("Drabinka", "Wpisz nazwy i wyniki, otwórz edytor graficzny albo studio losowania na żywo."));
    var tools = el("div", "admin-tools");
    var openStudio = el("a", "admin-tool admin-tool--primary", "Studio losowania na żywo (/admin/losowanie) →");
    openStudio.href = "admin/losowanie/";
    tools.appendChild(openStudio);
    var openVisual = el("a", "admin-tool", "Graficzna drabinka →");
    openVisual.href = "drabinka.html#edit";
    tools.appendChild(openVisual);
    tools.appendChild(toolButton("Uzupełnij z listy drużyn", function () {
      var names = displayTeams()
        .map(function (t) { return t.name; })
        .filter(function (n) { return n && !/^wolne miejsce$/i.test(n); });
      if (!names.length) { toast("Brak zatwierdzonych drużyn do uzupełnienia"); return; }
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
    sec.appendChild(groupHead("Widoczność sekcji", "Zdecyduj, czy sekcja Nagrody ma się w ogóle pokazywać na stronie."));
    var vis = el("label", "af af--check");
    var cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = !(data.sections && data.sections.prizes && data.sections.prizes.hidden === false);
    cb.setAttribute("data-toggle", "sections.prizes.hidden");
    var txt = el("span", "af-check-txt");
    txt.appendChild(el("b", null, "Ukryj sekcję Nagrody"));
    txt.appendChild(el("span", null, "Całkowicie ukrywa sekcję Nagrody oraz linki „Nagrody” w menu i stopce."));
    vis.appendChild(cb);
    vis.appendChild(txt);
    sec.appendChild(vis);

    sec.appendChild(groupHead("Nagrody", "Trzy miejsca na podium. Wpisz, co dostaje drużyna."));
    ["Pierwsze miejsce", "Drugie miejsce", "Trzecie miejsce"].forEach(function (label, i) {
      sec.appendChild(field(label, "prizes." + i, "text"));
    });
  }

  function readSponsorLogo(file, done) {
    if (!file || !/^image\//i.test(file.type)) { done("To nie jest plik z obrazem"); return; }
    if (file.size > 10 * 1024 * 1024) { done("Logo może mieć maks. 10 MB"); return; }
    var reader = new FileReader();
    reader.onerror = function () { done("Nie udało się odczytać pliku"); };
    reader.onload = function () {
      var rawResult = String(reader.result);
      if (/^image\/svg\+xml$/i.test(file.type) && rawResult.length <= 350000) {
        done(null, rawResult);
        return;
      }
      var img = new Image();
      img.onerror = function () { done("Nie udało się odczytać obrazu"); };
      img.onload = function () {
        try {
          var canvas = trimLogoCanvas(img, 1400, 560);
          var out = logoDataUrl(canvas);
          if (canvas.width < 900 && canvas.height < 360) {
            var sf = Math.min(4, 960 / canvas.width, 380 / canvas.height);
            if (sf > 1.05) {
              var sw = Math.max(1, Math.round(canvas.width * sf));
              var sh = Math.max(1, Math.round(canvas.height * sf));
              if (sw * sh <= 1200000) {
                var upUrl = logoDataUrl(upscaleCanvas(canvas, sw, sh));
                if (upUrl && upUrl.length <= 350000) out = upUrl;
              }
            }
          }
          done(null, out);
        } catch (e) {
          done("Nie udało się przetworzyć obrazu");
        }
      };
      img.src = rawResult;
    };
    reader.readAsDataURL(file);
  }

  function buildSponsors(sec) {
    sec.appendChild(groupHead("Sponsorzy", "Loga na dole strony. Dodaj lub usuń sponsora, wgraj logo, ustaw wysokość i podaj link, który otworzy się po kliknięciu w logo."));
    sec.appendChild(repeatList("sponsors", function (box, i) {
      var g = el("div", "af-grid");
      g.appendChild(field("Nazwa", "sponsors." + i + ".name", "text"));
      g.appendChild(field("Wysokość logo (px, 16–280)", "sponsors." + i + ".size", "number"));
      g.appendChild(wide(field("Link po kliknięciu w logo (opcjonalnie)", "sponsors." + i + ".url", "url", "https://twojastrona.pl")));
      box.appendChild(g);

      var item = data.sponsors[i] || {};
      var row = el("div", "af-logo");
      if (item.logo) {
        var prev = document.createElement("img");
        prev.className = "af-logo-prev";
        prev.src = item.logo;
        prev.alt = "";
        row.appendChild(prev);
      }
      var fileLabel = el("label", "admin-btn admin-btn--file", item.logo ? "Zmień logo" : "Dodaj logo");
      var file = document.createElement("input");
      file.type = "file";
      file.accept = "image/png,image/jpeg,image/webp,image/gif,image/svg+xml";
      file.hidden = true;
      file.addEventListener("change", function () {
        var f = file.files && file.files[0];
        if (!f) return;
        readSponsorLogo(f, function (err, dataUrl) {
          if (err) { toast(err); return; }
          data.sponsors[i].logo = dataUrl;
          structChange();
          toast("Logo zapisane");
        });
      });
      fileLabel.appendChild(file);
      row.appendChild(fileLabel);
      if (item.logo) {
        row.appendChild(toolButton("Usuń logo", function () {
          data.sponsors[i].logo = "";
          structChange();
        }));
      }
      box.appendChild(row);
    }, function () {
      return { name: "Sponsor", logo: "", url: "", size: 40 };
    }, "+ Dodaj sponsora"));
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

    sec.appendChild(groupHead("Live i sociale", "Linki do transmisji oraz profili na Instagramie i TikToku."));
    var l = el("div", "af-grid");
    l.appendChild(field("Twitch", "live.twitch", "url"));
    l.appendChild(field("YouTube", "live.youtube", "url"));
    l.appendChild(field("Instagram", "live.instagram", "url"));
    l.appendChild(field("TikTok", "live.tiktok", "url"));
    sec.appendChild(l);
  }

  function buildSections(sec) {
    sec.appendChild(groupHead("Nagłówki sekcji", "Etykieta, tytuł i opis każdej sekcji strony."));
    [
      ["schedule", "Mecze i wyniki"],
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

    sec.appendChild(groupHead("Dopiski pod sekcjami", "Małe notki pod sekcją Mecze i wyniki, mapami i drużynami."));
    var n = el("div", "af-grid");
    n.appendChild(wide(field("Notka pod wynikami", "notes.schedule", "area")));
    n.appendChild(wide(field("Notka pod mapami", "notes.maps", "area")));
    n.appendChild(wide(field("Notka pod drużynami", "notes.teams", "area")));
    n.appendChild(wide(field("Notka pod drabinką", "notes.bracket", "area")));
    sec.appendChild(n);
  }

  var TABS = [
    { id: "start", label: "Start", build: buildStart },
    { id: "sections", label: "Sekcje", build: buildSections },
    { id: "info", label: "Informacje", build: buildInfo },
    { id: "format", label: "Format", build: buildFormat },
    { id: "teams", label: "Drużyny", build: buildTeams },
    { id: "bracket", label: "Drabinka", build: buildBracket },
    { id: "bot", label: "Bot Discord", build: buildBot },
    { id: "prizes", label: "Nagrody", build: buildPrizes },
    { id: "sponsors", label: "Sponsorzy", build: buildSponsors },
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
  function flushSave() {
    if (!saveTimer) return;
    clearTimeout(saveTimer);
    saveTimer = null;
    persist();
    if (!cloudReady) setStatus("Zapisano lokalnie", false);
  }

  function scheduleApply() {
    setStatus("Zapisywanie…", true);
    clearTimeout(applyTimer);
    applyTimer = setTimeout(applyAll, 100);
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flushSave, 450);
  }

  function structChange() {
    clearTimeout(saveTimer);
    saveTimer = null;
    applyAll();
    persist();
    buildPanel();
    if (!cloudReady) setStatus("Zapisano lokalnie", false);
  }

  if (admin) {
    adminBody.addEventListener("input", function (e) {
      var key = e.target.getAttribute && e.target.getAttribute("data-key");
      if (!key) return;
      setPath(data, key, e.target.value.trim());
      scheduleApply();
    });
    adminBody.addEventListener("change", function (e) {
      var tKey = e.target.getAttribute && e.target.getAttribute("data-toggle");
      if (tKey) {
        setPath(data, tKey, !!e.target.checked);
        scheduleApply();
        return;
      }
      var k = e.target.getAttribute && e.target.getAttribute("data-key");
      if (k) {
        setPath(data, k, e.target.value.trim());
        clearTimeout(applyTimer);
        applyAll();
        clearTimeout(saveTimer);
        saveTimer = null;
        persist();
        if (!cloudReady) setStatus("Zapisano lokalnie", false);
      }
    });

    document.getElementById("admin-close").addEventListener("click", closeAdmin);
    var close2 = document.getElementById("admin-close-2");
    if (close2) close2.addEventListener("click", closeAdmin);
    backdrop.addEventListener("click", closeAdmin);

    if (loginClose) loginClose.addEventListener("click", closeLoginModal);
    if (loginCancel) loginCancel.addEventListener("click", closeLoginModal);
    if (loginBackdrop) loginBackdrop.addEventListener("click", closeLoginModal);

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
          closeLoginModal(true);
          openAdmin();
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
        closeAdmin();
        setStatus("Wylogowany", false);
        toast("Wylogowano");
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
          data = normalizeData(merge(clone(DEFAULT_DATA), parsed));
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
      if (e.key === "Escape") {
        if (loginModal && !loginModal.hidden) { closeLoginModal(); return; }
        if (!admin.hidden) { closeAdmin(); return; }
      }
      if (e.ctrlKey && e.shiftKey && (e.key === "E" || e.key === "e")) {
        e.preventDefault();
        if (!auth && loginModal && !loginModal.hidden) closeLoginModal();
        else if (admin.hidden) openAdmin();
        else closeAdmin();
      }
    });

    if (openAdminBtn) {
      openAdminBtn.addEventListener("click", function () {
        if (admin.hidden) openAdmin(); else closeAdmin();
      });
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
    if (locked && !admin.hidden) closeAdmin();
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

  function openLoginModal() {
    if (!loginModal || !loginBackdrop) return;
    lastFocus = document.activeElement;
    hideLoginError();
    loginModal.hidden = false;
    loginBackdrop.hidden = false;
    if (loginEmail) setTimeout(function () { loginEmail.focus(); }, 30);
  }

  function closeLoginModal(keepFocus) {
    if (loginModal) loginModal.hidden = true;
    if (loginBackdrop) loginBackdrop.hidden = true;
    if (!keepFocus && lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function openAdmin() {
    if (!admin) return;
    if (!auth) { openLoginModal(); return; }
    if (!admin.hidden) return;
    lastFocus = document.activeElement;
    syncLock();
    buildPanel();
    admin.hidden = false;
    backdrop.hidden = false;
    requestAnimationFrame(function () {
      admin.classList.add("is-open");
      backdrop.classList.add("is-open");
    });
    admin.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    setStatus("Zalogowano", false);
    var first = admin.querySelector("[data-key]");
    if (first) setTimeout(function () { first.focus(); }, 260);
  }

  function closeAdmin() {
    flushSave();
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

  var revealEls = document.querySelectorAll(
    ".sec-head, .info-panel, .facts, .req-grid, .format-grid, .discord-grid, .sched-grid, .teams-grid, .prizes, .hall, .faq, .signup, .bracket-teaser"
  );
  if (!reduceMotion && "IntersectionObserver" in window) {
    document.documentElement.classList.add("anim");
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.01 });
    revealEls.forEach(function (node) {
      node.classList.add("reveal-up");
      revealObserver.observe(node);
    });
    var revealNow = function () {
      var vh = window.innerHeight || 800;
      revealEls.forEach(function (node) {
        if (node.getBoundingClientRect().top < vh * 0.92) node.classList.add("is-in");
      });
    };
    if (window.requestAnimationFrame) window.requestAnimationFrame(revealNow); else revealNow();
    window.addEventListener("load", revealNow);
  }

  var scrollAnim = null, scrollToken = 0;
  function cancelScrollAnim() {
    scrollToken++;
    if (scrollAnim) { cancelAnimationFrame(scrollAnim.raf); scrollAnim = null; }
    document.documentElement.style.scrollBehavior = "";
  }
  function animateScrollTo(targetY) {
    var startY = window.scrollY || window.pageYOffset || 0;
    var maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    var endY = Math.max(0, Math.min(targetY, maxY));
    var dist = endY - startY;
    if (!reduceMotion && Math.abs(dist) > 1) {
      cancelScrollAnim();
      var token = ++scrollToken;
      document.documentElement.style.scrollBehavior = "auto";
      var dur = Math.min(1200, Math.max(500, Math.abs(dist) * 0.42));
      var t0 = null;
      var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
      var finish = function () {
        if (token !== scrollToken) return;
        scrollAnim = null;
        document.documentElement.style.scrollBehavior = "";
      };
      var step = function (ts) {
        if (token !== scrollToken) return;
        if (t0 === null) t0 = ts;
        var p = Math.min(1, (ts - t0) / dur);
        window.scrollTo(0, startY + dist * ease(p));
        if (p < 1) {
          scrollAnim = { raf: requestAnimationFrame(step) };
        } else {
          finish();
        }
      };
      scrollAnim = { raf: requestAnimationFrame(step) };
      setTimeout(function () {
        if (token !== scrollToken) return;
        if (scrollAnim) { cancelAnimationFrame(scrollAnim.raf); scrollAnim = null; }
        window.scrollTo(0, endY);
        document.documentElement.style.scrollBehavior = "";
      }, dur + 120);
      return;
    }
    window.scrollTo(0, endY);
  }
  ["wheel", "touchstart", "keydown"].forEach(function (evt) {
    window.addEventListener(evt, cancelScrollAnim, { passive: true });
  });
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute("href") || "";
    if (href.charAt(0) !== "#" || href === "#") return;
    var target = document.getElementById(href.slice(1));
    if (!target) return;
    e.preventDefault();
    var nav = document.getElementById("nav");
    var live = document.getElementById("live-bar");
    var offset = (nav ? nav.getBoundingClientRect().height : 0) + (live && !live.hidden ? live.getBoundingClientRect().height : 0) + 18;
    animateScrollTo(target.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0) - offset);
    if (history.pushState) history.pushState(null, "", href);
  });

  var toTop = document.getElementById("to-top");
  if (toTop) {
    var updateToTop = function () { toTop.hidden = window.scrollY < 600; };
    window.addEventListener("scroll", updateToTop, { passive: true });
    updateToTop();
    toTop.addEventListener("click", function () {
      animateScrollTo(0);
    });
  }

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
    document.addEventListener("pointermove", function (e) {
      gx = e.clientX;
      gy = e.clientY;
      if (!gStarted) { gStarted = true; gcx = gx; gcy = gy; }
      if (!gRaf) gRaf = window.requestAnimationFrame(gLoop);
    }, { passive: true });
  }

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
      lines.push("Turniej: rundy tygodniowe — po losowaniu tydzień na rozegranie meczu, potem kolejna runda");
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

  var teamsSearch = document.getElementById("teams-search");
  var searchTimer = null;
  if (teamsSearch) {
    teamsSearch.addEventListener("input", function () {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(function () {
        teamsQuery = teamsSearch.value;
        renderTeams();
      }, 200);
    });
  }

  applyAll();
  loadCloud();
  fetchCloudTeams();
  fetchCloudMatches();
  connectTeamsRealtime();
  setInterval(function () {
    if (document.hidden) return;
    fetchCloudTeams();
    fetchCloudMatches();
  }, 60000);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) return;
    fetchCloudTeams();
    fetchCloudMatches();
    if (!realtimeWs) connectTeamsRealtime();
  });
  window.addEventListener("resize", function () {
    var imgs = document.querySelectorAll("#sponsor-logos img");
    for (var i = 0; i < imgs.length; i++) {
      var sz = Number(imgs[i].getAttribute("data-size"));
      applySponsorImgSize(imgs[i], Math.max(16, Math.min(280, sz || 40)));
    }
  });
  window.addEventListener("pagehide", function () {
    flushSave();
    cleanupRealtime();
  });
  window.addEventListener("storage", function (e) {
    if (e.key !== AUTH_KEY) return;
    auth = readAuth();
    syncLock();
    if (auth && loginModal && !loginModal.hidden) {
      closeLoginModal(true);
      openAdmin();
    }
  });
  ensureSession().then(function () {
    syncLock();
    if (location.hash === "#edit" || location.hash === "#panel") {
      activeTab = "start";
      openAdmin();
    }
  }, function () {
    syncLock();
    if (location.hash === "#edit" || location.hash === "#panel") openLoginModal();
  });
})();
