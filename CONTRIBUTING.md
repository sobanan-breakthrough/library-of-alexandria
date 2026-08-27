# Contributing

The most valuable contributions come from people who have lived the thing being taught:
someone who has been evicted knows what the housing module is missing. If that is you,
your correction is worth more than a well-written paragraph from someone who has only
read about it.

You do not need to be a developer. Content is plain Markdown; the structure is one JSON
file. You can edit both in the GitHub web interface.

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
- Run 400–900 words of substance. Long enough to be useful, short enough to be read.
- Signpost free, public, authoritative sources. Books are fine in "Go deeper"; paywalled
  sources should not be load-bearing.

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
     "tags": ["health", "practical"] }
   ```

   `level` must be `Foundation`, `Practical` or `Deep`. `minutes` is an honest reading
   and reflecting estimate.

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
