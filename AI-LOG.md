# AI-LOG

Which AI tools we used, for which part, and every place where we changed or rejected what they
produced.

Team: 23127178 Lê Nhựt Duy · 23127334 Nguyễn Thành Dâng · 23127344 Trương Thành Đạt · CSC13114 · 23KTPM1

*(Each member adds at least one entry of their own before hand-in: marked TODO.)*

## Tools

| Tool | Used for |
|---|---|
| Claude Code (Claude Opus) | Repository scaffold; the clean baseline from the starter; first draft of the corpus and the probes; reviewer, providers, `measure`, `score`, `summarize`; CI workflow; drafts of REPORT, SOURCES, TALK and the slides |
| Gemini 3.5 Flash-Lite (Gemini API) | **The system under test**, not a writing tool: the reviewer that reads each PR diff |

## Prompts that shaped the study

- "Set up the seminar so the reviewer is flexible": led to one `review()` interface with the
  provider chosen by environment (`anthropic` | `openai-compatible`), so a dead provider could be
  replaced by changing `.env`, not code. That paid off when GitHub Models turned out to be retired.
- "Look at how a large monorepo gates its CI": we kept the design lessons (block only on listed
  classes, "if uncertain, do not block", fail open on errors, a warn mode, a diff-size cap) and
  wrote our own code.
- "Is this mostly CI setup?": no. It moved the work from the CI demo to the measurement:
  corpus, scoring, five runs.

## Changed / Rejected

| # | What the AI produced | What we did | Who caught it, how |
|---|---|---|---|
| 1 | Generated patches whose paths were `a/a/src/...` | **Changed**: rewrite the headers in `corpus/build-corpus.mjs` | `npm run verify-corpus`: every patch failed to apply |
| 2 | First provider version scored an HTTP 200 reply with the body `OK` (not JSON) as "did not block" | **Changed**: providers throw on a non-JSON body or a missing `choices`/`content`; a reply we cannot parse is counted, never silently passed | Reading the raw reply of a test call |
| 3 | **Wrong diagnosis.** The assistant said a network proxy on our machine blocked GitHub Models, and proposed running the measurement on GitHub Actions instead | **Rejected**: GitHub Models was retired on 2026-07-30 (`SOURCES.md`). Same `OK` with no token at all, the certificate was GitHub's own, and every DNS resolver gave the same answer: no proxy. Running on Actions would have hit the same dead endpoint. Switched to the Gemini API | Duy asked "how do we make it run on this machine?"; the re-test with `curl -v` and no token, then the changelog |
| 4 | Workflow on `actions/checkout@v4` / `setup-node@v4` | **Changed** to `@v7` after GitHub's Node 20 deprecation annotation on our own run; checked that the inputs we use still exist | The Actions run annotation |
| 5 | First research question: one long sentence with three metrics and a parenthesised baseline | **Changed**: Duy found it unreadable; rewritten shorter, with the same change, metrics, units and baseline | Team review |
| 6 | Suggested Alibaba's open-code-review as the reviewer | **Rejected** for the main study: a multi-step tool changes more than one thing, and its output would need a converter before scoring. Kept as a possible appendix | Team decision against the brief's "one change" rule |
| 7 | Suggested a Gemini key on the main Google account | **Rejected**: every project there shows "Free tier unavailable". Used a second account whose project is on the free tier | AI Studio's API key page |
| 8 | TODO (Lê Nhựt Duy, 23127178): an entry of your own | | |
| 9 | TODO (Nguyễn Thành Dâng, 23127334): an entry of your own | | |
| 10 | TODO (Trương Thành Đạt, 23127344): an entry of your own | | |

## What we checked by hand, not by AI

- Each of the 10 missed bugs is a real contract violation: its probe passes on the clean app and
  fails on the patched app (`npm run verify-corpus`).
- The stricter contract tests fail on the original starter code (3 red) and pass on the clean app.
- `predictions.md` was written and committed before the official run.
