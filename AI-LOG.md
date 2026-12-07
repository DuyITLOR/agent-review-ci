# AI-LOG

Which AI tools we used, for which part, and every place where we changed or rejected what they
produced.

Team: 23127178 Lê Nhựt Duy · 23127334 Nguyễn Thành Dâng · 23127344 Trương Thành Đạt · CSC13114 · 23KTPM1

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

Each entry has an owner: the member who checked that part and can explain it. Duy: reviewer, CI,
measurement (#2, #3, #5, #8). Dâng: question, setup, corpus (#1, #6, #9, #11). Đạt: results, cost,
sources (#4, #7, #10, #12).

| # | Owner | What the AI produced | What we did | Who caught it, how |
|---|---|---|---|---|
| 1 | Dâng | Generated patches whose paths were `a/a/src/...` | **Changed**: rewrite the headers in `corpus/build-corpus.mjs` | `npm run verify-corpus`: every patch failed to apply |
| 2 | Duy | First provider version scored an HTTP 200 reply with the body `OK` (not JSON) as "did not block" | **Changed**: providers throw on a non-JSON body or a missing `choices`/`content`; a reply we cannot parse is counted, never silently passed | Reading the raw reply of a test call |
| 3 | Duy | **Wrong diagnosis.** The assistant said a network proxy on our machine blocked GitHub Models, and proposed running the measurement on GitHub Actions instead | **Rejected**: GitHub Models was retired on 2026-07-30 (`SOURCES.md`). Same `OK` with no token at all, the certificate was GitHub's own, and every DNS resolver gave the same answer: no proxy. Running on Actions would have hit the same dead endpoint. Switched to the Gemini API | Duy asked "how do we make it run on this machine?"; the re-test with `curl -v` and no token, then the changelog |
| 4 | Đạt | Workflow on `actions/checkout@v4` / `setup-node@v4` | **Changed** to `@v7` after GitHub's Node 20 deprecation annotation on our own run; checked that the inputs we use still exist | The Actions run annotation |
| 5 | Duy | First research question: one long sentence with three metrics and a parenthesised baseline | **Changed**: Duy found it unreadable; rewritten shorter, with the same change, metrics, units and baseline | Team review |
| 6 | Dâng | Suggested Alibaba's open-code-review as the reviewer | **Rejected** for the main study: a multi-step tool changes more than one thing, and its output would need a converter before scoring. Kept as a possible appendix | Team decision against the brief's "one change" rule |
| 7 | Đạt | Suggested a Gemini key on the main Google account | **Rejected**: every project there shows "Free tier unavailable". Used a second account whose project is on the free tier | AI Studio's API key page |
| 8 | Duy | **Wrong fact about our own contract.** Slide 3 of the first deck said the tests miss rules such as "only staff may see the review queue" and "bad input must return 4xx" | **Changed**: neither rule is in `app/docs/contract/publish.md`, and REPORT says the reviewer is judged only against that contract, so the slide contradicted the study. Replaced with three bugs that are in the corpus and checked by probes: b12 (an `unsure` review no longer counts as pending, so publish is not refused with 409), b18 and b17 | Duy asked what the slide was meant to show; searched the contract for each rule (`grep -n` on `publish.md`) and found neither; re-ran `npm run verify-corpus` for b12, b17, b18 |
| 9 | Dâng | **Script out of step with the slides** (slides 1–4). The per-slide script in TALK.md counted slides from 0, and the text for one slide described a different slide | **Changed**: every heading now gives the page number in `slides.pdf` and the slide title ("Trên slide (trang N/15)"), and each script was re-read against its exported page | Rehearsing with `slides.pdf` open: the words did not match the page on screen |
| 10 | Đạt | **A timing that did not add up** (slides 9–11). TALK.md's running-order table gave a total of 7:50, but the per-slide times in the same file summed to 8:10, over the brief's 8-minute limit for the recording | **Changed**: shortened the scripts and rebalanced the times; the per-slide times now sum to the table's total (7:55, later cut to 7:00) | Adding up the per-slide times by hand instead of trusting the total the assistant wrote |
| 11 | Dâng | **A question with four metrics.** The research question asked for catch rate, false alarms, seconds and USD side by side, while the brief asks for one question that names its metric | **Changed**: one headline metric (share of the missed bugs blocked, %), with false alarms, seconds and USD reported beside it as its price; REPORT §1, README, slide 2 and the slide 2 script now say the same | An independent rubric review we ran with a second assistant session flagged it; we re-read the brief's criterion 1 and agreed |
| 12 | Đạt | **A cost number with no log behind it.** The USD 0.00053 per PR on slide 11 and in REPORT was computed in `report-table.js` and appeared in no file under `results/`; it also counted only `completion_tokens`, although the pricing page bills thinking tokens as output | **Changed**: `summarize.js` now writes the Standard-price cost per run into `results/summary.md` (0.00051–0.00053); REPORT §5 calls the cost a lower bound | Checking every number on slides 9–11 against `results/summary.md`: 0.00053 was not there; the pricing page (`SOURCES.md`) for the thinking-token rule |

## What we checked by hand, not by AI

- Each of the 10 missed bugs is a real bug: its probe passes on the clean app and
  fails on the patched app (`npm run verify-corpus`).
- The stricter contract tests fail on the original starter code (3 red) and pass on the clean app.
- `predictions.md` was written and committed before the official run.
