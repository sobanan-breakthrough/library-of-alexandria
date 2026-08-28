/* app.js — the router and every view.
   Hash routes, so the whole thing works from a static host with no server
   rewrites and no build step. */
(function () {
  'use strict';

  var REPO = 'https://github.com/sobanan-breakthrough/library-of-alexandria';

  var main = document.getElementById('main');
  var U, D;   // set once UI and Data have loaded

  /* ---------------- small helpers ---------------- */

  function esc(s) { return window.MD.escape(String(s == null ? '' : s)); }
  function attr(s) { return esc(s).replace(/"/g, '&quot;'); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }

  function crumbs(parts) {
    return '<nav class="crumbs" aria-label="Breadcrumb">' + parts.map(function (p, i) {
      var last = i === parts.length - 1;
      return last
        ? '<span aria-current="page">' + esc(p[0]) + '</span>'
        : '<a href="' + attr(p[1]) + '">' + esc(p[0]) + '</a><span class="sep" aria-hidden="true">/</span>';
    }).join('') + '</nav>';
  }

  /* Emit both accent variants and let CSS pick per theme (see .hall-scope).
     Returns the class and style attributes together, so callers stay unchanged. */
  function hallStyle(hall) {
    if (!hall || !hall.accent) return '';
    var lo = hall.accent, hi = hall.accentDark || hall.accent;
    return ' class="hall-scope" style="--hall-lo:' + attr(lo) + ';--hall-hi:' + attr(hi) + '"';
  }

  /* Same, for elements that already carry a class attribute. */
  function hallVars(hall) {
    if (!hall || !hall.accent) return '';
    var lo = hall.accent, hi = hall.accentDark || hall.accent;
    return ' style="--hall-lo:' + attr(lo) + ';--hall-hi:' + attr(hi) + '"';
  }

  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); }

  function fmtHours(minutes) {
    if (minutes < 60) return minutes + ' min';
    var h = Math.floor(minutes / 60), m = minutes % 60;
    return h + 'h' + (m ? ' ' + m + 'm' : '');
  }

  /* ---------------- cards ---------------- */

  function moduleCard(rec, opts) {
    opts = opts || {};
    var mod = rec.mod, hall = rec.hall, key = rec.key;
    var done = window.Store.isDone(key);
    var marked = window.Store.isMarked(key);
    var eyebrow = opts.hideHall ? ((mod.tags && mod.tags[0]) || mod.level) : hall.title;
    return '<a class="card card-hall hall-scope' + (done ? ' done' : '') + '" href="#/module/' + key + '"' + hallVars(hall) + '>' +
      (done ? '<span class="doneflag" aria-hidden="true">✓</span>' : (marked ? '<span class="doneflag" aria-hidden="true">★</span>' : '')) +
      '<span class="num">' + esc(eyebrow) + '</span>' +
      '<h3>' + esc(mod.title) + '</h3>' +
      '<p>' + esc(mod.summary) + '</p>' +
      '<span class="card-foot">' +
        '<span class="chip chip-' + esc(mod.level) + '">' + esc(mod.level) + '</span>' +
        '<span class="chip">' + mod.minutes + ' min</span>' +
      '</span></a>';
  }

  function hallCard(hall) {
    var progress = window.Store.progress();
    var done = hall.modules.filter(function (m) { return progress[hall.id + '/' + m.id]; }).length;
    var pct = Math.round(done / hall.modules.length * 100);
    var mins = hall.modules.reduce(function (a, m) { return a + m.minutes; }, 0);
    return '<a class="card card-hall hall-scope" href="#/hall/' + hall.id + '"' + hallVars(hall) + '>' +
      '<span class="num">Hall ' + esc(hall.glyph) + '</span>' +
      '<h3>' + esc(hall.title) + '</h3>' +
      '<p>' + esc(hall.tagline) + '</p>' +
      '<div class="bar" aria-hidden="true"><i style="width:' + pct + '%"></i></div>' +
      '<span class="card-foot">' +
        '<span class="chip">' + plural(hall.modules.length, 'module') + '</span>' +
        '<span class="chip">' + fmtHours(mins) + '</span>' +
        (done ? '<span class="chip chip-Practical">' + done + ' done</span>' : '') +
      '</span></a>';
  }

  function pathwayCard(p) {
    var done = p.steps.filter(function (k) { return window.Store.isDone(k); }).length;
    var mins = p.steps.reduce(function (a, k) { return a + (D.byKey[k] ? D.byKey[k].mod.minutes : 0); }, 0);
    return '<a class="card" href="#/path/' + p.id + '">' +
      '<span class="num">Pathway · ' + fmtHours(mins) + '</span>' +
      '<h3>' + esc(p.title) + '</h3><p>' + esc(p.blurb) + '</p>' +
      '<div class="bar" aria-hidden="true"><i style="width:' + Math.round(done / p.steps.length * 100) + '%"></i></div>' +
      '<span class="card-foot"><span class="chip' + (done ? ' chip-Practical' : '') + '">' +
      done + ' / ' + p.steps.length + ' done</span></span></a>';
  }

  /* ---------------- home ---------------- */

  function viewHome() {
    var t = window.Data.totals();
    var doneCount = window.Store.doneCount();
    var seen = window.Store.seen();
    var html = '';

    if (!seen.onboarded) {
      html += '<section class="onboard" id="onboard">' +
        '<h2>Where are you, right now?</h2>' +
        '<p>The library is arranged two ways. <b>Halls</b> are subjects. <b>Pathways</b> are situations, ' +
        'ordered for triage rather than tidiness. If something in your life is on fire, start with a pathway.</p>' +
        '<div class="onboard-opts">' +
        D.curriculum.pathways.slice(0, 5).map(function (p) {
          return '<a class="btn btn-sm" href="#/path/' + p.id + '">' + esc(p.title) + '</a>';
        }).join('') +
        '<a class="btn btn-sm" href="#/halls">Just browsing</a>' +
        '<button class="btn btn-sm btn-ghost" id="onboardDismiss" type="button">Don\'t show this again</button>' +
        '</div></section>';
    }

    html += '<section class="hero">' +
      '<p class="eyebrow">Open · free · ad-free · forever forkable</p>' +
      '<h1>Everything a person needs to thrive, in one library.</h1>' +
      '<p class="lede">Schools teach you to pass exams. Almost nobody teaches you to sleep, to read a payslip, ' +
      'to argue without wrecking a friendship, to fix a fuse, to tell a good study from a bad one, or to sit with grief. ' +
      'This library gathers that knowledge in one place — plainly written, evidence-based, and free to copy, translate and teach.</p>' +
      '<div class="hero-stats">' +
        '<div class="stat"><b>' + t.modules + '</b><span>modules</span></div>' +
        '<div class="stat"><b>' + t.hours + 'h</b><span>of reading</span></div>' +
        '<div class="stat"><b>' + t.terms + '</b><span>glossary terms</span></div>' +
        '<div class="stat"><b>' + t.questions + '</b><span>self-check questions</span></div>' +
        '<div class="stat"><b>' + (t.templates + t.checklists) + '</b><span>templates &amp; checklists</span></div>' +
        (doneCount ? '<div class="stat"><b>' + doneCount + '</b><span>you have finished</span></div>' : '') +
      '</div>' +
      '<div class="btnrow">' +
        '<a class="btn btn-primary" href="#/pathways">Start with a pathway →</a>' +
        '<a class="btn" href="#/halls">Browse all halls</a>' +
        '<button class="btn" type="button" id="homeSearch">Search everything</button>' +
      '</div>' +
    '</section>';

    var recent = seen.lastModule && D.byKey[seen.lastModule];
    if (recent) {
      html += '<div class="section-head"><h2>Pick up where you left off</h2></div>' +
        '<div class="grid grid-2">' + moduleCard(D.byKey[seen.lastModule]) + '</div>';
    }

    html += '<div class="section-head"><h2>The twelve halls</h2><a href="#/halls">See every module →</a></div>' +
      '<p class="muted">Each hall holds the working knowledge of one domain of a life. Start anywhere.</p>' +
      '<div class="grid grid-3">' + D.curriculum.halls.map(hallCard).join('') + '</div>';

    html += '<div class="section-head"><h2>If you only have one afternoon</h2></div>' +
      '<p class="muted">The modules that change the most, for the most people.</p>' +
      '<div class="grid grid-2">' +
      ['body/sleep', 'money/budgeting-and-cashflow', 'mind/learning-how-to-learn',
       'people/conversation-and-listening', 'civic/rights-and-the-law', 'body/first-aid-and-emergencies']
        .map(function (k) { return D.byKey[k] ? moduleCard(D.byKey[k]) : ''; }).join('') + '</div>';

    html += '<div class="section-head"><h2>Beyond the modules</h2></div>' +
      '<div class="grid grid-3">' +
      '<a class="card" href="#/glossary"><span class="num">Reference</span><h3>Glossary</h3>' +
      '<p>' + t.terms + ' terms in plain language — APR, base rate, flooding, limitation period, safer sleep.</p></a>' +
      '<a class="card" href="#/checklists"><span class="num">Do it</span><h3>Checklists</h3>' +
      '<p>' + t.checklists + ' printable, tickable lists — move-in day, money triage, digital hardening, the four documents.</p></a>' +
      '<a class="card" href="#/templates"><span class="num">Say it</span><h3>Templates &amp; scripts</h3>' +
      '<p>' + t.templates + ' ready-to-send letters and word-for-word scripts, from disrepair reports to asking for a rise.</p></a>' +
      '<a class="card" href="#/reading"><span class="num">Go further</span><h3>Reading list</h3>' +
      '<p>' + t.resources + ' curated sources, free ones first, with an honest note on each.</p></a>' +
      '<a class="card" href="#/emergency" style="--hall:var(--danger)"><span class="num">Right now</span><h3>Emergency directory</h3>' +
      '<p>Twelve situations, what to do in the first minutes, and who to call. Works offline.</p></a>' +
      '<a class="card" href="#/about"><span class="num">Why</span><h3>Principles</h3>' +
      '<p>What this is, what it refuses to be, and how to fork or translate it.</p></a>' +
      '</div>';

    return html;
  }

  /* ---------------- halls ---------------- */

  function viewHalls() {
    var t = window.Data.totals();
    return crumbs([['Library', '#/'], ['All halls', '']]) +
      '<h1>All halls</h1>' +
      '<p class="lede">' + t.modules + ' modules across ' + t.halls + ' domains, about ' + t.hours +
      ' hours of reading. Nothing is locked and nothing assumes prior study.</p>' +
      '<div class="tagrow">' + D.curriculum.halls.map(function (h) {
        return '<a class="chip" href="#hall-' + h.id + '">' + esc(h.title) + '</a>';
      }).join('') + '</div>' +
      D.curriculum.halls.map(function (h) {
        var mins = h.modules.reduce(function (a, m) { return a + m.minutes; }, 0);
        return '<section' + hallStyle(h) + '>' +
          '<div class="section-head"><h2 id="hall-' + h.id + '">' +
          '<span style="color:var(--hall);font-family:var(--mono);font-size:.6em">' + esc(h.glyph) + '</span> ' +
          esc(h.title) + '</h2><a href="#/hall/' + h.id + '">Open the hall →</a></div>' +
          '<p class="muted">' + esc(h.description) + ' · ' + plural(h.modules.length, 'module') + ' · ' + fmtHours(mins) + '</p>' +
          '<div class="grid grid-2">' + h.modules.map(function (m) {
            return moduleCard(D.byKey[h.id + '/' + m.id], { hideHall: true });
          }).join('') + '</div></section>';
      }).join('');
  }

  function viewHall(id) {
    var h = D.hallById[id];
    if (!h) return notFound();
    var progress = window.Store.progress();
    var done = h.modules.filter(function (m) { return progress[h.id + '/' + m.id]; }).length;
    var pct = Math.round(done / h.modules.length * 100);
    var mins = h.modules.reduce(function (a, m) { return a + m.minutes; }, 0);
    var levels = {};
    h.modules.forEach(function (m) { levels[m.level] = (levels[m.level] || 0) + 1; });

    return '<div' + hallStyle(h) + '>' +
      crumbs([['Library', '#/'], ['Halls', '#/halls'], [h.title, '']]) +
      '<p class="eyebrow">Hall ' + esc(h.glyph) + ' of ' + D.curriculum.halls.length + '</p>' +
      '<h1>' + esc(h.title) + '</h1>' +
      '<p class="lede">' + esc(h.tagline) + '</p>' +
      '<p class="muted">' + esc(h.description) + '</p>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="prog-row"><span>' + done + ' of ' + h.modules.length + ' complete · ' + fmtHours(mins) + ' in total</span>' +
      '<span>' + pct + '%</span></div>' +
      '<div class="tagrow">' + Object.keys(levels).map(function (l) {
        return '<span class="chip chip-' + esc(l) + '">' + levels[l] + ' ' + esc(l) + '</span>';
      }).join('') + '</div>' +
      '<h2 class="sr-only">Modules in this hall</h2>' +
      '<div class="grid grid-2">' + h.modules.map(function (m) {
        return moduleCard(D.byKey[h.id + '/' + m.id], { hideHall: true });
      }).join('') + '</div>' +
      relatedReference(h.id) +
      '</div>';
  }

  /** Glossary terms, checklists and templates attached to a hall. */
  function relatedReference(hallId) {
    var terms = D.glossary.filter(function (t) { return t.hall === hallId; });
    var lists = D.checklists.filter(function (c) { return c.hall === hallId; });
    var tmpl = D.templates.filter(function (t) { return t.hall === hallId; });
    var books = D.reading.filter(function (r) { return r.hall === hallId; });
    if (!terms.length && !lists.length && !tmpl.length && !books.length) return '';

    var html = '<div class="section-head"><h2>Reference for this hall</h2></div><div class="grid grid-3">';
    if (lists.length) {
      html += '<div class="card"><span class="num">Checklists</span><h3>' + plural(lists.length, 'list') + '</h3><p>' +
        lists.map(function (c) { return '<a href="#/checklist/' + c.id + '">' + esc(c.title) + '</a>'; }).join('<br>') + '</p></div>';
    }
    if (tmpl.length) {
      html += '<div class="card"><span class="num">Templates</span><h3>' + plural(tmpl.length, 'template') + '</h3><p>' +
        tmpl.map(function (t) { return '<a href="#/template/' + t.id + '">' + esc(t.title) + '</a>'; }).join('<br>') + '</p></div>';
    }
    if (terms.length) {
      html += '<div class="card"><span class="num">Glossary</span><h3>' + plural(terms.length, 'term') + '</h3><p>' +
        terms.slice(0, 8).map(function (t) { return '<a href="#/glossary?t=' + encodeURIComponent(t.term) + '">' + esc(t.term) + '</a>'; }).join(' · ') +
        (terms.length > 8 ? ' … <a href="#/glossary?hall=' + hallId + '">all ' + terms.length + '</a>' : '') + '</p></div>';
    }
    if (books.length) {
      html += '<div class="card"><span class="num">Reading</span><h3>' + plural(books.length, 'source') + '</h3><p>' +
        books.slice(0, 5).map(function (r) { return esc(r.title); }).join(' · ') +
        ' <a href="#/reading?hall=' + hallId + '">see all →</a></p></div>';
    }
    return html + '</div>';
  }

  /* ---------------- module reader ---------------- */

  function viewModule(hallId, modId, query) {
    var rec = D.byKey[hallId + '/' + modId];
    if (!rec) { main.innerHTML = notFound(); return; }

    var key = rec.key, mod = rec.mod, hall = rec.hall;
    var prev = D.flat[rec.index - 1], next = D.flat[rec.index + 1];
    var done = window.Store.isDone(key);
    var marked = window.Store.isMarked(key);
    window.Store.setSeen('lastModule', key);
    window.UI.setReadingContext(key, mod.minutes);

    var prereqs = (mod.prereqs || []).filter(function (k) { return D.byKey[k]; });
    var paths = window.Data.pathwaysFor(key);

    main.innerHTML = '<div' + hallStyle(hall) + '>' +
      crumbs([['Library', '#/'], [hall.title, '#/hall/' + hall.id], [mod.title, '']]) +
      '<div class="reader">' +
        '<article>' +
          '<header class="mod-head">' +
            '<p class="eyebrow">' + esc(hall.title) + ' · Hall ' + esc(hall.glyph) + '</p>' +
            '<h1>' + esc(mod.title) + '</h1>' +
            '<p class="lede">' + esc(mod.summary) + '</p>' +
            '<div class="mod-meta">' +
              '<span class="chip chip-' + esc(mod.level) + '">' + esc(mod.level) + '</span>' +
              '<span class="chip">' + mod.minutes + ' min</span>' +
              (mod.tags || []).map(function (t) {
                return '<a class="chip" href="#/tag/' + encodeURIComponent(t) + '">' + esc(t) + '</a>';
              }).join('') +
              '<span class="mod-tools">' +
                '<button class="btn btn-sm" id="doneBtn" type="button" aria-pressed="' + (done ? 'true' : 'false') + '">' +
                  (done ? '✓ Completed' : 'Mark complete') + '</button>' +
                '<button class="btn btn-sm" id="markBtn" type="button" aria-pressed="' + (marked ? 'true' : 'false') + '">' +
                  (marked ? '★ Saved' : '☆ Save') + '</button>' +
                '<button class="btn btn-sm" id="printBtn" type="button">Print</button>' +
              '</span>' +
            '</div>' +
            (prereqs.length ? '<p class="prereq">Read first: ' + prereqs.map(function (k) {
              return '<a href="#/module/' + k + '">' + esc(D.byKey[k].mod.title) + '</a>';
            }).join(', ') + '</p>' : '') +
          '</header>' +

          (mod.oneThing ? '<div class="onething"><span class="lab">Do one thing</span><p>' + esc(mod.oneThing) + '</p></div>' : '') +

          '<div class="prose" id="prose">' + skeleton() + '</div>' +
          '<div id="afterProse"></div>' +

          '<nav class="mod-nav" aria-label="Module navigation">' +
            (prev ? '<a href="#/module/' + prev.key + '"><small>← Previous</small><b>' + esc(prev.mod.title) + '</b></a>' : '<span></span>') +
            (next ? '<a href="#/module/' + next.key + '" style="text-align:right"><small>Next →</small><b>' + esc(next.mod.title) + '</b></a>' : '<span></span>') +
          '</nav>' +
        '</article>' +
        '<aside class="toc" id="toc" aria-label="On this page"></aside>' +
      '</div></div>';

    $('#doneBtn').addEventListener('click', function () {
      var now = window.Store.toggleDone(key);
      this.textContent = now ? '✓ Completed' : 'Mark complete';
      this.setAttribute('aria-pressed', now ? 'true' : 'false');
      U.toast(now ? 'Marked complete' : 'Unmarked');
      U.renderSidebar(key, '#/module/' + key);
    });
    $('#markBtn').addEventListener('click', function () {
      var now = window.Store.toggleMark(key);
      this.textContent = now ? '★ Saved' : '☆ Save';
      this.setAttribute('aria-pressed', now ? 'true' : 'false');
      U.toast(now ? 'Saved for later' : 'Removed from saved');
    });
    $('#printBtn').addEventListener('click', function () { window.print(); });

    window.Data.loadModule(key).then(function (src) {
      var res = window.MD.render(src);
      var prose = $('#prose');
      prose.innerHTML = res.html;

      U.addAnchors(prose);
      U.decorateTerms(prose);
      U.wireTasks(prose, key);
      window.Data.indexHeadings(key, res.headings);

      var toc = $('#toc');
      if (res.headings.length > 2) {
        toc.innerHTML = '<b>On this page</b>' + res.headings.map(function (h) {
          return '<a class="' + (h.level === 3 ? 'lvl3' : '') + '" href="#' + h.id + '">' + esc(h.text) + '</a>';
        }).join('');
      }
      U.scrollSpy(prose);

      $('#afterProse').innerHTML = selfCheckHTML(key) + notesHTML(key) + relatedHTML(rec, paths);
      wireSelfCheck(key);
      wireNotes(key);

      if (query && query.h) {
        var target = document.getElementById(query.h);
        if (target) setTimeout(function () { target.scrollIntoView({ block: 'start' }); }, 60);
      } else {
        // Offer to resume rather than jumping: an unrequested scroll is
        // disorienting, and it would fight a deep link to a heading.
        var saved = window.Store.positions.get(key);
        if (saved > 300) {
          var head = $('.mod-head');
          if (head) {
            var bar = document.createElement('p');
            bar.className = 'resume';
            bar.innerHTML = '<button type="button" class="btn btn-quiet" id="resumeBtn">' +
              'Resume where you left off</button>' +
              '<span class="resume-note">about ' +
              Math.max(1, Math.round(mod.minutes * (saved / Math.max(1, document.documentElement.scrollHeight - window.innerHeight)))) +
              ' min in</span>';
            head.appendChild(bar);
            $('#resumeBtn').addEventListener('click', function () {
              var reduce = window.Store.prefs().motion ||
                (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
              window.scrollTo({ top: saved, behavior: reduce ? 'auto' : 'smooth' });
              bar.remove();
            });
          }
        }
      }
    }).catch(function (err) {
      $('#prose').innerHTML = loadFailure(err, 'content/' + key + '.md', '#/module/' + key);
    });
  }

  /* A shaped placeholder rather than a line of text: it holds the layout
     steady so the page does not jump when the content arrives. */
  function skeleton() {
    var bars = [92, 100, 74, 0, 40, 96, 88, 100, 62, 0, 34, 90, 97, 70];
    return '<div class="skeleton" aria-hidden="true">' + bars.map(function (w) {
      return w ? '<span style="width:' + w + '%"></span>' : '<span class="gap"></span>';
    }).join('') + '</div><p class="sr-only" role="status">Loading the module…</p>';
  }

  function loadFailure(err, what, retryHref) {
    var offline = (typeof navigator !== 'undefined' && navigator.onLine === false);
    return '<div class="callout safety"><b>' +
      (offline ? 'You appear to be offline' : 'Could not load ' + esc(what)) + '</b>' +
      '<p>' + esc(err.message) + '</p>' +
      (offline
        ? '<p>Anything you have already opened is still available, and the ' +
          '<a href="#/emergency">emergency directory</a> works with no connection.</p>'
        : '<p>If you opened <code>index.html</code> straight from the file system, browsers block ' +
          'reading the content files. Serve the folder over HTTP instead:</p>' +
          '<pre><code>python3 -m http.server 8000</code></pre>' +
          '<p>Then open <code>http://localhost:8000</code>. On GitHub Pages it works with no setup.</p>') +
      '<p><button type="button" class="btn" data-retry="' + attr(retryHref || '') + '">Try again</button></p>' +
      '</div>';
  }

  // One delegated handler covers every retry button, including the one shown
  // when the curriculum itself failed to load.
  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('[data-retry]') : null;
    if (!btn) return;
    e.preventDefault();
    var target = btn.getAttribute('data-retry');
    if (target === 'reload') { location.reload(); return; }
    btn.disabled = true;
    btn.textContent = 'Trying…';
    // Drop the cached failure so the fetch actually runs again.
    var key = (target || '').replace('#/module/', '');
    if (key && D.content) delete D.content[key];
    if (location.hash === target) route(); else location.hash = target;
  });

  /* ---------------- self-check ---------------- */

  function selfCheckHTML(key) {
    var qs = D.selfcheck[key];
    if (!qs || !qs.length) return '';
    var knownSet = window.Store.known.get(key);
    var knownCount = Object.keys(knownSet).length;

    return '<section class="selfcheck" id="selfcheck">' +
      '<div class="selfcheck-head">' +
        '<h2>Self-check</h2>' +
        '<p>Answer out loud before revealing. Retrieving something is what makes it stick — ' +
        'this is the method from <a href="#/module/mind/learning-how-to-learn">Learning How to Learn</a>, applied to itself.</p>' +
      '</div>' +
      qs.map(function (item, i) {
        return '<div class="sc-item" data-i="' + i + '">' +
          '<button class="sc-q" type="button" aria-expanded="false" aria-controls="sc-a-' + i + '">' +
            '<span class="n">' + (i + 1) + '</span>' +
            '<span class="qt">' + esc(item.q) + '</span>' +
            '<span class="rev">Reveal</span>' +
          '</button>' +
          '<div class="sc-a" id="sc-a-' + i + '" hidden>' +
            '<p>' + esc(item.a) + '</p>' +
            '<button class="btn btn-sm" type="button" data-known="' + i + '" aria-pressed="' +
              (knownSet[i] ? 'true' : 'false') + '">' + (knownSet[i] ? '✓ I knew that' : 'I knew that') + '</button>' +
          '</div>' +
        '</div>';
      }).join('') +
      '<div class="sc-foot"><span id="scCount">' + knownCount + ' of ' + qs.length + ' marked as known</span>' +
      '<button class="btn btn-sm" type="button" id="scRevealAll">Reveal all</button></div>' +
      '</section>';
  }

  function wireSelfCheck(key) {
    var root = $('#selfcheck');
    if (!root) return;
    var qs = D.selfcheck[key] || [];

    function updateCount() {
      var el = $('#scCount');
      if (el) el.textContent = window.Store.known.countFor(key) + ' of ' + qs.length + ' marked as known';
    }

    $$('.sc-q', root).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var body = document.getElementById(btn.getAttribute('aria-controls'));
        var open = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', open ? 'false' : 'true');
        body.hidden = open;
        $('.rev', btn).textContent = open ? 'Reveal' : 'Hide';
      });
    });

    $$('[data-known]', root).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var i = btn.getAttribute('data-known');
        var on = btn.getAttribute('aria-pressed') !== 'true';
        window.Store.known.set(key, i, on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        btn.textContent = on ? '✓ I knew that' : 'I knew that';
        updateCount();
      });
    });

    var all = $('#scRevealAll');
    if (all) all.addEventListener('click', function () {
      var anyHidden = $$('.sc-a', root).some(function (a) { return a.hidden; });
      $$('.sc-q', root).forEach(function (btn) {
        var body = document.getElementById(btn.getAttribute('aria-controls'));
        body.hidden = !anyHidden;
        btn.setAttribute('aria-expanded', anyHidden ? 'true' : 'false');
        $('.rev', btn).textContent = anyHidden ? 'Hide' : 'Reveal';
      });
      all.textContent = anyHidden ? 'Hide all' : 'Reveal all';
    });
  }

  /* ---------------- notes ---------------- */

  function notesHTML(key) {
    return '<section class="notes">' +
      '<div class="section-head"><h2>Your notes</h2></div>' +
      '<p class="muted" style="font-size:.9rem">Saved in this browser only, never sent anywhere. ' +
      'Useful for the thing you decided to do, or the bit you did not believe.</p>' +
      '<textarea id="noteBox" placeholder="What are you going to do about this?" aria-label="Notes on this module">' +
      esc(window.Store.getNote(key)) + '</textarea>' +
      '<p class="notes-status" id="noteStatus"></p></section>';
  }

  function wireNotes(key) {
    var box = $('#noteBox'), status = $('#noteStatus'), timer;
    if (!box) return;
    box.addEventListener('input', function () {
      clearTimeout(timer);
      status.textContent = 'Saving…';
      timer = setTimeout(function () {
        var ok = window.Store.setNote(key, box.value);
        status.textContent = ok ? 'Saved' : 'Could not save — this browser is blocking storage';
      }, 500);
    });
  }

  /* ---------------- related ---------------- */

  function relatedHTML(rec, paths) {
    var html = '';
    var related = (rec.mod.related || []).filter(function (k) { return D.byKey[k]; });

    if (paths.length) {
      html += '<div class="section-head"><h2>In a pathway</h2></div>';
      html += paths.map(function (p) {
        var pos = 'step ' + (p.index + 1) + ' of ' + p.pathway.steps.length;
        var nextRec = p.next && D.byKey[p.next];
        return '<div class="card"><span class="num">' + esc(p.pathway.title) + ' · ' + pos + '</span>' +
          (nextRec
            ? '<h3>Next: <a href="#/module/' + p.next + '">' + esc(nextRec.mod.title) + '</a></h3><p>' + esc(nextRec.mod.summary) + '</p>'
            : '<h3>This is the last step</h3><p>You have reached the end of this pathway.</p>') +
          '<span class="card-foot"><a class="chip" href="#/path/' + p.pathway.id + '">See the whole pathway</a></span></div>';
      }).join('');
    }

    if (related.length) {
      html += '<div class="section-head"><h2>Read next</h2></div><div class="grid grid-2">' +
        related.map(function (k) { return moduleCard(D.byKey[k]); }).join('') + '</div>';
    }

    var terms = D.glossary.filter(function (t) { return (t.modules || []).indexOf(rec.key) > -1; });
    if (terms.length) {
      html += '<div class="section-head"><h2>Terms from this module</h2></div><div class="grid grid-2">' +
        terms.map(function (t) {
          return '<dl class="gterm-card"><dt>' + esc(t.term) + '</dt><dd>' + esc(t.definition) + '</dd></dl>';
        }).join('') + '</div>';
    }

    var lists = D.checklists.filter(function (c) { return (c.modules || []).indexOf(rec.key) > -1; });
    var tmpl = D.templates.filter(function (t) { return (t.modules || []).indexOf(rec.key) > -1; });
    if (lists.length || tmpl.length) {
      html += '<div class="section-head"><h2>Use it</h2></div><div class="grid grid-2">' +
        lists.map(function (c) {
          return '<a class="card" href="#/checklist/' + c.id + '"><span class="num">Checklist</span><h3>' +
            esc(c.title) + '</h3><p>' + esc(c.blurb) + '</p></a>';
        }).join('') +
        tmpl.map(function (t) {
          return '<a class="card" href="#/template/' + t.id + '"><span class="num">' + esc(t.kind) + '</span><h3>' +
            esc(t.title) + '</h3><p>' + esc(t.when) + '</p></a>';
        }).join('') + '</div>';
    }

    return html;
  }

  /* ---------------- pathways ---------------- */

  function viewPathways() {
    return crumbs([['Library', '#/'], ['Pathways', '']]) +
      '<h1>Pathways</h1>' +
      '<p class="lede">A hall is a subject. A pathway is a situation. Pick the one that matches where you ' +
      'actually are and work down the list — they are ordered for triage, not for tidiness.</p>' +
      '<h2 class="sr-only">All pathways</h2>' +
      '<div class="grid grid-2">' + D.curriculum.pathways.map(pathwayCard).join('') + '</div>';
  }

  function viewPath(id) {
    var p = D.pathById[id];
    if (!p) return notFound();
    var mins = p.steps.reduce(function (a, k) { return a + (D.byKey[k] ? D.byKey[k].mod.minutes : 0); }, 0);
    var done = p.steps.filter(function (k) { return window.Store.isDone(k); }).length;

    return crumbs([['Library', '#/'], ['Pathways', '#/pathways'], [p.title, '']]) +
      '<p class="eyebrow">Pathway</p><h1>' + esc(p.title) + '</h1>' +
      '<p class="lede">' + esc(p.blurb) + '</p>' +
      '<div class="bar"><i style="width:' + Math.round(done / p.steps.length * 100) + '%"></i></div>' +
      '<div class="prog-row"><span>' + done + ' of ' + p.steps.length + ' complete · ' + fmtHours(mins) + ' of reading</span>' +
      '<span>' + Math.round(done / p.steps.length * 100) + '%</span></div>' +
      '<ol class="steps">' + p.steps.map(function (k) {
        var r = D.byKey[k];
        if (!r) return '';
        return '<li class="hall-scope ' + (window.Store.isDone(k) ? 'done' : '') + '"' + hallVars(r.hall) + '>' +
          '<a href="#/module/' + k + '"><b>' + esc(r.mod.title) + '</b>' +
          '<p>' + esc(r.hall.title) + ' · ' + r.mod.minutes + ' min — ' + esc(r.mod.summary) + '</p></a>' +
          (r.mod.oneThing ? '<p class="muted" style="font-size:.85rem;margin-top:.3rem">→ ' + esc(r.mod.oneThing) + '</p>' : '') +
          '</li>';
      }).join('') + '</ol>';
  }

  /* ---------------- glossary ---------------- */

  function viewGlossary(query) {
    var focus = query.t ? String(query.t) : '';
    var hallFilter = query.hall || '';
    var q = (query.q || '').toLowerCase();

    var terms = D.glossary.filter(function (t) {
      if (hallFilter && t.hall !== hallFilter) return false;
      if (q && (t.term + ' ' + t.definition).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });

    // Terms starting with a digit or symbol group under '#'
    function bucketOf(term) {
      var c = term[0].toUpperCase();
      return /[A-Z]/.test(c) ? c : '#';
    }
    var letters = {};
    terms.forEach(function (t) { letters[bucketOf(t.term)] = true; });
    var az = ['#'].concat('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''));

    var groups = {};
    terms.forEach(function (t) {
      (groups[bucketOf(t.term)] = groups[bucketOf(t.term)] || []).push(t);
    });

    var html = crumbs([['Library', '#/'], ['Glossary', '']]) +
      '<h1>Glossary</h1>' +
      '<p class="lede">' + D.glossary.length + ' terms in plain language, each linked to the modules that use it. ' +
      'If a word in this library ever feels like gatekeeping, it should be in here.</p>' +
      '<div class="filters">' +
        '<input type="search" id="gq" placeholder="Filter terms…" value="' + attr(query.q || '') + '" aria-label="Filter glossary">' +
        '<select id="ghall" aria-label="Filter by hall"><option value="">Every hall</option>' +
        D.curriculum.halls.map(function (h) {
          return '<option value="' + h.id + '"' + (hallFilter === h.id ? ' selected' : '') + '>' + esc(h.title) + '</option>';
        }).join('') + '</select>' +
        '<span class="muted" style="font-size:.85rem">' + plural(terms.length, 'term') + ' shown</span>' +
      '</div>' +
      '<div class="azbar">' + az.map(function (L) {
        var anchor = L === '#' ? 'num' : L;
        return '<a href="#az-' + anchor + '" class="' + (letters[L] ? '' : 'off') + '">' + L + '</a>';
      }).join('') + '</div>';

    if (!terms.length) {
      html += '<p class="notice">No terms match that filter.</p>';
      return html;
    }

    Object.keys(groups).sort().forEach(function (L) {
      var anchor = L === '#' ? 'num' : L;
      html += '<h2 class="az-head" id="az-' + anchor + '">' + L + '</h2><div class="grid grid-2">' +
        groups[L].map(function (t) {
          var hall = D.hallById[t.hall];
          var isFocus = focus && t.term.toLowerCase() === focus.toLowerCase();
          return '<dl class="gterm-card hall-scope" id="term-' + window.MD.slug(t.term) + '"' + hallVars(hall) +
            (isFocus ? ' style="border-color:var(--gold)"' : '') + '>' +
            '<dt>' + esc(t.term) + '</dt>' +
            '<dd>' + esc(t.definition) + '</dd>' +
            '<span class="src">' + (hall ? esc(hall.title) : '') + '</span>' +
            ((t.modules || []).length
              ? '<span class="term-mods">' + t.modules.filter(function (k) { return D.byKey[k]; })
                  .map(function (k) {
                    return '<a href="#/module/' + k + '">' + esc(D.byKey[k].mod.title) + '</a>';
                  }).join('') + '</span>'
              : '') + '</dl>';
        }).join('') + '</div>';
    });

    return html;
  }

  function wireGlossary(query) {
    var gq = $('#gq'), gh = $('#ghall');
    if (gq) {
      var timer;
      gq.addEventListener('input', function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
          var params = [];
          if (gq.value) params.push('q=' + encodeURIComponent(gq.value));
          if (gh && gh.value) params.push('hall=' + gh.value);
          location.hash = '#/glossary' + (params.length ? '?' + params.join('&') : '');
          setTimeout(function () { var el = $('#gq'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }, 20);
        }, 260);
      });
    }
    if (gh) gh.addEventListener('change', function () {
      var params = [];
      if (gq && gq.value) params.push('q=' + encodeURIComponent(gq.value));
      if (gh.value) params.push('hall=' + gh.value);
      location.hash = '#/glossary' + (params.length ? '?' + params.join('&') : '');
    });

    if (query.t) {
      var el = document.getElementById('term-' + window.MD.slug(query.t));
      if (el) setTimeout(function () { el.scrollIntoView({ block: 'center' }); }, 60);
    }
  }

  /* ---------------- checklists ---------------- */

  function viewChecklists() {
    return crumbs([['Library', '#/'], ['Checklists', '']]) +
      '<h1>Checklists</h1>' +
      '<p class="lede">Tickable, printable, and saved in this browser. The ones that matter most are the ones ' +
      'you work through on the day — move-in day, the first hour after a scam, the four documents.</p>' +
      '<h2 class="sr-only">All checklists</h2>' +
      '<div class="grid grid-2">' + D.checklists.map(function (c) {
        var hall = D.hallById[c.hall];
        var ticked = window.Store.checks.countFor(c.id);
        var pct = Math.round(ticked / c.items.length * 100);
        return '<a class="card card-hall hall-scope" href="#/checklist/' + c.id + '"' + hallVars(hall) + '>' +
          '<span class="num">' + (hall ? esc(hall.title) : 'Checklist') + '</span>' +
          '<h3>' + esc(c.title) + '</h3><p>' + esc(c.blurb) + '</p>' +
          '<div class="bar" aria-hidden="true"><i style="width:' + pct + '%"></i></div>' +
          '<span class="card-foot"><span class="chip">' + ticked + ' / ' + c.items.length + ' done</span></span></a>';
      }).join('') + '</div>';
  }

  function viewChecklist(id) {
    var c = null;
    D.checklists.forEach(function (x) { if (x.id === id) c = x; });
    if (!c) return notFound();
    var hall = D.hallById[c.hall];
    var state = window.Store.checks.get(c.id);
    var ticked = Object.keys(state).length;

    return '<div' + hallStyle(hall) + '>' +
      crumbs([['Library', '#/'], ['Checklists', '#/checklists'], [c.title, '']]) +
      '<p class="eyebrow">' + (hall ? esc(hall.title) : 'Checklist') + '</p>' +
      '<h1>' + esc(c.title) + '</h1>' +
      '<p class="lede">' + esc(c.blurb) + '</p>' +
      '<div class="bar"><i id="clBar" style="width:' + Math.round(ticked / c.items.length * 100) + '%"></i></div>' +
      '<div class="prog-row"><span id="clCount">' + ticked + ' of ' + c.items.length + ' done</span>' +
      '<span>saved in this browser</span></div>' +
      '<div class="btnrow">' +
        '<button class="btn btn-sm" type="button" id="clPrint">Print this list</button>' +
        '<button class="btn btn-sm" type="button" id="clReset">Clear ticks</button>' +
      '</div>' +
      '<ul class="checkitems" id="clItems">' + c.items.map(function (item, i) {
        return '<li class="' + (state[i] ? 'checked' : '') + '">' +
          '<input type="checkbox" id="cl-' + i + '" data-i="' + i + '"' + (state[i] ? ' checked' : '') + '>' +
          '<label for="cl-' + i + '">' + esc(item) + '</label></li>';
      }).join('') + '</ul>' +
      ((c.modules || []).length ? '<div class="section-head"><h2>Where this comes from</h2></div><div class="grid grid-2">' +
        c.modules.filter(function (k) { return D.byKey[k]; }).map(function (k) { return moduleCard(D.byKey[k]); }).join('') + '</div>' : '') +
      '</div>';
  }

  function wireChecklist(id) {
    var c = null;
    D.checklists.forEach(function (x) { if (x.id === id) c = x; });
    if (!c) return;

    function refresh() {
      var n = window.Store.checks.countFor(c.id);
      var bar = $('#clBar'), count = $('#clCount');
      if (bar) bar.style.width = Math.round(n / c.items.length * 100) + '%';
      if (count) count.textContent = n + ' of ' + c.items.length + ' done';
    }

    var list = $('#clItems');
    if (list) list.addEventListener('change', function (e) {
      var box = e.target;
      if (box.type !== 'checkbox') return;
      window.Store.checks.set(c.id, box.getAttribute('data-i'), box.checked);
      box.closest('li').classList.toggle('checked', box.checked);
      refresh();
    });

    var pr = $('#clPrint');
    if (pr) pr.addEventListener('click', function () { window.print(); });

    var rs = $('#clReset');
    if (rs) rs.addEventListener('click', function () {
      window.Store.checks.clear(c.id);
      $$('#clItems input').forEach(function (b) { b.checked = false; b.closest('li').classList.remove('checked'); });
      refresh();
      U.toast('Ticks cleared');
    });
  }

  /* ---------------- templates ---------------- */

  function viewTemplates() {
    var kinds = { letter: 'Letters', script: 'Scripts to say out loud', form: 'Forms and plans' };
    var byKind = {};
    D.templates.forEach(function (t) { (byKind[t.kind] = byKind[t.kind] || []).push(t); });

    var html = crumbs([['Library', '#/'], ['Templates', '']]) +
      '<h1>Templates &amp; scripts</h1>' +
      '<p class="lede">The words themselves. Fill in the brackets, copy it, send it. ' +
      'Most people know roughly what they need to say and freeze at the blank page — this is that page, already written.</p>';

    Object.keys(kinds).forEach(function (kind) {
      if (!byKind[kind]) return;
      html += '<div class="section-head"><h2>' + esc(kinds[kind]) + '</h2></div><div class="grid grid-2">' +
        byKind[kind].map(function (t) {
          var hall = D.hallById[t.hall];
          return '<a class="card card-hall hall-scope" href="#/template/' + t.id + '"' + hallVars(hall) + '>' +
            '<span class="num">' + (hall ? esc(hall.title) : esc(t.kind)) + '</span>' +
            '<h3>' + esc(t.title) + '</h3><p>' + esc(t.when) + '</p></a>';
        }).join('') + '</div>';
    });
    return html;
  }

  function viewTemplate(id) {
    var t = null;
    D.templates.forEach(function (x) { if (x.id === id) t = x; });
    if (!t) return notFound();
    var hall = D.hallById[t.hall];

    var fields = [];
    var seen = {};
    (t.body.match(/\[[A-Z0-9][^\]]*\]/g) || []).forEach(function (tok) {
      var name = tok.slice(1, -1);
      if (!seen[name] && name.length < 60) { seen[name] = true; fields.push(name); }
    });

    return '<div' + hallStyle(hall) + '>' +
      crumbs([['Library', '#/'], ['Templates', '#/templates'], [t.title, '']]) +
      '<p class="eyebrow">' + esc(t.kind) + (hall ? ' · ' + esc(hall.title) : '') + '</p>' +
      '<h1>' + esc(t.title) + '</h1>' +
      '<p class="lede">' + esc(t.when) + '</p>' +
      ((t.notes || []).length ? '<aside class="callout"><b>Before you send it</b><ul>' +
        t.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul></aside>' : '') +
      '<div class="btnrow">' +
        '<button class="btn btn-primary btn-sm" type="button" id="tCopy">Copy the text</button>' +
        '<button class="btn btn-sm" type="button" id="tPrint">Print</button>' +
        (fields.length ? '<button class="btn btn-sm" type="button" id="tFill">Fill in the blanks (' + fields.length + ')</button>' : '') +
      '</div>' +
      (fields.length ? '<div class="fillgrid" id="tFields" hidden>' + fields.map(function (f, i) {
        return '<div><label for="f-' + i + '">' + esc(f.toLowerCase()) + '</label>' +
          '<input id="f-' + i + '" data-token="' + attr(f) + '" placeholder="' + attr(f.toLowerCase()) + '"></div>';
      }).join('') + '</div>' : '') +
      '<div class="tmpl-body" id="tBody">' + markPlaceholders(t.body) + '</div>' +
      ((t.modules || []).length ? '<div class="section-head"><h2>Where this comes from</h2></div><div class="grid grid-2">' +
        t.modules.filter(function (k) { return D.byKey[k]; }).map(function (k) { return moduleCard(D.byKey[k]); }).join('') + '</div>' : '') +
      '</div>';
  }

  function markPlaceholders(text) {
    return esc(text).replace(/\[[A-Z0-9][^\]]*\]/g, function (m) { return '<mark>' + m + '</mark>'; });
  }

  function wireTemplate(id) {
    var t = null;
    D.templates.forEach(function (x) { if (x.id === id) t = x; });
    if (!t) return;

    function filled() {
      var out = t.body;
      $$('#tFields input').forEach(function (inp) {
        var v = inp.value.trim();
        if (!v) return;
        var token = '[' + inp.getAttribute('data-token') + ']';
        out = out.split(token).join(v);
      });
      return out;
    }

    var copy = $('#tCopy');
    if (copy) copy.addEventListener('click', function () {
      U.copyText(filled(), 'Template copied — paste it into your email');
    });

    var pr = $('#tPrint');
    if (pr) pr.addEventListener('click', function () { window.print(); });

    var fill = $('#tFill');
    if (fill) fill.addEventListener('click', function () {
      var box = $('#tFields');
      box.hidden = !box.hidden;
      fill.setAttribute('aria-pressed', box.hidden ? 'false' : 'true');
      if (!box.hidden) { var f = $('#tFields input'); if (f) f.focus(); }
    });

    var fields = $('#tFields');
    if (fields) fields.addEventListener('input', function () {
      $('#tBody').innerHTML = markPlaceholders(filled());
    });
  }

  /* ---------------- reading list ---------------- */

  function viewReading(query) {
    var hall = query.hall || '';
    var kind = query.kind || '';
    var cost = query.cost || '';
    var q = (query.q || '').toLowerCase();

    var rows = D.reading.filter(function (r) {
      if (hall && r.hall !== hall) return false;
      if (kind && r.kind !== kind) return false;
      if (cost && r.cost !== cost) return false;
      if (q && (r.title + ' ' + (r.by || '') + ' ' + (r.note || '')).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });

    var byHall = {};
    rows.forEach(function (r) { (byHall[r.hall] = byHall[r.hall] || []).push(r); });

    var html = crumbs([['Library', '#/'], ['Reading list', '']]) +
      '<h1>Reading &amp; resources</h1>' +
      '<p class="lede">' + D.reading.length + ' sources behind this library — ' +
      D.reading.filter(function (r) { return r.cost === 'free'; }).length +
      ' of them free. Every claim in a module should be traceable to something here or to a source it links.</p>' +
      '<div class="filters">' +
        '<input type="search" id="rq" placeholder="Filter…" value="' + attr(query.q || '') + '" aria-label="Filter resources">' +
        '<select id="rhall" aria-label="Filter by hall"><option value="">Every hall</option>' +
        D.curriculum.halls.map(function (h) {
          return '<option value="' + h.id + '"' + (hall === h.id ? ' selected' : '') + '>' + esc(h.title) + '</option>';
        }).join('') + '</select>' +
        '<select id="rkind" aria-label="Filter by type"><option value="">Any type</option>' +
        ['book', 'course', 'site', 'tool', 'service'].map(function (k) {
          return '<option value="' + k + '"' + (kind === k ? ' selected' : '') + '>' + k + '</option>';
        }).join('') + '</select>' +
        '<select id="rcost" aria-label="Filter by cost"><option value="">Free and paid</option>' +
        '<option value="free"' + (cost === 'free' ? ' selected' : '') + '>Free only</option>' +
        '<option value="paid"' + (cost === 'paid' ? ' selected' : '') + '>Paid only</option></select>' +
        '<span class="muted" style="font-size:.85rem">' + plural(rows.length, 'result') + '</span>' +
      '</div>';

    if (!rows.length) return html + '<p class="notice">Nothing matches those filters.</p>';

    D.curriculum.halls.forEach(function (h) {
      if (!byHall[h.id]) return;
      html += '<div class="section-head hall-scope"' + hallVars(h) + '><h2>' + esc(h.title) + '</h2></div>' +
        '<div class="grid grid-2">' + byHall[h.id].map(function (r) {
          var title = r.url
            ? '<a href="' + attr(r.url) + '" target="_blank" rel="noopener noreferrer">' + esc(r.title) +
              '<span class="newtab-hint"> (opens in a new tab)</span></a>'
            : esc(r.title);
          return '<div class="card hall-scope"' + hallVars(h) + '>' +
            '<span class="num">' + esc(r.kind) + (r.cost === 'free' ? ' · free' : '') + '</span>' +
            '<h3>' + title + '</h3>' +
            (r.by ? '<p class="muted" style="font-size:.82rem;margin-bottom:.3rem">' + esc(r.by) + '</p>' : '') +
            '<p>' + esc(r.note || '') + '</p></div>';
        }).join('') + '</div>';
    });
    return html;
  }

  function wireReading() {
    function go() {
      var params = [];
      var q = $('#rq'), h = $('#rhall'), k = $('#rkind'), c = $('#rcost');
      if (q && q.value) params.push('q=' + encodeURIComponent(q.value));
      if (h && h.value) params.push('hall=' + h.value);
      if (k && k.value) params.push('kind=' + k.value);
      if (c && c.value) params.push('cost=' + c.value);
      location.hash = '#/reading' + (params.length ? '?' + params.join('&') : '');
    }
    ['#rhall', '#rkind', '#rcost'].forEach(function (sel) {
      var el = $(sel);
      if (el) el.addEventListener('change', go);
    });
    var q = $('#rq');
    if (q) {
      var timer;
      q.addEventListener('input', function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
          go();
          setTimeout(function () { var el = $('#rq'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }, 20);
        }, 300);
      });
    }
  }

  /* ---------------- emergency ---------------- */

  function viewEmergency() {
    var e = D.emergency;
    if (!e) return notFound();
    return crumbs([['Library', '#/'], ['Emergency', '']]) +
      '<h1>If you need help right now</h1>' +
      '<div class="emerg-note"><b>' + esc(e.universal) + '</b><p style="margin:.5rem 0 0">' + esc(e.intro) + '</p></div>' +
      e.situations.map(function (s) {
        return '<details class="emerg-card' + (s.urgent ? ' urgent' : '') + '" id="em-' + s.id + '">' +
          '<summary>' + esc(s.title) + '</summary>' +
          '<div class="emerg-body">' +
            '<ol>' + s.now.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ol>' +
            '<ul class="contacts">' + s.contacts.map(function (c) {
              return '<li><b>' + esc(c.name) + '</b><span>' + esc(c.detail) + '</span></li>';
            }).join('') + '</ul>' +
            ((s.modules || []).length ? '<p class="prereq" style="margin-top:1rem">Read more: ' +
              s.modules.filter(function (k) { return D.byKey[k]; }).map(function (k) {
                return '<a href="#/module/' + k + '">' + esc(D.byKey[k].mod.title) + '</a>';
              }).join(', ') + '</p>' : '') +
          '</div></details>';
      }).join('') +
      '<p class="notice" style="margin-top:2rem">This page is deliberately plain and works without any of the ' +
      'library\'s other files. Numbers and services change — if you find one that is wrong or defunct, ' +
      '<a href="' + attr(REPO) + '/issues" target="_blank" rel="noopener">report it as a safety issue' +
      '<span class="newtab-hint"> (opens in a new tab)</span></a> and it will be treated as urgent.</p>';
  }

  /* ---------------- progress ---------------- */

  function ring(pct, label, sub) {
    var r = 56, c = 2 * Math.PI * r;
    var off = c * (1 - pct / 100);
    return '<div class="ring"><svg viewBox="0 0 132 132" width="132" height="132" aria-hidden="true">' +
      '<circle cx="66" cy="66" r="' + r + '" fill="none" stroke="var(--paper-3)" stroke-width="10"/>' +
      '<circle cx="66" cy="66" r="' + r + '" fill="none" stroke="var(--gold)" stroke-width="10" ' +
      'stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/>' +
      '</svg><div class="ring-mid"><b>' + label + '</b><span>' + esc(sub) + '</span></div></div>';
  }

  function viewProgress() {
    var t = window.Data.totals();
    var progress = window.Store.progress();
    var keys = Object.keys(progress);
    var pct = Math.round(keys.length / t.modules * 100);
    var marks = Object.keys(window.Store.marks());
    var notes = window.Store.notes();
    var noteKeys = Object.keys(notes);
    var minutesDone = keys.reduce(function (a, k) { return a + (D.byKey[k] ? D.byKey[k].mod.minutes : 0); }, 0);

    var html = crumbs([['Library', '#/'], ['Your progress', '']]) +
      '<h1>Your progress</h1>' +
      '<p class="lede">Stored only in this browser. No account, no server, nothing sent anywhere. ' +
      'You can export it, move it to another device, or delete it entirely.</p>';

    if (!window.Store.available()) {
      html += '<div class="callout safety"><b>This browser is blocking storage</b><p>Progress, notes and ' +
        'preferences cannot be saved. Everything else in the library still works.</p></div>';
    }

    html += '<div class="ring-wrap">' + ring(pct, pct + '%', 'of the library') +
      '<div>' +
      '<p style="margin:0 0 .3rem"><b>' + keys.length + '</b> of ' + t.modules + ' modules complete</p>' +
      '<p style="margin:0 0 .3rem" class="muted">' + fmtHours(minutesDone) + ' of reading done, ' +
      fmtHours(t.minutes - minutesDone) + ' remaining</p>' +
      '<p style="margin:0 0 .3rem" class="muted">' + window.Store.known.total() + ' self-check questions marked as known</p>' +
      '<p style="margin:0" class="muted">' + plural(marks.length, 'module') + ' saved · ' + plural(noteKeys.length, 'note') + '</p>' +
      '</div></div>';

    html += '<div class="section-head"><h2>By hall</h2></div>';
    D.curriculum.halls.forEach(function (h) {
      var done = h.modules.filter(function (m) { return progress[h.id + '/' + m.id]; }).length;
      var hp = Math.round(done / h.modules.length * 100);
      html += '<div class="hall-prog hall-scope"' + hallVars(h) + '><b><a href="#/hall/' + h.id + '">' + esc(h.title) + '</a></b>' +
        '<div class="bar"><i style="width:' + hp + '%"></i></div>' +
        '<div class="prog-row"><span>' + done + ' / ' + h.modules.length + '</span><span>' + hp + '%</span></div></div>';
    });

    if (marks.length) {
      html += '<div class="section-head"><h2>Saved for later</h2></div><div class="grid grid-2">' +
        marks.filter(function (k) { return D.byKey[k]; }).map(function (k) { return moduleCard(D.byKey[k]); }).join('') + '</div>';
    }

    if (noteKeys.length) {
      html += '<div class="section-head"><h2>Your notes</h2></div>' +
        noteKeys.filter(function (k) { return D.byKey[k]; }).map(function (k) {
          return '<div class="card"><span class="num">' + esc(D.byKey[k].hall.title) + '</span>' +
            '<h3><a href="#/module/' + k + '">' + esc(D.byKey[k].mod.title) + '</a></h3>' +
            '<p style="white-space:pre-wrap">' + esc(notes[k]) + '</p></div>';
        }).join('');
    }

    var ticked = 0;
    D.checklists.forEach(function (c) { ticked += window.Store.checks.countFor(c.id); });
    if (ticked) {
      html += '<div class="section-head"><h2>Checklists in progress</h2></div><div class="grid grid-2">' +
        D.checklists.filter(function (c) { return window.Store.checks.countFor(c.id); }).map(function (c) {
          var n = window.Store.checks.countFor(c.id);
          return '<a class="card" href="#/checklist/' + c.id + '"><span class="num">Checklist</span><h3>' +
            esc(c.title) + '</h3><div class="bar" aria-hidden="true"><i style="width:' +
            Math.round(n / c.items.length * 100) + '%"></i></div>' +
            '<span class="card-foot"><span class="chip">' + n + ' / ' + c.items.length + '</span></span></a>';
        }).join('') + '</div>';
    }

    html += '<div class="section-head"><h2>Your data</h2></div>' +
      '<p class="muted">Everything above is a small JSON file in this browser. Take it with you.</p>' +
      '<div class="btnrow">' +
        '<button class="btn" type="button" id="expBtn">Export to a file</button>' +
        '<button class="btn" type="button" id="impBtn">Import a file</button>' +
        '<input type="file" id="impFile" accept="application/json,.json" hidden>' +
        '<button class="btn" type="button" id="clearBtn">Delete everything</button>' +
      '</div>';

    return html;
  }

  function wireProgress() {
    var exp = $('#expBtn');
    if (exp) exp.addEventListener('click', function () {
      var data = JSON.stringify(window.Store.exportAll(), null, 1);
      var blob = new Blob([data], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'library-of-alexandria-progress.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      U.toast('Exported');
    });

    var imp = $('#impBtn'), file = $('#impFile');
    if (imp && file) {
      imp.addEventListener('click', function () { file.click(); });
      file.addEventListener('change', function () {
        var f = file.files && file.files[0];
        if (!f) return;
        var reader = new FileReader();
        reader.onload = function () {
          try {
            var n = window.Store.importAll(JSON.parse(reader.result));
            U.toast('Imported ' + n + ' entries');
            route();
          } catch (err) {
            U.toast(err.message);
          }
        };
        reader.readAsText(f);
      });
    }

    var clear = $('#clearBtn');
    if (clear) clear.addEventListener('click', function () {
      if (!confirm('Delete all progress, bookmarks, notes, checklist ticks and preferences in this browser? This cannot be undone.')) return;
      window.Store.clearAll();
      U.toast('Everything deleted');
      route();
    });
  }

  /* ---------------- tag + about + not found ---------------- */

  function viewTag(tag) {
    var hits = (D.tags[tag] || []);
    return crumbs([['Library', '#/'], ['Tags', ''], [tag, '']]) +
      '<h1>' + esc(tag) + '</h1>' +
      '<p class="lede">' + plural(hits.length, 'module') + ' tagged “' + esc(tag) + '”.</p>' +
      '<div class="tagrow">' + Object.keys(D.tags).sort().map(function (t) {
        return '<a class="chip" href="#/tag/' + encodeURIComponent(t) + '"' +
          (t === tag ? ' style="border-color:var(--gold);color:var(--gold)"' : '') + '>' + esc(t) +
          ' <span style="opacity:.6">' + D.tags[t].length + '</span></a>';
      }).join('') + '</div>' +
      '<div class="grid grid-2">' + hits.map(function (r) { return moduleCard(r); }).join('') + '</div>';
  }

  function viewAbout() {
    var t = window.Data.totals();
    return crumbs([['Library', '#/'], ['About', '']]) +
      '<h1>About this library</h1>' +
      '<div class="prose" id="aboutProse">' + window.MD.render(ABOUT.replace('{{STATS}}',
        t.modules + ' modules across ' + t.halls + ' halls, ' + t.pathways + ' pathways, ' +
        t.terms + ' glossary terms, ' + t.questions + ' self-check questions, ' +
        t.checklists + ' checklists, ' + t.templates + ' templates and ' + t.resources + ' catalogued sources'
      )).html + '</div>';
  }

  function notFound() {
    return '<h1>Not in the library</h1>' +
      '<p class="lede">That page does not exist. Try the search, or start from one of these.</p>' +
      '<div class="btnrow">' +
        '<a class="btn btn-primary" href="#/halls">All halls</a>' +
        '<a class="btn" href="#/pathways">Pathways</a>' +
        '<a class="btn" href="#/glossary">Glossary</a>' +
        '<a class="btn" href="#/">Home</a>' +
      '</div>';
  }

  /* ---------------- about copy ---------------- */

  var ABOUT = [
    '## Why this exists',
    '',
    'A person leaves school able to factorise a quadratic and unable to read a tenancy agreement.',
    'The knowledge that most determines whether a life goes well — sleep, money, conflict, rights,',
    'evidence, care, meaning — is treated as something you pick up by luck, from a family that happened',
    'to know it. That is a distribution problem, not a difficulty problem. This library is an attempt to fix',
    'the distribution.',
    '',
    'It currently holds {{STATS}}.',
    '',
    '## Principles',
    '',
    '- **Assume nothing.** No prior study, no jargon, no gatekeeping. Every module starts from zero.',
    '- **Plain language.** If a sentence needs re-reading, that is our fault, not the reader\'s.',
    '- **Practice over theory.** Every module names one thing you can do this week, and ends with something concrete.',
    '- **Show the source.** Claims are signposted to public, free, authoritative material.',
    '- **Name the limits.** Where a decision needs a doctor, lawyer or adviser, we say so and point to them.',
    '- **No dark patterns.** No accounts, no adverts, no tracking, no upsell, no streak guilt. Progress lives in your browser and nowhere else.',
    '- **Forkable by design.** Content is Markdown. Structure is JSON. Any group can fork this and localise it.',
    '',
    '## What this is not',
    '',
    'It is not professional advice, and it is not a replacement for a doctor, a lawyer, a debt adviser or',
    'a crisis line. Law, benefits and health guidance vary by country and change over time; anything',
    'jurisdiction-specific is marked and dated. If you are in danger or crisis, use the',
    '[emergency directory](#/emergency) and the services where you live.',
    '',
    '## How to use it',
    '',
    '1. If something in your life is on fire, start with a [pathway](#/pathways). They are ordered for triage, not tidiness.',
    '2. If you are curious rather than urgent, browse the [halls](#/halls) and follow what interests you.',
    '3. Read one module. Do the one thing at the top of it. That beats reading ten.',
    '4. Use the [self-check](#/module/mind/learning-how-to-learn) questions at the end of each module. Retrieval is what makes knowledge stick.',
    '',
    '## What is in here besides modules',
    '',
    '- A [glossary](#/glossary) of every term the library uses, in plain language.',
    '- [Checklists](#/checklists) you can tick and print — move-in day, money triage, digital hardening.',
    '- [Templates](#/templates): the actual words for a disrepair letter, a grievance, a pay rise conversation, a condolence message.',
    '- A [reading list](#/reading) of the sources behind the content, free ones first.',
    '- An [emergency directory](#/emergency) that works offline.',
    '',
    '## Your data',
    '',
    'Progress, bookmarks, notes, checklist ticks and reading preferences are stored in this browser\'s',
    '`localStorage`. Nothing is transmitted anywhere — there is no server, no account and no analytics.',
    'You can [export it to a file](#/progress), import it on another device, or delete all of it in one click.',
    '',
    '## Contributing',
    '',
    'Corrections, translations, new modules and localisations are all welcome — especially from people who',
    'have lived the thing being taught. Someone who has been evicted knows what the housing module is',
    'missing. See `CONTRIBUTING.md` in the repository for the module contract and the editorial standard.',
    '',
    '::: note Licence',
    'Content is CC BY-SA 4.0 — copy it, adapt it, teach from it, print and sell an edition if you like; keep it open.',
    'Code is MIT.',
    ':::'
  ].join('\n');

  /* ---------------- router ---------------- */

  function parseHash() {
    var raw = location.hash.replace(/^#/, '') || '/';
    var qi = raw.indexOf('?');
    var path = qi > -1 ? raw.slice(0, qi) : raw;
    var query = {};
    if (qi > -1) {
      raw.slice(qi + 1).split('&').forEach(function (pair) {
        if (!pair) return;
        var kv = pair.split('=');
        try { query[decodeURIComponent(kv[0])] = decodeURIComponent((kv[1] || '').replace(/\+/g, ' ')); }
        catch (e) { query[kv[0]] = kv[1] || ''; }
      });
    }
    return { parts: path.split('/').filter(Boolean), query: query, path: path };
  }

  function route() {
    if (!D || !D.curriculum) return;
    U.closePalette();

    var r = parseHash();
    var p = r.parts, q = r.query;
    var html = null;
    var activeKey = null;
    var activeRoute = '#' + (r.path === '/' ? '/' : r.path);

    if (!p.length) html = viewHome();
    else if (p[0] === 'halls') html = viewHalls();
    else if (p[0] === 'hall' && p[1]) html = viewHall(p[1]);
    else if (p[0] === 'pathways') html = viewPathways();
    else if (p[0] === 'path' && p[1]) html = viewPath(p[1]);
    else if (p[0] === 'glossary') html = viewGlossary(q);
    else if (p[0] === 'checklists') html = viewChecklists();
    else if (p[0] === 'checklist' && p[1]) html = viewChecklist(p[1]);
    else if (p[0] === 'templates') html = viewTemplates();
    else if (p[0] === 'template' && p[1]) html = viewTemplate(p[1]);
    else if (p[0] === 'reading') html = viewReading(q);
    else if (p[0] === 'emergency') html = viewEmergency();
    else if (p[0] === 'progress') html = viewProgress();
    else if (p[0] === 'search') {
      // A recent search reopens the palette pre-filled rather than rendering a
      // separate results page, so there is only one search surface to learn.
      html = viewHome();
      setTimeout(function () { U.openPalette(query.q || ''); }, 0);
    }
    else if (p[0] === 'about') html = viewAbout();
    else if (p[0] === 'tag' && p[1]) html = viewTag(p[1]);
    else if (p[0] === 'module' && p[1] && p[2]) {
      activeKey = p[1] + '/' + p[2];
      viewModule(p[1], p[2], q);
      afterRoute(activeKey, '#/module/' + activeKey);
      return;
    } else html = notFound();

    main.innerHTML = html;

    // per-view wiring
    if (p[0] === 'glossary') wireGlossary(q);
    if (p[0] === 'checklist') wireChecklist(p[1]);
    if (p[0] === 'template') wireTemplate(p[1]);
    if (p[0] === 'reading') wireReading();
    if (p[0] === 'progress') wireProgress();
    if (p[0] === 'about') { U.addAnchors($('#aboutProse')); }
    if (!p.length) {
      var dismiss = $('#onboardDismiss');
      if (dismiss) dismiss.addEventListener('click', function () {
        window.Store.setSeen('onboarded', true);
        var box = $('#onboard');
        if (box) box.remove();
      });
      var hs = $('#homeSearch');
      if (hs) hs.addEventListener('click', function () { U.openPalette(); });
    }

    afterRoute(activeKey, activeRoute);
  }

  function afterRoute(activeKey, activeRoute) {
    document.title = titleFor() + ' — Library of Alexandria';
    U.renderSidebar(activeKey, activeRoute);
    U.announce(titleFor());
    if (window.innerWidth <= 900 && U.closeSidebar) U.closeSidebar();
    // Only non-module routes clear the reading context; viewModule has already
    // set it by the time this runs.
    if (!activeKey && window.UI && window.UI.setReadingContext) {
      window.UI.setReadingContext(null, 0);
    }
    window.scrollTo(0, 0);
  }

  function titleFor() {
    var r = parseHash();
    var p = r.parts;
    if (!p.length) return 'Everything a person needs to thrive';
    if (p[0] === 'module' && D.byKey[p[1] + '/' + p[2]]) return D.byKey[p[1] + '/' + p[2]].mod.title;
    if (p[0] === 'hall' && D.hallById[p[1]]) return D.hallById[p[1]].title;
    if (p[0] === 'path' && D.pathById[p[1]]) return D.pathById[p[1]].title;
    if (p[0] === 'checklist') {
      var c = null; D.checklists.forEach(function (x) { if (x.id === p[1]) c = x; });
      if (c) return c.title;
    }
    if (p[0] === 'template') {
      var t = null; D.templates.forEach(function (x) { if (x.id === p[1]) t = x; });
      if (t) return t.title;
    }
    if (p[0] === 'emergency') return 'Emergency help';
    return p[0].charAt(0).toUpperCase() + p[0].slice(1).replace(/-/g, ' ');
  }

  /* ---------------- boot ---------------- */

  function boot() {
    U = window.UI;
    window.Store.applyPrefs();

    var repoLink = document.getElementById('repoLink');
    if (repoLink) repoLink.href = REPO;

    window.Data.load().then(function (loaded) {
      D = loaded;
      window.addEventListener('hashchange', route);
      document.addEventListener('loa:prefs', function () {
        // theme changes alter hall accents, so re-render the current view
        route();
      });

      U.initShortcuts({
        j: function () { step(1); },
        k: function () { step(-1); },
        m: function () { var b = $('#doneBtn'); if (b) b.click(); },
        b: function () { var b = $('#markBtn'); if (b) b.click(); }
      });

      route();
      registerServiceWorker();
    }).catch(function (err) {
      main.innerHTML = '<h1>The library will not open</h1>' + loadFailure(err, 'data/curriculum.json', 'reload');
    });
  }

  function step(delta) {
    var r = parseHash();
    if (r.parts[0] !== 'module') return;
    var rec = D.byKey[r.parts[1] + '/' + r.parts[2]];
    if (!rec) return;
    var target = D.flat[rec.index + delta];
    if (target) location.hash = '#/module/' + target.key;
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
    var base = location.pathname.replace(/[^/]*$/, '');
    navigator.serviceWorker.register(base + 'sw.js', { scope: base }).catch(function () {
      /* offline support is a bonus; never block the app on it */
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
