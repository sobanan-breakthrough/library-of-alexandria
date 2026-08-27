#!/usr/bin/env python3
"""Validate the Library of Alexandria curriculum against the content tree.

Checks that every module in data/curriculum.json has a content file, that every
content file is referenced, that internal #/module links resolve, and that
required sections are present. Run before opening a pull request:

    python3 tools/validate.py
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REQUIRED_HEADINGS = ["Why this matters", "Core knowledge", "Practices", "Go deeper"]
VALID_LEVELS = {"Foundation", "Practical", "Deep"}

errors, warnings = [], []


def main():
    with open(os.path.join(ROOT, "data", "curriculum.json")) as fh:
        data = json.load(fh)

    keys = []
    for hall in data["halls"]:
        for field in ("id", "title", "glyph", "tagline", "description", "modules"):
            if not hall.get(field):
                errors.append("hall %s missing %s" % (hall.get("id", "?"), field))
        for mod in hall["modules"]:
            key = "%s/%s" % (hall["id"], mod["id"])
            keys.append(key)
            if mod.get("level") not in VALID_LEVELS:
                errors.append("%s: level %r not in %s" % (key, mod.get("level"), sorted(VALID_LEVELS)))
            if not isinstance(mod.get("minutes"), int) or mod["minutes"] <= 0:
                errors.append("%s: minutes must be a positive integer" % key)
            if not mod.get("summary"):
                errors.append("%s: missing summary" % key)
            elif len(mod["summary"]) > 120:
                warnings.append("%s: summary is %d chars (aim for under 120)" % (key, len(mod["summary"])))
            if not mod.get("tags"):
                warnings.append("%s: no tags" % key)

    if len(keys) != len(set(keys)):
        errors.append("duplicate module keys in curriculum.json")

    # content files present and referenced
    on_disk = set()
    content_root = os.path.join(ROOT, "content")
    for dirpath, _dirnames, filenames in os.walk(content_root):
        for name in filenames:
            if name.endswith(".md"):
                rel = os.path.relpath(os.path.join(dirpath, name), content_root)
                on_disk.add(rel[:-3])

    for key in keys:
        if key not in on_disk:
            errors.append("%s: no content file at content/%s.md" % (key, key))
    for orphan in sorted(on_disk - set(keys)):
        warnings.append("content/%s.md is not listed in curriculum.json" % orphan)

    # pathways
    for pathway in data["pathways"]:
        if not pathway.get("steps"):
            errors.append("pathway %s has no steps" % pathway.get("id"))
        for step in pathway.get("steps", []):
            if step not in keys:
                errors.append("pathway %s references unknown module %s" % (pathway["id"], step))

    # per-file checks
    link_re = re.compile(r"\]\(#/module/([a-z0-9-]+/[a-z0-9-]+)\)")
    for key in sorted(set(keys) & on_disk):
        path = os.path.join(content_root, key + ".md")
        with open(path) as fh:
            text = fh.read()
        headings = re.findall(r"^##\s+(.+)$", text, re.M)
        for required in REQUIRED_HEADINGS:
            if required not in headings:
                warnings.append("%s: missing '## %s' section" % (key, required))
        if not text.lstrip().startswith(">"):
            warnings.append("%s: should open with a one-line '>' hook" % key)
        if re.search(r"^#\s+", text, re.M):
            warnings.append("%s: uses an H1; the title comes from curriculum.json" % key)
        words = len(text.split())
        if words < 250:
            warnings.append("%s: only %d words — likely a stub" % (key, words))
        for target in link_re.findall(text):
            if target not in keys:
                errors.append("%s: internal link to unknown module %s" % (key, target))
        for fence in re.findall(r"^:::\s*([a-z-]*)", text, re.M):
            if fence and fence not in ("note", "safety"):
                warnings.append("%s: unknown callout type ':::%s'" % (key, fence))

    total_minutes = sum(m["minutes"] for h in data["halls"] for m in h["modules"])
    print("halls    %d" % len(data["halls"]))
    print("modules  %d" % len(keys))
    print("pathways %d" % len(data["pathways"]))
    print("reading  ~%d hours" % round(total_minutes / 60))
    print("words    %d" % sum(
        len(open(os.path.join(content_root, k + ".md")).read().split())
        for k in sorted(set(keys) & on_disk)))
    print()

    for w in warnings:
        print("WARN  %s" % w)
    for e in errors:
        print("ERROR %s" % e)
    print()
    print("%d error(s), %d warning(s)" % (len(errors), len(warnings)))
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
