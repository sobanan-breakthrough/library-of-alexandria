#!/usr/bin/env python3
"""Check every text/background token pair in every theme against WCAG 2.2 AA.

Parses the theme blocks out of assets/css/styles.css and the hall accents out of
data/curriculum.json, computes contrast ratios, and reports anything below the
threshold. With --suggest it also proposes the nearest passing colour, found by
binary search on lightness in HSL, so fixes are deterministic rather than guessed.

    python3 tools/contrast.py
    python3 tools/contrast.py --suggest

Thresholds (WCAG 2.2): 4.5:1 normal text, 3:1 large text (>=24px, or >=18.66px
bold) and non-text UI components such as borders and focus rings.
"""
import argparse
import colorsys
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CSS = os.path.join(ROOT, 'assets', 'css', 'styles.css')
CURRICULUM = os.path.join(ROOT, 'data', 'curriculum.json')

AA_TEXT = 4.5
AA_LARGE = 3.0


def hex2rgb(h):
    h = h.strip().lstrip('#')
    if len(h) == 3:
        h = ''.join(c * 2 for c in h)
    if len(h) == 8:          # #rrggbbaa — alpha ignored, these are overlays
        h = h[:6]
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def rgb2hex(rgb):
    return '#%02x%02x%02x' % tuple(max(0, min(255, int(round(c)))) for c in rgb)


def rel_lum(rgb):
    def ch(c):
        c /= 255.0
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (ch(c) for c in rgb)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def ratio(fg, bg):
    a, b = rel_lum(fg), rel_lum(bg)
    hi, lo = max(a, b), min(a, b)
    return (hi + 0.05) / (lo + 0.05)


def adjust(fg, bg, target, prefer_darker=None):
    """Nearest colour to fg that reaches `target` against bg, same hue and sat."""
    if ratio(fg, bg) >= target:
        return rgb2hex(fg)
    r, g, b = (c / 255.0 for c in fg)
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    if prefer_darker is None:
        prefer_darker = rel_lum(bg) > 0.35        # dark text on light ground
    lo, hi = (0.0, l) if prefer_darker else (l, 1.0)
    best = None
    for _ in range(40):
        mid = (lo + hi) / 2
        cand = tuple(c * 255 for c in colorsys.hls_to_rgb(h, mid, s))
        if ratio(cand, bg) >= target:
            best = cand
            if prefer_darker:
                lo = mid
            else:
                hi = mid
        else:
            if prefer_darker:
                hi = mid
            else:
                lo = mid
    if best is None:
        best = (0, 0, 0) if prefer_darker else (255, 255, 255)
    return rgb2hex(best)


def parse_themes():
    """Return {theme: {token: hex}} from the :root blocks in the stylesheet."""
    css = open(CSS).read()
    themes = {}
    # default :root block is the light theme
    blocks = [('light', re.search(r'^:root\{(.*?)\n\}', css, re.S | re.M))]
    for name in ('dark', 'sepia', 'contrast'):
        blocks.append((name, re.search(r':root\[data-theme="%s"\]\{(.*?)\n\}' % name, css, re.S)))
    for name, m in blocks:
        if not m:
            continue
        body = m.group(1)
        toks = dict(re.findall(r'(--[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{3,8})', body))
        themes[name] = toks
    # themes inherit unspecified tokens from the light default
    base = dict(themes.get('light', {}))
    for name in themes:
        merged = dict(base)
        merged.update(themes[name])
        themes[name] = merged
    return themes


# (foreground token, background token, threshold, description)
#
# Scope note. WCAG 1.4.11 applies to the boundary of components you can
# operate and to graphics that carry meaning. Purely decorative rules and
# dividers are explicitly exempt, so --line and --line-2 are not checked;
# --line-strong is the token used for real control borders and it is.
PAIRS = []
for bg in ('--paper', '--paper-2', '--paper-3', '--paper-4'):
    for fg in ('--ink', '--ink-2', '--ink-3', '--ink-4', '--accent',
               '--danger', '--good', '--gold'):
        PAIRS.append((fg, bg, AA_TEXT, 'text'))
    PAIRS.append(('--ink-faint', bg, AA_LARGE, 'decorative glyphs only'))
    PAIRS.append(('--line-strong', bg, AA_LARGE, 'control border'))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--suggest', action='store_true', help='propose passing replacements')
    args = ap.parse_args()

    themes = parse_themes()
    fails = 0
    checked = 0

    for theme in ('light', 'dark', 'sepia', 'contrast'):
        toks = themes.get(theme)
        if not toks:
            continue
        rows = []
        for fg, bg, need, kind in PAIRS:
            if fg not in toks or bg not in toks:
                continue
            checked += 1
            f, b = hex2rgb(toks[fg]), hex2rgb(toks[bg])
            r = ratio(f, b)
            if r < need:
                fails += 1
                row = '  %-9s on %-9s %5.2f  need %.1f  (%s)' % (fg, bg, r, need, kind)
                if args.suggest:
                    row += '  ->  %s' % adjust(f, b, need)
                rows.append(row)
        print('[%s] %d pair(s) below threshold' % (theme, len(rows)))
        for r in rows:
            print(r)
        print()

    # hall accents, both variants, against that theme's page backgrounds
    data = json.load(open(CURRICULUM))
    print('Hall accents')
    hall_fails = 0
    for hall in data['halls']:
        lo, hi = hall.get('accent'), hall.get('accentDark')
        for theme, key, colour in (('light', 'accent', lo), ('sepia', 'accent', lo),
                                   ('dark', 'accentDark', hi), ('contrast', 'accentDark', hi)):
            toks = themes.get(theme, {})
            for bgtok in ('--paper', '--paper-2'):
                if bgtok not in toks or not colour:
                    continue
                checked += 1
                r = ratio(hex2rgb(colour), hex2rgb(toks[bgtok]))
                if r < AA_TEXT:
                    hall_fails += 1
                    fails += 1
                    line = '  %-9s %-8s %s on %s %5.2f  need 4.5' % (
                        hall['id'], theme, colour, toks[bgtok], r)
                    if args.suggest:
                        line += '  ->  %s' % adjust(hex2rgb(colour), hex2rgb(toks[bgtok]), AA_TEXT)
                    print(line)
    if not hall_fails:
        print('  all pass')
    print()
    print('%d pair(s) checked, %d below threshold' % (checked, fails))
    return 1 if fails else 0


if __name__ == '__main__':
    sys.exit(main())
