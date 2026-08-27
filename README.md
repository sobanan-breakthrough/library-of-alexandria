# Library of Alexandria

**Everything a person needs to thrive, in one open library.**

A free, open-source learning platform gathering the practical knowledge of being a
capable human being — sleep, money, conflict, rights, evidence, repair, care,
meaning — into a single curriculum that anyone can read, fork, translate or teach from.

**12 halls · 63 modules · ~55 hours of reading · 8 pathways · ~41,000 words**

- 📖 **[Browse the whole curriculum](CURRICULUM.md)**
- 🌐 **Live site:** enable GitHub Pages on this repo (Settings → Pages → Deploy from a branch → `main` / root)
- 🤝 **[Contributing](CONTRIBUTING.md)** — corrections, translations and new modules welcome

---

## Why this exists

A person can leave school able to factorise a quadratic and unable to read a tenancy
agreement. The knowledge that most determines whether a life goes well — how to sleep,
how debt works, how to argue without wrecking a friendship, how to tell a good study
from a bad one, what to do in the first five minutes of a cardiac arrest, how to sit
with grief — is treated as something you pick up by luck, from a family that happened
to know it.

That is a distribution problem, not a difficulty problem. This library is an attempt
to fix the distribution.

## The twelve halls

| | Hall | What it holds |
| --- | --- | --- |
| 01 | **Body** | Sleep, food, movement, navigating healthcare, first aid |
| 02 | **Mind** | Learning, clear thinking, attention, emotion, mental health |
| 03 | **Money** | Cashflow, debt, tax, investing, scams and consumer rights |
| 04 | **Work** | Finding work, portfolios, interviews, rights, negotiation, self-employment |
| 05 | **People** | Listening, conflict and repair, friendship, love, boundaries, family |
| 06 | **Home** | Cooking, renting, repairs, admin, clothes and kit |
| 07 | **Civic** | Law and rights, how power works, media literacy, privacy, organising |
| 08 | **Systems** | Statistics, computing, AI literacy, evidence, systems thinking |
| 09 | **Craft** | Making things, writing, speaking, creative practice, tools |
| 10 | **Meaning** | Purpose, ethics, mortality, grief, rest and play |
| 11 | **Earth** | Supply chains, climate, growing food, weather, wilderness |
| 12 | **Passages** | Adulthood, moving out, first job, parenthood, caring, the end |

## Pathways

A hall is a subject. A pathway is a situation, ordered for triage rather than tidiness:

Leaving home · First real job · Getting out of a money hole · Rebuilding after a hard
year · Learn anything faster · A citizen who can't be fooled · Looking after another
human · Capable hands

## Principles

- **Assume nothing.** No prior study, no jargon, no gatekeeping.
- **Plain language.** If a sentence needs re-reading, that's our fault.
- **Practice over theory.** Every module ends with something you can do this week.
- **Show the source.** Claims are signposted to free, public, authoritative material.
- **Name the limits.** Where a decision needs a doctor, lawyer or adviser, we say so
  and point to them.
- **No dark patterns.** No accounts, no adverts, no tracking, no upsell, no streak
  guilt. Progress lives in your browser's `localStorage` and nowhere else.
- **Forkable by design.** Content is plain Markdown; structure is one JSON file.

## What this is not

Not professional advice, and not a substitute for a doctor, lawyer, debt adviser or
crisis line. Law, benefits and health guidance vary by country and change over time;
jurisdiction-specific material is marked. **In an emergency, use the emergency services
where you live.**

## Run it locally

No build step, no dependencies, no package manager. It is HTML, CSS, vanilla JS,
JSON and Markdown.

```bash
git clone https://github.com/YOUR-USER/library-of-alexandria.git
cd library-of-alexandria
python3 -m http.server 8000
```

Then open <http://localhost:8000>. (A server is needed because the page `fetch`es the
curriculum and content files; opening `index.html` directly from disk is blocked by
browsers.)

## Repository layout

```
index.html               the whole application shell
assets/css/styles.css    one stylesheet, theme-aware, no framework
assets/js/markdown.js    ~180-line escape-first Markdown renderer
assets/js/app.js         hash router, search, progress, module reader
data/curriculum.json     the single source of structure: halls, modules, pathways
content/<hall>/<mod>.md  one Markdown file per module
tools/validate.py        structural + editorial checks (run before a PR)
tools/build_index.py     regenerates CURRICULUM.md
CURRICULUM.md            generated human-readable index
```

## How the platform works

- **`data/curriculum.json` is the spine.** Halls, modules, levels, reading times, tags
  and pathways all live there. Add an entry, add a Markdown file, and the site picks it
  up — no code changes.
- **Client-side routing** over hashes: `#/hall/body`, `#/module/body/sleep`,
  `#/path/leaving-home`, `#/progress`, `#/about`, `#/tag/health`.
- **Markdown is rendered in the browser** by `assets/js/markdown.js`, which escapes
  input before parsing, so content files can never inject HTML or script.
- **Search** ranks titles, summaries, tags and hall names, plus the body text of any
  module you have already opened.
- **Progress** is a `localStorage` map of completed module keys. Nothing is sent
  anywhere; there is no server, no account and no analytics.
- **Callouts** use `::: note` / `::: safety` fenced blocks for the "get help here" boxes.

## Validate before you commit

```bash
python3 tools/validate.py && python3 tools/build_index.py
```

`validate.py` checks that every module has a content file, every content file is
listed, internal links resolve, levels and reading times are sane, required sections
exist and nothing is a stub. CI runs the same check on every pull request.

## Translating

The structure is deliberately separable from the prose. To produce a localised edition:

1. Fork the repo.
2. Copy `content/` and translate the Markdown; keep filenames identical.
3. Translate the `title`, `summary`, `tagline` and `description` strings in
   `data/curriculum.json`.
4. Replace the jurisdiction-specific sections and signposted services with local
   equivalents — this matters most in Money, Work, Home, Civic and Passages.
5. Open a pull request, or publish your own edition. Both are welcome.

## Licence

- **Content** (`content/`, `CURRICULUM.md`, curriculum text): [CC BY-SA 4.0](LICENSE-CONTENT)
  — copy it, adapt it, teach from it, print and sell an edition; keep it open and credit it.
- **Code** (`index.html`, `assets/`, `tools/`): [MIT](LICENSE) — do what you like.

Third-party works linked in "Go deeper" sections remain the property of their authors;
they are references, not reproductions.
