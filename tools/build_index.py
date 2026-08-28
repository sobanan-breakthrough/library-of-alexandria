#!/usr/bin/env python3
"""Generate CURRICULUM.md from data/curriculum.json so the repo index never drifts.

    python3 tools/build_index.py
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

with open(os.path.join(ROOT, "data", "curriculum.json")) as fh:
    data = json.load(fh)

modules = [(h, m) for h in data["halls"] for m in h["modules"]]
minutes = sum(m["minutes"] for _h, m in modules)

def read(name):
    path = os.path.join(ROOT, "data", name)
    if not os.path.exists(path):
        return None
    with open(path) as fh:
        return json.load(fh)


gloss = read("glossary.json") or {"terms": []}
selfcheck = read("selfcheck.json") or {}
templates = (read("templates.json") or {}).get("templates", [])
checklists = (read("checklists.json") or {}).get("checklists", [])
reading = (read("reading.json") or {}).get("resources", [])
emergency = read("emergency.json") or {"situations": []}
questions = sum(len(v) for v in selfcheck.values())

out = []
out.append("# The curriculum\n")
out.append("_Generated from the files in `data/` by `tools/build_index.py`. Do not edit by hand._\n")
out.append("**%d halls · %d modules · ~%d hours of reading · %d pathways**\n"
           % (len(data["halls"]), len(modules), round(minutes / 60), len(data["pathways"])))
out.append("Plus **%d glossary terms**, **%d self-check questions**, **%d checklists** (%d items), "
           "**%d templates**, **%d catalogued sources** and an **emergency directory** of %d situations.\n"
           % (len(gloss["terms"]), questions, len(checklists),
              sum(len(c["items"]) for c in checklists), len(templates),
              len(reading), len(emergency["situations"])))
out.append("Levels: **Foundation** — assume nothing · **Practical** — do it today · "
           "**Deep** — the model underneath.\n")

out.append("## Pathways\n")
out.append("A hall is a subject. A pathway is a situation.\n")
for p in data["pathways"]:
    out.append("### %s\n" % p["title"])
    out.append("%s\n" % p["blurb"])
    for i, step in enumerate(p["steps"], 1):
        hall_id, mod_id = step.split("/")
        hall = next(h for h in data["halls"] if h["id"] == hall_id)
        mod = next(m for m in hall["modules"] if m["id"] == mod_id)
        out.append("%d. [%s](content/%s.md) — *%s*" % (i, mod["title"], step, hall["title"]))
    out.append("")

out.append("## Halls\n")
for hall in data["halls"]:
    hall_minutes = sum(m["minutes"] for m in hall["modules"])
    out.append("### %s · %s\n" % (hall["glyph"], hall["title"]))
    out.append("> %s\n" % hall["tagline"])
    out.append("%s\n" % hall["description"])
    out.append("| Module | Level | Time | What it covers |")
    out.append("| --- | --- | --- | --- |")
    for m in hall["modules"]:
        out.append("| [%s](content/%s/%s.md) | %s | %d min | %s |"
                   % (m["title"], hall["id"], m["id"], m["level"], m["minutes"], m["summary"]))
    out.append("")
    out.append("_%d modules · ~%d minutes_\n" % (len(hall["modules"]), hall_minutes))

out.append("## Reference layers\n")

if checklists:
    out.append("### Checklists\n")
    out.append("| Checklist | Items | What it is for |")
    out.append("| --- | --- | --- |")
    for c in checklists:
        out.append("| %s | %d | %s |" % (c["title"], len(c["items"]), c["blurb"]))
    out.append("")

if templates:
    out.append("### Templates and scripts\n")
    out.append("| Template | Kind | When to use it |")
    out.append("| --- | --- | --- |")
    for t in templates:
        out.append("| %s | %s | %s |" % (t["title"], t["kind"], t["when"]))
    out.append("")

if emergency["situations"]:
    out.append("### Emergency directory\n")
    for s_ in emergency["situations"]:
        out.append("- **%s** — %d immediate steps, %d contacts"
                   % (s_["title"], len(s_["now"]), len(s_["contacts"])))
    out.append("")

if gloss["terms"]:
    out.append("### Glossary\n")
    out.append("%d terms, each linked to the modules that use it. The full text lives in "
               "`data/glossary.json`; the site renders it with an A-Z index at `#/glossary`.\n"
               % len(gloss["terms"]))
    by_hall = {}
    for t in gloss["terms"]:
        by_hall.setdefault(t.get("hall", "other"), []).append(t["term"])
    for hall in data["halls"]:
        terms = by_hall.get(hall["id"], [])
        if terms:
            out.append("**%s** — %s\n" % (hall["title"], ", ".join(sorted(terms))))

path = os.path.join(ROOT, "CURRICULUM.md")
with open(path, "w") as fh:
    fh.write("\n".join(out).rstrip() + "\n")
print("wrote CURRICULUM.md (%d lines)" % len(out))
