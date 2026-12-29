(function () {
  var ASPECT = 2200 / 1555;
  var QUICK = ["room-233", "hall-2", "aula", "library", "hall-1"];
  var COPY = {
    bg: {
      label: "Търсене на зала",
      planAlt: "План на първия етаж на Ректората на Софийския университет",
      placeholder: "Зала, стая или служба",
      clear: "Изчисти търсенето",
      empty: "Няма съвпадение",
      other: "не е на този план",
      zoomIn: "Приближи",
      zoomOut: "Отдалечи",
      fit: "Целият план",
      close: "Затвори",
      notOnPlan: "Не е на този план. Следвайте указателите в сградата.",
      here: "Вие сте тук",
      floors: { 1: "Първи етаж", 2: "Втори етаж", 3: "Трети етаж", 4: "Четвърти етаж", 5: "Пети етаж" },
      wings: { north: "Северно крило", south: "Южно крило", center: "Център", library: "Библиотека", service: "Служби" },
    },
    en: {
      label: "Find a room",
      planAlt: "First-floor plan of the Sofia University Rectorate",
      placeholder: "Hall, room or service",
      clear: "Clear search",
      empty: "No matching rooms",
      other: "not on this plan",
      zoomIn: "Zoom in",
      zoomOut: "Zoom out",
      fit: "Show the whole plan",
      close: "Close",
      notOnPlan: "This room is not on the first-floor plan. Follow the signs in the building.",
      here: "You are here",
      floors: { 1: "First floor", 2: "Second floor", 3: "Third floor", 4: "Fourth floor", 5: "Fifth floor" },
      wings: { north: "North wing", south: "South wing", center: "Centre", library: "Library", service: "Services" },
    },
    fr: {
      label: "Rechercher une salle",
      planAlt: "Plan du premier étage du rectorat de l’Université de Sofia",
      placeholder: "Salle, bureau ou service",
      clear: "Effacer la recherche",
      empty: "Aucun résultat",
      other: "absent de ce plan",
      zoomIn: "Agrandir",
      zoomOut: "Réduire",
      fit: "Afficher tout le plan",
      close: "Fermer",
      notOnPlan: "Cette salle ne figure pas sur ce plan. Suivez les indications dans le bâtiment.",
      here: "Vous êtes ici",
      floors: { 1: "Premier étage", 2: "Deuxième étage", 3: "Troisième étage", 4: "Quatrième étage", 5: "Cinquième étage" },
      wings: { north: "Aile nord", south: "Aile sud", center: "Centre", library: "Bibliothèque", service: "Services" },
    },
    tr: {
      label: "Salon ara",
      planAlt: "Sofya Üniversitesi Rektörlüğü birinci kat planı",
      placeholder: "Salon, oda veya hizmet",
      clear: "Aramayı temizle",
      empty: "Eşleşen salon yok",
      other: "bu planda yok",
      zoomIn: "Yakınlaştır",
      zoomOut: "Uzaklaştır",
      fit: "Planın tamamını göster",
      close: "Kapat",
      notOnPlan: "Bu salon birinci kat planında yok. Binadaki tabelaları izleyin.",
      here: "Buradasınız",
      floors: { 1: "Birinci kat", 2: "İkinci kat", 3: "Üçüncü kat", 4: "Dördüncü kat", 5: "Beşinci kat" },
      wings: { north: "Kuzey kanat", south: "Güney kanat", center: "Merkez", library: "Kütüphane", service: "Hizmetler" },
    },
  };

  function fold(value) {
    return String(value)
      .toLocaleLowerCase("tr")
      .replace(/[„“"]/g, "")
      .replace(/\+/g, "")
      .replace(/[–-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }
  function rankText(text, query) {
    if (text === query) return 96;
    if (text.indexOf(query) !== 0) return query.length >= 3 && text.indexOf(query) !== -1 ? 54 : 0;
    var rest = text.slice(query.length);
    if (rest.indexOf(" ") === 0 && query.length < 5) return 0;
    return rest.length === 0 ? 96 : 70;
  }
  function searchPlaces(places, query) {
    var q = fold(query);
    if (!q) return [];
    var hits = [];
    places.forEach(function (place) {
      var score = 0;
      if (place.code && fold(place.code) === q) score = 100;
      [place.nameBg, place.nameEn, place.nameFr, place.nameTr].concat(place.aliases || []).forEach(function (field) {
        if (!field) return;
        score = Math.max(score, rankText(fold(field), q));
      });
      if (place.code && q.length >= 2 && fold(place.code).indexOf(q) === 0 && fold(place.code) !== q) {
        score = Math.max(score, 84);
      }
      if (score > 0) hits.push({ place: place, score: score });
    });
    hits.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      if (a.place.onPlan !== b.place.onPlan) return a.place.onPlan ? -1 : 1;
      return String(a.place.nameBg || "").localeCompare(String(b.place.nameBg || ""), "bg");
    });
    return hits.slice(0, 8).map(function (hit) { return hit.place; });
  }
  function pointInPoly(x, y, poly) {
    var inside = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      var intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 0.00001) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }
  function hitTest(places, x, y) {
    for (var i = 0; i < places.length; i++) {
      var place = places[i];
      if (!place.poly || place.poly.length < 3) continue;
      if (pointInPoly(x, y, place.poly)) return place;
    }
    var best = null, bestD = 2.2;
    places.forEach(function (place) {
      if (!place.onPlan || !place.point) return;
      var dx = place.point[0] - x;
      var dy = (place.point[1] - y) * ASPECT;
      var d = Math.hypot(dx, dy);
      if (d < bestD) { best = place; bestD = d; }
    });
    return best;
  }
  function label(lang, place) {
    if (lang === "bg") return place.nameBg;
    if (lang === "fr") return place.nameFr || place.nameEn;
    if (lang === "tr") return place.nameTr || place.nameEn;
    return place.nameEn;
  }
  function note(lang, place) {
    if (lang === "bg") return place.noteBg;
    if (lang === "fr") return place.noteFr || place.noteEn;
    if (lang === "tr") return place.noteTr || place.noteEn;
    return place.noteEn || place.noteBg;
  }
  function where(lang, t, place) {
    var floor = place.floor ? (t.floors[place.floor] || String(place.floor)) : "";
    var wing = t.wings[place.wing] || "";
    return [floor, wing].filter(Boolean).join(" · ");
  }
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      if (key === "class") node.className = attrs[key];
      else if (key === "text") node.textContent = attrs[key];
      else node.setAttribute(key, attrs[key]);
    });
    (children || []).forEach(function (child) { node.append(child); });
    return node;
  }

  var mountGen = 0;
  window.EUEIFinder = {
    mount: function (root, lang) {
      if (!root) return;
      var gen = ++mountGen;
      var t = COPY[lang] || COPY.en;
      root.className = "finder";
      root.replaceChildren();
      var search = el("div", { class: "finder-search" });
      var lab = el("label", { class: "sr-only", for: "room-q", text: t.label });
      var input = el("input", {
        id: "room-q", type: "search", autocomplete: "off", role: "combobox",
        "aria-expanded": "false", "aria-controls": "room-list", "aria-autocomplete": "list",
        placeholder: t.placeholder,
      });
      var clear = el("button", { type: "button", class: "finder-clear", "aria-label": t.clear, hidden: "", text: "×" });
      var list = el("ul", { id: "room-list", class: "finder-list", role: "listbox", hidden: "" });
      search.append(lab, input, clear, list);
      var chips = el("div", { class: "finder-chips" });
      var stage = el("div", { class: "finder-stage" });
      var world = el("div", { class: "finder-world" });
      var image = el("img", { src: "maps/rectorate-first-floor.jpg", alt: t.planAlt || t.label, draggable: "false" });
      var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 100 100");
      svg.setAttribute("preserveAspectRatio", "none");
      world.append(image, svg);
      var pin = el("div", { class: "finder-pin" }, [el("span", { text: t.here })]);
      var zoom = el("div", { class: "finder-zoom" });
      var zoomIn = el("button", { type: "button", "aria-label": t.zoomIn, text: "+" });
      var zoomOut = el("button", { type: "button", "aria-label": t.zoomOut, text: "−" });
      var zoomFit = el("button", { type: "button", "aria-label": t.fit, text: "⌂" });
      zoom.append(zoomIn, zoomOut, zoomFit);
      stage.append(world, pin, zoom);
      var card = el("article", { class: "finder-card", hidden: "" });
      root.append(search, chips, stage, card);

      var places = [];
      fetch("maps/places.json?v=20261229h").then(function (response) {
        if (!response.ok) throw new Error(String(response.status));
        return response.json();
      }).then(function (data) {
        if (gen !== mountGen) return;
        places = data;
        start();
      }).catch(function () {
        if (gen !== mountGen) return;
        root.replaceChildren(el("p", { class: "muted", text: t.empty }));
      });

      function start() {
        var here = places.find(function (place) { return place.id === "you-are-here"; });
        var state = { query: "", open: false, active: 0, selected: null, view: { x: 0, y: 0, scale: 1 }, size: { w: 1, h: 1 }, userMoved: false };
        var asked = new URLSearchParams(location.search).get("room");
        var pending = asked ? places.find(function (place) {
          return (place.code && fold(place.code) === fold(asked)) || place.id === asked || place.id === "room-" + asked;
        }) : null;

        function results() { return searchPlaces(places, state.query); }
        function fitSize() {
          var viewAspect = state.size.w / Math.max(state.size.h, 1);
          if (viewAspect > ASPECT) return { w: state.size.h * ASPECT, h: state.size.h };
          return { w: state.size.w, h: state.size.w / ASPECT };
        }
        function paintView() {
          var fit = fitSize();
          world.style.width = fit.w + "px";
          world.style.height = fit.h + "px";
          world.style.transform = "translate(" + state.view.x + "px, " + state.view.y + "px) scale(" + state.view.scale + ")";
          if (!here || state.selected && state.selected.id === "you-are-here") { pin.hidden = true; return; }
          pin.hidden = false;
          pin.style.left = state.view.x + (here.point[0] / 100) * fit.w * state.view.scale + "px";
          pin.style.top = state.view.y + (here.point[1] / 100) * fit.h * state.view.scale + "px";
        }
        function applyFit() {
          var fit = fitSize();
          state.view = { x: (state.size.w - fit.w) / 2, y: (state.size.h - fit.h) / 2, scale: 1 };
          paintView();
        }
        function paintMark() {
          var place = state.selected;
          while (svg.firstChild) svg.removeChild(svg.firstChild);
          if (!place || !place.onPlan) return;
          var ns = "http://www.w3.org/2000/svg";
          if (place.poly && place.poly.length >= 3) {
            var points = place.poly.map(function (pair) { return pair.join(","); }).join(" ");
            var defs = document.createElementNS(ns, "defs");
            var mask = document.createElementNS(ns, "mask");
            mask.id = "room-mask";
            var wash = document.createElementNS(ns, "rect");
            wash.setAttribute("width", "100"); wash.setAttribute("height", "100"); wash.setAttribute("fill", "white");
            var hole = document.createElementNS(ns, "polygon");
            hole.setAttribute("points", points); hole.setAttribute("fill", "black");
            mask.append(wash, hole); defs.append(mask);
            var dim = document.createElementNS(ns, "rect");
            dim.setAttribute("width", "100"); dim.setAttribute("height", "100");
            dim.setAttribute("fill", "#0b2545"); dim.setAttribute("fill-opacity", "0.38"); dim.setAttribute("mask", "url(#room-mask)");
            var poly = document.createElementNS(ns, "polygon");
            poly.setAttribute("points", points);
            poly.setAttribute("fill", "#c4a15a"); poly.setAttribute("fill-opacity", "0.42");
            poly.setAttribute("stroke", "#c4a15a"); poly.setAttribute("stroke-width", "0.45");
            svg.append(defs, dim, poly);
            return;
          }
          var dim2 = document.createElementNS(ns, "rect");
          dim2.setAttribute("width", "100"); dim2.setAttribute("height", "100");
          dim2.setAttribute("fill", "#0b2545"); dim2.setAttribute("fill-opacity", "0.28");
          var ring = document.createElementNS(ns, "ellipse");
          ring.setAttribute("cx", String(place.point[0])); ring.setAttribute("cy", String(place.point[1]));
          ring.setAttribute("rx", "1.7"); ring.setAttribute("ry", String(1.7 * ASPECT));
          ring.setAttribute("fill", "#c4a15a"); ring.setAttribute("fill-opacity", "0.35");
          ring.setAttribute("stroke", "#c4a15a"); ring.setAttribute("stroke-width", "0.35");
          svg.append(dim2, ring);
        }
        function paintCard() {
          var place = state.selected;
          card.replaceChildren();
          if (!place) { card.hidden = true; return; }
          card.hidden = false;
          var head = el("div", { class: "finder-card-head" });
          var titles = el("div");
          titles.append(el("h2", { text: label(lang, place) }));
          var closeBtn = el("button", { type: "button", class: "finder-clear", "aria-label": t.close, text: "×" });
          closeBtn.addEventListener("click", function () {
            state.selected = null; paintMark(); paintCard(); paintView(); paintChips();
          });
          head.append(titles, closeBtn);
          card.append(head);
          var spot = where(lang, t, place);
          if (spot) card.append(el("p", { class: "finder-where", text: spot }));
          var n = note(lang, place);
          if (n) card.append(el("p", { text: n }));
          if (!place.onPlan) card.append(el("p", { class: "finder-off", text: t.notOnPlan }));
        }
        function markActive() {
          list.querySelectorAll("button").forEach(function (button, index) {
            button.setAttribute("aria-selected", index === state.active ? "true" : "false");
          });
        }
        function paintList() {
          var found = results();
          list.replaceChildren();
          clear.hidden = !state.query;
          var show = state.open && state.query;
          list.hidden = !show;
          input.setAttribute("aria-expanded", show ? "true" : "false");
          if (!show) return;
          if (!found.length) { list.append(el("li", { class: "finder-empty", text: t.empty })); return; }
          found.forEach(function (place, index) {
            var button = el("button", { type: "button", role: "option", "aria-selected": index === state.active ? "true" : "false" });
            var badge = el("span", { class: "finder-code", text: place.code || label(lang, place).slice(0, 1) });
            var names = el("span", { class: "finder-names" });
            names.append(el("strong", { text: label(lang, place) }), el("span", { text: where(lang, t, place) }));
            button.append(badge, names);
            if (!place.onPlan) button.append(el("span", { class: "finder-other", text: t.other }));
            button.addEventListener("pointerenter", function () { state.active = index; markActive(); });
            button.addEventListener("click", function () { choose(place); });
            list.append(el("li", {}, [button]));
          });
        }
        function paintChips() {
          chips.replaceChildren();
          QUICK.forEach(function (id) {
            var place = places.find(function (item) { return item.id === id; });
            if (!place) return;
            var button = el("button", { type: "button", class: state.selected && state.selected.id === id ? "on" : "", text: label(lang, place) });
            button.addEventListener("click", function () { choose(place); });
            chips.append(button);
          });
        }
        function focusPlace(place) {
          state.userMoved = true;
          state.selected = place;
          if (place.onPlan && place.point) {
            var scale = Math.max(state.view.scale, 2.35);
            var fit = fitSize();
            state.view = {
              scale: scale,
              x: state.size.w / 2 - (place.point[0] / 100) * fit.w * scale,
              y: state.size.h * 0.46 - (place.point[1] / 100) * fit.h * scale,
            };
          }
          var url = new URL(location.href);
          url.searchParams.set("room", place.code || place.id);
          history.replaceState(null, "", url.pathname + url.search);
          paintMark(); paintCard(); paintView(); paintChips();
        }
        function choose(place) {
          state.query = place.code && place.kind === "room" ? place.code : label(lang, place);
          input.value = state.query;
          state.open = false;
          focusPlace(place);
          paintList();
        }
        function zoomAt(next, anchorX, anchorY) {
          state.userMoved = true;
          var scale = Math.min(6.5, Math.max(1, next));
          var ratio = scale / state.view.scale;
          state.view = { scale: scale, x: anchorX - (anchorX - state.view.x) * ratio, y: anchorY - (anchorY - state.view.y) * ratio };
          paintView();
        }
        function measure() {
          var rect = stage.getBoundingClientRect();
          state.size = { w: rect.width, h: Math.max(rect.height, 1) };
          if (pending && state.size.w > 40 && state.size.h > 40) {
            var place = pending; pending = null;
            focusPlace(place);
            state.query = place.code && place.kind === "room" ? place.code : label(lang, place);
            input.value = state.query;
            paintList();
            return;
          }
          if (!state.userMoved) applyFit(); else paintView();
        }
        input.addEventListener("input", function () { state.query = input.value; state.open = true; state.active = 0; paintList(); });
        input.addEventListener("focus", function () { state.open = true; paintList(); });
        input.addEventListener("keydown", function (event) {
          var found = results();
          if (event.key === "ArrowDown") { event.preventDefault(); state.open = true; state.active = Math.min(state.active + 1, Math.max(found.length - 1, 0)); paintList(); }
          else if (event.key === "ArrowUp") { event.preventDefault(); state.active = Math.max(state.active - 1, 0); paintList(); }
          else if (event.key === "Enter" && found[state.active]) { event.preventDefault(); choose(found[state.active]); }
          else if (event.key === "Escape") { state.open = false; paintList(); }
        });
        clear.addEventListener("click", function () {
          state.query = ""; input.value = ""; state.open = false; state.selected = null;
          paintList(); paintMark(); paintCard(); paintView(); paintChips(); input.focus();
        });
        zoomIn.addEventListener("click", function () { zoomAt(state.view.scale * 1.3, state.size.w / 2, state.size.h / 2); });
        zoomOut.addEventListener("click", function () { zoomAt(state.view.scale / 1.3, state.size.w / 2, state.size.h / 2); });
        zoomFit.addEventListener("click", function () { state.userMoved = false; applyFit(); });
        var drag = { id: null, x: 0, y: 0, ox: 0, oy: 0, moved: false };
        stage.addEventListener("pointerdown", function (event) {
          if (event.button !== 0 || event.target.closest("button")) return;
          stage.setPointerCapture(event.pointerId);
          drag = { id: event.pointerId, x: event.clientX, y: event.clientY, ox: state.view.x, oy: state.view.y, moved: false };
        });
        stage.addEventListener("pointermove", function (event) {
          if (drag.id !== event.pointerId) return;
          var dx = event.clientX - drag.x, dy = event.clientY - drag.y;
          if (Math.hypot(dx, dy) > 4) { drag.moved = true; state.userMoved = true; }
          state.view.x = drag.ox + dx; state.view.y = drag.oy + dy; paintView();
        });
        stage.addEventListener("pointerup", function (event) {
          if (drag.id !== event.pointerId) return;
          var moved = drag.moved; drag.id = null;
          if (moved) return;
          var rect = world.getBoundingClientRect();
          var x = ((event.clientX - rect.left) / rect.width) * 100;
          var y = ((event.clientY - rect.top) / rect.height) * 100;
          var place = hitTest(places, x, y);
          if (!place) return;
          state.query = place.code && place.kind === "room" ? place.code : label(lang, place);
          input.value = state.query; state.open = false; state.selected = place;
          var url = new URL(location.href);
          url.searchParams.set("room", place.code || place.id);
          history.replaceState(null, "", url.pathname + url.search);
          paintList(); paintMark(); paintCard(); paintChips(); paintView();
        });
        stage.addEventListener("pointercancel", function () { drag.id = null; });
        stage.addEventListener("wheel", function (event) {
          event.preventDefault();
          var rect = stage.getBoundingClientRect();
          zoomAt(state.view.scale * (event.deltaY < 0 ? 1.12 : 1 / 1.12), event.clientX - rect.left, event.clientY - rect.top);
        }, { passive: false });
        document.addEventListener("pointerdown", function onDoc(event) {
          if (gen !== mountGen) { document.removeEventListener("pointerdown", onDoc); return; }
          if (search.contains(event.target) || !state.open) return;
          state.open = false; paintList();
        });
        paintChips();
        measure();
        var observer = new ResizeObserver(function () {
          if (gen !== mountGen) { observer.disconnect(); return; }
          measure();
        });
        observer.observe(stage);
      }
    },
  };
})();
