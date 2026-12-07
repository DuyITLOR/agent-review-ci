# Results

- reviewer: `openai-compatible` · model: `gemini-3.5-flash-lite` · temperature: 0
- runs: 5 · mode: live · generated: 2026-12-06T14:34:23.641Z

| Metric | Unit | Median | Min | Max | Per run |
|---|---|---|---|---|---|
| Bug patches |  | 20 | 20 | 20 | 20, 20, 20, 20, 20 |
| Clean patches |  | 10 | 10 | 10 | 10, 10, 10, 10, 10 |
| Bugs the tests miss |  | 10 | 10 | 10 | 10, 10, 10, 10, 10 |
| Baseline gate (tests) catches | % | 50 | 50 | 50 | 50, 50, 50, 50, 50 |
| Agent catches, of bugs the tests miss | % | 70 | 70 | 70 | 70, 70, 70, 70, 70 |
| Agent catches, of all bugs | % | 85 | 75 | 85 | 75, 85, 85, 80, 85 |
| Gate with agent catches | % | 85 | 85 | 85 | 85, 85, 85, 85, 85 |
| Agent blocks a clean PR (false alarm) | % | 0 | 0 | 0 | 0, 0, 0, 0, 0 |
| Agent blocks a bug PR for the wrong line | PRs | 0 | 0 | 1 | 0, 0, 0, 1, 0 |
| Findings quoting a line not in the diff | findings | 0 | 0 | 0 | 0, 0, 0, 0, 0 |
| Replies that were not valid JSON | replies | 0 | 0 | 0 | 0, 0, 0, 0, 0 |
| Baseline gate time per PR (median) | s | 2.3 | 2.2 | 2.3 | 2.2, 2.3, 2.2, 2.3, 2.3 |
| Agent time per PR (median) | s | 3.7 | 3.6 | 3.8 | 3.8, 3.6, 3.8, 3.7, 3.6 |
| Agent input tokens per PR (mean) | tokens | 1242.3 | 1242.3 | 1242.3 | 1242.3, 1242.3, 1242.3, 1242.3, 1242.3 |
| Agent output tokens per PR (mean) | tokens | 61.8 | 56.5 | 63.5 | 56.5, 63.5, 61.8, 63.1, 61.8 |
| Agent cost per PR (mean) | USD | 0.00000 | 0.00000 | 0.00000 | 0.00000, 0.00000, 0.00000, 0.00000, 0.00000 |
| Agent cost per run (all PRs) | USD | 0.00000 | 0.00000 | 0.00000 | 0.00000, 0.00000, 0.00000, 0.00000, 0.00000 |
| Agent cost per PR at the Standard price (mean, converted) | USD | 0.00053 | 0.00051 | 0.00053 | 0.00051, 0.00053, 0.00053, 0.00053, 0.00053 |
