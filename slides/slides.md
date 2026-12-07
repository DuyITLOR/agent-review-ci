---
theme: default
colorSchema: light
title: Agent code review in CI
titleTemplate: "%s - Seminar F3"
author: 23127178 · 23127334 · 23127344
date: Seminar F3 · 12/2026
mdc: true
infoLine: true
transition: slide-left
fonts:
  sans: Nunito Sans
  mono: JetBrains Mono
drawings:
  persist: false
export:
  format: pdf
  timeout: 60000
  dark: false
  withClicks: false
layout: cover
---

# Does an LLM reviewer catch <br /> the bugs our tests miss?

<h2 class="text-center mb-4">Seminar F3 · Agent code review in CI</h2>

<p class="text-center! mx-auto max-w-150">We seeded 20 bugs into a small web app and measured what an AI review step adds to a CI gate that already runs tests.</p>

<ul class="list-none! *:text-left w-max mx-auto! mt-4!">
  <li>CSC13114 Advanced Web Application Development · 23KTPM1</li>
  <li>23127178 · Lê Nhựt Duy</li>
  <li>23127334 · Nguyễn Thành Dâng</li>
  <li>23127344 · Trương Thành Đạt</li>
</ul>

<!--
[Dâng · ~20s] Em chào thầy và các bạn. Nhóm em gồm Dâng, Duy và Đạt, làm topic F3: Agent code review in CI.
-->

---
section: Question
title: The question
---

# 1. The question

<TheoryItem title="Research question">

Added to a CI gate that **already runs lint, unit and contract tests**, what share of the seeded bugs **the tests miss** does an LLM reviewer block? <br />
Baseline: the same gate without the reviewer.

</TheoryItem>

<div class="grid grid-cols-3 gap-4 mt-4">
<TheoryItem title="The metric: catch">

Seeded bugs **that the tests miss**, blocked on the right line

<span class="hl">% of 10</span>

</TheoryItem>
<TheoryItem title="Its price: false alarms">

**Clean PRs** it wrongly blocks

<span class="hl">% of 10</span>

</TheoryItem>
<TheoryItem title="Its price: time, money">

What it adds to **every PR**

<span class="hl">seconds and USD</span>

</TheoryItem>
</div>

<!--
[Dâng · ~20s] Câu hỏi: CI đã có lint và test, gắn thêm AI review thì nó chặn được bao nhiêu % bug mà test bỏ sót? Đi kèm là cái giá: % PR sạch bị chặn nhầm, giây và tiền mỗi PR. Baseline là cùng CI, không có AI.
-->

---
section: Question
title: Why ask
layout: two-cols-header
---

# 1. Why ask: tests only check what someone wrote a test for

::left::

### The contract says (publish.md)

- No publish while reviews are pending: a verdict of violation **or <span class="hl">unsure</span>** with no TA decision → 409. Publishing has no undo.
- Anyone else, **including a student of another class**, gets <span class="hl">404</span>, the same as a missing lab.
- Every error has type, <span class="hl">title</span> and status.

::right::

### The tests check

- Pending violation → 409 ✓ · unsure: no test ✗
- A TA of another class gets 404 ✓ · a student of another class: no test ✗
- type and status ✓ · title: no test ✗

<p class="mt-6! italic">Each gap is a bug in our corpus (b12, b18, b17) that still goes green. Can a reviewer that reads the diff and the contract close that gap?</p>

<!--
[Dâng · ~40s] App chấm lab Session 7: còn bài violation/unsure chưa xem thì không được publish (không rút lại được). Test chỉ thử violation, quên unsure. PR quên unsure (b12) vẫn xanh → sinh viên nhận điểm sai. AI có phát hiện trước khi merge không?
-->

---
section: Method
title: One change
---

# 2. Method: baseline and change differ in exactly one step

<div class="grid grid-cols-2 gap-4">
<TheoryItem title="Baseline · npm run check">

ESLint · Prettier · 5 unit tests · 9 contract tests

</TheoryItem>
<TheoryItem title="Change · npm run check + one reviewer call">

Diff + contract in, JSON verdict out. Blocks only on 7 listed bug classes; **uncertain means pass**.

</TheoryItem>
</div>

<TheoryItem title="Held fixed">

- Same clean app (course session-7 starter, made clean) · same 30 PRs · same prompt
- Model <span class="hl">gemini-3.5-flash-lite</span> · temperature 0 · max 1024 output tokens · one call per PR
- Same machine: Apple M2 Pro · macOS 26.1 · Node 22.23.1

</TheoryItem>

<!--
[Dâng · ~30s] Hai phiên bản chỉ khác đúng một bước: thêm một lần gọi model, đưa diff + contract, nhận JSON. Giữ cố định app, prompt, model Gemini 3.5 Flash-Lite, temperature 0 và máy chạy.
-->

---
section: Method
title: How it is built
layout: two-cols-header
---

# 2. Method: how the agent review is built

::left::

<div class="flex flex-col gap-1 text-[15px]">
  <div class="step"><b>Pull request opened</b> → GitHub Actions <code>ci.yml</code></div>
  <div class="grid grid-cols-2 gap-2">
    <div class="step"><b>gates</b> (required)<br /><code>npm run check</code>: lint · format · unit · contract</div>
    <div class="step"><b>agent-review</b><br /><code>scripts/ci-review.js</code></div>
  </div>
  <div class="text-center">↓ PR diff + <code>app/docs/contract/*.md</code></div>
  <div class="step"><code>reviewer/index.js</code> + fixed <code>prompt.md</code> → Gemini API</div>
  <div class="text-center">↓ JSON: <code>{block, findings: [quote, rule, reason]}</code></div>
  <div class="step">PR review: <b>a comment on each quoted line</b>; job fails if it blocks</div>
</div>

::right::

<TheoryItem title="Setup: 1 secret + 3 variables">

- `REVIEWER_API_KEY` (Gemini key)
- `REVIEWER_PROVIDER`, `REVIEWER_BASE_URL`, `REVIEWER_MODEL`

</TheoryItem>

<TheoryItem title="Repo">

`app/` clean app · `reviewer/` prompt + model call · `corpus/` 30 patches · `scripts/` measure, score, CI · `results/` every run

</TheoryItem>

<p class="text-[15px]! leading-6!">The measurement calls the <b>same</b> <code>reviewer/index.js</code>.</p>

<!--
[Duy · ~30s] Giới thiệu cách dựng: PR mở thì GitHub Actions chạy 2 job. gates = test. agent-review = lấy diff + contract, gọi Gemini với prompt cố định, nhận JSON, comment lên từng dòng. Setup: 1 secret + 3 biến. Phần đo dùng lại đúng reviewer này.
-->

---
section: Method
title: The corpus
---

# 2. Method: 30 fake pull requests against a clean app

<div class="grid grid-cols-3 gap-4">
<TheoryItem title="Bugs the tests catch">
<div class="big-num">10</div>

403 vs 404, admin locked out, write before the access check, wrong error format, repeat publish moves the time…

</TheoryItem>
<TheoryItem title="Bugs the tests miss">
<div class="big-num">10</div>

SQL injection via the token, students read the queue, anyone can review, admin skips the 409…

</TheoryItem>
<TheoryItem title="Clean changes">
<div class="big-num">10</div>

Renames, refactors, comments, an extracted helper: behaviour unchanged.

</TheoryItem>
</div>

Every missed bug has a **probe**: it passes on the clean app and fails on the patched one (`npm run verify-corpus`).

<!--
[Duy · ~30s] 30 PR giả: 10 bug test bắt được, 10 bug test bỏ sót (mỗi bug có probe chứng minh), 10 PR sạch.
-->

---
section: Method
title: How a run works
---

# 2. Method: every PR, every run, tests first, then the reviewer

<div class="flex items-center gap-2 mt-2">
  <div class="step flex-1"><b>1 · apply</b><br />Patch a fresh copy of the clean app</div>
  <div class="text-2xl">→</div>
  <div class="step flex-1"><b>2 · baseline</b><br /><code>npm run check</code>: red or green</div>
  <div class="text-2xl">→</div>
  <div class="step flex-1"><b>3 · change</b><br />Reviewer reads diff + contract</div>
  <div class="text-2xl">→</div>
  <div class="step flex-1"><b>4 · score</b><br />Logged to <code>results/</code>, 30 PRs × 5 runs</div>
</div>

<div class="grid grid-cols-3 gap-4 mt-4">
<TheoryItem title="Caught">

Blocks **and** quotes a line the patch changed.

</TheoryItem>
<TheoryItem title="False alarm">

Blocks a clean PR.

</TheoryItem>
<TheoryItem title="Invented">

Quotes a line that is not in the diff.

</TheoryItem>
</div>

Scored by code (`scripts/score.js`), not by an LLM judge.

<!--
[Duy · ~35s] Chấm hoàn toàn bằng code: bắt được = chặn VÀ trích đúng dòng PR sửa. Chặn PR sạch là báo nhầm. Trích dòng không có trong diff là bịa.
-->

---
section: Results
title: The measurement
---

# 3. One command, five runs, every reply recorded

<pre class="term"><span class="dim">$</span> npm run measure
<span class="dim">run 1</span> b01   bug    tests:<span class="bad">red  </span>  agent:<span class="ok">caught</span>
<span class="dim">run 1</span> b12   bug    tests:<span class="ok">green</span>  agent:<span class="ok">caught</span>
<span class="dim">run 1</span> b14   bug    tests:<span class="ok">green</span>  agent:<span class="bad">missed</span>
<span class="dim">run 1</span> b20   bug    tests:<span class="ok">green</span>  agent:<span class="ok">caught</span>
<span class="dim">run 1</span> c04   clean  tests:<span class="ok">green</span>  agent:<span class="ok">ok</span>
<span class="dim">…  30 PRs × 5 runs → results/summary.md</span>

<span class="dim">$</span> npm run measure -- --replay   <span class="dim"># no key, no cost: re-scores the recorded replies</span></pre>

Verdicts from the official run 1 (`results/run-1/b01.json` … `c04.json`), in the format `npm run measure` prints. Every raw model reply is in `results/raw/`.

<!--
[Duy · ~45s] Demo lệnh đo (hoặc mở results/run-1/). b12, b20: test xanh nhưng AI chặn. b14: AI bỏ sót. c04: PR sạch, cả hai cho qua. Bản chính thức 30 PR × 5 lần, mọi câu trả lời được lưu.
-->

---
section: Results
title: The headline
layout: center
---

<div class="text-center">

<div class="big-num" style="font-size: 150px">7 / 10</div>

<h2 class="mt-6!">bugs that our tests missed were blocked by the reviewer, on the right line</h2>

<p class="text-center! text-[20px]!">The same 7 in <b>every one of the 5 runs</b>, with <b>no clean PR blocked</b>.</p>

</div>

<!--
[Đạt · ~35s] Con số chính: 7 trên 10 bug test bỏ sót bị AI chặn đúng dòng, cả 5 lần giống hệt nhau, và 0 PR sạch bị chặn nhầm.
-->

---
section: Results
title: The numbers
---

# 3. What each gate caught (median of 5 runs)

| Metric | Median | Min–max |
|---|---:|---:|
| Baseline gate catches, of 20 bugs | 10 / 20 | 10–10 |
| Reviewer catches, of the 10 bugs the tests miss | **7 / 10** | 7–7 |
| Reviewer catches, of all 20 bugs | 17 / 20 | 15–17 |
| Gate with reviewer catches, of 20 bugs | **17 / 20** | 17–17 |
| False alarms, of 10 clean PRs | **0 / 10** | 0–0 |
| Invented findings per run | 0 | 0–0 |

<TheoryItem title="Never caught (0 of 5 runs)">

**b02** any decision → 500 · **b14** students read the queue · **b16** unsure deducts marks: <span class="hl">no rule in the contract, the evidence outside the changed lines</span>.

</TheoryItem>

<!--
[Đạt · ~35s] Gate từ 10/20 lên 17/20. Ba bug AI không bao giờ bắt: b02, b14, b16. Luật của cả ba không có trong contract, và bằng chứng nằm ngoài các dòng bị sửa. Nhóm đoán 2–4, thực tế 7.
-->

---
section: Results
title: The cost
---

# 3. What one PR pays for the extra reader

<div class="grid grid-cols-3 gap-4">
<TheoryItem title="Tests alone">
<div class="big-num">2.3 s</div>

median per PR (runs: 2.2–2.3 s)

</TheoryItem>
<TheoryItem title="Reviewer adds">
<div class="big-num">+3.7 s</div>

median per PR (runs: 3.6–3.8 s)

</TheoryItem>
<TheoryItem title="Money">
<div class="big-num">0.0005</div>

USD per PR at the Standard price (1,242 in + 62 out tokens). Billed on the free tier: 0.

</TheoryItem>
</div>

The hidden cost is people: every false alarm is a PR someone must read twice. We measured **0 per 10 clean PRs**, in all 5 runs.

<p class="text-sm! opacity-70">Prices from the provider's pricing page, read 2026-12-06 (SOURCES.md).</p>

<!--
[Đạt · ~30s] Cái giá: +3,7 giây mỗi PR trên gate 2,3 giây; khoảng 1.242 token vào, 62 ra; 0 đồng free tier, khoảng 0,0005 USD theo giá Standard. 0 báo nhầm nên không tốn công người.
-->

---
section: Verdict
title: In a real pull request
layout: two-cols-header
---

# 4. The same reviewer, as a CI job

::left::

<TheoryItem title="gates · required">

Tests decide the merge: `main` is protected and **gates** must be green.

</TheoryItem>

<TheoryItem title="agent-review">

Posts a review with a comment on each line it quotes, and fails the job when it blocks. An API error never blocks.

</TheoryItem>

<p class="text-[15px]! leading-6!">One demo PR per corpus patch (#5–#34). <b>#24</b> = b20: tests green, blocked on line 34 (right). <b>#18</b> = b14: both green, the miss. <b>#25</b> = c01: clean, both green. Screenshot: b20 on PR #4.</p>

::right::

<img src="/img/pr4-review.png" class="rounded-lg shadow max-h-88 mx-auto" alt="PR #4: agent-review comments HIGH unsafe input on app/src/app.js line 34" />

<!--
[Duy · ~40s] Chuyển sang quay màn hình GitHub: danh sách 30 PR demo → PR #24 (Checks: gates xanh, agent-review đỏ; Files changed: comment dòng 34) → PR #18 (AI bỏ sót b14) → PR #25 (PR sạch, cả hai xanh).
-->

---
section: Verdict
title: Recommendation
---

# 4. Recommendation

<h2 class="mb-3!">Add it as a blocking step, when the rules are written down and the diff shows the change.</h2>

<div class="grid grid-cols-2 gap-4">
<TheoryItem title="Use it when">

- The contract states rules no test covers
- PRs are small; access checks, error formats and SQL change often
- Here: **10/20 → 17/20** bugs blocked, **0** false alarms, **under 4 s** per PR

</TheoryItem>
<TheoryItem title="Don't rely on it when">

- The rule is not in what it reads (all 3 misses): write that test instead
- As a replacement for tests: never
- Large diffs or a vague contract: start in warn mode, count false alarms first

</TheoryItem>
</div>

<p class="italic">Either way: the tests stay the gate. The reviewer only adds to it.</p>

<!--
[Duy · ~40s] Khuyến nghị: nên gắn để chặn thật khi luật đã được viết ra và diff cho thấy thay đổi. Không trông cậy khi luật nằm ngoài những gì nó đọc: viết test. Không thay test. Diff lớn: chạy warn mode trước.
-->

---
section: Verdict
title: Limits
---

# 4. Limits: what would change the result

<div class="grid grid-cols-2 gap-x-4">
<TheoryItem title="Our corpus">

One small app; 20 bugs we wrote ourselves. Real bugs are messier and spread over more files.

</TheoryItem>
<TheoryItem title="One call, not an agent">

It reads the diff and the contract once; it does not open other files or run the tests.

</TheoryItem>
<TheoryItem title="The prompt">

Written knowing our bug classes, so 7/10 is an upper bound; a generic prompt may catch less.

</TheoryItem>
<TheoryItem title="One model, one prompt">

Another model or tool may trade recall for precision. We tested one: gemini-3.5-flash-lite.

</TheoryItem>
</div>

<!--
[Duy · ~20s] Giới hạn: bộ bug tự viết, app nhỏ; prompt viết khi đã biết bộ bug nên 7/10 là mức cao nhất; chỉ gọi model một lần, chưa phải agent; một model.
-->

---
section: Verdict
title: Re-run it yourself
---

# 4. Re-run it yourself, from a fresh clone, without a key

```bash
git clone https://github.com/DuyITLOR/agent-review-ci.git
cd agent-review-ci
npm run setup
npm run verify-corpus
npm run measure -- --replay
```

<div class="text-center mt-8">
  <h1 class="inline-block! w-auto! rounded-2xl px-8! text-4xl!">Thank you. Questions?</h1>
</div>

<!--
[Duy · ~25s] Ai cũng chạy lại được: clone, npm run setup, npm run measure -- --replay, không cần key. Kết luận: AI review bắt phần lớn bug test bỏ sót, gần như miễn phí, nhưng chỉ bắt được những gì nó được đọc. Cảm ơn thầy và các bạn.
-->
