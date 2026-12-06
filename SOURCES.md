# Sources

Every fact about a tool (version, date, status, API, price) with its official source and the
date we read it. Some Google and GitHub pages now redirect to a new host; the URL below is the
page we actually read.

| Fact | Source | Read on |
|---|---|---|
| GitHub Models is retired: "As of July 30, 2026, GitHub Models is now retired", and the inference API is "no longer available to any customer". Our own check: `models.github.ai` answers every request, with or without a token, with HTTP 200 and the body `OK`. | [GitHub changelog, 2026-07-30](https://blog.github.com/changelog/2026-07-30-github-models-is-now-retired/) + own experiment (`curl`, see `AI-LOG.md`) | 2026-12-06 |
| Gemini API offers an OpenAI-compatible endpoint at `https://generativelanguage.googleapis.com/v1beta/openai/`; `reasoning_effort` is accepted, and without it "Gemini uses the model's default". | [Gemini API: OpenAI compatibility](https://aistudio.google.com/docs/openai) | 2026-12-06 |
| `gemini-3.5-flash-lite` is listed as **Stable**: "Our fastest, most cost-effective 3.5 model". The model code is spelled exactly `gemini-3.5-flash-lite`. Our key's `GET /models` also lists `models/gemini-3.5-flash-lite` (`npm run list-models`). | [Gemini API: Models](https://aistudio.google.com/docs/models) + own run | 2026-12-06 |
| Gemini 3.5 Flash-Lite Standard price: USD 0.30 per 1M input tokens, USD 2.50 per 1M output tokens (output includes thinking tokens). The free tier is "Free of charge" for input and output. We ran on the free tier, so the bill is 0; the USD per PR we report is a conversion at the Standard price, not a bill. | [Gemini API: Pricing](https://aistudio.google.com/docs/pricing) | 2026-12-06 |
| "Rate limits are applied per project, not per API key." The page does not state free-tier RPM/RPD for 3.5 Flash-Lite, so we pace calls (`REVIEWER_MIN_INTERVAL_MS=6000`) and retry on HTTP 429. | [Gemini API: Rate limits](https://aistudio.google.com/docs/rate-limits) | 2026-12-06 |
| Node's `--env-file-if-exists=file` loads `.env` when it exists (added in v22.9.0); `npm run measure` uses it, and `package.json` requires Node ≥ 22.13. | [Node.js CLI docs](https://nodejs.org/api/cli.html) | 2026-12-06 |
| `actions/checkout` v7 (latest v7.0.1) and `actions/setup-node` v7 (latest v7.2.0) are the current majors; the workflow pins `@v7`. We moved off v4 after GitHub's Node 20 deprecation annotation on our own run. | [checkout releases](https://github.com/actions/checkout/releases), [setup-node releases](https://github.com/actions/setup-node/releases) | 2026-12-06 |
| A protected branch can require status checks to pass before merging: required checks must be successful, skipped or neutral. `main` requires the `gates` check and a pull request, with admins included. | [About protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches) + `gh api repos/DuyITLOR/agent-review-ci/branches/main/protection` | 2026-12-06 |
| The app, its contract and its tests come from the course starter, made clean as its README's steps ask. | [fithcmus/awad-quality-gate-starter](https://github.com/fithcmus/awad-quality-gate-starter), commit `fedc13d` | 2026-11-22 |
