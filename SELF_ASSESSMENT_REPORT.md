# Self-assessment

**Team:** 23127178 Lê Nhựt Duy · 23127334 Nguyễn Thành Dâng · 23127344 Trương Thành Đạt  
**Repository:** https://github.com/DuyITLOR/agent-review-ci

Criterion 4 is scored on the recording linked in `TALK.md` (https://youtu.be/9IL26jHp9sU, 7:51).
The times below are the real marks in that video. The total here is the number in the zip's file name.

| # | Criterion | Max | Claimed | Evidence |
|---|---|---|---|---|
| 1 | The question and the baseline | 15 | 15 | `REPORT.md` § 1 Question (the change, one headline metric in %, its costs in %, s and USD); § 2 Setup: baseline = `npm run check`, change = the same gate + one reviewer step, "Held fixed" list (incl. `reasoning_effort` unset and the machine, `results/machine.txt`). |
| 2 | The measurement re-runs | 30 | 29 | `README.md` § From a fresh clone (`npm run setup`, `verify-corpus`, `npm run measure -- --replay`); 5 runs in `results/run-1` … `run-5`, raw replies in `results/raw/`; median and min–max in `results/summary.md`; `npm run verify-report` checks the REPORT table against `results/summary.json`; the starter's 3 red contract tests are logged in `results/starter-contract-tests.txt`. Scoring needs a quote and a diff line of at least 6 characters each; the re-score with that rule changed no metric (`results/rescore-strict-match.md`). Every number on the slides is in `results/summary.md` (cost at the Standard price included). Re-checked from a fresh clone on 2026-12-07: every scored metric matched. Not 30: the raw records keep only two usage fields, so the cost cannot be re-checked for thinking tokens (`REPORT.md` § 5). |
| 3 | Findings and recommendation | 20 | 18 | `REPORT.md` § 3 Results (10/20 → 17/20, 0/10 false alarms), cost (+3.7 s, 1242/62 tokens, 0 USD billed, 0.00053 USD at Standard), § 4 Recommendation incl. when not to use it, § 5 Limits (prompt written knowing the corpus, so 7/10 is an upper bound; one call, not an agent; one model; cost a lower bound if thinking tokens are not in `completion_tokens`). § 3 explains each miss against both the contract and the prompt's classes. |
| 4 | The talk | 15 | 13 | https://youtu.be/9IL26jHp9sU (7:51, all three speak): 0:27 the question (slide 2, Dâng) · 4:56 the measurement running, replay in a terminal (slide 8, Duy) · 5:43 headline 7/10, 5:54 the table with spread (slides 9–10, Đạt) · 6:38 the reviewer as a CI job on a real PR (slide 12, Duy) · 7:03 recommendation (slide 13). Not 15: Dâng's part was recorded in a PDF viewer that crops the right edge of slides 1–4, and the talk is played at 1.5×. |
| 5 | Sources and facts | 10 | 10 | `SOURCES.md` (9 official sources, each with the date read; all re-checked 2026-12-07) and `REPORT.md` § 6, which repeats the key facts with links and dates. |
| 6 | AI-LOG.md | 10 | 10 | `AI-LOG.md` § Changed / Rejected: 12 entries, 4 per member (owner column), including a wrong diagnosis (#3, "a proxy blocks GitHub Models"; it was retired) and a wrong fact about our own contract on a slide (#8), each with how it was caught. |
| | **Total** | 100 | **95** | |

## What we did not manage

- **No generic-prompt comparison.** Our prompt lists the 7 classes the corpus draws from; we did
  not measure how much a generic "review this PR" prompt catches, so 7/10 is an upper bound.
- **No agent with tools.** The reviewer is one model call on the diff and the contract; we did
  not try a reviewer that opens files or runs the tests (it might catch b02, b14, b16).
- **One app, one model.** No second model, no real-world PRs; a larger corpus from real history
  would make the numbers stronger.
- **No spread in the catch rate.** All 5 runs gave the same 7/10, so we cannot say how far a
  live run with a new model version may move.
- **Usage not recorded in full.** The raw replies keep `prompt_tokens` and `completion_tokens`
  only, so the cost at the Standard price is a lower bound if thinking tokens are billed apart.
