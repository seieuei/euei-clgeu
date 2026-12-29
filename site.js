(function () {
  var D = window.EUEI;
  var dict = D.dict;
  var state = { menu: false, semester: 1, day: "all", sheet: 0, country: "BG" };
  var page = document.body.getAttribute("data-page") || "home";

  var routes = [
    ["home", "index.html", "navHome"],
    ["bachelor", "bachelor.html", "navBa"],
    ["master", "master.html", "navMa"],
    ["timetable", "timetable.html", "navTime"],
    ["apply", "apply.html", "navApply"],
  ];
  var mobRoutes = [
    ["home", "index.html", "navHome"],
    ["bachelor", "bachelor.html", "navBa"],
    ["master", "master.html", "navMa"],
    ["timetable", "timetable.html", "navTime"],
    ["map", "map.html", "navMap"],
    ["lecturers", "lecturers.html", "navLecturers"],
    ["apply", "apply.html", "navApply"],
  ];
  var titleKey = {
    home: "titleHome", bachelor: "titleBa", master: "titleMa", timetable: "titleTime",
    map: "titleMap", apply: "titleApply", lecturers: "titleLecturers",
  };
  var descKey = {
    home: "descHome", bachelor: "descBa", master: "descMa", timetable: "descTime",
    map: "descMap", apply: "descApply", lecturers: "descLecturers",
  };

  /* Accession years: https://european-union.europa.eu/principles-countries-history/eu-countries_en */
  var EU = [
    ["IE", 1973, 28, 92, {en:"Ireland", bg:"Ирландия", fr:"Irlande", tr:"İrlanda"}],
    ["PT", 1986, 22, 188, {en:"Portugal", bg:"Португалия", fr:"Portugal", tr:"Portekiz"}],
    ["ES", 1986, 48, 208, {en:"Spain", bg:"Испания", fr:"Espagne", tr:"İspanya"}],
    ["FR", 1958, 62, 158, {en:"France", bg:"Франция", fr:"France", tr:"Fransa"}],
    ["BE", 1958, 78, 118, {en:"Belgium", bg:"Белгия", fr:"Belgique", tr:"Belçika"}],
    ["NL", 1958, 92, 96, {en:"Netherlands", bg:"Нидерландия", fr:"Pays-Bas", tr:"Hollanda"}],
    ["LU", 1958, 86, 140, {en:"Luxembourg", bg:"Люксембург", fr:"Luxembourg", tr:"Lüksemburg"}],
    ["DE", 1958, 114, 112, {en:"Germany", bg:"Германия", fr:"Allemagne", tr:"Almanya"}],
    ["DK", 1973, 112, 72, {en:"Denmark", bg:"Дания", fr:"Danemark", tr:"Danimarka"}],
    ["IT", 1958, 118, 188, {en:"Italy", bg:"Италия", fr:"Italie", tr:"İtalya"}],
    ["MT", 2004, 112, 236, {en:"Malta", bg:"Малта", fr:"Malte", tr:"Malta"}],
    ["AT", 1995, 128, 150, {en:"Austria", bg:"Австрия", fr:"Autriche", tr:"Avusturya"}],
    ["SI", 2004, 128, 172, {en:"Slovenia", bg:"Словения", fr:"Slovénie", tr:"Slovenya"}],
    ["HR", 2013, 146, 186, {en:"Croatia", bg:"Хърватия", fr:"Croatie", tr:"Hırvatistan"}],
    ["CZ", 2004, 136, 128, {en:"Czechia", bg:"Чехия", fr:"Tchéquie", tr:"Çekya"}],
    ["SK", 2004, 156, 142, {en:"Slovakia", bg:"Словакия", fr:"Slovaquie", tr:"Slovakya"}],
    ["HU", 2004, 154, 164, {en:"Hungary", bg:"Унгария", fr:"Hongrie", tr:"Macaristan"}],
    ["PL", 2004, 158, 108, {en:"Poland", bg:"Полша", fr:"Pologne", tr:"Polonya"}],
    ["LT", 2004, 176, 86, {en:"Lithuania", bg:"Литва", fr:"Lituanie", tr:"Litvanya"}],
    ["LV", 2004, 178, 64, {en:"Latvia", bg:"Латвия", fr:"Lettonie", tr:"Letonya"}],
    ["EE", 2004, 176, 42, {en:"Estonia", bg:"Естония", fr:"Estonie", tr:"Estonya"}],
    ["FI", 1995, 198, 28, {en:"Finland", bg:"Финландия", fr:"Finlande", tr:"Finlandiya"}],
    ["SE", 1995, 142, 42, {en:"Sweden", bg:"Швеция", fr:"Suède", tr:"İsveç"}],
    ["RO", 2007, 178, 168, {en:"Romania", bg:"Румъния", fr:"Roumanie", tr:"Romanya"}],
    ["BG", 2007, 176, 196, {en:"Bulgaria", bg:"България", fr:"Bulgarie", tr:"Bulgaristan"}],
    ["GR", 1981, 162, 228, {en:"Greece", bg:"Гърция", fr:"Grèce", tr:"Yunanistan"}],
    ["CY", 2004, 214, 236, {en:"Cyprus", bg:"Кипър", fr:"Chypre", tr:"Kıbrıs"}],
  ];

  function lang() {
    var saved = null;
    try { saved = localStorage.getItem("euei-lang"); } catch (e) {}
    if (saved === "bg" || saved === "fr" || saved === "tr") return saved;
    return "en";
  }
  function ui(l) { return (D.ui && D.ui[l]) || D.ui.en; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      if (c === "&") return "&amp;";
      if (c === "<") return "&lt;";
      if (c === ">") return "&gt;";
      return "&quot;";
    });
  }
  function theme() {
    var t = null;
    try { t = localStorage.getItem("euei-theme"); } catch (e) {}
    if (t === "dark" || t === "light") return t;
    try {
      if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) return "dark";
    } catch (e) {}
    return "light";
  }
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    document.documentElement.style.colorScheme = t;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t === "dark" ? "#08111c" : "#f6f1e6");
  }

  var SUN =
    '<svg class="ti" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2" fill="currentColor" fill-opacity=".18"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>';
  var MOON =
    '<svg class="ti" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20.2 14.6A8.4 8.4 0 0 1 9.4 3.8a8.4 8.4 0 1 0 10.8 10.8z" fill="currentColor" fill-opacity=".18"/></svg>';
  var EU_MARK =
    '<svg class="eu-mark" width="33" height="22" viewBox="0 0 90 60" aria-hidden="true" focusable="false"><rect width="90" height="60" rx="3" fill="#003399"/><g fill="#FFCC00">' +
    '<polygon points="45,6.7 45.7,9 48.2,9 46.2,10.4 47,12.7 45,11.3 43,12.7 43.8,10.4 41.8,9 44.3,9"/>' +
    '<polygon points="55,9.3 55.7,11.6 58.2,11.6 56.2,13.1 57,15.4 55,14 53,15.4 53.8,13.1 51.8,11.6 54.3,11.6"/>' +
    '<polygon points="62.3,16.7 63.1,19 65.5,19 63.5,20.4 64.3,22.7 62.3,21.3 60.4,22.7 61.1,20.4 59.2,19 61.6,19"/>' +
    '<polygon points="65,26.7 65.7,29 68.2,29 66.2,30.4 67,32.7 65,31.3 63,32.7 63.8,30.4 61.8,29 64.3,29"/>' +
    '<polygon points="62.3,36.7 63.1,39 65.5,39 63.5,40.4 64.3,42.7 62.3,41.3 60.4,42.7 61.1,40.4 59.2,39 61.6,39"/>' +
    '<polygon points="55,44 55.7,46.3 58.2,46.3 56.2,47.7 57,50 55,48.6 53,50 53.8,47.7 51.8,46.3 54.3,46.3"/>' +
    '<polygon points="45,46.7 45.7,49 48.2,49 46.2,50.4 47,52.7 45,51.3 43,52.7 43.8,50.4 41.8,49 44.3,49"/>' +
    '<polygon points="35,44 35.7,46.3 38.2,46.3 36.2,47.7 37,50 35,48.6 33,50 33.8,47.7 31.8,46.3 34.3,46.3"/>' +
    '<polygon points="27.7,36.7 28.4,39 30.9,39 28.9,40.4 29.6,42.7 27.7,41.3 25.7,42.7 26.5,40.4 24.5,39 26.9,39"/>' +
    '<polygon points="25,26.7 25.7,29 28.2,29 26.2,30.4 27,32.7 25,31.3 23,32.7 23.8,30.4 21.8,29 24.3,29"/>' +
    '<polygon points="27.7,16.7 28.4,19 30.9,19 28.9,20.4 29.6,22.7 27.7,21.3 25.7,22.7 26.5,20.4 24.5,19 26.9,19"/>' +
    '<polygon points="35,9.3 35.7,11.6 38.2,11.6 36.2,13.1 37,15.4 35,14 33,15.4 33.8,13.1 31.8,11.6 34.3,11.6"/>' +
    "</g></svg>";

  function shell(t, l, body) {
    var desk = routes.map(function (r) {
      var on = r[0] === page || (page === "lecturers" && r[0] === "home") || (page === "map" && r[0] === "timetable");
      return '<a href="' + r[1] + '"' + (on ? ' aria-current="page"' : "") + ">" + esc(t[r[2]]) + "</a>";
    }).join("");
    var mob = mobRoutes.map(function (r) {
      return '<a href="' + r[1] + '"' + (r[0] === page ? ' aria-current="page"' : "") + ">" + esc(t[r[2]]) + "</a>";
    }).join("");
    var th = theme();
    return (
      '<a class="skip" href="#content">' + esc(t.skip) + "</a>" +
      '<header class="mast">' +
      '<a class="su-banner" href="' + esc((D.hrefs && D.hrefs.su) || "https://www.uni-sofia.bg") +
      '" target="_blank" rel="noreferrer"><img src="img/su-banner-' +
      (l === "bg" ? "bg" : l === "fr" ? "fr" : "en") + (th === "dark" ? "-dark" : "") +
      '.png" width="2405" height="251" alt="' + esc(t.uni) + '"></a>' +
      '<div class="wrap"><div class="bar"><div class="bar-top">' +
      '<a class="brand" href="index.html">' + EU_MARK +
      '<span class="brand-copy"><p class="kicker">' + esc(t.faculty) + '</p><p class="wordmark">' + esc(t.brand) + "</p></span></a>" +
      '<button type="button" class="menu-btn" data-act="menu" aria-expanded="' + state.menu +
      '" aria-controls="nav-mob" aria-label="' + esc(state.menu ? t.close : t.menu) +
      '"><span class="menu-icon" aria-hidden="true">' + (state.menu ? "×" : "☰") + "</span><span>" +
      esc(state.menu ? t.close : t.menu) + "</span></button></div>" +
      '<div class="tools"><div class="langs" role="group" aria-label="' + esc(t.langLabel) + '">' +
      ["en", "bg", "fr", "tr"].map(function (code) {
        return '<button type="button" data-act="lang" data-lang="' + code + '" class="lang-' + code +
          '" aria-pressed="' + (l === code) + '">' + code.toUpperCase() + "</button>";
      }).join("") +
      '</div><div class="themes" role="group" aria-label="' + esc(t.themeLabel) + '">' +
      '<button type="button" class="theme-btn theme-sun" data-act="theme" data-theme-choice="light" aria-pressed="' +
      (th === "light") + '" aria-label="' + esc(t.themeLabel + ": " + t.themeLight) + '" title="' + esc(t.themeLight) + '">' + SUN + "</button>" +
      '<button type="button" class="theme-btn theme-moon" data-act="theme" data-theme-choice="dark" aria-pressed="' +
      (th === "dark") + '" aria-label="' + esc(t.themeLabel + ": " + t.themeDark) + '" title="' + esc(t.themeDark) + '">' + MOON +
      "</button></div></div></div>" +
      '<nav class="nav-desk" aria-label="' + esc(t.navHome) + '">' + desk +
      '</nav><nav id="nav-mob" class="nav-mob' + (state.menu ? " open" : "") + '" aria-label="' + esc(t.navHome) + '">' +
      mob + "</nav></div></header>" +
      '<main id="content">' + body + "</main>" +
      '<footer><div class="wrap foot"><div><p class="wordmark">' + esc(t.brand) + "</p><p>" + esc(t.uni) +
      "</p><p>" + esc(t.faculty) + "</p><p>" + esc(t.adminLine) + '</p></div><p class="muted">' + esc(t.footer) +
      '</p><div class="foot-links"><p class="label">' + esc(t.footerQuick) +
      '</p><p><a href="map.html">' + esc(t.navMap) + '</a></p><p><a href="lecturers.html">' + esc(t.navLecturers) +
      '</a></p><p><a href="apply.html">' + esc(t.navApply) + '</a></p><p><a href="' + esc(D.hrefs.moodle) +
      '" target="_blank" rel="noreferrer">' + esc(t.moodleTitle) + '</a></p><p><a href="' + esc(D.hrefs.faculty) +
      '" target="_blank" rel="noreferrer">' + esc(t.facultyLink) + '</a></p><p><a href="' + esc(D.hrefs.su) +
      '" target="_blank" rel="noreferrer">' + esc(t.universityLink) + "</a></p></div></div></footer>"
    );
  }

  function facts(items) {
    return '<div class="facts">' + items.map(function (it) {
      return '<div><p class="label">' + esc(it[0]) + "</p><p>" + esc(it[1]) + "</p></div>";
    }).join("") + "</div>";
  }
  function ext(href, label) {
    return '<a class="textlink" href="' + esc(href) + '" target="_blank" rel="noreferrer">' + esc(label) + "</a>";
  }
  function faqBlock(u) {
    var items = [[u.faq1q, u.faq1a], [u.faq2q, u.faq2a], [u.faq3q, u.faq3a], [u.faq4q, u.faq4a], [u.faq5q, u.faq5a]];
    return '<section class="section wrap"><p class="kicker">' + esc(u.faqKicker) + "</p><h2>" + esc(u.faqTitle) +
      '</h2><div class="faq">' + items.map(function (it) {
        return "<details><summary>" + esc(it[0]) + "</summary><p>" + esc(it[1]) + "</p></details>";
      }).join("") + "</div></section>";
  }
  function courseCards(list, l) {
    return '<div class="course-grid">' + list.map(function (c, i) {
      var title = c[l] || c.en || c;
      return '<article class="course-card"><span class="course-ico" aria-hidden="true">' +
        String(i + 1).padStart(2, "0") + "</span><p>" + esc(title) + "</p></article>";
    }).join("") + "</div>";
  }
  function councilList(t, l) {
    var rows = '<li class="who"><span class="label">' + esc(t.administrator) +
      '</span><span class="wordmark" style="font-size:1.6rem">' + esc(t.adminName) + "</span></li>";
    rows += D.council.map(function (m) {
      return '<li class="who"><span>' + esc(m.faculty[l]) + '</span><div><p class="wordmark" style="font-size:1.5rem">' +
        esc(m.name[l]) + "</p>" + (m.note ? '<p class="muted">' + esc(m.note[l]) + "</p>" : "") + "</div></li>";
    }).join("");
    return '<ul class="list">' + rows + "</ul>";
  }

  function euMap(u, l) {
    var selected = EU.filter(function (c) { return c[0] === state.country; })[0] || EU[2];
    var dots = EU.map(function (c) {
      return '<g data-act="country" data-code="' + c[0] + '" role="button" tabindex="0" aria-label="' + esc(c[4][l]) + '">' +
        '<circle class="land' + (c[0] === selected[0] ? " on" : "") + '" cx="' + c[2] + '" cy="' + c[3] + '" r="9"></circle>' +
        '<text x="' + c[2] + '" y="' + (c[3] + 3.5) + '" text-anchor="middle">' + c[0] + "</text></g>";
    }).join("");
    var chips = EU.map(function (c) {
      return '<button type="button" data-act="country" data-code="' + c[0] + '" aria-pressed="' +
        (c[0] === selected[0]) + '">' + esc(c[4][l]) + "</button>";
    }).join("");
    return (
      '<section class="section wrap"><p class="kicker">' + esc(u.mapKicker) + "</p><h2>" + esc(u.mapTitle) +
      '</h2><p class="lede">' + esc(u.mapHint) + '</p><div class="map-panel">' +
      '<svg class="eu-map" viewBox="0 0 240 270" role="img" aria-label="' + esc(u.mapTitle) + '">' +
      '<rect class="sea" width="240" height="270"></rect>' + dots + "</svg>" +
      '<div class="map-readout"><p class="label">' + esc(u.mapPick) + "</p><h3>" + esc(selected[4][l]) +
      "</h3><p>" + esc(u.joined) + " " + selected[1] + '</p><div class="country-list">' + chips +
      "</div></div></div></section>"
    );
  }

  function timeline(u, l) {
    var rows = {
      en: [
        ["1950", "9 May: the Schuman Declaration. Europe Day."],
        ["1951", "Treaty of Paris establishing the European Coal and Steel Community."],
        ["1957", "Treaties of Rome establishing the EEC and Euratom."],
        ["1992", "Maastricht Treaty signed; the European Union is created."],
        ["2007", "Bulgaria and Romania join the European Union."],
        ["2009", "Treaty of Lisbon enters into force."],
        ["2013", "Croatia joins the European Union."],
      ],
      bg: [
        ["1950", "9 май: Декларацията на Шуман. Ден на Европа."],
        ["1951", "Парижки договор за Европейската общност за въглища и стомана."],
        ["1957", "Римски договори за ЕИО и Евратом."],
        ["1992", "Подписан е Договорът от Маастрихт; създава се Европейският съюз."],
        ["2007", "България и Румъния се присъединяват към Европейския съюз."],
        ["2009", "Влиза в сила Договорът от Лисабон."],
        ["2013", "Хърватия се присъединява към Европейския съюз."],
      ],
      fr: [
        ["1950", "9 mai : déclaration Schuman. Journée de l’Europe."],
        ["1951", "Traité de Paris instituant la Communauté européenne du charbon et de l’acier."],
        ["1957", "Traités de Rome instituant la CEE et Euratom."],
        ["1992", "Signature du traité de Maastricht ; création de l’Union européenne."],
        ["2007", "La Bulgarie et la Roumanie adhèrent à l’Union européenne."],
        ["2009", "Entrée en vigueur du traité de Lisbonne."],
        ["2013", "La Croatie adhère à l’Union européenne."],
      ],
      tr: [
        ["1950", "9 Mayıs: Schuman Bildirisi. Avrupa Günü."],
        ["1951", "Avrupa Kömür ve Çelik Topluluğu’nu kuran Paris Antlaşması."],
        ["1957", "AET ve Euratom’u kuran Roma Antlaşmaları."],
        ["1992", "Maastricht Antlaşması imzalandı; Avrupa Birliği kuruldu."],
        ["2007", "Bulgaristan ve Romanya Avrupa Birliği’ne katıldı."],
        ["2009", "Lizbon Antlaşması yürürlüğe girdi."],
        ["2013", "Hırvatistan Avrupa Birliği’ne katıldı."],
      ],
    };
    return '<section class="section wrap"><p class="kicker">' + esc(u.timeKicker) + "</p><h2>" + esc(u.timeTitle) +
      '</h2><ol class="timeline">' + (rows[l] || rows.en).map(function (r) {
        return "<li><time>" + esc(r[0]) + "</time><p>" + esc(r[1]) + "</p></li>";
      }).join("") + "</ol></section>";
  }

  function home(t, l) {
    var u = ui(l);
    var glance = [[t.degree, t.bachelor], [t.length, t.sem8], [t.language, t.english], [t.city, t.sofia]];
    var glanceM = [[t.degree, t.master], [t.length, t.sem3], [t.language, t.english], [t.city, t.sofia]];
    function card(kind, index, degree, name, fact, blurb, href, badge) {
      return '<article class="card prog-card ' + kind + '"><p class="idx">' + esc(index) + " · " + esc(degree) +
        "</p><h2>" + esc(name) + '</h2><p class="badge ' + (kind === "ba" ? "badge-intl" : "badge-open") +
        '" style="margin-top:.7rem">' + esc(badge) + '</p><dl class="facts-mini">' +
        fact.map(function (f) { return "<div><dt>" + esc(f[0]) + "</dt><dd>" + esc(f[1]) + "</dd></div>"; }).join("") +
        '</dl><p class="muted">' + esc(blurb) + '</p><p><a class="solid" href="' + href + '">' + esc(t.read) + "</a></p></article>";
    }
    var spots = D.council.slice(0, 4).map(function (m) {
      return '<article class="spot-card"><p class="label">' + esc(m.faculty[l]) + "</p><h3>" + esc(m.name[l]) +
        "</h3>" + (m.note ? '<p class="muted">' + esc(m.note[l]) + "</p>" : "") + "</article>";
    }).join("");
    return (
      '<section class="hero"><div class="wrap"><p class="kicker">' + esc(t.homeKicker) + "</p><h1>" + esc(t.homeTitle) +
      '</h1><p class="lede">' + esc(t.homeLede) + '</p><div class="badge-row"><span class="badge badge-intl">' +
      esc(u.heroBa) + '</span><span class="badge badge-open">' + esc(u.heroMa) +
      '</span></div><div class="hero-actions"><a class="solid" href="bachelor.html">' + esc(u.ctaBa) +
      '</a><a class="ghost" href="master.html">' + esc(u.ctaMa) + '</a><a class="ghost" href="apply.html">' +
      esc(u.ctaApply) + "</a></div></div></section>" +
      '<div class="wrap"><div class="cards" style="margin-top:2rem">' +
      card("ba", t.indexBa, t.bachelor, t.baName, glance, t.baBlurb, "bachelor.html", u.baOnly) +
      card("ma", t.indexMa, t.master, t.maName, glanceM, t.maBlurb, "master.html", u.maOpen) +
      "</div></div>" +
      '<section class="section wrap"><p class="kicker">' + esc(u.numbersKicker) + "</p><h2>" + esc(u.numbersTitle) +
      '</h2><div class="tiles">' +
      /* Figures: https://european-union.europa.eu/principles-countries-history/facts-and-figures-european-union_en
         Languages: https://european-union.europa.eu/principles-countries-history/languages_en */
      '<article class="tile"><strong>27</strong><span>' + esc(u.nMembers) + "</span><small>" + esc(u.srcEu) + "</small></article>" +
      '<article class="tile"><strong>24</strong><span>' + esc(u.nLang) + "</span><small>" + esc(u.srcEu) + "</small></article>" +
      '<article class="tile"><strong>451m+</strong><span>' + esc(u.nPop) + "</span><small>" + esc(u.srcEu) + "</small></article>" +
      '<article class="tile"><strong>4m km²</strong><span>' + esc(u.nArea) + "</span><small>" + esc(u.srcEu) + "</small></article>" +
      "</div></section>" +
      euMap(u, l) + timeline(u, l) +
      '<section class="section wrap"><p class="kicker">' + esc(u.sofiaKicker) + "</p><h2>" + esc(u.sofiaTitle) +
      '</h2><div class="thirds" style="margin-top:1.2rem">' +
      /* Sofia capital: https://www.sofia.bg/en/web/sofia-municipality/history
         University: https://www.uni-sofia.bg/index.php/eng/the_university/history/opening */
      '<article class="card"><h3>' + esc(u.sofia1t) + '</h3><p class="muted">' + esc(u.sofia1) + "</p></article>" +
      '<article class="card"><h3>' + esc(u.sofia2t) + '</h3><p class="muted">' + esc(u.sofia2) + "</p></article>" +
      '<article class="card"><h3>' + esc(u.sofia3t) + '</h3><p class="muted">' + esc(u.sofia3) + "</p></article>" +
      "</div></section>" +
      faqBlock(u) +
      '<section class="section wrap"><p class="kicker">' + esc(u.lectKicker) + "</p><h2>" + esc(u.lectTitle) +
      '</h2><div class="spot">' + spots + '</div><p style="margin-top:1rem"><a class="textlink" href="lecturers.html">' +
      esc(t.navLecturers) + "</a></p></section>" +
      '<section class="section wrap"><p class="kicker">' + esc(u.pathKicker) + "</p><h2>" + esc(u.pathTitle) +
      '</h2><div class="paths"><article class="path"><h3>' + esc(t.bachelor) + "</h3><p>" + esc(t.careerBody) +
      '</p></article><article class="path"><h3>' + esc(t.master) + "</h3><p>" +
      esc(l === "bg" ? "Дипломация и външна политика. Експерти в национални и международни дипломатически и културни институции. Международни организации. Институции на ЕС. Медии. Неправителствен сектор. Академични институции." :
        l === "fr" ? "Diplomatie et politique étrangère. Experts dans des institutions diplomatiques et culturelles nationales et internationales. Organisations internationales. Institutions de l’UE. Médias. Secteur associatif. Institutions universitaires." :
        l === "tr" ? "Diplomasi ve dış politika. Ulusal ve uluslararası diplomatik ve kültürel kurumlarda uzmanlar. Uluslararası kuruluşlar. AB kurumları. Medya. Sivil toplum. Akademik kurumlar." :
        "Diplomacy and foreign policy. Experts in national and international diplomatic and cultural institutions. International organisations. EU institutions. Media. The non-governmental sector. Academic institutions.") +
      "</p></article></div></section>" +
      '<section class="section wrap"><p class="kicker">' + esc(u.resKicker) + "</p><h2>" + esc(u.resTitle) +
      '</h2><div class="thirds" style="margin-top:1.2rem">' +
      '<article class="card"><h3>' + esc(t.navTime) + '</h3><p><a class="textlink" href="timetable.html">' + esc(t.seeTimetable) + "</a></p></article>" +
      '<article class="card"><h3>' + esc(t.moodleTitle) + '</h3><p>' + ext(D.hrefs.moodle, t.moodleLink) + "</p></article>" +
      '<article class="card"><h3>' + esc(t.sources) + '</h3><p>' + ext(D.hrefPlans.plansPage, t.official) + "</p></article>" +
      "</div></section>"
    );
  }

  function bachelor(t, l) {
    var u = ui(l);
    var sem = D.semesters[state.semester - 1] || D.semesters[0];
    var buttons = D.semesters.map(function (s) {
      return '<button type="button" class="chip" data-act="sem" data-n="' + s.n + '" aria-pressed="' +
        (s.n === state.semester) + '">' + s.n + "</button>";
    }).join("");
    return (
      '<div class="wrap page-hero"><p class="kicker">' + esc(t.bachelor) + "</p><h1>" + esc(t.baName) +
      '</h1><p class="lede">' + esc(t.baLede) + '</p><p class="callout"><strong>' + esc(u.baOnly) +
      ".</strong> " + esc(t.baFor) + "</p>" +
      facts([[t.degree, t.bachelor], [t.length, t.sem8], [t.language, t.english], [t.form, t.fullTime]]) +
      '<div class="pair"><div class="card"><p class="label">' + esc(t.field) + '</p><p class="wordmark" style="font-size:1.4rem">' +
      esc(t.fieldValue) + '</p></div><div class="card"><p class="label">' + esc(t.qualification) +
      '</p><p class="wordmark" style="font-size:1.4rem">' + esc(t.qualValue) + "</p></div></div>" +
      '<section class="section"><h2>' + esc(t.forYou) + "</h2><p>" + esc(t.baEnglish) + '</p><p class="note intl">' +
      esc(t.baFor) + "</p></section>" +
      '<section class="section"><h2>' + esc(t.study) + '</h2><p class="label" style="margin-top:1rem">' + esc(t.specTitle) +
      '</p><div class="pair" style="margin-top:0.5rem"><p class="card">' + esc(t.spec1) + '</p><p class="card">' +
      esc(t.spec2) + '</p></div><p class="note">' + esc(t.specOld) + "</p></section>" +
      '<section class="section"><h2>' + esc(t.curriculum) + '</h2><p class="lede">' + esc(t.courseNote) +
      '</p><div class="row-tools" style="margin-top:1.2rem"><div class="chips" role="group" aria-label="' + esc(t.semester) +
      '">' + buttons + '</div><p class="fine">' + esc(t.semester) + " " + sem.n + " · " + sem.courses.length + " " +
      esc(t.coursesWord) + "</p></div>" + courseCards(sem.courses, l) + "</section>" +
      '<section class="section pair"><div class="card"><h2>' + esc(t.languages) + "</h2><p>" + esc(t.langBody) +
      '</p></div><div class="card"><h2>' + esc(t.graduation) + "</h2><p>" + esc(t.gradBody) + "</p></div></section>" +
      '<section class="section"><h2>' + esc(t.careers) + "</h2><p>" + esc(t.careerBody) + "</p></section>" +
      '<section class="section card"><p class="label">' + esc(t.still) + "</p><p>" + esc(t.oldBody) + "</p></section>" +
      '<section class="section"><h2>' + esc(t.sources) + '</h2><ul class="list"><li>' + ext(D.hrefs.baEn, t.sourceBa1) +
      "</li><li>" + ext(D.hrefs.baBg, t.sourceBa2) + "</li><li>" + esc(t.sourceBa3) + "</li><li>" +
      ext(D.hrefPlans.ba2026, t.sourceBa3) + "</li></ul></section></div>" + faqBlock(u)
    );
  }

  function master(t, l) {
    var u = ui(l);
    var plan = D.maPlan;
    var winter = {
      "Intercultural Mediation and Negotiation": 1,
      "Europe and India: A Paradigmatic Cultural Encounter": 1,
      "Multi-track Diplomacy in the Geopolitics of the 21st century": 1,
      "Diplomatic Seminar": 1,
      "Cultural determinants of policy making in the EU": 1,
      "EU, China, Africa: Geopolitical and Cultural Aspects": 1,
      "Border Regions and Trans-border Economic Cooperation": 1,
      "EU Geopolitics and the Far East": 1,
      "Institutional Economics": 1,
    };
    function list(items, markWinter) {
      return "<ul>" + items.map(function (c) {
        var title = c[l] || c.en;
        var extra = "";
        if (markWinter && (winter[c.en] || /China|Индия|India|Far East|Далечния|Institutional|Border|Diplomatic|Intercultural|Multi-track|Cultural determinants/i.test(c.en))) {
          extra = ' <span class="fine">· ' + esc(u.winterNow) + "</span>";
        }
        return "<li>" + esc(title) + extra + "</li>";
      }).join("") + "</ul>";
    }
    return (
      '<div class="wrap page-hero"><p class="kicker">' + esc(t.master) + "</p><h1>" + esc(t.maName) +
      '</h1><p class="lede">' + esc(t.maLede) + '</p><p class="callout"><strong>' + esc(u.maOpen) +
      ".</strong> " + esc(t.maFor) + "</p>" +
      facts([[t.degree, t.master], [t.length, t.sem3], [t.language, t.english], [t.city, t.sofia]]) +
      '<p class="note">' + esc(t.maLength) + '</p><p style="margin-top:1rem"><a class="solid" href="timetable.html#ma-timetable">' +
      esc(t.seeTimetable) + '</a></p><div class="pair" style="margin-top:1.2rem"><div class="card"><p class="label">' +
      esc(t.form) + '</p><p class="wordmark" style="font-size:1.4rem">' + esc(t.bothForms) +
      '</p></div><div class="card"><p class="label">' + esc(t.studyFee) + '</p><p class="wordmark" style="font-size:1.4rem">' +
      esc(t.paid) + "</p></div></div>" +
      '<section class="section"><h2>' + esc(t.strandTitle) + '</h2><p class="lede">' + esc(u.moduleRule) +
      '</p><div class="mods"><article class="mod asia"><p class="label asia">' + esc(u.asiaTitle) + "</p><h3>" +
      esc(t.strand1) + '</h3><p class="muted">' + esc(t.strand1b) + "</p>" + list(plan.asia, true) +
      '</article><article class="mod africa"><p class="label africa">' + esc(u.africaTitle) + "</p><h3>" +
      esc(t.strand2) + '</h3><p class="muted">' + esc(t.strand2b) + "</p>" + list(plan.africa, true) +
      "</article></div>" +
      '<div class="core-block"><h3>' + esc(u.coreTitle) + "</h3>" + courseCards(plan.core, l) + "</div>" +
      '<div class="free-block"><h3>' + esc(u.freeTitle) + '</h3><p class="note">' + esc(u.freeNote) + "</p>" +
      list(plan.free, false) + '<p class="fine">' + esc(u.planSource) + "</p></div></section>" +
      '<section class="section"><h2>' + esc(t.unpublished) + "</h2><p>" + esc(t.unpublishedBody) + "</p></section>" +
      '<section class="section"><h2>' + esc(t.sources) + '</h2><ul class="list"><li>' + ext(D.hrefs.maEn, t.sourceMa1) +
      "</li><li>" + ext(D.hrefs.maBg, t.sourceMa2) + "</li><li>" + esc(t.sourceMa3) + "</li><li>" +
      ext(D.hrefPlans.ma2026, u.planSource) + "</li></ul></section></div>"
    );
  }

  function place(time) {
    var parts = time.split("–");
    function mins(v) { var b = v.split(":"); return Number(b[0]) * 60 + Number(b[1]); }
    var from = mins(parts[0]); var to = mins(parts[1]);
    return { row: 2 + (from - 9 * 60) / 30, span: (to - from) / 30 };
  }
  function labelHour(index) {
    var total = 9 * 60 + index * 30;
    var h = Math.floor(total / 60); var m = total % 60;
    return (h < 10 ? "0" : "") + h + ":" + (m === 0 ? "00" : "30");
  }

  function timetable(t, l) {
    var labels = { all: t.allDays, tue: t.tue, wed: t.wed, thu: t.thu, fri: t.fri };
    var days = ["tue", "wed", "thu", "fri"];
    var col = { tue: 2, wed: 3, thu: 4, fri: 5 };
    var placeName = D.dayPlace;
    var heads = '<div style="border-bottom:1px solid var(--line)"></div>' + days.map(function (id) {
      return '<div class="dayhead"><p class="label" style="color:var(--ink)">' + esc(labels[id]) +
        '</p><p class="fine">' + esc(placeName[id][l]) + "</p></div>";
    }).join("");
    var hours = "", cells = "";
    for (var i = 0; i < 18; i++) {
      hours += '<div class="hour" style="grid-column:1;grid-row:' + (i + 2) + '">' + (i % 2 === 0 ? labelHour(i) : "") + "</div>";
      days.forEach(function (id) {
        cells += '<div class="cell" style="grid-column:' + col[id] + ";grid-row:" + (i + 2) + '"></div>';
      });
    }
    var blocks = D.slots.map(function (slot) {
      var at = place(slot.time);
      return '<div class="slot ' + (slot.pending ? "wait" : "ok") + '" style="grid-column:' + col[slot.day] +
        ";grid-row:" + at.row + " / span " + at.span + '"><p>' + esc(slot.time) + "</p><p>" + esc(slot.course[l]) +
        "</p><p>" + esc(slot.room[l]) + "</p></div>";
    }).join("");
    var shown = state.day === "all" ? D.slots : D.slots.filter(function (s) { return s.day === state.day; });
    var dayButtons = ["all", "tue", "wed", "thu", "fri"].map(function (id) {
      return '<button type="button" class="chip" data-act="day" data-day="' + id + '" aria-pressed="' +
        (state.day === id) + '">' + esc(labels[id]) + "</button>";
    }).join("");
    var list = shown.length ? shown.map(function (slot) {
      return '<li class="who"><div><p class="label">' + esc(labels[slot.day]) +
        '</p><p class="wordmark" style="font-size:1.6rem">' + esc(slot.time) + "</p></div><div><p>" +
        esc(slot.course[l]) + '</p><p class="muted">' + esc(t.teacher) + ": " + esc(slot.teacher[l]) +
        '</p><p class="muted">' + esc(t.place) + ": " + esc(slot.room[l]) + "</p></div></li>";
    }).join("") : "<li>" + esc(t.emptyDay) + "</li>";
    var maSection = "";
    if (D.slotsMa && D.slotsMa.length) {
      var labelsMa = { all: t.allDays, mon: t.mon || "Monday", tue: t.tue, wed: t.wed, thu: t.thu, fri: t.fri };
      maSection = '<section class="section" id="ma-timetable"><p class="kicker">' + esc(t.timeKickerMa) +
        "</p><h2>" + esc(t.timeTitleMa) + '</h2><p class="lede">' + esc(t.timeLedeMa) + '</p><ol class="list">' +
        D.slotsMa.map(function (slot) {
          return '<li class="who"><div><p class="label">' + esc(labelsMa[slot.day] || slot.day) +
            '</p><p class="wordmark" style="font-size:1.6rem">' + esc(slot.time) + "</p></div><div><p>" +
            esc(slot.course[l]) + '</p><p class="muted">' + esc(t.teacher) + ": " + esc(slot.teacher[l]) +
            '</p><p class="muted">' + esc(t.place) + ": " + esc(slot.room[l]) + "</p></div></li>";
        }).join("") + "</ol></section>";
    }
    return (
      '<div class="wrap page-hero"><p class="kicker">' + esc(t.timeKicker) + "</p><h1>" + esc(t.timeTitle) +
      '</h1><p class="lede">' + esc(t.timeLede) +
      '</p><div class="row-tools" style="margin-top:1.5rem"><p class="fine">' + esc(t.noMonday) +
      '</p><p><a class="textlink" href="map.html">' + esc(t.seeMap) +
      '</a> · <a class="textlink" href="timetable-passport.pdf" target="_blank" rel="noreferrer">' +
      esc(t.passportPdf) + "</a></p></div>" +
      '<div class="week" style="grid-template-columns:4.75rem repeat(4,minmax(0,1fr));grid-template-rows:auto repeat(18,1.7rem)">' +
      heads + hours + cells + blocks + "</div>" +
      '<div class="only-narrow chips" style="margin-top:1rem" role="group">' + dayButtons +
      '</div><ol class="list only-narrow">' + list + '</ol><section class="section"><h2>' + esc(t.roomIndex) +
      '</h2><ul class="rooms rooms-ul">' + D.rooms.map(function (r) { return "<li>" + esc(r[l]) + "</li>"; }).join("") +
      '</ul><p class="note">' + esc(t.roomNote) + "</p></section>" + maSection +
      '<section class="section card"><h2>' + esc(t.moodleTitle) + '</h2><p class="muted">' + esc(t.moodleBody) +
      "</p><p>" + ext(D.hrefs.moodle, t.moodleLink) + '</p></section><section class="section"><p class="kicker">' +
      esc(t.closedKicker) + "</p><h2>" + esc(t.closedTitle) + '</h2><p class="lede">' + esc(t.closedLede) +
      '</p><ol class="list">' + D.closedDays.map(function (d) {
        return '<li class="who"><div><p class="label">' + esc(d.term === "winter" ? t.winterTerm : t.summerTerm) +
          '</p><p class="wordmark" style="font-size:1.4rem">' + esc(d.when[l]) + "</p></div><p>" + esc(d.body[l]) + "</p></li>";
      }).join("") + "</ol></section></div>"
    );
  }

  function mapPage(t, l) {
    var plan = D.floorPlan;
    return '<div class="wrap page-hero"><p class="kicker">' + esc(t.mapKicker) + "</p><h1>" + esc(t.mapTitle) +
      '</h1><p class="lede">' + esc(t.mapLede) +
      '</p><p style="margin-top:1rem"><a class="textlink" href="maps/rectorate-first-floor.pdf" target="_blank" rel="noreferrer">' +
      esc(t.downloadPlan) + '</a></p><figure><img src="' + esc(plan.src) + '" alt="' + esc(plan.title[l]) +
      '"><figcaption><h2>' + esc(plan.title[l]) + '</h2><p class="muted">' + esc(plan.body[l]) +
      '</p></figcaption></figure><p class="note">' + esc(t.mapNote) + "</p></div>";
  }

  function apply(t, l) {
    var u = ui(l);
    var steps = [["01", t.step1, t.step1b], ["02", t.step2, t.step2b], ["03", t.step3, t.step3b], ["04", t.step4, t.step4b]];
    var titles = { programmes: t.groupProgrammes, english: t.groupEnglish, bulgarian: t.groupBulgarian };
    var groups = D.linkGroups.map(function (g) {
      return '<section class="section"><h2>' + esc(titles[g.id]) + '</h2><ul class="list">' + g.links.map(function (link) {
        return '<li><p class="label">' + esc(link.tag) + "</p><p>" + ext(link.href, link.tag === "BG" ? link.bg : link.en) +
          '</p><p class="fine">' + esc(t.opens) + "</p></li>";
      }).join("") + "</ul></section>";
    }).join("");
    return '<div class="wrap page-hero"><p class="kicker">' + esc(t.applyKicker) + "</p><h1>" + esc(t.applyTitle) +
      '</h1><p class="lede">' + esc(t.applyLede) + '</p><p class="callout"><strong>' + esc(u.baOnly) +
      ".</strong> " + esc(t.baFor) + '</p><p class="callout"><strong>' + esc(u.maOpen) + ".</strong> " +
      esc(t.maFor) + '</p><ol class="steps" style="list-style:none;padding:0;margin-top:1.5rem">' +
      steps.map(function (s) {
        return '<li class="card"><p class="idx">' + s[0] + "</p><h2>" + esc(s[1]) + '</h2><p class="muted">' +
          esc(s[2]) + "</p></li>";
      }).join("") + "</ol>" + groups + "</div>" + faqBlock(u);
  }

  function lecturers(t, l) {
    var u = ui(l);
    var cards = D.council.map(function (m) {
      return '<article class="spot-card"><p class="label">' + esc(m.faculty[l]) + "</p><h3>" + esc(m.name[l]) +
        "</h3>" + (m.note ? '<p class="muted">' + esc(m.note[l]) + "</p>" : "") + "</article>";
    }).join("");
    return '<div class="wrap page-hero"><p class="kicker">' + esc(t.councilKicker) + "</p><h1>" + esc(t.councilTitle) +
      '</h1><p class="lede">' + esc(t.councilLede) + '</p><div class="spot">' + cards +
      '</div><section class="section"><h2>' + esc(u.lectTitle) + "</h2>" + councilList(t, l) + "</section></div>";
  }

  var views = { home: home, bachelor: bachelor, master: master, timetable: timetable, map: mapPage, apply: apply, lecturers: lecturers };

  function setMeta(selector, content) {
    var el = document.querySelector(selector);
    if (el && content) el.setAttribute("content", content);
  }
  function render() {
    var l = lang();
    var t = dict[l] || dict.en;
    var th = theme();
    applyTheme(th);
    document.documentElement.lang = l;
    var title = titleKey[page] && t[titleKey[page]] ? t[titleKey[page]] : t.titleHome;
    var desc = descKey[page] && t[descKey[page]] ? t[descKey[page]] : t.descHome;
    document.title = title;
    setMeta('meta[name="description"]', desc);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', desc);
    document.getElementById("app").innerHTML = shell(t, l, (views[page] || home)(t, l));
    applyTheme(th);
  }

  document.getElementById("app").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-act]");
    if (!btn) return;
    var act = btn.getAttribute("data-act");
    if (act === "lang") {
      try { localStorage.setItem("euei-lang", btn.getAttribute("data-lang")); } catch (err) {}
      state.menu = false; render();
    } else if (act === "theme") {
      var next = btn.getAttribute("data-theme-choice");
      if (next !== "light" && next !== "dark") return;
      try { localStorage.setItem("euei-theme", next); } catch (err) {}
      applyTheme(next); state.menu = false; render();
    } else if (act === "menu") {
      state.menu = !state.menu; render();
    } else if (act === "sem") {
      state.semester = Number(btn.getAttribute("data-n")); render();
    } else if (act === "day") {
      state.day = btn.getAttribute("data-day"); render();
    } else if (act === "country") {
      state.country = btn.getAttribute("data-code"); render();
    }
  });

  render();
})();
