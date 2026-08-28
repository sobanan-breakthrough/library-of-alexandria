/* store.js — everything the library remembers, and nothing it sends anywhere.
   All state lives in this browser's localStorage under the `loa.` prefix.
   Every read and write is wrapped, because storage throws in private windows,
   in embedded webviews, and wherever the user has blocked site data. */
(function (global) {
  'use strict';

  var K = {
    progress: 'loa.progress.v1',   // { "hall/module": "YYYY-MM-DD" }
    marks:    'loa.bookmarks.v1',  // { "hall/module": true }
    notes:    'loa.notes.v1',      // { "hall/module": "text" }
    checks:   'loa.checks.v1',     // { "checklist-id": { "3": true } }
    tasks:    'loa.tasks.v1',      // { "hall/module": { "0": true } }
    known:    'loa.selfcheck.v1',  // { "hall/module": { "2": true } }
    prefs:    'loa.prefs.v1',      // reading preferences
    posns:    'loa.positions.v1',  // { "hall/module": scrollY } reading positions
    searches: 'loa.searches.v1',   // recent search queries, newest first
    seen:     'loa.seen.v1'        // { onboarded: true, lastModule: "..." }
  };

  function raw(key, fallback) {
    try {
      var v = localStorage.getItem(key);
      return v === null ? fallback : v;
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, value); return true; }
    catch (e) { return false; }
  }
  function readObj(key) {
    try {
      var o = JSON.parse(raw(key, '{}'));
      return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {};
    } catch (e) { return {}; }
  }
  function writeObj(key, obj) { return write(key, JSON.stringify(obj)); }

  function today() { return new Date().toISOString().slice(0, 10); }

  /* ---------------- preferences ---------------- */

  var PREF_DEFAULTS = {
    theme: null,          // null = follow the operating system
    size: '2',
    measure: 'normal',
    face: 'sans',
    terms: true,          // underline glossary terms in prose
    toc: true,            // show the on-this-page outline
    ruler: false,         // highlight the paragraph under the cursor
    keys: true,           // single-key shortcuts (WCAG 2.1.4 lets users switch these off)
    motion: false,        // force reduced animation regardless of the OS setting
    links: false          // append "(opens in a new tab)" to external links
  };

  function prefs() {
    var p = readObj(K.prefs);
    var out = {};
    for (var k in PREF_DEFAULTS) {
      out[k] = Object.prototype.hasOwnProperty.call(p, k) ? p[k] : PREF_DEFAULTS[k];
    }
    return out;
  }

  function setPref(key, value) {
    var p = readObj(K.prefs);
    p[key] = value;
    writeObj(K.prefs, p);
    applyPrefs();
  }

  function resetPrefs() {
    writeObj(K.prefs, {});
    applyPrefs();
  }

  /** Reflect stored preferences onto <html> so CSS can act on them. */
  function applyPrefs() {
    var p = prefs();
    var el = document.documentElement;
    if (p.theme) el.setAttribute('data-theme', p.theme);
    else el.removeAttribute('data-theme');
    el.setAttribute('data-size', p.size);
    el.setAttribute('data-measure', p.measure);
    el.setAttribute('data-face', p.face);
    el.setAttribute('data-terms', p.terms ? 'on' : 'off');
    el.setAttribute('data-toc', p.toc ? 'on' : 'off');
    el.setAttribute('data-ruler', p.ruler ? 'on' : 'off');
    el.setAttribute('data-newtab', p.links ? 'on' : 'off');
    if (p.motion) el.setAttribute('data-motion', 'reduce');
    else el.removeAttribute('data-motion');

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      var bg = getComputedStyle(document.body || el).getPropertyValue('--paper');
      if (bg) meta.setAttribute('content', bg.trim());
    }
    return p;
  }

  /** Cycle dark → light → sepia → contrast → follow-system. */
  function cycleTheme() {
    var order = ['dark', 'light', 'sepia', 'contrast', null];
    var cur = prefs().theme;
    var i = order.indexOf(cur);
    var next = order[(i + 1) % order.length];
    setPref('theme', next);
    return next || 'system';
  }

  /* ---------------- progress ---------------- */

  function progress() { return readObj(K.progress); }
  function isDone(key) { return !!progress()[key]; }
  function setDone(key, on) {
    var p = progress();
    if (on) p[key] = today(); else delete p[key];
    writeObj(K.progress, p);
    return !!p[key];
  }
  function toggleDone(key) { return setDone(key, !isDone(key)); }
  function doneCount() { return Object.keys(progress()).length; }

  /* ---------------- bookmarks ---------------- */

  function marks() { return readObj(K.marks); }
  function isMarked(key) { return !!marks()[key]; }
  function toggleMark(key) {
    var m = marks();
    if (m[key]) delete m[key]; else m[key] = today();
    writeObj(K.marks, m);
    return !!m[key];
  }

  /* ---------------- notes ---------------- */

  function notes() { return readObj(K.notes); }
  function getNote(key) { return notes()[key] || ''; }
  function setNote(key, text) {
    var n = notes();
    if (text && text.trim()) n[key] = text; else delete n[key];
    return writeObj(K.notes, n);
  }

  /* ---------------- checklists and in-prose tasks ---------------- */

  function bucket(storeKey, id) {
    var all = readObj(storeKey);
    return (all[id] && typeof all[id] === 'object') ? all[id] : {};
  }
  function setInBucket(storeKey, id, index, on) {
    var all = readObj(storeKey);
    var b = (all[id] && typeof all[id] === 'object') ? all[id] : {};
    if (on) b[index] = true; else delete b[index];
    if (Object.keys(b).length) all[id] = b; else delete all[id];
    writeObj(storeKey, all);
    return on;
  }

  var checks = {
    get: function (id) { return bucket(K.checks, id); },
    set: function (id, i, on) { return setInBucket(K.checks, id, i, on); },
    clear: function (id) {
      var all = readObj(K.checks); delete all[id]; writeObj(K.checks, all);
    },
    countFor: function (id) { return Object.keys(bucket(K.checks, id)).length; }
  };

  var tasks = {
    get: function (key) { return bucket(K.tasks, key); },
    set: function (key, i, on) { return setInBucket(K.tasks, key, i, on); }
  };

  var known = {
    get: function (key) { return bucket(K.known, key); },
    set: function (key, i, on) { return setInBucket(K.known, key, i, on); },
    countFor: function (key) { return Object.keys(bucket(K.known, key)).length; },
    total: function () {
      var all = readObj(K.known), n = 0;
      for (var k in all) n += Object.keys(all[k]).length;
      return n;
    }
  };

  /* ---------------- misc session memory ---------------- */

  function seen() { return readObj(K.seen); }
  function setSeen(key, value) {
    var s = seen(); s[key] = value; writeObj(K.seen, s);
  }

  /* ---------------- portability ---------------- */

  function exportAll() {
    var out = { _format: 'library-of-alexandria', _version: 1, _exported: today() };
    Object.keys(K).forEach(function (name) { out[name] = readObj(K[name]); });
    return out;
  }

  function importAll(obj) {
    if (!obj || obj._format !== 'library-of-alexandria') {
      throw new Error('That file was not exported from this library.');
    }
    var merged = 0;
    Object.keys(K).forEach(function (name) {
      var incoming = obj[name];
      if (!incoming || typeof incoming !== 'object') return;
      var current = readObj(K[name]);
      for (var id in incoming) {
        if (Object.prototype.hasOwnProperty.call(incoming, id)) {
          current[id] = incoming[id];
          merged++;
        }
      }
      writeObj(K[name], current);
    });
    applyPrefs();
    return merged;
  }

  function clearAll() {
    Object.keys(K).forEach(function (name) {
      try { localStorage.removeItem(K[name]); } catch (e) {}
    });
    applyPrefs();
  }

  function available() {
    try {
      var probe = 'loa.probe';
      localStorage.setItem(probe, '1');
      localStorage.removeItem(probe);
      return true;
    } catch (e) { return false; }
  }

  /* ---------------- reading position ----------------
     Modules run past 2,000 words, so losing your place costs real time.
     Kept to the 40 most recent so storage cannot creep, and positions near
     the top are discarded rather than stored. */

  var positions = {
    get: function (key) {
      var m = readObj(K.posns);
      return typeof m[key] === 'number' ? m[key] : 0;
    },
    set: function (key, y) {
      if (!key) return;
      var m = readObj(K.posns);
      if (y < 300) delete m[key];
      else m[key] = Math.round(y);
      var keys = Object.keys(m);
      if (keys.length > 40) {
        keys.slice(0, keys.length - 40).forEach(function (k) { delete m[k]; });
      }
      writeObj(K.posns, m);
    },
    clear: function () { writeObj(K.posns, {}); }
  };

  /* ---------------- recent searches ---------------- */

  var searches = {
    list: function () {
      var raw = readObj(K.searches);
      return Array.isArray(raw.q) ? raw.q : [];
    },
    add: function (query) {
      var q = String(query || '').trim();
      if (q.length < 2) return;
      var list = searches.list().filter(function (x) {
        return x.toLowerCase() !== q.toLowerCase();
      });
      list.unshift(q);
      writeObj(K.searches, { q: list.slice(0, 8) });
    },
    clear: function () { writeObj(K.searches, { q: [] }); }
  };

  global.Store = {
    keys: K,
    available: available,
    prefs: prefs, setPref: setPref, resetPrefs: resetPrefs,
    applyPrefs: applyPrefs, cycleTheme: cycleTheme,
    progress: progress, isDone: isDone, setDone: setDone,
    toggleDone: toggleDone, doneCount: doneCount,
    marks: marks, isMarked: isMarked, toggleMark: toggleMark,
    notes: notes, getNote: getNote, setNote: setNote,
    checks: checks, tasks: tasks, known: known,
    seen: seen, setSeen: setSeen,
    positions: positions, searches: searches,
    exportAll: exportAll, importAll: importAll, clearAll: clearAll
  };
})(window);
