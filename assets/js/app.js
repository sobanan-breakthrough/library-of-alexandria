/* app.js — Library of Alexandria
   A hash-routed, dependency-free reader over data/curriculum.json + content/**.md
   State lives in localStorage. No accounts, no analytics, no network calls out. */
(function () {
  'use strict';

  var REPO = 'https://github.com/breakthrough-se/library-of-alexandria';
  var STORE_PROGRESS = 'loa.progress.v1';
  var STORE_THEME = 'loa.theme';

  var main = document.getElementById('main');
  var qInput = document.getElementById('q');
  var srBox = document.getElementById('searchResults');

  var DATA = null;      // curriculum
  var FLAT = [];        // flattened modules in reading order
  var BYKEY = {};       // "hall/mod" -> module record
  var CACHE = {};       // "hall/mod" -> markdown source

  /* ---------------- storage ---------------- */

  function safeGet(k, fallback) {
    try { var v = localStorage.getItem(k); return v === null ? fallback : v; }
    catch (e) { return fallback; }
  }
  function safeSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function progress() {
    try { return JSON.parse(safeGet(STORE_PROGRESS, '{}')) || {}; }
    catch (e) { return {}; }
  }
  function isDone(key) { return !!progress()[key]; }
  function toggleDone(key) {
    var p = progress();
    if (p[key]) delete p[key]; else p[key] = new Date().toISOString().slice(0, 10);
    safeSet(STORE_PROGRESS, JSON.stringify(p));
    return !!p[key];
  }

  /* ---------------- theme ---------------- */

  (function initTheme() {
    var saved = safeGet(STORE_THEME, null);
    if (saved) document.documentElement.setAttribute('data-theme', saved);
    else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      document.documentElement.setAttribute('data-theme', 'light');
    }
  })();

  document.getElementById('themeBtn').addEventListener('click', function () {
    var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    safeSet(STORE_THEME, next);
  });

  var repoLink = document.getElementById('repoLink');
  if (repoLink) repoLink.href = REPO;

  /* ---------------- helpers ---------------- */

  function esc(s) { return window.MD.escape(String(s)); }

  function hallOf(id) {
    for (var i = 0; i < DATA.halls.length; i++) if (DATA.halls[i].id === id) return DATA.halls[i];
    return null;
  }

  function moduleCard(hall, mod, showHall) {
    var key = hall.id + '/' + mod.id;
    var eyebrow = showHall === false
      ? (mod.tags && mod.tags.length ? mod.tags[0] : mod.level)
      : hall.title;
    return '<a class="card' + (isDone(key) ? ' done' : '') + '" href="#/module/' + key + '">' +
      '<span class="num">' + esc(eyebrow) + '</span>' +
      '<h3>' + esc(mod.title) + '</h3>' +
      '<p>' + esc(mod.summary) + '</p>' +
      '<span class="card-foot">' +
        '<span class="chip chip-' + esc(mod.level) + '">' + esc(mod.level) + '</span>' +
        '<span class="chip">' + mod.minutes + ' min</span>' +
      '</span></a>';
  }

  function hallCard(hall) {
    var done = hall.modules.filter(function (m) { return isDone(hall.id + '/' + m.id); }).length;
    return '<a class="card" href="#/hall/' + hall.id + '">' +
      '<span class="num">' + esc(hall.glyph) + '</span>' +
      '<h3>' + esc(hall.title) + '</h3>' +
      '<p>' + esc(hall.tagline) + '</p>' +
      '<span class="card-foot">' +
        '<span class="chip">' + hall.modules.length + ' modules</span>' +
        (done ? '<span class="chip chip-Practical">' + done + ' done</span>' : '') +
      '</span></a>';
  }

  function crumbs(parts) {
    return '<nav class="crumbs">' + parts.map(function (p, i) {
      var last = i === parts.length - 1;
      return last ? esc(p[0]) : '<a href="' + p[1] + '">' + esc(p[0]) + '</a> ／ ';
    }).join('') + '</nav>';
  }

  function totals() {
    var mods = FLAT.length;
    var mins = FLAT.reduce(function (a, x) { return a + x.mod.minutes; }, 0);
    return { halls: DATA.halls.length, mods: mods, hours: Math.round(mins / 60), paths: DATA.pathways.length };
  }

  /* ---------------- views ---------------- */

  function viewHome() {
    var t = totals();
    var p = progress();
    var doneCount = Object.keys(p).length;

    return '<section class="hero">' +
      '<p class="eyebrow">Open · free · forever forkable</p>' +
      '<h1>Everything a person needs to thrive, in one library.</h1>' +
      '<p class="lede">Schools teach you to pass exams. Almost nobody teaches you to sleep, to read a payslip, ' +
      'to argue without wrecking a friendship, to fix a fuse, to tell a good study from a bad one, or to sit with grief. ' +
      'This library gathers that knowledge in one place — plainly written, evidence-based, and free to copy, translate and teach.</p>' +
      '<div class="hero-stats">' +
        '<div class="stat"><b>' + t.halls + '</b><span>halls</span></div>' +
        '<div class="stat"><b>' + t.mods + '</b><span>modules</span></div>' +
        '<div class="stat"><b>' + t.hours + 'h</b><span>of reading</span></div>' +
        '<div class="stat"><b>' + t.paths + '</b><span>pathways</span></div>' +
        (doneCount ? '<div class="stat"><b>' + doneCount + '</b><span>you have finished</span></div>' : '') +
      '</div>' +
      '<div class="btnrow">' +
        '<a class="btn btn-primary" href="#/pathways">Start with a pathway →</a>' +
        '<a class="btn" href="#/halls">Browse all halls</a>' +
        '<a class="btn" href="#/about">Why this exists</a>' +
      '</div>' +
    '</section>' +

    '<h2 style="margin-top:0">The twelve halls</h2>' +
    '<p class="muted">Each hall holds the working knowledge of one domain of a life. Start anywhere.</p>' +
    '<div class="grid grid-halls">' + DATA.halls.map(hallCard).join('') + '</div>' +

    '<h2>If you only have one afternoon</h2>' +
    '<p class="muted">The modules that change the most, for the most people.</p>' +
    '<div class="grid grid-mods">' + ['body/sleep', 'money/budgeting-and-cashflow', 'mind/learning-how-to-learn',
      'people/conversation-and-listening', 'civic/rights-and-the-law', 'body/first-aid-and-emergencies']
      .map(function (k) { var r = BYKEY[k]; return r ? moduleCard(r.hall, r.mod) : ''; }).join('') + '</div>' +

    '<h2>Pathways</h2>' +
    '<p class="muted">Curated sequences for a moment in a life, rather than a subject.</p>' +
    '<div class="grid grid-halls">' + DATA.pathways.map(function (pw) {
      return '<a class="card" href="#/path/' + pw.id + '">' +
        '<span class="num">Pathway</span><h3>' + esc(pw.title) + '</h3>' +
        '<p>' + esc(pw.blurb) + '</p>' +
        '<span class="card-foot"><span class="chip">' + pw.steps.length + ' steps</span></span></a>';
    }).join('') + '</div>';
  }

  function viewHalls() {
    return crumbs([['Library', '#/'], ['All halls', '']]) +
      '<h1>All halls</h1>' +
      '<p class="lede">' + totals().mods + ' modules across ' + totals().halls +
      ' domains. Nothing here is locked and nothing assumes prior study.</p>' +
      DATA.halls.map(function (h) {
        return '<h2 id="' + h.id + '">' + esc(h.glyph) + ' · ' + esc(h.title) + '</h2>' +
          '<p class="muted">' + esc(h.description) + '</p>' +
          '<div class="grid grid-mods">' +
          h.modules.map(function (m) { return moduleCard(h, m, false); }).join('') + '</div>';
      }).join('');
  }

  function viewHall(id) {
    var h = hallOf(id);
    if (!h) return notFound();
    var done = h.modules.filter(function (m) { return isDone(h.id + '/' + m.id); }).length;
    var pct = Math.round(done / h.modules.length * 100);
    return crumbs([['Library', '#/'], ['Halls', '#/halls'], [h.title, '']]) +
      '<p class="eyebrow">Hall ' + esc(h.glyph) + '</p>' +
      '<h1>' + esc(h.title) + '</h1>' +
      '<p class="lede">' + esc(h.tagline) + '</p>' +
      '<p class="muted">' + esc(h.description) + '</p>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="prog-row"><span>' + done + ' of ' + h.modules.length + ' complete</span><span>' + pct + '%</span></div>' +
      '<div class="grid grid-mods" style="margin-top:2rem">' +
        h.modules.map(function (m) { return moduleCard(h, m, false); }).join('') + '</div>';
  }

  function viewPathways() {
    return crumbs([['Library', '#/'], ['Pathways', '']]) +
      '<h1>Pathways</h1>' +
      '<p class="lede">A hall is a subject. A pathway is a situation. Pick the one that matches ' +
      'where you actually are and work down the list.</p>' +
      '<div class="grid grid-halls">' + DATA.pathways.map(function (pw) {
        var done = pw.steps.filter(isDone).length;
        return '<a class="card" href="#/path/' + pw.id + '">' +
          '<span class="num">' + pw.steps.length + ' steps</span>' +
          '<h3>' + esc(pw.title) + '</h3><p>' + esc(pw.blurb) + '</p>' +
          '<span class="card-foot"><span class="chip' + (done ? ' chip-Practical' : '') + '">' +
          done + ' / ' + pw.steps.length + ' done</span></span></a>';
      }).join('') + '</div>';
  }

  function viewPath(id) {
    var pw = null;
    DATA.pathways.forEach(function (x) { if (x.id === id) pw = x; });
    if (!pw) return notFound();
    var mins = pw.steps.reduce(function (a, k) { return a + (BYKEY[k] ? BYKEY[k].mod.minutes : 0); }, 0);
    return crumbs([['Library', '#/'], ['Pathways', '#/pathways'], [pw.title, '']]) +
      '<p class="eyebrow">Pathway</p><h1>' + esc(pw.title) + '</h1>' +
      '<p class="lede">' + esc(pw.blurb) + '</p>' +
      '<p class="muted">' + pw.steps.length + ' modules · about ' + Math.round(mins / 60 * 10) / 10 + ' hours of reading.</p>' +
      '<ol class="steps">' + pw.steps.map(function (k) {
        var r = BYKEY[k];
        if (!r) return '';
        return '<li class="' + (isDone(k) ? 'done' : '') + '">' +
          '<a href="#/module/' + k + '"><b>' + esc(r.mod.title) + '</b>' +
          '<p>' + esc(r.hall.title) + ' · ' + r.mod.minutes + ' min — ' + esc(r.mod.summary) + '</p></a></li>';
      }).join('') + '</ol>';
  }

  function viewProgress() {
    var p = progress();
    var keys = Object.keys(p);
    var pct = Math.round(keys.length / FLAT.length * 100);
    return crumbs([['Library', '#/'], ['Your progress', '']]) +
      '<h1>Your progress</h1>' +
      '<p class="lede">Stored only in this browser. No account, no server, nothing sent anywhere. ' +
      'Clear your browser data and it is gone.</p>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="prog-row"><span>' + keys.length + ' of ' + FLAT.length + ' modules</span><span>' + pct + '%</span></div>' +
      '<h2>By hall</h2>' +
      DATA.halls.map(function (h) {
        var d = h.modules.filter(function (m) { return isDone(h.id + '/' + m.id); }).length;
        var hp = Math.round(d / h.modules.length * 100);
        return '<div class="hall-prog"><b><a href="#/hall/' + h.id + '">' + esc(h.title) + '</a></b>' +
          '<div class="bar"><i style="width:' + hp + '%"></i></div>' +
          '<div class="prog-row"><span>' + d + ' / ' + h.modules.length + '</span><span>' + hp + '%</span></div></div>';
      }).join('') +
      '<h2>Reset</h2>' +
      '<div class="btnrow"><button class="btn" id="resetBtn" type="button">Clear my progress</button></div>';
  }

  function viewTag(tag) {
    var hits = FLAT.filter(function (r) { return (r.mod.tags || []).indexOf(tag) > -1; });
    return crumbs([['Library', '#/'], ['Tag', ''], [tag, '']]) +
      '<h1>' + esc(tag) + '</h1>' +
      '<p class="lede">' + hits.length + ' module' + (hits.length === 1 ? '' : 's') + ' tagged ' + esc(tag) + '.</p>' +
      '<div class="grid grid-mods">' + hits.map(function (r) { return moduleCard(r.hall, r.mod); }).join('') + '</div>';
  }

  function viewAbout() {
    return crumbs([['Library', '#/'], ['About', '']]) +
      '<h1>About this library</h1>' +
      '<div class="prose">' + window.MD.render(ABOUT).html + '</div>';
  }

  function notFound() {
    return '<h1>Not in the library</h1><p class="lede">That page does not exist. ' +
      '<a href="#/halls">Browse the halls</a> or search above.</p>';
  }

  /* ---------------- module reader ---------------- */

  function viewModule(hallId, modId) {
    var r = BYKEY[hallId + '/' + modId];
    if (!r) { main.innerHTML = notFound(); return; }
    var key = hallId + '/' + modId;
    var idx = r.index;
    var prev = FLAT[idx - 1], next = FLAT[idx + 1];

    main.innerHTML =
      crumbs([['Library', '#/'], [r.hall.title, '#/hall/' + r.hall.id], [r.mod.title, '']]) +
      '<div class="reader">' +
        '<article>' +
          '<header class="mod-head">' +
            '<p class="eyebrow">' + esc(r.hall.title) + ' · Hall ' + esc(r.hall.glyph) + '</p>' +
            '<h1>' + esc(r.mod.title) + '</h1>' +
            '<p class="lede">' + esc(r.mod.summary) + '</p>' +
            '<div class="mod-meta">' +
              '<span class="chip chip-' + esc(r.mod.level) + '">' + esc(r.mod.level) + '</span>' +
              '<span class="chip">' + r.mod.minutes + ' min</span>' +
              (r.mod.tags || []).map(function (t) {
                return '<a class="chip" href="#/tag/' + encodeURIComponent(t) + '">' + esc(t) + '</a>';
              }).join('') +
              '<button class="btn" id="doneBtn" type="button" style="margin-left:auto">' +
                (isDone(key) ? '✓ Completed' : 'Mark complete') + '</button>' +
            '</div>' +
          '</header>' +
          '<div class="prose" id="prose"><p class="spinner">Opening the module…</p></div>' +
          '<nav class="mod-nav">' +
            (prev ? '<a href="#/module/' + prev.key + '"><small>← Previous</small><b>' + esc(prev.mod.title) + '</b></a>' : '<span></span>') +
            (next ? '<a href="#/module/' + next.key + '" style="text-align:right"><small>Next →</small><b>' + esc(next.mod.title) + '</b></a>' : '<span></span>') +
          '</nav>' +
        '</article>' +
        '<aside class="toc" id="toc"></aside>' +
      '</div>';

    var doneBtn = document.getElementById('doneBtn');
    doneBtn.addEventListener('click', function () {
      var now = toggleDone(key);
      doneBtn.textContent = now ? '✓ Completed' : 'Mark complete';
    });

    loadModule(key).then(function (src) {
      var res = window.MD.render(src);
      document.getElementById('prose').innerHTML = res.html;
      var toc = document.getElementById('toc');
      if (res.headings.length > 2) {
        toc.innerHTML = '<b>On this page</b>' + res.headings.map(function (h) {
          return '<a class="' + (h.level === 3 ? 'lvl3' : '') + '" href="#' + h.id + '">' + esc(h.text) + '</a>';
        }).join('');
      }
      spy();
    }).catch(function (err) {
      document.getElementById('prose').innerHTML =
        '<div class="callout safety"><b>Could not load this module</b><p>' + esc(err.message) + '</p>' +
        '<p>If you opened <code>index.html</code> straight from your file system, browsers block reading the ' +
        'content files. Run a local server instead:</p><pre><code>python3 -m http.server 8000</code></pre>' +
        '<p>Then open <code>http://localhost:8000</code>.</p></div>';
    });
  }

  function loadModule(key) {
    if (CACHE[key]) return Promise.resolve(CACHE[key]);
    return fetch('content/' + key + '.md', { cache: 'no-cache' }).then(function (res) {
      if (!res.ok) throw new Error('content/' + key + '.md returned ' + res.status);
      return res.text();
    }).then(function (txt) { CACHE[key] = txt; return txt; });
  }

  function spy() {
    var links = [].slice.call(document.querySelectorAll('.toc a'));
    if (!links.length || !window.IntersectionObserver) return;
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) {
          a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id);
        });
      });
    }, { rootMargin: '-80px 0px -70% 0px' });
    document.querySelectorAll('.prose h2, .prose h3').forEach(function (h) { obs.observe(h); });
  }

  /* ---------------- search ---------------- */

  function search(term) {
    var t = term.trim().toLowerCase();
    if (t.length < 2) return [];
    var words = t.split(/\s+/);
    return FLAT.map(function (r) {
      var hay = (r.mod.title + ' ' + r.mod.summary + ' ' + (r.mod.tags || []).join(' ') + ' ' +
        r.hall.title + ' ' + r.hall.tagline).toLowerCase();
      var body = (CACHE[r.key] || '').toLowerCase();
      var score = 0;
      words.forEach(function (w) {
        if (r.mod.title.toLowerCase().indexOf(w) > -1) score += 10;
        if (hay.indexOf(w) > -1) score += 4;
        if (body.indexOf(w) > -1) score += 1;
      });
      return { r: r, score: score };
    }).filter(function (x) { return x.score > 0; })
      .sort(function (a, b) { return b.score - a.score; })
      .slice(0, 12).map(function (x) { return x.r; });
  }

  function renderSearch(term) {
    var hits = search(term);
    if (!term.trim() || term.trim().length < 2) { srBox.hidden = true; srBox.innerHTML = ''; return; }
    srBox.hidden = false;
    srBox.innerHTML = hits.length
      ? hits.map(function (r) {
          return '<a class="sr-item" href="#/module/' + r.key + '"><b>' + esc(r.mod.title) + '</b>' +
            '<span>' + esc(r.hall.title) + ' · ' + esc(r.mod.level) + ' · ' + esc(r.mod.summary) + '</span></a>';
        }).join('')
      : '<p class="sr-empty">Nothing found for “' + esc(term) + '”. Try a plainer word — “rent”, “debt”, “sleep”, “anger”.</p>';
  }

  qInput.addEventListener('input', function () { renderSearch(qInput.value); });
  qInput.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { qInput.value = ''; renderSearch(''); qInput.blur(); }
  });
  document.addEventListener('click', function (e) {
    if (!srBox.hidden && !srBox.contains(e.target) && e.target !== qInput) {
      srBox.hidden = true;
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && document.activeElement !== qInput) { e.preventDefault(); qInput.focus(); }
  });

  /* ---------------- router ---------------- */

  function route() {
    if (!DATA) return;
    srBox.hidden = true;
    var hash = location.hash.replace(/^#/, '') || '/';
    var parts = hash.split('/').filter(Boolean);
    var html = null;

    if (!parts.length) html = viewHome();
    else if (parts[0] === 'halls') html = viewHalls();
    else if (parts[0] === 'hall' && parts[1]) html = viewHall(parts[1]);
    else if (parts[0] === 'pathways') html = viewPathways();
    else if (parts[0] === 'path' && parts[1]) html = viewPath(parts[1]);
    else if (parts[0] === 'progress') html = viewProgress();
    else if (parts[0] === 'about') html = viewAbout();
    else if (parts[0] === 'tag' && parts[1]) html = viewTag(decodeURIComponent(parts[1]));
    else if (parts[0] === 'module' && parts[1] && parts[2]) { viewModule(parts[1], parts[2]); afterRoute(); return; }
    else html = notFound();

    main.innerHTML = html;
    var reset = document.getElementById('resetBtn');
    if (reset) reset.addEventListener('click', function () {
      if (confirm('Clear all completion marks in this browser?')) {
        safeSet(STORE_PROGRESS, '{}');
        route();
      }
    });
    afterRoute();
  }

  function afterRoute() {
    document.title = titleFor() + ' — Library of Alexandria';
    if (!location.hash.match(/#[a-z0-9-]+$/) || location.hash.indexOf('/') > -1) window.scrollTo(0, 0);
  }

  function titleFor() {
    var parts = location.hash.replace(/^#/, '').split('/').filter(Boolean);
    if (parts[0] === 'module' && BYKEY[parts[1] + '/' + parts[2]]) return BYKEY[parts[1] + '/' + parts[2]].mod.title;
    if (parts[0] === 'hall' && hallOf(parts[1])) return hallOf(parts[1]).title;
    if (!parts.length) return 'Everything a person needs to thrive';
    return parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
  }

  window.addEventListener('hashchange', route);

  /* ---------------- about copy ---------------- */

  var ABOUT = [
    '## Why this exists',
    '',
    'A person leaves school able to factorise a quadratic and unable to read a tenancy agreement. ',
    'The knowledge that most determines whether a life goes well — sleep, money, conflict, rights, ',
    'evidence, care, meaning — is treated as something you pick up by luck, from a family that happened ',
    'to know it. That is a distribution problem, not a difficulty problem. This library is an attempt to fix ',
    'the distribution.',
    '',
    '## Principles',
    '',
    '- **Assume nothing.** No prior study, no jargon, no gatekeeping. Every module starts from zero.',
    '- **Plain language.** If a sentence needs re-reading, it is our fault, not the reader\'s.',
    '- **Practice over theory.** Every module ends with something you can do this week.',
    '- **Show the source.** Claims are signposted to public, free, authoritative material.',
    '- **Name the limits.** Where a decision needs a doctor, lawyer or adviser, we say so and point to them.',
    '- **No dark patterns.** No accounts, no adverts, no tracking, no upsell, no streak guilt. Progress lives in your browser only.',
    '- **Forkable by design.** Content is Markdown. Structure is one JSON file. Any group can fork this and localise it.',
    '',
    '## What this is not',
    '',
    'It is not professional advice, and it is not a replacement for a doctor, a lawyer, a debt adviser or a ',
    'crisis line. Law, benefits and health guidance vary by country and change over time; anything ',
    'jurisdiction-specific is marked and dated. If you are in danger or crisis, use the emergency services ',
    'where you live.',
    '',
    '## How to use it',
    '',
    '1. If something in your life is on fire, start with a **pathway**. They are ordered for triage, not tidiness.',
    '2. If you are curious rather than urgent, browse the **halls** and follow what interests you.',
    '3. Read one module. Do one practice from it. That beats reading ten.',
    '',
    '## Contributing',
    '',
    'Corrections, translations, new modules and localisations are all welcome — especially from people who ',
    'have lived the thing being taught. See `CONTRIBUTING.md` in the repository for the module template and ',
    'the editorial standard.',
    '',
    '::: note Licence',
    'Content is CC BY-SA 4.0 — copy it, adapt it, teach from it, sell a printed edition if you like; keep it open. ',
    'Code is MIT.',
    ':::'
  ].join('\n');

  /* ---------------- boot ---------------- */

  fetch('data/curriculum.json', { cache: 'no-cache' })
    .then(function (r) {
      if (!r.ok) throw new Error('curriculum.json returned ' + r.status);
      return r.json();
    })
    .then(function (d) {
      DATA = d;
      d.halls.forEach(function (h) {
        h.modules.forEach(function (m) {
          var rec = { hall: h, mod: m, key: h.id + '/' + m.id, index: FLAT.length };
          FLAT.push(rec);
          BYKEY[rec.key] = rec;
        });
      });
      if (qInput) qInput.placeholder = 'Search ' + FLAT.length + ' modules…  (press /)';
      route();
    })
    .catch(function (err) {
      main.innerHTML = '<h1>The library will not open</h1>' +
        '<div class="callout safety"><b>' + esc(err.message) + '</b>' +
        '<p>This site reads its curriculum from <code>data/curriculum.json</code>. Browsers refuse that ' +
        'request when a page is opened directly from the file system.</p>' +
        '<p>Serve the folder over HTTP instead:</p>' +
        '<pre><code>python3 -m http.server 8000</code></pre>' +
        '<p>Then open <code>http://localhost:8000</code>. On GitHub Pages it works with no setup.</p></div>';
    });
})();
