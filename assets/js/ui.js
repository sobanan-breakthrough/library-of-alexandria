/* ui.js — chrome that lives outside the router: command palette, preferences,
   sidebar, toasts, keyboard shortcuts, glossary decoration, scroll progress. */
(function (global) {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); };

  function esc(s) { return global.MD.escape(String(s == null ? '' : s)); }
  function attr(s) { return esc(s).replace(/"/g, '&quot;'); }

  /* ---------------- toast + live region ---------------- */

  var toastEl, toastTimer;
  function toast(message) {
    toastEl = toastEl || $('#toast');
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 2600);
  }

  function announce(message) {
    var live = $('#live');
    if (live) live.textContent = message;
  }

  /* ---------------- focus handling for overlays ---------------- */

  var lastFocus = null;

  function openOverlay(el, focusTarget) {
    lastFocus = document.activeElement;
    el.hidden = false;
    document.body.style.overflow = 'hidden';
    if (focusTarget) setTimeout(function () { focusTarget.focus(); }, 10);
  }

  function closeOverlay(el) {
    el.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    lastFocus = null;
  }

  function trapTab(el, event) {
    if (event.key !== 'Tab') return;
    var focusable = $$('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])', el)
      .filter(function (n) { return n.offsetParent !== null; });
    if (!focusable.length) return;
    var first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  /* ---------------- command palette ---------------- */

  var pal = {
    el: null, input: null, results: null,
    items: [], cursor: 0, open: false
  };

  var KIND_ORDER = ['recent', 'emergency', 'module', 'heading', 'pathway', 'hall', 'term', 'checklist', 'template', 'reading', 'page'];
  var KIND_LABEL = {
    emergency: 'Emergency', module: 'Modules', heading: 'Sections', pathway: 'Pathways',
    hall: 'Halls', term: 'Glossary', checklist: 'Checklists', template: 'Templates',
    reading: 'Reading', page: 'Pages', recent: 'Recent searches'
  };

  function highlight(text, query) {
    var out = esc(text);
    var words = String(query || '').trim().split(/\s+/).filter(function (w) { return w.length > 1; });
    words.forEach(function (w) {
      var re = new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
      out = out.replace(re, '<mark>$1</mark>');
    });
    return out;
  }

  function paletteDefault() {
    var recent = global.Store.seen().lastModule;
    var picks = [];
    global.Store.searches.list().slice(0, 4).forEach(function (q) {
      picks.push({ kind: 'recent', kindLabel: 'Recent', title: q, sub: 'search again',
                   href: '#/search?q=' + encodeURIComponent(q), query: q });
    });
    if (recent && global.Data.d.byKey[recent]) {
      var r = global.Data.d.byKey[recent];
      picks.push({ kind: 'module', kindLabel: 'Continue', title: r.mod.title, sub: r.hall.title, href: '#/module/' + r.key });
    }
    ['#/emergency', '#/pathways', '#/halls', '#/glossary', '#/checklists', '#/templates', '#/progress']
      .forEach(function (href) {
        var found = null;
        global.Data.d.index.forEach(function (e) { if (e.href === href && !found) found = e; });
        if (found) picks.push(found);
      });
    return picks;
  }

  function renderPalette(query) {
    pal.items = query && query.trim().length > 1
      ? global.Data.search(query, 40)
      : paletteDefault();
    pal.cursor = 0;

    if (!pal.items.length) {
      pal.results.innerHTML = '<p class="pal-empty">Nothing found for “' + esc(query) +
        '”.<br>Try a plainer word — “rent”, “debt”, “sleep”, “anger”, “will”.</p>';
      return;
    }

    var groups = {};
    pal.items.forEach(function (e) { (groups[e.kind] = groups[e.kind] || []).push(e); });

    // Grouping must not outrank relevance: when there is a query, the group
    // holding the best match comes first. With no query we use the curated order.
    var order;
    if (query && query.trim().length > 1) {
      order = Object.keys(groups).sort(function (a, b) {
        var best = function (k) {
          return groups[k].reduce(function (m, e) { return Math.max(m, e._score || 0); }, 0);
        };
        return best(b) - best(a);
      });
    } else {
      order = KIND_ORDER.filter(function (k) { return groups[k]; });
    }

    var html = '';
    var n = 0;
    order.forEach(function (kind) {
      if (!groups[kind]) return;
      html += '<div class="pal-group">' + esc(KIND_LABEL[kind] || kind) + '</div>';
      groups[kind].forEach(function (e) {
        var i = pal.items.indexOf(e);
        html += '<a class="pal-item" role="option" id="pal-' + i + '" data-i="' + i + '" href="' + attr(e.href) + '"' +
          (n === 0 ? ' aria-selected="true"' : ' aria-selected="false"') + '>' +
          '<span class="kind">' + esc(e.kindLabel || kind) + '</span>' +
          '<span class="body"><span class="title">' + highlight(e.title, query) + '</span>' +
          (e.sub ? '<span class="sub">' + highlight(String(e.sub).slice(0, 120), query) + '</span>' : '') +
          '</span></a>';
        n++;
      });
    });
    pal.results.innerHTML = html;
    // keep DOM order in sync with keyboard order
    pal.items = $$('.pal-item', pal.results).map(function (node) {
      return pal.items[+node.getAttribute('data-i')];
    });
    $$('.pal-item', pal.results).forEach(function (node, i) { node.setAttribute('data-i', i); });
    var count = $$('.pal-item', pal.results).length;
    pal.input.setAttribute('aria-expanded', count ? 'true' : 'false');
    if (!count) pal.input.removeAttribute('aria-activedescendant');
    // Announce the count, but only once the query is worth reporting on.
    if ((query || '').trim().length > 1) {
      announce(count === 0 ? 'No results' :
        count + (count === 1 ? ' result' : ' results') + '. Use the arrow keys to review.');
    }
    moveCursor(0);
  }

  function moveCursor(delta) {
    var nodes = $$('.pal-item', pal.results);
    if (!nodes.length) return;
    pal.cursor = Math.max(0, Math.min(nodes.length - 1, pal.cursor + delta));
    nodes.forEach(function (n, i) { n.setAttribute('aria-selected', i === pal.cursor ? 'true' : 'false'); });
    var active = nodes[pal.cursor];
    if (active) {
      active.scrollIntoView({ block: 'nearest' });
      pal.input.setAttribute('aria-activedescendant', active.id || '');
    }
  }

  function openPalette(prefill) {
    pal.open = true;
    openOverlay(pal.el, pal.input);
    pal.input.value = prefill || '';
    renderPalette(pal.input.value);
  }

  function closePalette() {
    if (!pal.open) return;
    pal.open = false;
    pal.input.setAttribute('aria-expanded', 'false');
    pal.input.removeAttribute('aria-activedescendant');
    closeOverlay(pal.el);
  }

  function initPalette() {
    pal.el = $('#palette');
    pal.input = $('#paletteInput');
    pal.results = $('#paletteResults');
    if (!pal.el) return;

    pal.input.addEventListener('input', function () { renderPalette(pal.input.value); });

    pal.el.addEventListener('keydown', function (e) {
      trapTab(pal.el, e);
      if (e.key === 'Escape') { e.preventDefault(); closePalette(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); moveCursor(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); moveCursor(-1); }
      else if (e.key === 'Home') { e.preventDefault(); pal.cursor = 0; moveCursor(0); }
      else if (e.key === 'End') { e.preventDefault(); pal.cursor = 999; moveCursor(0); }
      else if (e.key === 'Enter') {
        var nodes = $$('.pal-item', pal.results);
        var active = nodes[pal.cursor];
        if (active) {
          e.preventDefault();
          global.Store.searches.add(pal.input.value);
          location.hash = active.getAttribute('href').replace(/^#/, '#');
          closePalette();
        }
      }
    });

    pal.results.addEventListener('click', function (e) {
      var link = e.target.closest ? e.target.closest('.pal-item') : null;
      if (link) {
        global.Store.searches.add(pal.input.value);
        closePalette();
      }
    });
    pal.results.addEventListener('mousemove', function (e) {
      var link = e.target.closest ? e.target.closest('.pal-item') : null;
      if (!link) return;
      pal.cursor = +link.getAttribute('data-i');
      moveCursor(0);
    });

    pal.el.addEventListener('mousedown', function (e) {
      if (e.target === pal.el) closePalette();
    });

    var btn = $('#searchBtn');
    if (btn) btn.addEventListener('click', function () { openPalette(); });
  }

  /* ---------------- preferences panel ---------------- */

  function setPrefFromControl(el) {
    var key = el.getAttribute('data-pref');
    var val = el.getAttribute('data-value');
    global.Store.setPref(key, key === 'theme' && val === 'system' ? null : val);
  }

  function syncPrefsPanel() {
    var p = global.Store.prefs();
    // Each .seg is an ARIA radiogroup: exactly one radio is checked, and only
    // that radio is in the tab order. Arrow keys move between them.
    $$('#prefsPanel .seg').forEach(function (group) {
      var buttons = $$('button', group);
      var checkedIndex = -1;
      buttons.forEach(function (b, i) {
        var key = b.getAttribute('data-pref');
        var val = b.getAttribute('data-value');
        // theme = null means "follow the operating system"; the radio group
        // needs a value for it, otherwise no radio is checked and the group is
        // invalid ARIA as well as being an unreachable state for the user.
        var current = p[key] == null ? (key === 'theme' ? 'system' : '') : String(p[key]);
        var on = current === val;
        b.setAttribute('aria-checked', on ? 'true' : 'false');
        b.removeAttribute('aria-pressed');
        if (on) checkedIndex = i;
      });
      buttons.forEach(function (b, i) {
        b.setAttribute('tabindex', i === (checkedIndex < 0 ? 0 : checkedIndex) ? '0' : '-1');
      });
    });
    $$('#prefsPanel input[type="checkbox"]').forEach(function (c) {
      c.checked = !!p[c.getAttribute('data-pref')];
    });
  }

  function initPrefs() {
    var panel = $('#prefsPanel');
    if (!panel) return;
    var openBtn = $('#prefsBtn');

    function open() {
      syncPrefsPanel();
      openOverlay(panel, $('#prefsPanel .seg button[aria-checked="true"]') || $('#prefsPanel .seg button'));
      if (openBtn) openBtn.setAttribute('aria-expanded', 'true');
    }
    function close() {
      closeOverlay(panel);
      if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
    }

    // Keep the radiogroups valid even while the dialog is closed: assistive
    // tech can reach them via the accessibility tree before it is opened.
    syncPrefsPanel();

    if (openBtn) openBtn.addEventListener('click', open);
    $('#prefsClose').addEventListener('click', close);
    $('#prefsReset').addEventListener('click', function () {
      global.Store.resetPrefs();
      syncPrefsPanel();
      toast('Preferences reset');
      document.dispatchEvent(new CustomEvent('loa:prefs'));
    });
    panel.addEventListener('mousedown', function (e) { if (e.target === panel) close(); });
    panel.addEventListener('keydown', function (e) {
      var radio = e.target.closest ? e.target.closest('.seg button') : null;
      if (radio && /^(ArrowRight|ArrowDown|ArrowLeft|ArrowUp|Home|End)$/.test(e.key)) {
        e.preventDefault();
        var group = radio.parentNode;
        var buttons = $$('button', group);
        var i = buttons.indexOf(radio);
        var next = e.key === 'Home' ? 0
                 : e.key === 'End' ? buttons.length - 1
                 : (e.key === 'ArrowRight' || e.key === 'ArrowDown')
                   ? (i + 1) % buttons.length
                   : (i - 1 + buttons.length) % buttons.length;
        var target = buttons[next];
        setPrefFromControl(target);
        syncPrefsPanel();
        document.dispatchEvent(new CustomEvent('loa:prefs'));
        target.focus();
        return;
      }
      trapTab(panel, e);
      if (e.key === 'Escape') { e.preventDefault(); close(); }
    });

    panel.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.seg button') : null;
      if (b) {
        setPrefFromControl(b);
        syncPrefsPanel();
        document.dispatchEvent(new CustomEvent('loa:prefs'));
      }
    });
    panel.addEventListener('change', function (e) {
      var c = e.target;
      if (c.type === 'checkbox' && c.getAttribute('data-pref')) {
        global.Store.setPref(c.getAttribute('data-pref'), c.checked);
        document.dispatchEvent(new CustomEvent('loa:prefs'));
      }
    });

    global.UI.openPrefs = open;
  }

  /* ---------------- keyboard shortcuts panel ---------------- */

  function initKeys() {
    var panel = $('#keysPanel');
    if (!panel) return;
    function close() { closeOverlay(panel); }
    $('#keysClose').addEventListener('click', close);
    panel.addEventListener('mousedown', function (e) { if (e.target === panel) close(); });
    panel.addEventListener('keydown', function (e) {
      trapTab(panel, e);
      if (e.key === 'Escape') { e.preventDefault(); close(); }
    });
    var toPrefs = $('#keysToPrefs');
    if (toPrefs) {
      toPrefs.addEventListener('click', function (e) {
        e.preventDefault();
        close();
        if (global.UI.openPrefs) global.UI.openPrefs();
      });
    }
    global.UI.openKeys = function () { openOverlay(panel, $('#keysClose')); };
  }

  /* ---------------- sidebar ---------------- */

  function sidebarHTML(activeKey, activeRoute) {
    var d = global.Data.d;
    var t = global.Data.totals();
    var progress = global.Store.progress();

    function link(href, icon, label, count, cls) {
      var current = activeRoute === href ? ' aria-current="page"' : '';
      return '<a class="side-link' + (cls ? ' ' + cls : '') + '" href="' + attr(href) + '"' + current + '>' +
        '<span class="ico" aria-hidden="true">' + icon + '</span>' + esc(label) +
        (count != null ? '<span class="count">' + count + '</span>' : '') + '</a>';
    }

    var html = '';

    html += '<div class="side-group">' +
      link('#/', '◇', 'Start here') +
      link('#/pathways', '⤳', 'Pathways', t.pathways) +
      link('#/halls', '❖', 'All halls', t.modules) +
      link('#/progress', '◔', 'Your progress', global.Store.doneCount() + '/' + t.modules) +
      '</div>';

    html += '<div class="side-group"><p class="side-title">Reference</p>' +
      link('#/glossary', 'A', 'Glossary', t.terms) +
      link('#/checklists', '☑', 'Checklists', t.checklists) +
      link('#/templates', '✎', 'Templates', t.templates) +
      link('#/reading', '▤', 'Reading list', t.resources) +
      link('#/emergency', '!', 'Emergency help', null, 'danger') +
      '</div>';

    html += '<div class="side-group"><p class="side-title">The twelve halls</p>';
    d.curriculum.halls.forEach(function (h) {
      var done = h.modules.filter(function (m) { return progress[h.id + '/' + m.id]; }).length;
      var pct = Math.round(done / h.modules.length * 100);
      var isOpen = activeKey && activeKey.indexOf(h.id + '/') === 0;
      // Both accent variants; CSS picks per theme (see .hall-scope in styles.css).
      // Resolving in JS here is what previously left a dark-theme accent on a
      // light background at 1.7:1 after a theme switch.
      var lo = h.accent || '', hi = h.accentDark || h.accent || '';
      html += '<details class="side-hall hall-scope" style="--hall-lo:' + attr(lo) +
        ';--hall-hi:' + attr(hi) + '"' + (isOpen ? ' open' : '') + '>' +
        '<summary><span class="dot" aria-hidden="true"></span>' + esc(h.title) +
        '<span class="caret" aria-hidden="true">▸</span></summary>' +
        '<div class="side-prog" aria-hidden="true"><i style="width:' + pct + '%"></i></div>' +
        '<ul>';
      h.modules.forEach(function (m) {
        var key = h.id + '/' + m.id;
        var cur = key === activeKey ? ' aria-current="page"' : '';
        html += '<li><a href="#/module/' + key + '"' + cur + '>' +
          (progress[key] ? '<span class="tick" aria-label="completed">✓</span>' : '') +
          '<span>' + esc(m.title) + '</span></a></li>';
      });
      html += '</ul></details>';
    });
    html += '</div>';

    html += '<div class="side-group"><p class="side-title">About</p>' +
      link('#/about', 'i', 'Why this exists') +
      '<a class="side-link" href="#" id="keysLink"><span class="ico" aria-hidden="true">⌘</span>Keyboard shortcuts</a>' +
      '</div>';

    return html;
  }

  function renderSidebar(activeKey, activeRoute) {
    var inner = $('#sidebarInner');
    if (!inner || !global.Data.d.curriculum) return;
    inner.innerHTML = sidebarHTML(activeKey, activeRoute);
    var kl = $('#keysLink');
    if (kl) kl.addEventListener('click', function (e) { e.preventDefault(); global.UI.openKeys(); });
  }

  function initSidebar() {
    var sidebar = $('#sidebar'), btn = $('#navBtn'), scrim = $('#scrim');
    if (!sidebar || !btn) return;

    function setOpen(on) {
      sidebar.classList.toggle('open', on);
      btn.setAttribute('aria-expanded', on ? 'true' : 'false');
      if (scrim) scrim.hidden = !on;
      document.body.style.overflow = on && global.innerWidth <= 900 ? 'hidden' : '';
    }

    btn.addEventListener('click', function () {
      setOpen(!sidebar.classList.contains('open'));
    });
    if (scrim) scrim.addEventListener('click', function () { setOpen(false); });

    sidebar.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[href^="#/"]') : null;
      if (a && global.innerWidth <= 900) setOpen(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sidebar.classList.contains('open')) setOpen(false);
    });

    global.UI.closeSidebar = function () { setOpen(false); };
  }

  /* ---------------- scroll progress ---------------- */

  var reading = { key: null, minutes: 0 };

  /** Tell the scroll machinery which module is open, so it can report time
      remaining and remember the position. Called by the router. */
  function setReadingContext(key, minutes) {
    reading.key = key || null;
    reading.minutes = minutes || 0;
    var left = $('#timeLeft');
    if (left) left.hidden = !reading.key;
    var top = $('#backToTop');
    if (top) top.hidden = true;
  }

  function initScrollProgress() {
    var bar = $('#scrollProgress');
    if (!bar) return;
    var fill = bar.firstElementChild;
    var left = $('#timeLeft');
    var top = $('#backToTop');
    var ticking = false;
    var saveTimer = null;

    function update() {
      var doc = document.documentElement;
      var y = doc.scrollTop || document.body.scrollTop;
      var max = doc.scrollHeight - global.innerHeight;
      var frac = max > 40 ? Math.min(1, Math.max(0, y / max)) : 0;
      fill.style.width = (frac * 100) + '%';

      // Time remaining, from the module's own estimate rather than a word count,
      // so it matches the figure shown everywhere else in the library.
      if (left && reading.key && reading.minutes) {
        var mins = Math.round(reading.minutes * (1 - frac));
        if (frac > 0.02 && mins >= 1) {
          left.hidden = false;
          left.textContent = mins + ' min left';
        } else if (frac > 0.02) {
          left.hidden = false;
          left.textContent = 'Nearly there';
        } else {
          left.hidden = true;
        }
      }

      if (top) top.hidden = y < 1200;

      // Remember the position, debounced, so a long module can be resumed.
      if (reading.key) {
        clearTimeout(saveTimer);
        saveTimer = setTimeout(function () {
          global.Store.positions.set(reading.key, y);
        }, 400);
      }
      ticking = false;
    }

    global.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    global.addEventListener('resize', update);

    if (top) {
      top.addEventListener('click', function () {
        var reduce = global.Store.prefs().motion ||
          (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
        global.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        var h1 = $('#main h1');
        if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus(); }
      });
    }
    update();
  }

  /* ---------------- glossary decoration ---------------- */

  var SKIP_TAGS = { A: 1, CODE: 1, PRE: 1, H1: 1, H2: 1, H3: 1, H4: 1, KBD: 1, MARK: 1, TEXTAREA: 1, SCRIPT: 1, STYLE: 1, BUTTON: 1 };

  /**
   * Underline the first appearance of each glossary term inside a rendered
   * module, linking to its definition. Longest terms match first so
   * "Lasting power of attorney" wins over "attorney".
   */
  function decorateTerms(root) {
    if (!root || !global.Store.prefs().terms) return 0;
    var terms = global.Data.d.glossary;
    if (!terms.length) return 0;

    var sorted = terms.slice().sort(function (a, b) { return b.term.length - a.term.length; });
    var used = {};
    var count = 0;

    sorted.forEach(function (t) {
      if (t.term.length < 4) return;
      var re = new RegExp('\\b(' + t.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')\\b', 'i');
      var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode: function (node) {
          if (used[t.term.toLowerCase()]) return NodeFilter.FILTER_REJECT;
          var p = node.parentNode;
          while (p && p !== root) {
            if (SKIP_TAGS[p.nodeName] || (p.classList && p.classList.contains('gterm'))) return NodeFilter.FILTER_REJECT;
            p = p.parentNode;
          }
          return re.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
        }
      });
      var node = walker.nextNode();
      if (!node) return;

      var match = re.exec(node.nodeValue);
      if (!match) return;
      var before = node.nodeValue.slice(0, match.index);
      var hit = node.nodeValue.slice(match.index, match.index + match[0].length);
      var after = node.nodeValue.slice(match.index + match[0].length);

      var span = document.createElement('a');
      span.className = 'gterm';
      span.href = '#/glossary?t=' + encodeURIComponent(t.term);
      span.title = t.definition;
      span.textContent = hit;

      var frag = document.createDocumentFragment();
      if (before) frag.appendChild(document.createTextNode(before));
      frag.appendChild(span);
      if (after) frag.appendChild(document.createTextNode(after));
      node.parentNode.replaceChild(frag, node);

      used[t.term.toLowerCase()] = true;
      count++;
    });
    return count;
  }

  /* ---------------- heading anchors + scrollspy ---------------- */

  function addAnchors(root) {
    $$('h2[id], h3[id]', root).forEach(function (h) {
      if ($('.anchor', h)) return;
      var a = document.createElement('a');
      a.className = 'anchor';
      a.href = '#' + h.id;
      a.setAttribute('aria-label', 'Link to this section');
      a.textContent = '#';
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var url = location.href.split('#')[0] + location.hash.split('?')[0] + '?h=' + h.id;
        if (navigator.clipboard) {
          navigator.clipboard.writeText(url).then(function () { toast('Section link copied'); },
            function () { toast('Could not copy'); });
        }
        h.scrollIntoView({ block: 'start' });
      });
      h.appendChild(a);
    });
  }

  var spyObserver = null;
  function scrollSpy(root) {
    if (spyObserver) { spyObserver.disconnect(); spyObserver = null; }
    var links = $$('.toc a');
    if (!links.length || !global.IntersectionObserver) return;
    spyObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) {
          a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id);
        });
      });
    }, { rootMargin: '-90px 0px -72% 0px' });
    $$('h2[id], h3[id]', root).forEach(function (h) { spyObserver.observe(h); });
  }

  /* ---------------- in-prose task lists ---------------- */

  function wireTasks(root, moduleKey) {
    var lists = $$('.tasklist', root);
    if (!lists.length) return;
    var saved = global.Store.tasks.get(moduleKey);
    var n = 0;
    lists.forEach(function (list) {
      $$('li', list).forEach(function (li) {
        var i = n++;
        var box = $('input', li);
        if (!box) return;
        box.checked = !!saved[i];
        li.classList.toggle('checked', box.checked);
        // The name comes from the wrapping <label>; an aria-label here would
        // override it with a truncated copy.
        box.addEventListener('change', function () {
          global.Store.tasks.set(moduleKey, i, box.checked);
          li.classList.toggle('checked', box.checked);
        });
      });
    });
  }

  /* ---------------- global keyboard shortcuts ---------------- */

  var chord = null, chordTimer = null;

  function initShortcuts(handlers) {
    document.addEventListener('keydown', function (e) {
      var tag = (document.activeElement && document.activeElement.tagName) || '';
      var typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' ||
        (document.activeElement && document.activeElement.isContentEditable);

      // A modified shortcut is never a single-key shortcut, so it is always live.
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault(); openPalette(); return;
      }
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;

      // WCAG 2.2 SC 2.1.4: single-character shortcuts must be switchable off,
      // because speech input and some assistive keyboards fire them by accident.
      if (global.Store.prefs().keys === false) return;

      if (e.key === '/') { e.preventDefault(); openPalette(); return; }
      if (e.key === '?') { e.preventDefault(); global.UI.openKeys(); return; }

      if (chord === 'g') {
        clearTimeout(chordTimer); chord = null;
        var map = {
          h: '#/halls', p: '#/pathways', g: '#/glossary', c: '#/checklists',
          t: '#/templates', r: '#/progress', e: '#/emergency', a: '#/about', s: '#/'
        };
        if (map[e.key]) { e.preventDefault(); location.hash = map[e.key]; }
        return;
      }
      if (e.key === 'g') {
        chord = 'g';
        clearTimeout(chordTimer);
        chordTimer = setTimeout(function () { chord = null; }, 1400);
        return;
      }

      if (e.key === 't') { e.preventDefault(); toast('Theme: ' + global.Store.cycleTheme()); document.dispatchEvent(new CustomEvent('loa:prefs')); return; }
      if (handlers && handlers[e.key]) { e.preventDefault(); handlers[e.key](); }
    });
  }

  /* ---------------- copy helper ---------------- */

  function copyText(text, okMessage) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      toast(ok ? (okMessage || 'Copied') : 'Could not copy — select the text and copy manually');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(okMessage || 'Copied'); }, fallback);
    } else { fallback(); }
  }

  /* ---------------- init ---------------- */

  global.UI = {
    $: $, $$: $$, esc: esc, attr: attr,
    toast: toast, announce: announce, copyText: copyText,
    openPalette: openPalette, closePalette: closePalette,
    renderSidebar: renderSidebar,
    decorateTerms: decorateTerms, addAnchors: addAnchors, scrollSpy: scrollSpy,
    wireTasks: wireTasks, initShortcuts: initShortcuts,
    setReadingContext: setReadingContext,
    openPrefs: function () {}, openKeys: function () {},
    highlight: highlight
  };

  function init() {
    initPalette();
    initPrefs();
    initKeys();
    initSidebar();
    initScrollProgress();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window);
