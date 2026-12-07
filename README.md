# agent-review-ci

SEMINAR F3 · CSC13114 Advanced Web Application Development · 23KTPM1 · HK1 2026–2027

## Team

| Student ID | Name | GitHub | Talk part |
| --- | --- | --- | --- |
| 23127178 | Lê Nhựt Duy | [DuyITLOR](https://github.com/DuyITLOR) | slides 5–8, 12–15 (how it is built, scoring, both demos, recommendation) |
| 23127334 | Nguyễn Thành Dâng | [ThanhDang-Vn](https://github.com/ThanhDang-Vn) | slides 1–4 (cover, question, why ask, setup) |
| 23127344 | Trương Thành Đạt | [trwng-thdat](https://github.com/trwng-thdat) | slides 9–11 (headline, numbers, cost) |

**Question.** When an LLM reviewer is added to a CI gate that already runs lint, unit and
contract tests, how many seeded contract-breaking bugs that the tests miss does it block (%),
how many clean PRs does it wrongly block (%), and what does it add per PR in time (s) and
cost (USD)?

- **Baseline:** the gate is `npm run check` in `app/` (lint, format, unit, contract tests).
- **Change:** the same gate plus one LLM review step (`reviewer/`), with one fixed model and prompt.

The study itself is in [REPORT.md](REPORT.md).

## From a fresh clone to the numbers

You need Node 22.13+ and Git.

```bash
git clone https://github.com/DuyITLOR/agent-review-ci.git
cd agent-review-ci
npm run setup                 # npm ci inside app/
npm run verify-corpus         # ≈1 min: clean app green; each patch applies; tests catch what the manifest says;
                              # every bug the tests miss is shown real by its probe
npm run measure -- --replay   # recompute every number from the recorded replies: no key, no cost
```

`--replay` re-runs the test gate on every patch and re-scores the model replies stored in
`results/raw/`. It takes about 6 minutes (150 gate runs, about 2.3 s each) and prints one line
per PR as it goes; it is not stuck. It writes to `results/replay/`; compare `results/replay/summary.md` with
`results/summary.md`.

### Live run (calls a model)

```bash
cp .env.example .env          # git-ignored; npm scripts read it
# fill REVIEWER_API_KEY (Gemini key from https://aistudio.google.com/apikey)
npm run list-models           # copy the exact model id into REVIEWER_MODEL
npm run measure               # 5 runs; options: --runs N, --only b01,c01
```

The official run used `gemini-3.5-flash-lite` on the Gemini API free tier through its
OpenAI-compatible endpoint (`.env.example`). Any OpenAI-compatible server works (OpenRouter,
OpenAI, a local Ollama), and so does `REVIEWER_PROVIDER=anthropic` with `ANTHROPIC_API_KEY`.
GitHub Models was retired on 2026-07-30 and no longer works (`SOURCES.md`).
`MAX_USD` (default 2) stops a paid run once it has spent more.

### Check the report

```bash
npm run verify-report         # REPORT.md's results table must equal one generated from results/summary.json
npm run resummarize           # rebuild results/summary.* from the per-PR records, no model call
```

## Layout

| Path | What it is |
|---|---|
| `app/` | The system under review: the clean version of the course starter (see *Source*) |
| `corpus/` | Fake pull requests (`build-corpus.mjs` → `*.patch`, `manifest.json`) and `probes.mjs` |
| `reviewer/` | The LLM reviewer: `prompt.md`, `index.js`, one file per provider |
| `scripts/measure.js` | The measurement: gate + reviewer on every patch, every run |
| `scripts/score.js` | How a reply is scored: *caught* = blocks and quotes a changed line |
| `scripts/summarize.js` | Median and spread across runs |
| `scripts/ci-review.js` | The reviewer as a CI step on a real PR (`.github/workflows/ci.yml`) |
| `results/` | Raw output of every reported run; `results/raw/` holds the model replies |

## The corpus

30 fake pull requests against `app/`: 20 seeded bugs (10 the tests catch, 10 they miss) and 10
clean changes. They are declared as small edits in `corpus/build-corpus.mjs`, which writes the
`.patch` files and `manifest.json`. For every bug the tests miss, `corpus/probes.mjs` holds a
check that passes on the clean app and fails on the patched one: the evidence that it is a real
bug.

To add or change one: edit `corpus/build-corpus.mjs` (and `corpus/probes.mjs` for a bug the
tests miss), then

```bash
node corpus/build-corpus.mjs && npm run verify-corpus   # every line must say ok / real bug
```

## The CI gate on real PRs

`.github/workflows/ci.yml` runs two jobs on every pull request:

- `gates`: `npm ci` + `npm run check` in `app/` (lint, format, unit and contract tests). This is
  the baseline and the required check on `main`.
- `agent-review`: `scripts/ci-review.js` sends the PR diff and `app/docs/contract/*.md` to the
  same reviewer the measurement scores (`reviewer/index.js`, `reviewer/prompt.md`), posts a PR
  review with one comment on each line it quotes, and fails the job when it blocks.

### Set up the agent review on your fork

1. **Get a key.** Create a Gemini API key at <https://aistudio.google.com/apikey> (free tier;
   usage and limits per project at <https://aistudio.google.com/usage>).
2. **Add the secret and the variables** in *Settings → Secrets and variables → Actions*, or with
   the GitHub CLI:

   ```bash
   gh secret set REVIEWER_API_KEY                       # paste the key when asked
   gh variable set REVIEWER_PROVIDER --body openai-compatible
   gh variable set REVIEWER_BASE_URL --body https://generativelanguage.googleapis.com/v1beta/openai
   gh variable set REVIEWER_MODEL    --body gemini-3.5-flash-lite
   gh variable set REVIEWER_MODE     --body warn       # optional: comment only, never fail
   ```

   | Name | Kind | Value we used |
   |---|---|---|
   | `REVIEWER_API_KEY` | secret | the Gemini key |
   | `REVIEWER_PROVIDER` | variable | `openai-compatible` (or `anthropic` with secret `ANTHROPIC_API_KEY`) |
   | `REVIEWER_BASE_URL` | variable | `https://generativelanguage.googleapis.com/v1beta/openai` |
   | `REVIEWER_MODEL` | variable | `gemini-3.5-flash-lite` (exact ids: `npm run list-models`) |
   | `REVIEWER_MODE` | variable | unset = blocks; `warn` = comments without failing |

3. **Protect `main`** (optional): *Settings → Branches* → require a pull request and the `gates`
   check. Add `agent-review` as required too if its verdict should block merges.
4. **Check it works:** open a PR that changes `app/`. The `agent-review` job posts a review that
   starts with "🤖 Agent review"; a blocking finding appears as a comment on the quoted line, as on
   [PR #4](https://github.com/DuyITLOR/agent-review-ci/pull/4).

**Fail-open.** With no reviewer configured, an API error (for example a rate limit, HTTP 429,
after 4 retries) or a reply that is not valid JSON, the job passes and says why in its comment.
The test job stays the deterministic gate.

**Demo PRs.** PRs #1, #3, #4 and the `demo/<id>` PRs (one per corpus patch) exist to show the
two jobs. They are never merged: merging would put a seeded bug into the clean app.

## Source

`app/` is built from [fithcmus/awad-quality-gate-starter](https://github.com/fithcmus/awad-quality-gate-starter)
(commit `fedc13d`, the CSC13114 session 7 starter). Its README is kept as
`app/STARTER_README.md`. We made it the clean baseline: fixed the lint error, made the
contract tests strict, and fixed the two places where `publish` broke its contract.
