# Ziyan Huang’s homepage

[English](https://ziyan-huang.github.io/en/) · [中文](https://ziyan-huang.github.io/zh/)

GitHub Pages serves static HTML. Python 3.10 or later builds the site using only
the standard library. The workflow tests the generated files before deploying
`_site/` from a push to `main`.

## Preview and check

```sh
python3 preview.py --port 8000
```

Open [the local preview](http://127.0.0.1:8000/). The preview supports clean
URLs such as `/zh/publications`. Rebuild in another terminal after edits.

```sh
python3 build.py
python3 check.py
```

Check both languages on a narrow screen and at desktop width before pushing.
Test the language links from the middle of an article and confirm the same
paragraph or figure remains in view.

## Editing content

- Edit the profile in `templates/home.en.html` and `templates/home.zh.html`.
  Keep the description and structured data in `build.py` aligned.
- Edit shared navigation and footers in `templates/page.html`, the visual
  system in `main.css` and language preferences in `language.js`.
- Keep both languages together in `content/publications.json`,
  `content/talks.json` and `content/writing.json`. The first two writing
  entries appear on the homepage. Set `hidden` to `true` inside a paper’s
  `featured` object to temporarily hide its homepage card and keep the paper listed.
- Articles in `content/essays/` use parallel HTML fragments. Keep section IDs,
  figure order, citation markers and reference links aligned. Register new
  local pages in `build.py`. External writing uses its existing URL.
- The Sage-Med-Harness article lives in `sage-med-harness/`. Its bilingual
  data and static article template feed `sage.py`. The browser renders the
  interactive figures. Keep article-specific CSS separate.
- The medical breakthroughs guide lives in `content/guide/`. The Chinese
  original in `data.json` owns the IDs, scores, ranks, source keys and links.
  Edit translations by record ID in `records.en.json`. Keep `prizes.en.json`
  in the same order as the awards table, with the same source URLs. English
  terms and scoring notes live in `labels.en.json` and `methods.en.md`.
  The two `view.*.html` files share `script.js` and `reader.css`.
  `guide.py` builds the bilingual search index and a static reading view of
  the top 100. When releasing a new edition, update the counts in both views
  and the reference totals in `check.py` together.

The build produces language-specific feeds, the original feed with stable item
IDs, a sitemap and original permalinks. Explicit language links work without
JavaScript. When available, browser storage remembers the selected language and
keeps reading position on a switch. Avoid editing generated files in `_site/`.
