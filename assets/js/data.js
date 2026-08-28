/* data.js — loading, indexing and searching the library.
   Six JSON files plus 63 Markdown modules. Everything is fetched from the same
   origin; nothing is requested from a third party, ever. */
(function (global) {
  'use strict';

  var D = {
    curriculum: null,
    glossary: [],
    selfcheck: {},
    templates: [],
    checklists: [],
    reading: [],
    emergency: null,

    flat: [],       // modules in reading order
    byKey: {},      // "hall/module" -> record
    hallById: {},
    pathById: {},
    tags: {},       // tag -> [records]
    termByLower: {},
    content: {},    // "hall/module" -> markdown source (lazily fetched)
    index: []       // searchable entries
  };

  function fetchJSON(path, optional) {
    return fetch(path, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) {
        if (optional) return null;
        throw new Error(path + ' returned ' + r.status);
      }
      return r.json();
    }).catch(function (err) {
      if (optional) return null;
      throw err;
    });
  }

  /* ---------------- load ---------------- */

  function load() {
    return Promise.all([
      fetchJSON('data/curriculum.json'),
      fetchJSON('data/glossary.json', true),
      fetchJSON('data/selfcheck.json', true),
      fetchJSON('data/templates.json', true),
      fetchJSON('data/checklists.json', true),
      fetchJSON('data/reading.json', true),
      fetchJSON('data/emergency.json', true)
    ]).then(function (res) {
      D.curriculum = res[0];
      D.glossary = (res[1] && res[1].terms) || [];
      D.selfcheck = res[2] || {};
      D.templates = (res[3] && res[3].templates) || [];
      D.checklists = (res[4] && res[4].checklists) || [];
      D.reading = (res[5] && res[5].resources) || [];
      D.emergency = res[6] || null;
      build();
      return D;
    });
  }

  function build() {
    D.flat = []; D.byKey = {}; D.hallById = {}; D.pathById = {}; D.tags = {};

    D.curriculum.halls.forEach(function (hall) {
      D.hallById[hall.id] = hall;
      hall.modules.forEach(function (mod) {
        var rec = {
          hall: hall, mod: mod,
          key: hall.id + '/' + mod.id,
          index: D.flat.length
        };
        D.flat.push(rec);
        D.byKey[rec.key] = rec;
        (mod.tags || []).forEach(function (t) {
          (D.tags[t] = D.tags[t] || []).push(rec);
        });
      });
    });

    D.curriculum.pathways.forEach(function (p) { D.pathById[p.id] = p; });

    D.termByLower = {};
    D.glossary.forEach(function (t) { D.termByLower[t.term.toLowerCase()] = t; });

    buildIndex();
  }

  /* ---------------- search index ---------------- */

  function buildIndex() {
    var idx = [];

    D.flat.forEach(function (r) {
      idx.push({
        kind: 'module', kindLabel: 'Module',
        title: r.mod.title,
        sub: r.hall.title + ' · ' + r.mod.level + ' · ' + r.mod.minutes + ' min',
        text: [r.mod.summary, (r.mod.tags || []).join(' '), r.mod.oneThing || '', r.hall.title].join(' '),
        // words a person is likely to type when they need this module,
        // scored almost as strongly as the title itself
        aliases: r.mod.aliases || '',
        href: '#/module/' + r.key,
        key: r.key, hall: r.hall.id, weight: 1
      });
    });

    D.curriculum.halls.forEach(function (h) {
      idx.push({
        kind: 'hall', kindLabel: 'Hall', title: h.title,
        sub: h.tagline, text: h.description + ' ' + h.tagline,
        href: '#/hall/' + h.id, hall: h.id, weight: 0.9
      });
    });

    D.curriculum.pathways.forEach(function (p) {
      idx.push({
        kind: 'pathway', kindLabel: 'Pathway', title: p.title,
        sub: p.blurb, text: p.blurb + ' ' + p.steps.join(' '),
        href: '#/path/' + p.id, weight: 0.95
      });
    });

    D.glossary.forEach(function (t) {
      idx.push({
        kind: 'term', kindLabel: 'Glossary', title: t.term,
        sub: t.definition, text: t.definition,
        href: '#/glossary?t=' + encodeURIComponent(t.term),
        hall: t.hall, weight: 0.85
      });
    });

    D.checklists.forEach(function (c) {
      idx.push({
        kind: 'checklist', kindLabel: 'Checklist', title: c.title,
        sub: c.blurb, text: c.blurb + ' ' + c.items.join(' '),
        href: '#/checklist/' + c.id, hall: c.hall, weight: 0.9
      });
    });

    D.templates.forEach(function (t) {
      idx.push({
        kind: 'template', kindLabel: 'Template', title: t.title,
        sub: t.when, text: t.when + ' ' + t.body,
        href: '#/template/' + t.id, hall: t.hall, weight: 0.9
      });
    });

    D.reading.forEach(function (r) {
      idx.push({
        kind: 'reading', kindLabel: 'Resource', title: r.title,
        sub: (r.by ? r.by + ' — ' : '') + (r.note || ''),
        text: [r.by, r.note, r.kind, r.cost].join(' '),
        href: '#/reading?q=' + encodeURIComponent(r.title),
        hall: r.hall, weight: 0.7
      });
    });

    if (D.emergency) {
      D.emergency.situations.forEach(function (s) {
        idx.push({
          kind: 'emergency', kindLabel: 'Emergency', title: s.title,
          sub: 'What to do right now', text: s.now.join(' ') + ' ' + s.contacts.map(function (c) { return c.name; }).join(' '),
          href: '#/emergency', weight: 1.1
        });
      });
    }

    [['Your progress', '#/progress'], ['All halls', '#/halls'], ['Pathways', '#/pathways'],
     ['Glossary', '#/glossary'], ['Checklists', '#/checklists'], ['Templates', '#/templates'],
     ['Reading list', '#/reading'], ['About and principles', '#/about'],
     ['Emergency directory', '#/emergency']].forEach(function (p) {
      idx.push({ kind: 'page', kindLabel: 'Page', title: p[0], sub: '', text: p[0], href: p[1], weight: 0.6 });
    });

    D.index = idx;
  }

  /** Add the headings of a loaded module to the index, so search reaches sections. */
  function indexHeadings(key, headings) {
    var rec = D.byKey[key];
    if (!rec) return;
    var have = {};
    D.index.forEach(function (e) { if (e.kind === 'heading') have[e.href] = true; });
    headings.forEach(function (h) {
      var href = '#/module/' + key + '?h=' + h.id;
      if (have[href]) return;
      D.index.push({
        kind: 'heading', kindLabel: 'Section', title: h.text,
        sub: rec.mod.title + ' · ' + rec.hall.title,
        text: h.text, href: href, hall: rec.hall.id, key: key, weight: 0.75
      });
    });
  }

  /* ---------------- module content ---------------- */

  function loadModule(key) {
    if (D.content[key]) return Promise.resolve(D.content[key]);
    return fetch('content/' + key + '.md', { cache: 'no-cache' })
      .then(function (r) {
        if (!r.ok) throw new Error('content/' + key + '.md returned ' + r.status);
        return r.text();
      })
      .then(function (txt) {
        D.content[key] = txt;
        return txt;
      });
  }

  /* ---------------- scoring ---------------- */

  function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  /**
   * Rank index entries against a query.
   *
   * Word-boundary matches score far above matches buried inside a longer word,
   * and mid-word matches only count at all for queries of five characters or
   * more — otherwise "rent" scores against "current" and "anger" against
   * "danger", which is exactly the noise that makes small search boxes useless.
   * Aliases carry nearly title weight, so the word a person actually types
   * ("skint", "sacked", "hacked") finds the module that never uses it.
   */
  function search(query, limit) {
    var q = String(query || '').trim().toLowerCase();
    if (q.length < 2) return [];
    var words = q.split(/\s+/).filter(Boolean);
    var out = [];

    D.index.forEach(function (e) {
      var title = e.title.toLowerCase();
      var sub = (e.sub || '').toLowerCase();
      var text = (e.text || '').toLowerCase();
      var alias = (e.aliases || '').toLowerCase();
      var body = (e.key && D.content[e.key]) ? D.content[e.key].toLowerCase() : '';
      var score = 0, matchedAll = true;

      words.forEach(function (w) {
        var wordRe = new RegExp('\\b' + escapeRe(w), 'i');
        var loose = w.length >= 5;   // only long words may match mid-word
        var hit = 0;

        if (title === w) hit += 160;
        else if (title.indexOf(w) === 0) hit += 100;
        else if (wordRe.test(title)) hit += 70;
        else if (loose && title.indexOf(w) > -1) hit += 20;

        if (alias) {
          if (wordRe.test(alias)) hit += 55;
          else if (loose && alias.indexOf(w) > -1) hit += 14;
        }

        if (wordRe.test(sub)) hit += 14;
        else if (loose && sub.indexOf(w) > -1) hit += 4;

        if (wordRe.test(text)) hit += 9;
        else if (loose && text.indexOf(w) > -1) hit += 3;

        if (body && wordRe.test(body)) hit += 5;

        if (!hit) matchedAll = false;
        score += hit;
      });

      if (!matchedAll || !score) return;
      out.push({ entry: e, score: score * (e.weight || 1) });
    });

    out.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return a.entry.title.length - b.entry.title.length;
    });

    out.forEach(function (x) { x.entry._score = x.score; });
    return out.slice(0, limit || 30).map(function (x) { return x.entry; });
  }

  /* ---------------- helpers used by views ---------------- */

  function totals() {
    var mins = D.flat.reduce(function (a, r) { return a + r.mod.minutes; }, 0);
    return {
      halls: D.curriculum.halls.length,
      modules: D.flat.length,
      minutes: mins,
      hours: Math.round(mins / 60),
      pathways: D.curriculum.pathways.length,
      terms: D.glossary.length,
      checklists: D.checklists.length,
      templates: D.templates.length,
      resources: D.reading.length,
      questions: Object.keys(D.selfcheck).reduce(function (a, k) { return a + D.selfcheck[k].length; }, 0)
    };
  }

  function hallAccent(hall) {
    if (!hall) return null;
    var theme = document.documentElement.getAttribute('data-theme');
    var dark = theme === 'dark' || theme === 'contrast' ||
      (!theme && global.matchMedia && global.matchMedia('(prefers-color-scheme: dark)').matches);
    return dark ? (hall.accentDark || hall.accent) : hall.accent;
  }

  /** Pathways that contain a given module, with the position inside each. */
  function pathwaysFor(key) {
    var out = [];
    D.curriculum.pathways.forEach(function (p) {
      var i = p.steps.indexOf(key);
      if (i > -1) out.push({ pathway: p, index: i, next: p.steps[i + 1] || null });
    });
    return out;
  }

  global.Data = {
    d: D, load: load, search: search, loadModule: loadModule,
    indexHeadings: indexHeadings, totals: totals,
    hallAccent: hallAccent, pathwaysFor: pathwaysFor
  };
})(window);
