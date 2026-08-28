# Contributing

The most valuable contributions come from people who have lived the thing being taught:
someone who has been evicted knows what the housing module is missing. If that is you,
your correction is worth more than a well-written paragraph from someone who has only
read about it.

You do not need to be a developer. Content is plain Markdown; the structure is one JSON
file. You can edit both in the GitHub web interface.

## The reference layers

Contributions to these are as valuable as new modules, and often more so:

- **`data/glossary.json`** — a term, a plain-language definition of 15–40 words, its
  hall, and the modules that use it. If a word in a module could stop a reader, it
  belongs here.
- **`data/selfcheck.json`** — five questions per module, phrased so the answer must be
  retrieved rather than recognised. Answers of one or two sentences.
- **`data/templates.json`** — letters, scripts and forms. Placeholders in
  `[SQUARE CAPITALS]`. Every template needs `notes`: what to check before sending.
- **`data/checklists.json`** — actionable items only, in the order someone would do
  them. No item should require money the reader may not have.
- **`data/reading.json`** — free sources first, and an honest `note`, including where a
  popular book overstates its evidence.
- **`data/emergency.json`** — the highest-stakes file in the repository. A wrong or
  defunct number here is dangerous. Verify before you submit, and cite where you checked.

## What we especially want

1. **Corrections.** Anything factually wrong, out of date, or true in one country and
   presented as universal.
2. **Missing signposts.** A free service, helpline, or authoritative source we should
   link to.
3. **Localisations.** Money, Work, Home, Civic and Passages are the most
   jurisdiction-bound halls. Editions for other countries are welcome as forks or as
   country-suffixed files.
4. **Translations.** See the README's translation section.
5. **Plainer language.** If a paragraph made you read it twice, rewrite it.
6. **New modules** for a real gap. Open an issue first so we can agree the scope.

## What we will decline

- Personal essays, memoir, or opinion pieces.
- Content selling a product, programme, coach or ideology.
- Health, legal or financial claims without an authoritative free source.
- Modules that require paid resources to act on.
- Unsourced confident advice on contested science.
- Anything that assumes a reader has money, family support, or a stable home.

## The module contract

Every module must:

- Open with a single `>` line — the hook, one sentence, no heading.
- Contain `## Why this matters`, `## Core knowledge`, `## Practices` and `## Go deeper`.
  `## Common traps` and `## Signals you have it` are strongly encouraged.
- Use `##` and `###` only. **No `#` heading** — the title comes from `curriculum.json`.
- Give at least one thing the reader can do this week, in the imperative.
- Mark jurisdiction-specific material with a `::: note Jurisdiction` callout and a year.
- Use a `::: safety` callout wherever a reader could be in danger, with a named service
  and a number where one exists.
- Link related modules as `[Title](#/module/hall/module-id)`.
- Run at least 400 words, and typically 900–1,400 once the sections below are present.
- Signpost free, public, authoritative sources. Books are fine in "Go deeper"; paywalled
  sources should not be load-bearing.

### The optional sections, and when to use them

Most modules carry two or three of these. Do not add all of them mechanically — add the
ones that make this particular subject usable.

| Section | Use it when | Must contain |
| --- | --- | --- |
| `## Worked example` | A process is easier shown than described | A named situation, in steps, with the wrong version alongside where useful |
| `## Numbers worth knowing` | Real figures change decisions | A `::: numbers` callout, each figure labelled and honestly hedged |
| `## Say it like this` | The reader will freeze on the wording | A `::: script` callout with verbatim sentences, not paraphrase |
| A table | Options or categories need comparing | A header row, and a column that tells the reader what to do |
| A closing checklist | The module implies actions | `- [ ]` task items; these persist in the reader's browser |
| `::: details` | Step-by-step instructions would interrupt the flow | A summary line naming the job and the time it takes |

### Callout types

`::: note` · `::: safety` · `::: example` · `::: script` · `::: numbers` ·
`::: jurisdiction` · `::: details`

Each opens with `::: type Optional heading` and closes with a bare `:::`. The validator
rejects unknown types and unbalanced blocks.

### Adding to an existing module

Use `tools/merge_sections.py` rather than editing by hand, so new sections land in the
right place and `## Go deeper` stays last:

```bash
python3 tools/merge_sections.py my-new-sections.txt
```

The blocks file is `@@@ hall/module-id` followed by Markdown, repeated. Re-running with
the same heading replaces that section instead of duplicating it.

Use [`.github/MODULE_TEMPLATE.md`](.github/MODULE_TEMPLATE.md) as your starting point.

## House style

- **British English**, plain register, second person ("you").
- **Short sentences. Active voice.** Say who acts.
- **No hedging stacks** ("it may possibly be the case that"). State it, then mark
  genuine uncertainty precisely.
- **Numbers with denominators.** "3 in 1,000", not "a small percentage".
- **No moralising and no shame.** Name a trap without implying the reader is stupid for
  having fallen into it.
- **Never imply resources the reader may not have.** No "ask your accountant", no "your
  parents can help".
- **Attribute contested claims** rather than flattening them. If a popular book
  overstates the evidence, say so.

## Adding a module, step by step

1. Add an entry to the relevant hall's `modules` array in `data/curriculum.json`:

   ```json
   { "id": "your-module-id", "title": "Your Module", "level": "Foundation",
     "minutes": 45, "summary": "One line, under 120 characters.",
     "tags": ["health", "practical"],
     "oneThing": "The single highest-leverage action, as an imperative.",
     "prereqs": [], "related": ["hall/other-module"],
     "aliases": "words people actually type when they need this" }
   ```

   `level` must be `Foundation`, `Practical` or `Deep`. `minutes` is reading at about
   200 words a minute plus doing one practice. `oneThing` appears at the top of the
   module before any reading. `aliases` is what makes search work — include the informal
   and desperate words ("skint", "sacked", "hacked", "bailiffs", "mould"), not synonyms
   of the title.

2. Create `content/<hall-id>/<your-module-id>.md` from the template.

3. Validate and regenerate the index:

   ```bash
   python3 tools/validate.py && python3 tools/build_index.py
   ```

4. Check it in the browser:

   ```bash
   python3 -m http.server 8000
   ```

5. Open a pull request describing what changed and why, and — for factual claims — where
   the evidence came from.

## Review standard

A reviewer will ask:

- Is it true, and current, and sourced?
- Does it work for a reader with no money, no family support and no prior study?
- Could someone act on it this week?
- Does it name where professional help is required?
- Would someone who has lived this recognise it as honest?

## Reporting something harmful

If a module could lead someone into danger — wrong emergency guidance, a defunct
helpline, unsafe advice — open an issue titled `SAFETY:` and it will be treated as
urgent. Do not wait to write a perfect patch.
