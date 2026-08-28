/* markdown.js — a tiny, dependency-free, escape-first Markdown renderer.
   Supports: headings, paragraphs, ul/ol (one nesting level), blockquotes,
   fenced + inline code, tables, horizontal rules, links, images, bold/italic,
   and ::: callout blocks. Input is escaped before parsing, so raw HTML in
   content files renders as text rather than executing. */
(function (global) {
  'use strict';

  function esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function safeUrl(u) {
    var t = u.trim();
    if (/^(https?:|mailto:|tel:|#|\.?\/)/i.test(t)) return t;
    return '#';
  }

  function inline(s) {
    var codes = [];
    s = s.replace(/`([^`]+)`/g, function (_, c) {
      codes.push(c);
      return '@@CODE' + (codes.length - 1) + '@@';
    });

    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, function (_, alt, url) {
      return '<img src="' + safeUrl(url) + '" alt="' + alt + '" loading="lazy">';
    });
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, txt, url) {
      var u = safeUrl(url);
      if (!/^https?:/i.test(u)) return '<a href="' + u + '">' + txt + '</a>';
      return '<a href="' + u + '" target="_blank" rel="noopener noreferrer">' + txt +
        '<span class="newtab-hint"> (opens in a new tab)</span></a>';
    });

    s = s.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[\s(])\*([^*\n]+)\*/g, '$1<em>$2</em>');
    s = s.replace(/(^|[\s(])_([^_\n]+)_/g, '$1<em>$2</em>');

    return s.replace(/@@CODE(\d+)@@/g, function (_, i) {
      return '<code>' + codes[+i] + '</code>';
    });
  }

  function slug(s) {
    return s.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9\s-]/g, '')
      .trim().replace(/\s+/g, '-').slice(0, 60);
  }

  function cells(row) {
    return row.replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').map(function (c) {
      return c.trim();
    });
  }

  var QUOTE = /^\s*(?:&gt;|>)/;
  var BLOCK_START = /^(#{1,6})\s|^\s*(?:&gt;|>)|^:::|^\s*```|^\s*([-*+]|\d+[.)])\s|^\s*\|/;

  function render(src) {
    return parse(esc(String(src)).replace(/\r/g, '').split('\n'));
  }

  function parse(lines) {
    var out = [];
    var headings = [];
    var i = 0;

    function isBlank(l) { return !l || !l.trim(); }

    while (i < lines.length) {
      var line = lines[i];
      if (isBlank(line)) { i++; continue; }

      var fence = line.match(/^\s*```+\s*([\w-]*)\s*$/);
      if (fence) {
        var buf = [];
        i++;
        while (i < lines.length && !/^\s*```+\s*$/.test(lines[i])) buf.push(lines[i++]);
        i++;
        out.push('<pre><code' + (fence[1] ? ' class="language-' + fence[1] + '"' : '') + '>' +
          buf.join('\n') + '</code></pre>');
        continue;
      }

      var call = line.match(/^:::\s*([a-z-]*)\s*(.*)$/i);
      if (call) {
        var cbuf = [];
        var label = call[2].trim();
        i++;
        while (i < lines.length && !/^:::\s*$/.test(lines[i])) cbuf.push(lines[i++]);
        i++;
        var kind = (call[1] || 'note').toLowerCase();
        var inner = parse(cbuf);
        if (kind === 'details') {
          out.push('<details class="callout details"><summary>' + inline(label || 'More') +
            '</summary><div class="details-body">' + inner.html + '</div></details>');
        } else {
          out.push('<aside class="callout ' + kind + '"><b>' +
            inline(label || kind) + '</b>' + inner.html + '</aside>');
        }
        continue;
      }

      var h = line.match(/^(#{1,6})\s+(.*)$/);
      if (h) {
        var lvl = h[1].length;
        var id = slug(h[2]);
        if (lvl === 2 || lvl === 3) {
          headings.push({ level: lvl, id: id, text: h[2].replace(/[*`_]/g, '').trim() });
        }
        out.push('<h' + lvl + ' id="' + id + '">' + inline(h[2].trim()) + '</h' + lvl + '>');
        i++;
        continue;
      }

      if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) { out.push('<hr>'); i++; continue; }

      if (/^\s*\|.*\|\s*$/.test(line) && i + 1 < lines.length && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1])) {
        var head = cells(line);
        i += 2;
        var rows = [];
        while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) rows.push(cells(lines[i++]));
        out.push('<div class="table-wrap"><table><thead><tr>' +
          head.map(function (c) { return '<th>' + inline(c) + '</th>'; }).join('') +
          '</tr></thead><tbody>' +
          rows.map(function (r) {
            return '<tr>' + r.map(function (c) { return '<td>' + inline(c) + '</td>'; }).join('') + '</tr>';
          }).join('') + '</tbody></table></div>');
        continue;
      }

      if (QUOTE.test(line)) {
        var qbuf = [];
        while (i < lines.length && QUOTE.test(lines[i])) qbuf.push(lines[i++].replace(/^\s*(?:&gt;|>)\s?/, ''));
        out.push('<blockquote>' + parse(qbuf).html + '</blockquote>');
        continue;
      }

      var li = line.match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
      if (li) {
        var ordered = /\d/.test(li[2]);
        var baseIndent = li[1].length;
        // Items are held open until the very end, so a nested list can be
        // appended *inside* the <li> that owns it.
        var items = [];   // item HTML, no closing tag yet
        var closes = [];  // the closing tag each item needs
        var hasTask = false;

        while (i < lines.length) {
          var m = lines[i].match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
          if (!m) break;

          if (m[1].length > baseIndent + 1) {
            var nested = [];
            var nOrdered = /\d/.test(m[2]);
            while (i < lines.length) {
              var n = lines[i].match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
              if (n && n[1].length > baseIndent + 1) { nested.push('<li>' + inline(n[3]) + '</li>'); i++; }
              else break;
            }
            if (items.length) {
              items[items.length - 1] += (nOrdered ? '<ol>' : '<ul>') + nested.join('') +
                (nOrdered ? '</ol>' : '</ul>');
            }
            continue;
          }

          // task-list syntax: "- [ ] thing" / "- [x] thing"
          var task = m[3].match(/^\[([ xX])\]\s+(.*)$/);
          if (task) {
            hasTask = true;
            // A real <label> gives the input its accessible name and makes the
            // whole line a hit target, which also satisfies the 24px minimum.
            items.push('<li><label><input type="checkbox"' + (task[1] === ' ' ? '' : ' checked') +
              '><span>' + inline(task[2]));
            closes.push('</span></label></li>');
          } else {
            items.push('<li>' + inline(m[3]));
            closes.push('</li>');
          }
          i++;

          // lazy continuation: unmarked lines belong to the item above
          while (i < lines.length && !isBlank(lines[i]) && !BLOCK_START.test(lines[i])) {
            items[items.length - 1] += ' ' + inline(lines[i].trim());
            i++;
          }
        }

        var body = items.map(function (html, n) { return html + closes[n]; }).join('');
        if (hasTask) out.push('<ul class="tasklist">' + body + '</ul>');
        else out.push((ordered ? '<ol>' : '<ul>') + body + (ordered ? '</ol>' : '</ul>'));
        continue;
      }

      var pbuf = [];
      while (i < lines.length && !isBlank(lines[i]) && !BLOCK_START.test(lines[i])) pbuf.push(lines[i++]);
      if (pbuf.length) out.push('<p>' + inline(pbuf.join('\n').trim()) + '</p>');
      else i++;
    }

    return { html: out.join('\n'), headings: headings };
  }

  global.MD = { render: render, slug: slug, escape: esc };
})(window);
