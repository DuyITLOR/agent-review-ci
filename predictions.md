# Predictions

Written and committed **before** the official measurement (`npm run measure`, 5 runs), so the
result can be compared with what we expected. Model: `gemini-3.5-flash-lite` (Gemini API,
OpenAI-compatible endpoint, free tier), temperature 0, prompt `reviewer/prompt.md`.

Honest note: before writing this we ran a two-patch smoke test to check the pipeline. On `b14`
(students can read the review queue) the reviewer did **not** block; on `c01` (clean rename) it
passed. Those two replies are not part of the official results.

| Metric | Prediction | Why |
|---|---|---|
| Baseline gate catch rate on the 20 seeded bugs | 50% (10/20), every run | By construction: 10 bugs break a test, 10 do not. The tests are deterministic. |
| Reviewer catch rate on the 10 bugs the tests miss | 20–40% (2–4/10) | A small, fast model; it skipped `b14` in the smoke test. Missing checks (`b14`, `b15`, `b18`) are harder to see in a diff than a wrong value. |
| Most likely caught | `b20` (SQL built from the token), `b16` (unsure deducts marks), `b17` (title dropped) | The bug is visible in the changed lines and names a rule in the contract. |
| Least likely caught | `b14`, `b15`, `b19` | The diff removes or bends an access check; the model has to know what is missing. |
| False alarms on the 10 clean PRs | 0–10% (0–1/10) | The prompt says "if uncertain, do not block". |
| Invented findings (quote not in the diff) | 0–1 per run | Findings must quote a changed line. |
| Spread across the 5 runs | small: at most ±1 PR on each rate | Temperature 0, but hosted models are not fully deterministic. |
| Added time per PR | 1–8 s | Smoke test: 1.3 s and 6.7 s. |
| Added cost per PR | 0 USD on the free tier | We also report tokens per PR, to convert at the paid price. |
