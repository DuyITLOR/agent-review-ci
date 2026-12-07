https://github.com/DuyITLOR/agent-review-ci

# Does an LLM reviewer in CI catch the bugs our tests miss?

**AWAD 23KTPM1 · F3 · December 2026**  
**Team:** 23127178 Lê Nhựt Duy · 23127334 Nguyễn Thành Dâng · 23127344 Trương Thành Đạt

## 1. Question

> **Is an LLM reviewer worth adding to a CI gate that already runs lint, unit and contract tests?
> On 30 seeded PRs we measure the bugs the tests miss that it blocks (%), the clean PRs it wrongly
> blocks (%), and the time (s) and cost (USD) it adds per PR. Baseline: the same gate without the
> reviewer.**

Tests only check what someone wrote a test for. The question is whether a model that reads the
diff against the written contract fills that gap, and at what price in false alarms, time and money.

## 2. Setup

| | |
|---|---|
| **System under review** | A slice of the course's session 7 starter (`app/`), made clean: code meets `docs/contract/publish.md`, contract tests are strict (9/9 green; 3 red on the original starter) |
| **Corpus** | 30 fake PRs as patches (`corpus/`): 10 bugs the tests catch, 10 contract-breaking bugs they miss, 10 clean refactors. Each of the 10 missed bugs has a probe that passes on the clean app and fails on the patched one (`npm run verify-corpus`) |
| **Baseline** | `npm run check`: ESLint, Prettier, 5 unit tests, 9 contract tests |
| **Change (only this)** | The same gate plus one reviewer call: diff + contract in, JSON `{block, findings}` out (`reviewer/prompt.md`). Blocks only on 7 listed classes; "if uncertain, do not block" |
| **Held fixed** | The clean app and its commit; the 30 patches; the prompt; model `gemini-3.5-flash-lite` (Gemini API, OpenAI-compatible endpoint, free tier); temperature 0; max 1024 output tokens; one call per PR; the machine (Apple M2 Pro, macOS 26.1, Node 22.23.1) |
| **Runs** | `npm run measure`: 5 runs × 30 PRs. Each PR: copy the app to a temp dir, apply the patch, run the gate, then call the reviewer. Every reply is saved in `results/raw/` |

**Scoring (code, not an LLM judge, `scripts/score.js`).** A bug is **caught** when the reviewer
blocks *and* at least one finding quotes a line that the patch adds or removes. Blocking a bug PR
while quoting other lines is counted separately ("wrong line"). Blocking a clean PR is a **false
alarm**. A finding whose quote is not in the diff is **invented**. A reply that is not valid JSON
does not block and is counted.

The gate is deterministic, so its numbers do not vary across runs; the five runs measure the
reviewer's spread. `predictions.md` was committed before the official run (`3ad4fc7`).

<!-- PAGEBREAK -->

## 3. Results

<!-- results:start -->
Model `gemini-3.5-flash-lite`, temperature 0, 5 runs × 30 PRs. Median [min–max] across runs; one value when every run agreed.

| Metric | Result |
|---|---|
| Baseline gate (tests) catches, of 20 bugs | 10/20 · 50 % |
| Reviewer catches, of the 10 bugs the tests miss | 7/10 · 70 % |
| Reviewer catches, of all 20 bugs | 17/20 [15–17] · 85 % [75–85] |
| Gate with reviewer catches, of 20 bugs | 17/20 · 85 % |
| False alarms, of 10 clean PRs | 0/10 · 0 % |
| Bug PRs blocked for the wrong line | 0 [0–1] |
| Findings quoting a line not in the diff (per run) | 0 |
| Replies that were not valid JSON (per run) | 0 |
| Baseline gate time per PR | 2.3 s [2.2–2.3] |
| Added reviewer time per PR | 3.7 s [3.6–3.8] |
| Reviewer tokens per PR, in / out | 1242 / 62 |
| Added cost per PR: billed (free tier) / at Standard price | 0 USD / 0.00053 USD |
<!-- results:end -->

**What the reviewer adds.** The gate goes from 10/20 to **17/20 bugs blocked**: the reviewer
caught **the same 7 of the 10 bugs the tests miss in every run** (`b12`, `b13`, `b15`, `b17`–`b20`),
with **no false alarm on any clean PR in any run** and no invented quote. Each per-PR record is in
`results/run-<n>/`, each raw reply in `results/raw/run-<n>/`.

**What it never caught (0/5 runs each).** `b02` (the review endpoint accepts any decision; the
database CHECK then throws a 500), `b14` (enrolled students can read the review queue) and `b16`
(`unsure` verdicts now deduct marks). All three break a rule that is **not in the contract the
reviewer receives**: `publish.md` covers only the publish endpoint, the allowed decisions live in a
CHECK in `db.js`, and the grading rule lives in `grades.js` outside the diff. The 7 it caught are
visible in the changed lines: a removed check, a wrong count, SQL built from the token.

**Spread.** On bugs the tests already catch, the reviewer wavered: `b08` and `b11` were missed once
each, and in run 4 it blocked `b01` for the right reason but quoted an unchanged context line, so
our scorer counted it as "wrong line", not caught. That is why "of all 20 bugs" spans 15–17 while
the gate with reviewer stays at 17/20: the tests cover those runs.

**Against our predictions** (`predictions.md`, committed before the run): we expected 2–4 of the
10 missed bugs and got 7. We expected `b14`, `b15`, `b19` (bent access checks) to be hardest; the
model caught `b15` and `b19` and missed `b14`. We expected `b16` to be easy; it was never caught.
False alarms (0–1 expected, 0 measured) and time (1–8 s expected, 3.7 s measured) were as predicted.

**Cost.** 3.7 s per PR on top of a 2.3 s gate, about 1,242 input and 62 output tokens: 0 USD on
the free tier, about USD 0.0005 per PR at the Standard price, i.e. about USD 0.53 per 1,000 PRs.

<!-- PAGEBREAK -->

## 4. Recommendation

**Add it, as a blocking step, when the rules that matter are written down and the diff shows the
change.** On this app it turned a gate that let half the seeded bugs through into one that let
3 of 20 through, for under 4 seconds and a fraction of a cent per PR, with no false alarm in
150 reviews.

**When not to rely on it:**

- **The rule is not in what it reads.** All three misses were rules outside the contract it was
  given. Feed it the contracts and schema that matter, or write the test: a test for `b02`,
  `b14` and `b16` is cheaper than hoping a model infers an unwritten rule.
- **Instead of tests.** It is a second reader, not a replacement: on the 10 bugs the tests catch
  it still missed one now and then.
- **Large diffs or a vague contract.** Our diffs are a few lines against a one-page contract;
  the prompt names the 7 classes our bugs come from. Start in warn mode (`REVIEWER_MODE=warn`)
  and count false alarms before making it block.

## 5. Limits and what would change the result

- **Our own corpus, one small app.** We wrote the 30 PRs; real bugs are messier and a reviewer
  may do better or worse on them. The prompt's 7 classes were written knowing which rules the
  corpus breaks, so 7/10 is an upper bound for this app: on real PRs, or with a generic prompt,
  expect fewer catches. We did not measure a generic prompt.
- **One LLM call, not an agent.** The reviewer reads the diff and the contract once and answers;
  it does not open other files, run the code or the tests, or ask again. An agent that can do so
  might catch b02, b14 and b16, at more time and tokens per PR. That is a different change and
  would need its own baseline.
- **The reviewer sees the diff and the contract only**, not the rest of the code: a missing check
  in a file the diff does not touch is invisible to it.
- **One model, one prompt, temperature 0.** A larger model or a second pass could change the catch
  rate and the cost. Hosted models are not fully deterministic even at temperature 0.
- **Cost is a conversion, not a bill.** We ran on the free tier (0 USD billed). The USD per PR is
  tokens × the Standard price in `SOURCES.md`. Free-tier rate limits made us pace calls 6 s apart,
  which does not change the per-call time we report.
- **Latency** is measured around the API call on our machine; network conditions change it.

**Re-run.** From a fresh clone: `npm run setup`, then `npm run measure -- --replay` re-runs the
gate and re-scores the saved replies without a key; `npm run verify-report` checks that the table
above is generated from `results/summary.json`. A live run needs a Gemini key in `.env`
(`.env.example`); a new model run need not reproduce the same replies. Our 5 runs had no spread
(7/10 every run), so a live run that differs by one bug (6/10 or 8/10) is within what a hosted
model can do, not a contradiction; the reported numbers are the ones `--replay` recomputes. Checked on 2026-12-06: a
fresh clone with no `.env` ran `npm run setup` and `npm run measure -- --replay`; every scored
metric in every run matched `results/summary.json` (only the re-measured gate wall time differs).

## 6. Sources

Official pages and the dates read are in `SOURCES.md`: Gemini models, OpenAI compatibility,
pricing and rate limits; the GitHub Models retirement notice; Node's `--env-file-if-exists`;
`actions/checkout` and `setup-node` releases; protected branches; the course starter (`fedc13d`).
