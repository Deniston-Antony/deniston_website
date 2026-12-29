/* Renders every page from data/content.json (edited through /admin/). */
(function () {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function safeUrl(u) {
    u = String(u || "").trim();
    return /^(https?:|mailto:|tel:|images\/|[\w.-]+\.html)/i.test(u) ? u : "#";
  }
  // Tiny formatter: blank line = new paragraph, **bold**, *italic*, [text](url)
  function inline(s) {
    return esc(s)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, t, u) {
        return '<a href="' + esc(safeUrl(u.replace(/&amp;/g, "&"))) + '" target="_blank" rel="noopener noreferrer">' + t + "</a>";
      })
      .replace(/\n/g, "<br>");
  }
  function paras(s, cls) {
    if (!s) return "";
    return String(s).split(/\n\s*\n/).map(function (p) {
      return "<p" + (cls ? ' class="' + cls + '"' : "") + ">" + inline(p.trim()) + "</p>";
    }).join("");
  }
  var TAMIL = /[஀-௿]/;
  function tcls(s) { return TAMIL.test(s || "") ? "tamil-text" : ""; }
  function img(src, alt, wrapCls) {
    if (!src) return "";
    return '<figure class="img-slot ' + (wrapCls || "") + '"><img src="' + esc(safeUrl(src)) +
      '" alt="' + esc(alt || "") + '" loading="lazy"></figure>';
  }
  function hero(kicker, title, intro) {
    return '<section class="page-hero"><p class="kicker">' + esc(kicker) + "</p><h1>" + esc(title) +
      "</h1>" + paras(intro, tcls(intro)) + "</section>";
  }
  function workCards(items) {
    return '<section class="section grid-3">' + (items || []).map(function (it) {
      return '<article class="card">' + img(it.image, it.title) + '<div class="card-body">' +
        (it.label ? '<p class="meta">' + esc(it.label) + "</p>" : "") +
        "<h3>" + esc(it.title) + "</h3>" + paras(it.body, tcls(it.body)) + "</div></article>";
    }).join("") + "</section>";
  }
  function notes(h, body) {
    if (!body) return "";
    return '<section class="section"><article class="resume-block"><h3>' + esc(h) + "</h3>" +
      paras(body, tcls(body)) + "</article></section>";
  }

  var pages = {
    home: function (c) {
      var h = c.home;
      return '<section class="hero"><div><p class="kicker">' + esc(h.kicker) + "</p><h1>" + esc(h.title) +
        '</h1><p class="tamil-lead">' + esc(h.tamilLead) + "</p>" + paras(h.intro) +
        (h.tagline ? "<h3>" + esc(h.tagline) + "</h3>" : "") +
        '<div class="actions"><a class="btn btn-primary" href="resume.html">View resume</a>' +
        '<a class="btn btn-ghost" href="projects.html">See projects</a></div></div>' +
        img(h.portrait, "Portrait of Deniston", "portrait") + "</section>" +
        '<div class="kolam" aria-hidden="true"></div>' +
        '<section class="section"><div class="section-head"><div><p class="kicker">About</p><h2>' +
        esc(h.aboutHeading) + '</h2></div></div><div class="grid-2"><article class="card">' +
        img(h.aboutImage, "Workspace", "wide") + '<div class="card-body"><h3>About me</h3>' +
        paras(h.aboutBio) + paras(h.aboutLocation) + '</div></article><article class="card"><div class="card-body">' +
        "<h3>What lives here</h3>" + paras(h.focusList) + "</div></article></div></section>" +
        '<section class="section"><div class="section-head"><div><p class="kicker">Paths</p><h2>Start anywhere</h2></div></div>' +
        '<div class="grid-3"><a class="card" href="quotes.html"><div class="card-body"><p class="meta">English + Tamil</p><h3>Quotes</h3><p>Short lines in two languages.</p></div></a>' +
        '<a class="card" href="poems.html"><div class="card-body"><p class="meta">கவிதை</p><h3>Tamil poems</h3><p>A quiet shelf for poems.</p></div></a>' +
        '<a class="card" href="nature.html"><div class="card-body"><p class="meta">Earth</p><h3>Towards nature</h3><p>Field notes, planting, and care for living places.</p></div></a></div></section>';
    },
    resume: function (c) {
      var r = c.resume;
      var out = hero("Curriculum vitae", "Resume", r.summary) +
        '<section class="section resume-layout"><aside class="resume-side">' + img(r.headshot, "Deniston") +
        '<article class="resume-block"><h3>Contact</h3>' +
        (r.email ? '<p><a href="mailto:' + esc(r.email) + '">' + esc(r.email) + "</a></p>" : "") +
        (r.phone ? "<p>" + esc(r.phone) + "</p>" : "") + (r.location ? "<p>" + esc(r.location) + "</p>" : "") +
        (r.links || []).map(function (l) {
          return '<p><a href="' + esc(safeUrl(l.url)) + '" target="_blank" rel="noopener noreferrer">' + esc(l.label) + "</a></p>";
        }).join("") + "</article>" +
        (r.skills ? '<article class="resume-block"><h3>Skills</h3>' + paras(r.skills) + "</article>" : "") +
        "</aside><div>";
      if (r.experience && r.experience.length) {
        out += '<article class="resume-block"><h3>Experience</h3><ul class="timeline">' + r.experience.map(function (e) {
          return '<li><p class="meta">' + esc([e.role, e.org, e.years].filter(Boolean).join(" · ")) + "</p>" + paras(e.details) + "</li>";
        }).join("") + "</ul></article>";
      }
      if (r.education && r.education.length) {
        out += '<article class="resume-block"><h3>Education</h3>' + r.education.map(function (e) {
          return '<p class="meta">' + esc([e.degree, e.institution, e.year].filter(Boolean).join(" · ")) + "</p>" + paras(e.details);
        }).join("") + "</article>";
      }
      if (r.highlights) out += '<article class="resume-block"><h3>Selected work</h3>' + paras(r.highlights) + "</article>";
      return out + "</div></section>";
    },
    projects: function (c) {
      var p = c.projects, items = p.items || [];
      var table = items.length ? '<section class="section"><div class="project-table-wrap"><table class="project-table">' +
        '<thead><tr><th scope="col">#</th><th scope="col">Project</th><th scope="col">Links</th></tr></thead><tbody>' +
        items.map(function (it, i) {
          return "<tr><td>" + (i + 1) + '</td><td><a href="#project-' + (i + 1) + '" data-goto="' + i + '">' + esc(it.title) + "</a></td><td>" +
            (it.link ? '<a href="' + esc(safeUrl(it.link)) + '" target="_blank" rel="noopener noreferrer">View on GitHub</a>' : "–") +
            (it.demo ? ' · <a href="' + esc(safeUrl(it.demo)) + '" target="_blank" rel="noopener noreferrer">Live demo</a>' : "") + "</td></tr>";
        }).join("") + "</tbody></table></div></section>" : "";
      var nav = items.length > 1 ? '<div class="carousel-nav">' +
        '<button class="carousel-btn" type="button" data-dir="-1" aria-label="Previous project">&#8592;</button>' +
        '<span class="carousel-count" aria-live="polite"></span>' +
        '<button class="carousel-btn" type="button" data-dir="1" aria-label="Next project">&#8594;</button></div>' : "";
      return hero("Selected work", "Projects", p.intro) + table +
        '<section class="section carousel" aria-roledescription="carousel" aria-label="Projects">' + nav +
        '<div class="carousel-track" tabindex="0">' +
        items.map(function (it, i) {
          return '<article class="card carousel-item" id="project-' + (i + 1) + '" aria-roledescription="slide" aria-label="' + (i + 1) + " of " + items.length + '">' +
            img(it.image, it.title, "wide") + '<div class="card-body">' +
            (it.label ? '<p class="meta">' + esc(it.label) + "</p>" : "") + "<h3>" + esc(it.title) + "</h3>" +
            paras(it.summary) +
            (it.link || it.demo ? '<p class="actions">' +
              (it.demo ? '<a class="btn btn-primary" href="' + esc(safeUrl(it.demo)) + '" target="_blank" rel="noopener noreferrer">Try the live demo</a>' : "") +
              (it.link ? '<a class="btn btn-ghost" href="' + esc(safeUrl(it.link)) + '" target="_blank" rel="noopener noreferrer">View project</a>' : "") + "</p>" : "") +
            "</div></article>";
        }).join("") + "</div></section>";
    },
    quotes: function (c) {
      var q = c.quotes, items = q.items || [];
      var hasTa = items.some(function (i) { return i.lang === "ta"; });
      var hasEn = items.some(function (i) { return i.lang !== "ta"; });
      return hero("Collected lines", "English & Tamil quotes", q.intro) +
        (hasTa && hasEn ? '<div class="filter-bar" role="group" aria-label="Filter quotes">' +
          '<button type="button" data-quote-filter="all" aria-pressed="true">All</button>' +
          '<button type="button" data-quote-filter="en" aria-pressed="false">English</button>' +
          '<button type="button" data-quote-filter="ta" aria-pressed="false">தமிழ்</button></div>' : "") +
        '<section class="section grid-2">' + items.map(function (it) {
          var lang = it.lang === "ta" ? "ta" : "en";
          if (it.image && !it.text) {
            return '<figure class="img-slot banner quote-item" data-lang="' + lang + '"><img src="' +
              esc(safeUrl(it.image)) + '" alt="' + esc(it.source || "Quote") + '" loading="lazy"></figure>';
          }
          return '<article class="quote-card quote-item" data-lang="' + lang + '">' + img(it.image, "", "wide") +
            "<blockquote>" + paras("“" + it.text + "”", lang === "ta" ? "tamil-text" : "") + "</blockquote>" +
            (it.source ? '<p class="meta">— ' + esc(it.source) + "</p>" : "") + "</article>";
        }).join("") + "</section>";
    },
    poems: function (c) {
      var p = c.poems;
      return hero("கவிதைகள்", "Tamil Poems", p.intro) + '<section class="section poem-grid grid-3">' +
        (p.items || []).map(function (it) {
          return '<article class="poem-card">' + img(it.image, it.title) + "<h3>" + esc(it.title) + "</h3>" +
            '<div class="poem-body">' + esc(it.body) + "</div></article>";
        }).join("") + "</section>";
    },
    nature: function (c) {
      var n = c.nature;
      return hero("Earth work", "Towards nature", n.intro) + img(n.heroImage, "Nature", "banner") +
        workCards(n.items) + notes(n.notesHeading, n.notes);
    },
    tamil: function (c) {
      var t = c.tamil;
      return hero("மொழிப் பணி", "Towards Tamil as a language", t.intro) + img(t.heroImage, "Tamil", "banner") +
        workCards(t.items) + notes(t.notesHeading, t.notes);
    }
  };

  function bindFilters() {
    var filters = document.querySelectorAll("[data-quote-filter]");
    filters.forEach(function (b) {
      b.addEventListener("click", function () {
        var lang = b.getAttribute("data-quote-filter");
        filters.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        document.querySelectorAll(".quote-item").forEach(function (card) {
          card.classList.toggle("hidden", !(lang === "all" || card.getAttribute("data-lang") === lang));
        });
      });
    });
  }

  function bindCarousel() {
    var track = document.querySelector(".carousel-track");
    if (!track) return;
    var items = track.querySelectorAll(".carousel-item");
    var count = document.querySelector(".carousel-count");
    var btns = document.querySelectorAll(".carousel-btn");
    function current() {
      var best = 0, d = Infinity;
      items.forEach(function (el, i) {
        var x = Math.abs(el.offsetLeft - track.offsetLeft - track.scrollLeft);
        if (x < d) { d = x; best = i; }
      });
      return best;
    }
    function perView() {
      return items.length ? Math.max(1, Math.round(track.clientWidth / items[0].offsetWidth)) : 1;
    }
    function go(i) {
      i = Math.max(0, Math.min(items.length - 1, i));
      track.scrollTo({ left: items[i].offsetLeft - track.offsetLeft, behavior: "smooth" });
    }
    function update() {
      var i = current(), n = perView(), last = Math.min(items.length, i + n);
      if (count) count.textContent = (n > 1 && last > i + 1 ? (i + 1) + "–" + last : (i + 1)) + " / " + items.length;
      btns.forEach(function (b) {
        b.disabled = b.getAttribute("data-dir") === "-1" ? i <= 0 : track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      });
    }
    btns.forEach(function (b) {
      b.addEventListener("click", function () { go(current() + Number(b.getAttribute("data-dir"))); });
    });
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); go(current() + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(current() - 1); }
    });
    document.querySelectorAll("[data-goto]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        track.closest(".carousel").scrollIntoView({ behavior: "smooth", block: "start" });
        go(Number(a.getAttribute("data-goto")));
      });
    });
    var t;
    track.addEventListener("scroll", function () { clearTimeout(t); t = setTimeout(update, 60); });
    window.addEventListener("resize", update);
    update();
  }

  var page = document.body.getAttribute("data-page");
  var main = document.getElementById("main");
  if (!page || !pages[page] || !main) return;

  fetch("data/content.json?v=" + Date.now(), { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (c) {
      main.innerHTML = pages[page](c);
      var s = c.site || {}, f = document.querySelector(".footer-inner");
      if (f) f.innerHTML = "<div><strong>" + esc(s.footerName) + "</strong><p>" + esc(s.footerLine) + "</p></div><p>" + esc(s.footerNote) + "</p>";
      bindFilters();
      bindCarousel();
    })
    .catch(function () {
      main.innerHTML = '<section class="page-hero"><p>Could not load content. If you opened this file directly, run start-server.bat (or any local web server) instead.</p></section>';
    });
})();
