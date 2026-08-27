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

out = []
out.append("# The curriculum\n")
out.append("_Generated from `data/curriculum.json` by `tools/build_index.py`. Do not edit by hand._\n")
out.append("**%d halls · %d modules · ~%d hours of reading · %d pathways**\n"
           % (len(data["halls"]), len(modules), round(minutes / 60), len(data["pathways"])))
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

path = os.path.join(ROOT, "CURRICULUM.md")
with open(path, "w") as fh:
    fh.write("\n".join(out).rstrip() + "\n")
print("wrote CURRICULUM.md (%d lines)" % len(out))
