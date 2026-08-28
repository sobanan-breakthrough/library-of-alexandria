#!/usr/bin/env python3
"""Insert new sections into existing module files, before '## Go deeper'.

Reads a blocks file on stdin or as argv[1]. Format:

    @@@ hall/module-id
    ## New section
    ...markdown...

    @@@ hall/other-module
    ...

Each block is inserted immediately before the module's '## Go deeper'
heading, so the source list always stays last. Re-running with the same
heading replaces that section rather than duplicating it.
"""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONTENT = os.path.join(ROOT, "content")


def sections_of(block):
    """Split a block into (heading, body) pairs on '## ' boundaries."""
    parts = re.split(r"^(## .+)$", block, flags=re.M)
    out = []
    i = 1
    while i < len(parts):
        out.append((parts[i].strip(), parts[i + 1] if i + 1 < len(parts) else ""))
        i += 2
    return out


def main():
    src = open(sys.argv[1]).read() if len(sys.argv) > 1 else sys.stdin.read()
    blocks = re.split(r"^@@@\s+(\S+)\s*$", src, flags=re.M)

    touched, added, replaced = 0, 0, 0
    i = 1
    while i < len(blocks):
        key = blocks[i].strip()
        block = blocks[i + 1] if i + 1 < len(blocks) else ""
        i += 2

        path = os.path.join(CONTENT, key + ".md")
        if not os.path.exists(path):
            print("MISSING %s" % path)
            continue

        text = open(path).read()
        for heading, body in sections_of(block):
            chunk = heading + "\n" + body.rstrip() + "\n\n"
            existing = re.search(
                r"^" + re.escape(heading) + r"\n.*?(?=^## |\Z)",
                text, flags=re.M | re.S)
            if existing:
                text = text[:existing.start()] + chunk + text[existing.end():]
                replaced += 1
            else:
                anchor = text.find("## Go deeper")
                if anchor == -1:
                    text = text.rstrip() + "\n\n" + chunk
                else:
                    text = text[:anchor] + chunk + text[anchor:]
                added += 1
        open(path, "w").write(text)
        touched += 1

    print("touched %d files · %d sections added · %d replaced" % (touched, added, replaced))


if __name__ == "__main__":
    main()
