#!/usr/bin/env python3
"""Validate the Library of Alexandria against its own contract.

Checks the curriculum against the content tree, and every reference corpus
(glossary, self-check, templates, checklists, reading list, emergency
directory) for structure, cross-references and editorial standards.

    python3 tools/validate.py            # errors and warnings
    python3 tools/validate.py --strict   # treat warnings as failures
"""
import glob
import json
import os
import re
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data")
CONTENT = os.path.join(ROOT, "content")

REQUIRED_HEADINGS = ["Why this matters", "Core knowledge", "Practices", "Go deeper"]
ENCOURAGED_HEADINGS = ["Common traps", "Signals you have it"]
VALID_LEVELS = {"Foundation", "Practical", "Deep"}
VALID_CALLOUTS = {"note", "safety", "example", "script", "numbers", "jurisdiction", "details"}
VALID_KINDS = {"letter", "script", "form"}
VALID_RES_KINDS = {"book", "course", "site", "tool", "service"}
VALID_COSTS = {"free", "paid"}
MIN_WORDS = 400

errors, warnings = [], []


def err(msg):
    errors.append(msg)


def warn(msg):
    warnings.append(msg)


def load(name, required=True):
    path = os.path.join(DATA, name)
    if not os.path.exists(path):
        (err if required else warn)("data/%s is missing" % name)
        return None
    try:
        with open(path) as fh:
            return json.load(fh)
    except ValueError as exc:
        err("data/%s is not valid JSON: %s" % (name, exc))
        return None


def check_curriculum(cur, keys, hall_ids):
    for hall in cur["halls"]:
        for field in ("id", "title", "glyph", "tagline", "description", "accent", "accentDark", "modules"):
            if not hall.get(field):
                err("hall %s is missing %s" % (hall.get("id", "?"), field))
        for field in ("accent", "accentDark"):
            if hall.get(field) and not re.match(r"^#[0-9a-fA-F]{6}$", hall[field]):
                err("hall %s: %s is not a 6-digit hex colour" % (hall["id"], field))

        for mod in hall["modules"]:
            key = "%s/%s" % (hall["id"], mod["id"])
            if not re.match(r"^[a-z0-9-]+$", mod["id"]):
                err("%s: module id must be lower-case kebab-case" % key)
            if mod.get("level") not in VALID_LEVELS:
                err("%s: level %r is not one of %s" % (key, mod.get("level"), sorted(VALID_LEVELS)))
            if not isinstance(mod.get("minutes"), int) or not 10 <= mod["minutes"] <= 240:
                err("%s: minutes should be an integer between 10 and 240" % key)
            if not mod.get("summary"):
                err("%s: missing summary" % key)
            elif len(mod["summary"]) > 120:
                warn("%s: summary is %d characters (aim for under 120)" % (key, len(mod["summary"])))
            if not mod.get("oneThing"):
                warn("%s: no oneThing action" % key)
            elif not mod["oneThing"][0].isupper():
                warn("%s: oneThing should be an imperative sentence" % key)
            if not mod.get("tags"):
                warn("%s: no tags" % key)
            if not mod.get("aliases"):
                warn("%s: no search aliases" % key)
            for ref in list(mod.get("related", [])) + list(mod.get("prereqs", [])):
                if ref not in keys:
                    err("%s: related/prereq points at unknown module %s" % (key, ref))
            if key in mod.get("related", []):
                err("%s: lists itself as related" % key)

    for pathway in cur["pathways"]:
        if not pathway.get("steps"):
            err("pathway %s has no steps" % pathway.get("id"))
        if len(set(pathway["steps"])) != len(pathway["steps"]):
            err("pathway %s repeats a module" % pathway["id"])
        for step in pathway["steps"]:
            if step not in keys:
                err("pathway %s references unknown module %s" % (pathway["id"], step))


def check_content(keys, hall_ids):
    on_disk = set()
    for dirpath, _dirs, files in os.walk(CONTENT):
        for name in files:
            if name.endswith(".md"):
                rel = os.path.relpath(os.path.join(dirpath, name), CONTENT)
                on_disk.add(rel[:-3])

    for key in keys:
        if key not in on_disk:
            err("%s: no content file at content/%s.md" % (key, key))
    for orphan in sorted(on_disk - set(keys)):
        warn("content/%s.md is not listed in curriculum.json" % orphan)

    link_re = re.compile(r"\]\(#/module/([a-z0-9-]+/[a-z0-9-]+)\)")
    total_words = 0

    for key in sorted(set(keys) & on_disk):
        with open(os.path.join(CONTENT, key + ".md")) as fh:
            text = fh.read()
        words = len(text.split())
        total_words += words

        headings = re.findall(r"^##\s+(.+)$", text, re.M)
        for required in REQUIRED_HEADINGS:
            if required not in headings:
                err("%s: missing required '## %s' section" % (key, required))
        for nice in ENCOURAGED_HEADINGS:
            if nice not in headings:
                warn("%s: no '## %s' section" % (key, nice))

        if not text.lstrip().startswith(">"):
            err("%s: must open with a one-line '>' hook" % key)
        if re.search(r"^#\s+", text, re.M):
            err("%s: uses an H1; the title comes from curriculum.json" % key)
        if words < MIN_WORDS:
            warn("%s: only %d words — likely a stub" % (key, words))

        for target in link_re.findall(text):
            if target not in keys:
                err("%s: internal link to unknown module %s" % (key, target))

        for kind in re.findall(r"^:::\s*([a-z-]*)", text, re.M):
            if kind and kind not in VALID_CALLOUTS:
                err("%s: unknown callout type ':::%s' (valid: %s)" % (key, kind, ", ".join(sorted(VALID_CALLOUTS))))

        opens = len(re.findall(r"^:::\s*[a-z-]+", text, re.M))
        closes = len(re.findall(r"^:::\s*$", text, re.M))
        if opens != closes:
            err("%s: %d callouts opened but %d closed" % (key, opens, closes))

        if re.search(r"\bask your (accountant|financial adviser|lawyer)\b", text, re.I):
            warn("%s: assumes the reader has a paid professional" % key)

    return total_words


def check_glossary(gloss, keys, hall_ids):
    if not gloss:
        return
    seen = {}
    for t in gloss.get("terms", []):
        term = t.get("term", "")
        if not term:
            err("glossary: entry with no term")
            continue
        low = term.lower()
        if low in seen:
            err("glossary: duplicate term %r" % term)
        seen[low] = True
        if not t.get("definition"):
            err("glossary %r: no definition" % term)
        elif len(t["definition"].split()) < 6:
            warn("glossary %r: definition is very short" % term)
        if t.get("hall") and t["hall"] not in hall_ids:
            err("glossary %r: unknown hall %s" % (term, t["hall"]))
        for m in t.get("modules", []):
            if m not in keys:
                err("glossary %r: unknown module %s" % (term, m))
        if not t.get("modules"):
            warn("glossary %r: not linked to any module" % term)


def check_selfcheck(sc, keys):
    if not sc:
        return
    for key in keys:
        if key not in sc:
            warn("%s: no self-check questions" % key)
    for key, items in sc.items():
        if key not in keys:
            err("selfcheck: unknown module %s" % key)
            continue
        if len(items) < 3:
            warn("selfcheck %s: only %d questions" % (key, len(items)))
        for i, item in enumerate(items):
            if not item.get("q") or not item.get("a"):
                err("selfcheck %s[%d]: needs both q and a" % (key, i))
            elif not item["q"].rstrip().endswith(("?", ".", "”")):
                warn("selfcheck %s[%d]: question does not end with a question mark" % (key, i))


def check_templates(tmpl, keys, hall_ids):
    if not tmpl:
        return
    ids = set()
    for t in tmpl.get("templates", []):
        tid = t.get("id", "")
        if tid in ids:
            err("templates: duplicate id %s" % tid)
        ids.add(tid)
        for field in ("id", "title", "kind", "when", "body"):
            if not t.get(field):
                err("template %s: missing %s" % (tid or "?", field))
        if t.get("kind") not in VALID_KINDS:
            err("template %s: kind %r is not one of %s" % (tid, t.get("kind"), sorted(VALID_KINDS)))
        if t.get("hall") and t["hall"] not in hall_ids:
            err("template %s: unknown hall %s" % (tid, t["hall"]))
        for m in t.get("modules", []):
            if m not in keys:
                err("template %s: unknown module %s" % (tid, m))
        # only letters are expected to be fill-in-the-blanks; scripts and
        # procedures are read as-is
        if t.get("kind") == "letter" and t.get("body") and not re.search(r"\[[A-Z0-9][^\]]*\]", t["body"]):
            warn("template %s: a letter with no [PLACEHOLDER] tokens" % tid)
        if not t.get("notes"):
            warn("template %s: no 'before you send it' notes" % tid)


def check_checklists(lists, keys, hall_ids):
    if not lists:
        return
    ids = set()
    for c in lists.get("checklists", []):
        cid = c.get("id", "")
        if cid in ids:
            err("checklists: duplicate id %s" % cid)
        ids.add(cid)
        for field in ("id", "title", "blurb", "items"):
            if not c.get(field):
                err("checklist %s: missing %s" % (cid or "?", field))
        if c.get("hall") and c["hall"] not in hall_ids:
            err("checklist %s: unknown hall %s" % (cid, c["hall"]))
        for m in c.get("modules", []):
            if m not in keys:
                err("checklist %s: unknown module %s" % (cid, m))
        items = c.get("items", [])
        if len(items) < 5:
            warn("checklist %s: only %d items" % (cid, len(items)))
        if len(set(items)) != len(items):
            err("checklist %s: repeats an item" % cid)


def check_reading(reading, hall_ids):
    if not reading:
        return
    for r in reading.get("resources", []):
        title = r.get("title", "?")
        if r.get("kind") not in VALID_RES_KINDS:
            err("reading %r: kind %r is not one of %s" % (title, r.get("kind"), sorted(VALID_RES_KINDS)))
        if r.get("cost") not in VALID_COSTS:
            err("reading %r: cost must be free or paid" % title)
        if r.get("hall") not in hall_ids:
            err("reading %r: unknown hall %s" % (title, r.get("hall")))
        if r.get("url") and not r["url"].startswith("http"):
            err("reading %r: url should be absolute" % title)
        if not r.get("note"):
            warn("reading %r: no note explaining why it is here" % title)


def check_emergency(em, keys):
    if not em:
        return
    if not em.get("universal"):
        err("emergency: no universal instruction")
    ids = set()
    for s in em.get("situations", []):
        sid = s.get("id", "?")
        if sid in ids:
            err("emergency: duplicate situation id %s" % sid)
        ids.add(sid)
        if not s.get("title"):
            err("emergency %s: no title" % sid)
        if not s.get("now"):
            err("emergency %s: no 'what to do now' steps" % sid)
        if not s.get("contacts"):
            err("emergency %s: no contacts" % sid)
        for c in s.get("contacts", []):
            if not c.get("name") or not c.get("detail"):
                err("emergency %s: contact needs a name and a detail" % sid)
        for m in s.get("modules", []):
            if m not in keys:
                err("emergency %s: unknown module %s" % (sid, m))


def main():
    strict = "--strict" in sys.argv

    cur = load("curriculum.json")
    if cur is None:
        print("cannot continue without curriculum.json")
        return 1

    hall_ids = {h["id"] for h in cur["halls"]}
    keys = ["%s/%s" % (h["id"], m["id"]) for h in cur["halls"] for m in h["modules"]]
    if len(keys) != len(set(keys)):
        err("duplicate module keys in curriculum.json")

    check_curriculum(cur, set(keys), hall_ids)
    words = check_content(keys, hall_ids)

    gloss = load("glossary.json", required=False)
    sc = load("selfcheck.json", required=False)
    tmpl = load("templates.json", required=False)
    lists = load("checklists.json", required=False)
    reading = load("reading.json", required=False)
    em = load("emergency.json", required=False)

    check_glossary(gloss, set(keys), hall_ids)
    check_selfcheck(sc or {}, set(keys))
    check_templates(tmpl, set(keys), hall_ids)
    check_checklists(lists, set(keys), hall_ids)
    check_reading(reading, hall_ids)
    check_emergency(em, set(keys))

    minutes = sum(m["minutes"] for h in cur["halls"] for m in h["modules"])
    print("halls       %d" % len(cur["halls"]))
    print("modules     %d" % len(keys))
    print("pathways    %d" % len(cur["pathways"]))
    print("reading     ~%d hours" % round(minutes / 60))
    print("module text %s words" % format(words, ","))
    if gloss:
        print("glossary    %d terms" % len(gloss.get("terms", [])))
    if sc:
        print("self-check  %d questions" % sum(len(v) for v in sc.values()))
    if tmpl:
        print("templates   %d" % len(tmpl.get("templates", [])))
    if lists:
        print("checklists  %d (%d items)" % (
            len(lists.get("checklists", [])),
            sum(len(c["items"]) for c in lists.get("checklists", []))))
    if reading:
        print("reading     %d resources" % len(reading.get("resources", [])))
    if em:
        print("emergency   %d situations" % len(em.get("situations", [])))
    # JavaScript syntax check, when an engine is available. Cheap insurance: a
    # stray character in app.js takes the whole site down, and the browser would
    # otherwise be the only place it surfaced.
    node = shutil.which("node")
    if node:
        js_files = sorted(glob.glob(os.path.join(ROOT, "assets", "js", "*.js")))
        js_files.append(os.path.join(ROOT, "sw.js"))
        checked_js = 0
        for path in js_files:
            if not os.path.exists(path):
                continue
            checked_js += 1
            proc = subprocess.run([node, "--check", path],
                                  capture_output=True, text=True)
            if proc.returncode != 0:
                lines = (proc.stderr or "").strip().splitlines()
                errors.append("%s: JavaScript syntax error — %s" % (
                    os.path.relpath(path, ROOT),
                    lines[0] if lines else "see node --check"))
        print("javascript  %d file(s) parsed" % checked_js)
    else:
        warnings.append("node not found — JavaScript was not syntax checked")

    print()

    for w in warnings:
        print("WARN  %s" % w)
    for e in errors:
        print("ERROR %s" % e)
    print()
    print("%d error(s), %d warning(s)" % (len(errors), len(warnings)))

    if errors:
        return 1
    if strict and warnings:
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
