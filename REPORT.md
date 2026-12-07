https://github.com/DuyITLOR/agent-review-ci

# Does an LLM reviewer in CI catch the bugs our tests miss?

**AWAD 23KTPM1 · F3 · December 2026**  
**Team:** 23127178 Lê Nhựt Duy · 23127334 Nguyễn Thành Dâng · 23127344 Trương Thành Đạt

## 1. Question

> **Is an LLM reviewer worth adding to a CI gate that already runs lint, unit and contract tests?
> On 30 seeded PRs: what share of the bugs the tests miss does it block (%), and at what cost in
> false alarms on clean PRs (%), seconds and USD per PR? Baseline: the same gate without the
> reviewer.**

## 2. Setup

| | |
|---|---|
| **System under review** | A slice of the course's session 7 starter (`app/`), made clean: code meets `docs/contract/publish.md`, contract tests are strict (9/9 green; 3 of 9 red on the original starter code, `results/starter-contract-tests.txt`) |
| **Corpus** | 30 fake PRs as patches (`corpus/`): 10 bugs the tests catch, 10 rule-breaking bugs they miss, 10 clean refactors. Each of the 10 missed bugs has a probe that passes on the clean app and fails on the patched one (`npm run verify-corpus`) |
| **Baseline** | `npm run check`: ESLint, Prettier, 5 unit tests, 9 contract tests |
| **Change (only this)** | The same gate plus one reviewer call: diff + contract in, JSON `{block, findings}` out (`reviewer/prompt.md`). Blocks only on 7 listed classes; "if uncertain, do not block" |
| **Held fixed** | The clean app and its commit; the 30 patches; the prompt; model `gemini-3.5-flash-lite` (Gemini API, OpenAI-compatible endpoint, free tier); temperature 0; `reasoning_effort` not set (the model's default); max 1024 output tokens; one call per PR; the machine (Apple M2 Pro, macOS 26.1, Node 22.23.1; `results/machine.txt`) |
| **Runs** | `npm run measure`: 5 runs × 30 PRs. Each PR: copy the app to a temp dir, apply the patch, run the gate, then call the reviewer. Every reply is saved in `results/raw/` |

**Scoring (code, not an LLM judge, `scripts/score.js`).** **Caught** = the reviewer blocks *and*
quotes a line the patch adds or removes; blocking while quoting other lines is "wrong line".
Blocking a clean PR is a **false alarm**; a quote not in the diff is **invented**; invalid JSON
does not block and is counted. The gate is deterministic, so the five runs measure the reviewer's spread.
`predictions.md` was committed before the official run (`3ad4fc7`).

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
with **no false alarm on any clean PR in any run** and no invented quote (records: `results/run-<n>/`, `results/raw/`).

**What it never caught (0/5 runs each).** `b02` (the review endpoint accepts any decision; the
database CHECK then throws a 500), `b14` (enrolled students can read the review queue) and `b16`
(`unsure` verdicts now deduct marks). None of the three rules is in the contract
(`publish.md` covers only publish). The prompt names each class only in general (b02: class 7;
b14: class 1; b16: class 6), and the evidence is outside the changed lines: the 500 comes from a
CHECK in `db.js` (the diff shows the check loosened, not the 500), the queue rule is a comment on
`app.js` line 9, the grading rule a comment just outside the `grades.js` hunk. The 7 it caught
show in the changed lines and the contract: a removed check, a wrong count, SQL built from the token.

**Spread.** On bugs the tests catch, the reviewer wavered: `b08` and `b11` were missed once each,
and in run 4 it blocked `b01` but quoted an unchanged line ("wrong line"). Hence 15–17 of all 20,
while the gate with reviewer stays at 17/20.

**Against our predictions** (`predictions.md`): 2–4 of 10 expected, 7 caught; `b16`, expected
easy, never caught.

**Cost.** 3.7 s per PR on top of a 2.3 s gate; 1,242 input and 62 output tokens: 0 USD on the
free tier, about USD 0.0005 per PR (USD 0.53 per 1,000 PRs) at the Standard price.

<!-- PAGEBREAK -->

## 4. Recommendation

**Add it, as a blocking step, when the rules that matter are written down and the diff shows the
change.** On this app it turned a gate that let half the seeded bugs through into one that let
3 of 20 through, for under 4 seconds and a fraction of a cent per PR, with no false alarm in
150 reviews.

**When not to rely on it:**

- **The rule is not in what it reads.** For all three misses the rule was not in the contract,
  and the evidence was outside the changed lines; the prompt names only a general class. Feed it the contracts and
  schema that matter, or write the test: a test for `b02`, `b14` and `b16` is cheaper than hoping
  a model infers a rule it is not shown.
- **Instead of tests.** A second reader, not a replacement: it still missed some bugs tests catch.
- **Large diffs or a vague contract.** Ours are a few lines against a one-page contract. Start in
  warn mode (`REVIEWER_MODE=warn`) and count false alarms before making it block.

## 5. Limits and what would change the result

- **Our own corpus, one small app.** We wrote the 30 PRs; real bugs are messier. The prompt's
  7 classes were written knowing which rules the corpus breaks, so 7/10 is an upper bound: with
  real PRs or a generic prompt (not measured), expect fewer catches.
- **One LLM call, one model, not an agent.** It reads the diff and contract once; it does not
  open files or run tests. An agent, or another model, might catch b02, b14, b16 at more time and
  tokens: a different change, needing its own baseline.
- **Cost is a conversion and a lower bound.** 0 USD billed (free tier); USD per PR = reported
  `prompt_tokens`/`completion_tokens` × the Standard price. Thinking is billed as output and we did
  not record whether `completion_tokens` includes it (3 s for 10 tokens on some calls).

**Re-run** (`README.md`): `--replay` needs no key and matched on a fresh clone (2026-12-07). A live
run may give 6/10 or 8/10 even though our 5 runs agreed; report the `--replay` numbers.

## 6. Sources

All in `SOURCES.md`, read 2026-12-06, re-checked 2026-12-07: `gemini-3.5-flash-lite` is Stable ([models](https://aistudio.google.com/docs/models)); USD 0.30 / 2.50 per 1M
input / output tokens, thinking billed as output ([pricing](https://aistudio.google.com/docs/pricing)); rate limits per project
([rate limits](https://aistudio.google.com/docs/rate-limits)); GitHub Models retired 2026-07-30 ([changelog](https://blog.github.com/changelog/2026-07-30-github-models-is-now-retired/)); `checkout`
v7.0.1, `setup-node` v7.2.0, Node `--env-file-if-exists` since v22.9.0; the starter at `fedc13d`.
