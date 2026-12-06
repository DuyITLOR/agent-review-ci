# Slides

The talk deck, built with [Slidev](https://sli.dev/). The exported PDF is `../slides.pdf`.

```bash
cd slides
npm install
npm run dev       # present at http://localhost:3030 (press P for presenter mode with notes)
npm run export    # write ../slides.pdf (needs Playwright's Chromium,
                  # or add --executable-path "<path to Chrome>")
```

- Content: `slides.md`. Speaker notes are the `<!-- -->` comment at the end of each slide and
  match `../TALK.md`.
- Theme: the Beamer-style "Frankfurt" layout (section bar with page dots, title band, three-part
  footer): `global-top.vue`, `components/`, `layouts/`, `styles/`. It is reused from our own earlier
  course deck, `KhoaNguyen-HCMUS/significance-tests-for-neural-networks` (`docs/final/slide/stonn`).
- `public/img/pr4-review.png`: screenshot of the agent's inline comment on PR #4.
