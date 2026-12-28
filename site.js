(function () {
  var D = window.EUEI;
  var dict = D.dict;
  var state = { menu: false, semester: 1, day: "all", sheet: 0 };
  var page = document.body.getAttribute("data-page") || "home";

  // Clean 5-item primary navigation for desktop
  var routes = [
    ["home", "index.html", "navHome"],
    ["bachelor", "bachelor.html", "navBa"],
    ["master", "master.html", "navMa"],
    ["timetable", "timetable.html", "navTime"],
    ["apply", "apply.html", "navApply"],
  ];

  // Full route list for the mobile menu drawer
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
    home: "titleHome",
    bachelor: "titleBa",
    master: "titleMa",
    timetable: "titleTime",
    map: "titleMap",
    apply: "titleApply",
    lecturers: "titleLecturers",
  };
  var descKey = {
    home: "descHome",
    bachelor: "descBa",
    master: "descMa",
    timetable: "descTime",
    map: "descMap",
    apply: "descApply",
    lecturers: "descLecturers",
  };

  function lang() {
    var saved = null;
    try {
      saved = localStorage.getItem("euei-lang");
    } catch (e) {}
    if (saved === "bg" || saved === "fr" || saved === "tr") return saved;
    return "en";
  }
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
    try {
      t = localStorage.getItem("euei-theme");
    } catch (e) {}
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
    if (meta) meta.setAttribute("content", t === "dark" ? "#121820" : "#f3efe6");
  }
  function other(course, l) {
    if (l === "bg") return course.en;
    if (l === "en") return course.bg;
    return course.en;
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
    var desk = routes
      .map(function (r) {
        var on =
          r[0] === page ||
          (page === "lecturers" && r[0] === "home") ||
          (page === "map" && r[0] === "timetable");
        return '<a href="' + r[1] + '"' + (on ? ' aria-current="page"' : "") + ">" + esc(t[r[2]]) + "</a>";
      })
      .join("");
    var mob = mobRoutes
      .map(function (r) {
        var on = r[0] === page;
        return '<a href="' + r[1] + '"' + (on ? ' aria-current="page"' : "") + ">" + esc(t[r[2]]) + "</a>";
      })
      .join("");
    var th = theme();
    return (
      '<a class="skip" href="#content">' +
      esc(t.skip) +
      "</a>" +
      '<header class="mast">' +
      '<a class="su-banner" href="' +
      esc((D.hrefs && D.hrefs.su) || "https://www.uni-sofia.bg") +
      '" target="_blank" rel="noreferrer"><img src="img/su-banner-' +
      (l === "bg" ? "bg" : l === "fr" ? "fr" : "en") +
      (th === "dark" ? "-dark" : "") +
      '.png" width="2405" height="251" alt="' +
      esc(t.uni) +
      '"></a>' +
      '<div class="wrap">' +
      '<div class="bar">' +
      '<div class="bar-top">' +
      '<a class="brand" href="index.html">' +
      EU_MARK +
      '<span class="brand-copy"><p class="kicker">' +
      esc(t.faculty) +
      '</p><p class="wordmark">' +
      esc(t.brand) +
      "</p></span></a>" +
      '<button type="button" class="menu-btn" data-act="menu" aria-expanded="' +
      state.menu +
      '" aria-controls="nav-mob" aria-label="' +
      esc(state.menu ? t.close : t.menu) +
      '"><span class="menu-icon" aria-hidden="true">' +
      (state.menu ? "×" : "☰") +
      "</span><span>" +
      esc(state.menu ? t.close : t.menu) +
      "</span></button>" +
      "</div>" +
      '<div class="tools">' +
      '<div class="langs" role="group" aria-label="' +
      esc(t.langLabel) +
      '">' +
      ["en", "bg", "fr", "tr"]
        .map(function (code) {
          return (
            '<button type="button" data-act="lang" data-lang="' +
            code +
            '" class="lang-' +
            code +
            '" aria-pressed="' +
            (l === code) +
            '">' +
            code.toUpperCase() +
            "</button>"
          );
        })
        .join("") +
      "</div>" +
      '<div class="themes" role="group" aria-label="' +
      esc(t.themeLabel) +
      '">' +
      '<button type="button" class="theme-btn theme-sun" data-act="theme" data-theme-choice="light" aria-pressed="' +
      (th === "light") +
      '" aria-label="' +
      esc(t.themeLabel + ": " + t.themeLight) +
      '" title="' +
      esc(t.themeLight) +
      '">' +
      SUN +
      "</button>" +
      '<button type="button" class="theme-btn theme-moon" data-act="theme" data-theme-choice="dark" aria-pressed="' +
      (th === "dark") +
      '" aria-label="' +
      esc(t.themeLabel + ": " + t.themeDark) +
      '" title="' +
      esc(t.themeDark) +
      '">' +
      MOON +
      "</button></div>" +
      "</div>" +
      "</div>" +
      '<nav class="nav-desk" aria-label="' +
      esc(t.navHome) +
      '">' +
      desk +
      '</nav><nav id="nav-mob" class="nav-mob' +
      (state.menu ? " open" : "") +
      '" aria-label="' +
      esc(t.navHome) +
      '">' +
      mob +
      "</nav></div></header>" +
      '<main id="content"><div class="wrap">' +
      body +
      "</div></main>" +
      '<footer><div class="wrap foot"><div><p class="wordmark">' +
      esc(t.brand) +
      "</p><p>" +
      esc(t.uni) +
      "</p><p>" +
      esc(t.faculty) +
      "</p><p>" +
      esc(t.adminLine) +
      '</p></div><p class="muted">' +
      esc(t.footer) +
      '</p><div class="foot-links"><p class="label">' +
      esc(t.footerQuick) +
      '</p><p><a href="map.html">' +
      esc(t.navMap) +
      '</a></p><p><a href="lecturers.html">' +
      esc(t.navLecturers) +
      '</a></p><p><a href="apply.html">' +
      esc(t.navApply) +
      '</a></p><p><a href="' +
      esc(D.hrefs.moodle) +
      '" target="_blank" rel="noreferrer">' +
      esc(t.moodleTitle) +
      '</a></p><p><a href="' +
      esc(D.hrefs.faculty) +
      '" target="_blank" rel="noreferrer">' +
      esc(t.facultyLink) +
      '</a></p><p><a href="' +
      esc(D.hrefs.su) +
      '" target="_blank" rel="noreferrer">' +
      esc(t.universityLink) +
      "</a></p></div></div></footer>"
    );
  }

  function facts(items) {
    return (
      '<div class="facts">' +
      items
        .map(function (it) {
          return '<div><p class="label">' + esc(it[0]) + "</p><p>" + esc(it[1]) + "</p></div>";
        })
        .join("") +
      "</div>"
    );
  }

  function headerBlock(kicker, title, lede) {
    return '<p class="kicker">' + esc(kicker) + "</p><h1>" + esc(title) + '</h1><p class="lede">' + esc(lede) + "</p>";
  }

  function ext(href, label) {
    return '<a class="textlink" href="' + esc(href) + '" target="_blank" rel="noreferrer">' + esc(label) + "</a>";
  }

  function councilList(t, l) {
    var rows =
      '<li class="who"><span class="label">' +
      esc(t.administrator) +
      '</span><span class="wordmark" style="font-size:1.6rem">' +
      esc(t.adminName) +
      "</span></li>";
    rows += D.council
      .map(function (m) {
        return (
          '<li class="who"><span>' +
          esc(m.faculty[l]) +
          '</span><div><p class="wordmark" style="font-size:1.5rem">' +
          esc(m.name[l]) +
          "</p>" +
          (m.note ? '<p class="muted">' + esc(m.note[l]) + "</p>" : "") +
          "</div></li>"
        );
      })
      .join("");
    return '<ul class="list">' + rows + "</ul>";
  }

  function home(t, l) {
    var notes = [
      [t.note1Title, t.note1],
      [t.note2Title, t.note2],
      [t.note3Title, t.note3],
    ];
    function card(index, degree, name, fact, blurb, href, note) {
      return (
        '<article class="card"><p class="idx">' +
        esc(index) +
        " · " +
        esc(degree) +
        "</p><h2>" +
        esc(name) +
        '</h2><dl class="facts-mini">' +
        fact
          .map(function (f) {
            return "<div><dt>" + esc(f[0]) + "</dt><dd>" + esc(f[1]) + "</dd></div>";
          })
          .join("") +
        '</dl><p class="muted">' +
        esc(blurb) +
        "</p>" +
        (note ? "<p>" + esc(note) + "</p>" : "") +
        '<p><a class="solid" href="' +
        href +
        '">' +
        esc(t.read) +
        "</a></p></article>"
      );
    }
    var glance = [
      [t.degree, t.bachelor],
      [t.length, t.sem8],
      [t.language, t.english],
      [t.city, t.sofia],
    ];
    var glanceM = [
      [t.degree, t.master],
      [t.length, t.sem3],
      [t.language, t.english],
      [t.city, t.sofia],
    ];
    return (
      headerBlock(t.homeKicker, t.homeTitle, t.homeLede) +
      '<div class="cards" style="margin-top:2rem">' +
      card(t.indexBa, t.bachelor, t.baName, glance, t.baBlurb, "bachelor.html") +
      card(t.indexMa, t.master, t.maName, glanceM, t.maBlurb, "master.html", t.maStar) +
      "</div>" +
      '<section class="section"><p class="kicker">' +
      esc(t.notesKicker) +
      "</p><h2>" +
      esc(t.notesTitle) +
      '</h2><div class="thirds" style="margin-top:1.2rem">' +
      notes
        .map(function (n, i) {
          return (
            '<article class="card"><p class="idx">0' +
            (i + 1) +
            "</p><h3>" +
            esc(n[0]) +
            '</h3><p class="muted">' +
            esc(n[1]) +
            "</p></article>"
          );
        })
        .join("") +
      "</div></section>" +
      '<section class="section" id="council"><p class="kicker">' +
      esc(t.councilKicker) +
      "</p><h2>" +
      esc(t.councilTitle) +
      '</h2><p class="lede">' +
      esc(t.councilLede) +
      "</p>" +
      councilList(t, l) +
      "</section>"
    );
  }

  function bachelor(t, l) {
    var sem = D.semesters[state.semester - 1] || D.semesters[0];
    var buttons = D.semesters
      .map(function (s) {
        return (
          '<button type="button" class="chip" data-act="sem" data-n="' +
          s.n +
          '" aria-pressed="' +
          (s.n === state.semester) +
          '">' +
          s.n +
          "</button>"
        );
      })
      .join("");
    var list = sem.courses
      .map(function (c, i) {
        return (
          '<li class="course"><span class="idx">' +
          String(i + 1).padStart(2, "0") +
          "</span><div><p>" +
          esc(c[l]) +
          '</p><p class="fine">' +
          esc(t.otherLang) +
          ": " +
          esc(other(c, l)) +
          "</p></div></li>"
        );
      })
      .join("");
    return (
      headerBlock(t.bachelor, t.baName, t.baLede) +
      facts([
        [t.degree, t.bachelor],
        [t.length, t.sem8],
        [t.language, t.english],
        [t.form, t.fullTime],
      ]) +
      '<div class="pair"><div class="card"><p class="label">' +
      esc(t.field) +
      '</p><p class="wordmark" style="font-size:1.4rem">' +
      esc(t.fieldValue) +
      '</p></div><div class="card"><p class="label">' +
      esc(t.qualification) +
      '</p><p class="wordmark" style="font-size:1.4rem">' +
      esc(t.qualValue) +
      "</p></div></div>" +
      '<section class="section"><h2>' +
      esc(t.forYou) +
      "</h2><p>" +
      esc(t.baEnglish) +
      '</p><p class="note">' +
      esc(t.baFor) +
      "</p></section>" +
      '<section class="section"><h2>' +
      esc(t.study) +
      '</h2><p class="label" style="margin-top:1rem">' +
      esc(t.specTitle) +
      '</p><div class="pair" style="margin-top:0.5rem"><p class="card">' +
      esc(t.spec1) +
      '</p><p class="card">' +
      esc(t.spec2) +
      '</p></div><p class="note">' +
      esc(t.specOld) +
      "</p></section>" +
      '<section class="section"><h2>' +
      esc(t.curriculum) +
      '</h2><p class="lede">' +
      esc(t.courseNote) +
      '</p><div class="row-tools" style="margin-top:1.2rem"><div class="chips" role="group" aria-label="' +
      esc(t.semester) +
      '">' +
      buttons +
      '</div><p class="fine">' +
      esc(t.semester) +
      " " +
      sem.n +
      " · " +
      sem.courses.length +
      " " +
      esc(t.coursesWord) +
      '</p></div><ol class="list">' +
      list +
      "</ol></section>" +
      '<section class="section pair"><div class="card"><h2>' +
      esc(t.languages) +
      "</h2><p>" +
      esc(t.langBody) +
      '</p></div><div class="card"><h2>' +
      esc(t.graduation) +
      "</h2><p>" +
      esc(t.gradBody) +
      "</p></div></section>" +
      '<section class="section"><h2>' +
      esc(t.careers) +
      "</h2><p>" +
      esc(t.careerBody) +
      "</p></section>" +
      '<section class="section card"><p class="label">' +
      esc(t.still) +
      "</p><p>" +
      esc(t.oldBody) +
      "</p></section>" +
      '<section class="section"><h2>' +
      esc(t.sources) +
      '</h2><ul class="list"><li>' +
      ext(D.hrefs.baEn, t.sourceBa1) +
      "</li><li>" +
      ext(D.hrefs.baBg, t.sourceBa2) +
      "</li><li>" +
      esc(t.sourceBa3) +
      "</li></ul></section>"
    );
  }

  function master(t) {
    return (
      headerBlock(t.master, t.maName, t.maLede) +
      facts([
        [t.degree, t.master],
        [t.length, t.sem3],
        [t.language, t.english],
        [t.city, t.sofia],
      ]) +
      '<p class="note">' +
      esc(t.maLength) +
      '</p><p style="margin-top:1rem"><a class="solid" href="timetable.html#ma-timetable">' +
      esc(t.seeTimetable) +
      '</a></p><div class="pair" style="margin-top:1.2rem"><div class="card"><p class="label">' +
      esc(t.form) +
      '</p><p class="wordmark" style="font-size:1.4rem">' +
      esc(t.bothForms) +
      '</p></div><div class="card"><p class="label">' +
      esc(t.studyFee) +
      '</p><p class="wordmark" style="font-size:1.4rem">' +
      esc(t.paid) +
      "</p></div></div>" +
      '<section class="section"><h2>' +
      esc(t.forYou) +
      "</h2><p>" +
      esc(t.maFor) +
      '</p><p class="note">' +
      esc(t.maForm) +
      "</p></section>" +
      '<section class="section"><h2>' +
      esc(t.strandTitle) +
      '</h2><div class="pair" style="margin-top:1rem"><article class="card"><h3>' +
      esc(t.strand1) +
      '</h3><p class="muted">' +
      esc(t.strand1b) +
      '</p></article><article class="card"><h3>' +
      esc(t.strand2) +
      '</h3><p class="muted">' +
      esc(t.strand2b) +
      "</p></article></div></section>" +
      '<section class="section"><h2>' +
      esc(t.unpublished) +
      "</h2><p>" +
      esc(t.unpublishedBody) +
      "</p></section>" +
      '<section class="section"><h2>' +
      esc(t.sources) +
      '</h2><ul class="list"><li>' +
      ext(D.hrefs.maEn, t.sourceMa1) +
      "</li><li>" +
      ext(D.hrefs.maBg, t.sourceMa2) +
      "</li><li>" +
      esc(t.sourceMa3) +
      "</li></ul></section>"
    );
  }

  function place(time) {
    var parts = time.split("–");
    function mins(v) {
      var b = v.split(":");
      return Number(b[0]) * 60 + Number(b[1]);
    }
    var from = mins(parts[0]);
    var to = mins(parts[1]);
    return { row: 2 + (from - 9 * 60) / 30, span: (to - from) / 30 };
  }
  function labelHour(index) {
    var total = 9 * 60 + index * 30;
    var h = Math.floor(total / 60);
    var m = total % 60;
    return (h < 10 ? "0" : "") + h + ":" + (m === 0 ? "00" : "30");
  }

  function timetable(t, l) {
    var labels = { all: t.allDays, tue: t.tue, wed: t.wed, thu: t.thu, fri: t.fri };
    var days = ["tue", "wed", "thu", "fri"];
    var col = { tue: 2, wed: 3, thu: 4, fri: 5 };
    var placeName = D.dayPlace;
    var heads =
      '<div style="border-bottom:1px solid var(--line)"></div>' +
      days
        .map(function (id) {
          return (
            '<div class="dayhead"><p class="label" style="color:var(--ink)">' +
            esc(labels[id]) +
            '</p><p class="fine">' +
            esc(placeName[id][l]) +
            "</p></div>"
          );
        })
        .join("");
    var hours = "";
    var cells = "";
    for (var i = 0; i < 18; i++) {
      hours +=
        '<div class="hour" style="grid-column:1;grid-row:' +
        (i + 2) +
        '">' +
        (i % 2 === 0 ? labelHour(i) : "") +
        "</div>";
      days.forEach(function (id) {
        cells += '<div class="cell" style="grid-column:' + col[id] + ";grid-row:" + (i + 2) + '"></div>';
      });
    }
    var blocks = D.slots
      .map(function (slot) {
        var at = place(slot.time);
        return (
          '<div class="slot ' +
          (slot.pending ? "wait" : "ok") +
          '" style="grid-column:' +
          col[slot.day] +
          ";grid-row:" +
          at.row +
          " / span " +
          at.span +
          '"><p>' +
          esc(slot.time) +
          "</p><p>" +
          esc(slot.course[l]) +
          "</p><p>" +
          esc(slot.room[l]) +
          "</p></div>"
        );
      })
      .join("");
    var shown = state.day === "all" ? D.slots : D.slots.filter(function (s) { return s.day === state.day; });
    var dayButtons = ["all", "tue", "wed", "thu", "fri"]
      .map(function (id) {
        return (
          '<button type="button" class="chip" data-act="day" data-day="' +
          id +
          '" aria-pressed="' +
          (state.day === id) +
          '">' +
          esc(labels[id]) +
          "</button>"
        );
      })
      .join("");
    var list = shown.length
      ? shown
          .map(function (slot) {
            return (
              '<li class="who"><div><p class="label">' +
              esc(labels[slot.day]) +
              '</p><p class="wordmark" style="font-size:1.6rem">' +
              esc(slot.time) +
              "</p></div><div><p>" +
              esc(slot.course[l]) +
              '</p><p class="muted">' +
              esc(t.teacher) +
              ": " +
              esc(slot.teacher[l]) +
              '</p><p class="muted">' +
              esc(t.place) +
              ": " +
              esc(slot.room[l]) +
              "</p></div></li>"
            );
          })
          .join("")
      : "<li>" + esc(t.emptyDay) + "</li>";

    var maSection = (function () {
      if (!D.slotsMa || !D.slotsMa.length) return "";
      var labelsMa = {
        all: t.allDays,
        mon: t.mon || "Monday",
        tue: t.tue,
        wed: t.wed,
        thu: t.thu,
        fri: t.fri,
      };
      var listMa = D.slotsMa
        .map(function (slot) {
          return (
            '<li class="who"><div><p class="label">' +
            esc(labelsMa[slot.day] || slot.day) +
            '</p><p class="wordmark" style="font-size:1.6rem">' +
            esc(slot.time) +
            "</p></div><div><p>" +
            esc(slot.course[l]) +
            '</p><p class="muted">' +
            esc(t.teacher) +
            ": " +
            esc(slot.teacher[l]) +
            '</p><p class="muted">' +
            esc(t.place) +
            ": " +
            esc(slot.room[l]) +
            "</p></div></li>"
          );
        })
        .join("");
      return (
        '<section class="section" id="ma-timetable"><p class="kicker">' +
        esc(t.timeKickerMa) +
        "</p><h2>" +
        esc(t.timeTitleMa) +
        '</h2><p class="lede">' +
        esc(t.timeLedeMa) +
        '</p><ol class="list">' +
        listMa +
        "</ol></section>"
      );
    })();

    return (
      headerBlock(t.timeKicker, t.timeTitle, t.timeLede) +
      '<div class="row-tools" style="margin-top:1.5rem"><p class="fine">' +
      esc(t.noMonday) +
      '</p><p><a class="textlink" href="map.html">' +
      esc(t.seeMap) +
      '</a> · <a class="textlink" href="timetable-passport.pdf" target="_blank" rel="noreferrer">' +
      esc(t.passportPdf) +
      "</a></p></div>" +
      '<div class="week" style="grid-template-columns:4.75rem repeat(4,minmax(0,1fr));grid-template-rows:auto repeat(18,1.7rem)">' +
      heads +
      hours +
      cells +
      blocks +
      "</div>" +
      '<div class="only-narrow chips" style="margin-top:1rem" role="group">' +
      dayButtons +
      '</div><ol class="list only-narrow">' +
      list +
      '</ol><section class="section"><h2>' +
      esc(t.roomIndex) +
      '</h2><ul class="rooms rooms-ul">' +
      D.rooms
        .map(function (r) {
          return "<li>" + esc(r[l]) + "</li>";
        })
        .join("") +
      '</ul><p class="note">' +
      esc(t.roomNote) +
      "</p></section>" +
      maSection +
      '<section class="section card"><h2>' +
      esc(t.moodleTitle) +
      '</h2><p class="muted">' +
      esc(t.moodleBody) +
      "</p><p>" +
      ext(D.hrefs.moodle, t.moodleLink) +
      "</p></section>" +
      '<section class="section"><p class="kicker">' +
      esc(t.closedKicker) +
      "</p><h2>" +
      esc(t.closedTitle) +
      '</h2><p class="lede">' +
      esc(t.closedLede) +
      '</p><ol class="list">' +
      D.closedDays
        .map(function (d) {
          return (
            '<li class="who"><div><p class="label">' +
            esc(d.term === "winter" ? t.winterTerm : t.summerTerm) +
            '</p><p class="wordmark" style="font-size:1.4rem">' +
            esc(d.when[l]) +
            "</p></div><p>" +
            esc(d.body[l]) +
            "</p></li>"
          );
        })
        .join("") +
      "</ol></section>"
    );
  }

  function mapPage(t, l) {
    var plan = D.floorPlan;
    return (
      headerBlock(t.mapKicker, t.mapTitle, t.mapLede) +
      '<p style="margin-top:1rem"><a class="textlink" href="maps/rectorate-first-floor.pdf" target="_blank" rel="noreferrer">' +
      esc(t.downloadPlan) +
      '</a></p><figure><img src="' +
      esc(plan.src) +
      '" alt="' +
      esc(plan.title[l]) +
      '"><figcaption><h2>' +
      esc(plan.title[l]) +
      '</h2><p class="muted">' +
      esc(plan.body[l]) +
      '</p></figcaption></figure><p class="note">' +
      esc(t.mapNote) +
      "</p>"
    );
  }

  function apply(t) {
    var steps = [
      ["01", t.step1, t.step1b],
      ["02", t.step2, t.step2b],
      ["03", t.step3, t.step3b],
      ["04", t.step4, t.step4b],
    ];
    var titles = {
      programmes: t.groupProgrammes,
      english: t.groupEnglish,
      bulgarian: t.groupBulgarian,
    };
    var groups = D.linkGroups
      .map(function (g) {
        return (
          '<section class="section"><h2>' +
          esc(titles[g.id]) +
          '</h2><ul class="list">' +
          g.links
            .map(function (link) {
              return (
                '<li><p class="label">' +
                esc(link.tag) +
                "</p><p>" +
                ext(link.href, link.tag === "BG" ? link.bg : link.en) +
                '</p><p class="fine">' +
                esc(t.opens) +
                "</p></li>"
              );
            })
            .join("") +
          "</ul></section>"
        );
      })
      .join("");
    return (
      headerBlock(t.applyKicker, t.applyTitle, t.applyLede) +
      '<ol class="steps" style="list-style:none;padding:0;margin-top:1.5rem">' +
      steps
        .map(function (s) {
          return (
            '<li class="card"><p class="idx">' +
            s[0] +
            "</p><h2>" +
            esc(s[1]) +
            '</h2><p class="muted">' +
            esc(s[2]) +
            "</p></li>"
          );
        })
        .join("") +
      "</ol>" +
      groups
    );
  }

  function lecturers(t, l) {
    return (
      headerBlock(t.councilKicker, t.councilTitle, t.councilLede) + councilList(t, l)
    );
  }

  var views = {
    home: home,
    bachelor: bachelor,
    master: master,
    timetable: timetable,
    map: mapPage,
    apply: apply,
    lecturers: lecturers,
  };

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
      try {
        localStorage.setItem("euei-lang", btn.getAttribute("data-lang"));
      } catch (err) {}
      state.menu = false;
      render();
    } else if (act === "theme") {
      var next = btn.getAttribute("data-theme-choice");
      if (next !== "light" && next !== "dark") return;
      try {
        localStorage.setItem("euei-theme", next);
      } catch (err) {}
      applyTheme(next);
      state.menu = false;
      render();
    } else if (act === "menu") {
      state.menu = !state.menu;
      render();
    } else if (act === "sem") {
      state.semester = Number(btn.getAttribute("data-n"));
      render();
    } else if (act === "day") {
      state.day = btn.getAttribute("data-day");
      render();
    } else if (act === "sheet") {
      state.sheet = Number(btn.getAttribute("data-n"));
      render();
    }
  });

  render();
})();
