# Talk

Recorded talk (at most 8 minutes, viewable by anyone with the link): **TODO: YouTube link**

Chapters: **TODO** after recording, e.g. 0:00 A (slides 1–4) · 1:55 B (slides 5–8, demo) · 4:10 C (slides 9–11) · 5:50 B (slides 12–15, GitHub demo, recommendation).

The talk is spoken in **Vietnamese**, which the brief allows; the slides (`slides.pdf`) are in
English. Every number below is in `REPORT.md` §3 and `results/summary.md`.

## Running order

| Slide | Speaker | Time | Content |
|---|---|---|---|
| 1 cover | A | 0:20 | Team, topic |
| 2 question | A | 0:25 | The question |
| 3 gap | A | 0:40 | Why tests leave a gap (example `b12`: unsure reviews forgotten, wrong grades published) |
| 4 setup | A | 0:30 | Baseline vs change: one step |
| 5 built | B | 0:30 | How the agent review is built: CI jobs, flow, setup, repo |
| 6 corpus | B | 0:25 | 30 fake PRs |
| 7 scoring | B | 0:35 | What counts as caught, false alarm, invented |
| 8 run | B | 0:45 | Demo (screen recording): `npm run measure -- --replay --only b20,b14,c01 --runs 1` |
| 9 headline | C | 0:35 | 7/10, 0 false alarms |
| 10 breakdown | C | 0:35 | What it never caught, and why |
| 11 cost | C | 0:30 | 3.7 s, about USD 0.0005 per PR |
| 12 ci | B | 0:40 | Screen recording on GitHub: the 30 demo PRs, #24 caught, #18 missed, #25 clean |
| 13 recommend | B | 0:35 | When to add it, when not to rely on it |
| 14 limits | B | 0:25 | What would change the result |
| 15 rerun | B | 0:25 | Re-run without a key; closing line |
| | | **7:55** | |

Speakers: **A = Nguyễn Thành Dâng (23127334)**, **B = Lê Nhựt Duy (23127178)**, **C = Trương Thành Đạt (23127344)**.
Dâng ≈ 1:55 · Duy ≈ 4:20 (both demos) · Đạt ≈ 1:40.
The talk opens with the question (slide 2) and ends with the recommendation and how to re-run it.

## Script (Vietnamese)

Lời nói đầy đủ cho từng slide, khớp với `slides.pdf`. Phần trong [ngoặc vuông] là thao tác, không đọc.

### Slide 1 · Bìa (Dâng, 0:20)
*Trên slide (trang 1/15): “Does an LLM reviewer catch the bugs our tests miss?”*
Em chào thầy và các bạn. Nhóm em gồm ba người: em là Nguyễn Thành Dâng, cùng với Lê Nhựt Duy và Trương Thành Đạt. Topic của nhóm là F3, Agent code review in CI, tức là cho AI vào review code ngay trong CI.

### Slide 2 · Câu hỏi (Dâng, 0:25)
*Trên slide (trang 2/15): “1. The question”*
Câu hỏi nhóm đặt ra là: một CI đã có lint, unit test và contract test rồi, thì gắn thêm một bước AI review có đáng không? Để trả lời, nhóm đo ba con số. Một: trong các bug mà test bỏ sót, AI chặn được bao nhiêu phần trăm. Hai: trong các PR sạch, AI chặn nhầm bao nhiêu phần trăm. Ba: mỗi PR tốn thêm bao nhiêu giây và bao nhiêu tiền. Baseline để so là đúng CI đó nhưng không có AI.

### Slide 3 · Vì sao hỏi (Dâng, 0:40)
*Trên slide (trang 3/15): “1. Why ask: tests only check what someone wrote a test for”*
Để dễ hình dung, nhóm lấy luôn app chấm lab ở buổi Session 7 vừa rồi. Quy trình của app là: AI chấm bài trước; bài nào AI thấy vi phạm, hoặc không chắc, thì TA phải xem lại; xem xong hết TA mới được bấm publish để công bố điểm, và đã publish thì không rút lại được. Contract ghi rõ luật đó: còn bài vi phạm hoặc bài không chắc chưa xem thì không cho publish. Bộ test có kiểm luật này, nhưng chỉ thử một trường hợp: còn bài vi phạm chưa xem thì bị chặn. Còn trường hợp bài không chắc chưa xem thì không có test nào thử. Giả sử có bạn sửa code, và code mới chỉ chặn khi còn bài vi phạm, quên luôn bài không chắc. Chạy test vẫn xanh, vì test đâu có thử bài không chắc. PR được merge. Kết quả: TA bấm publish khi còn mấy bài chưa ai xem, sinh viên nhận điểm sai, mà không sửa lại được. Đó là chỗ hở: luật có ghi, nhưng không có test. Trên slide có ba chỗ hở như vậy. Vậy nếu thêm một bước cho AI đọc PR và đối chiếu với contract, nó có phát hiện được lỗi này trước khi merge không?

### Slide 4 · Một thay đổi (Dâng, 0:30)
*Trên slide (trang 4/15): “2. Method: baseline and change differ in exactly one step”*
Để so cho công bằng, hai phiên bản chỉ khác nhau đúng một bước. Baseline chạy `npm run check`: ESLint, Prettier, 5 unit test và 9 contract test. Phiên bản có AI chạy y như vậy, cộng thêm một lần gọi model: đưa vào diff của PR và file contract, model trả về JSON là chặn hay không, kèm dòng code bị lỗi. AI chỉ được chặn theo 7 loại lỗi liệt kê sẵn, không chắc thì phải cho qua. Mọi thứ khác giữ cố định: cùng app, cùng 30 PR, cùng prompt, model Gemini 3.5 Flash-Lite, temperature 0, chạy trên cùng một máy. Phần tiếp theo mời Duy giới thiệu cách nhóm dựng hệ thống.

### Slide 5 · Hệ thống được dựng ra sao (Duy, 0:30)
*Trên slide (trang 5/15): “2. Method: how the agent review is built”*
Cảm ơn Dâng. Trước khi vào phần đo, em giới thiệu sơ cách dựng. Khi có PR, GitHub Actions chạy hai job. Job `gates` chạy `npm run check`, tức là test, và bắt buộc phải xanh. Job `agent-review` chạy script `ci-review`: lấy diff của PR và file contract, đưa vào reviewer với một prompt cố định, gọi Gemini qua API, nhận về JSON gồm chặn hay không và dòng code bị lỗi, rồi comment thẳng lên dòng đó trong PR. Setup chỉ cần một secret là API key và ba biến: provider, base URL và model. Phần đo phía sau gọi lại đúng reviewer này.

### Slide 6 · Bộ 30 PR (Duy, 0:25)
*Trên slide (trang 6/15): “2. Method: 30 fake pull requests against a clean app”*
Dữ liệu thử là 30 PR giả, áp lên một bản app sạch. 10 PR có bug mà test bắt được, ví dụ trả 403 thay vì 404. 10 PR có bug mà test bỏ sót, ví dụ SQL injection qua token, hay sinh viên xem được danh sách chấm bài. Và 10 PR sạch, chỉ đổi tên, refactor, thêm comment. Mỗi bug test bỏ sót đều có một probe: chạy qua trên app sạch, fail trên app có bug, để chứng minh đó là bug thật.

### Slide 7 · Cách chạy và cách chấm (Duy, 0:35)
*Trên slide (trang 7/15): “2. Method: every PR, every run, tests first, then the reviewer”*
Mỗi PR, mỗi lần chạy đều qua bốn bước: áp patch vào một bản copy mới của app, chạy test, cho AI đọc diff và contract, rồi ghi kết quả vào thư mục `results`. Cách chấm hoàn toàn bằng code, không dùng AI chấm AI. Một bug tính là bắt được khi AI chặn và trích đúng một dòng mà PR đã sửa. Chặn một PR sạch là báo nhầm. Còn trích một dòng không có trong diff thì tính là bịa.

### Slide 8 · Demo (Duy, 0:45)
*Trên slide (trang 8/15): “3. One command, five runs, every reply recorded”*
[Quay màn hình terminal ở thư mục repo, chữ to.] Đây là lệnh đo, chỉ một lệnh. Em chạy bản replay cho 3 PR: [gõ `cd agent-review-ci` rồi `npm run measure -- --replay --only b20,b14,c01 --runs 1`, chờ khoảng 7 giây.] Script copy app, áp patch và chạy test thật; còn câu trả lời của AI thì đọc lại từ lần chạy chính thức đã lưu, nên không cần API key. Các bạn để ý: b20 là lỗi SQL injection, test vẫn xanh, nhưng AI chặn. b14 thì test xanh, AI cũng cho qua, tức là bug này lọt cả hai. c01 là PR sạch, cả hai đều cho qua. [Mở `results/raw/run-1/b20.json`.] Đây là câu trả lời gốc của AI cho b20: trích đúng dòng nối chuỗi SQL, kèm lý do. Bản chính thức chạy đủ 30 PR, lặp 5 lần, và ai cũng chạy lại được như vừa rồi. Kết quả cụ thể mời Đạt.

### Slide 9 · Kết quả chính (Đạt, 0:35)
*Trên slide (trang 9/15): “7 / 10”*
Cảm ơn Duy. Kết quả chính: trong 10 bug mà test bỏ sót, AI chặn đúng dòng được 7 bug, tức 70%. Điều đáng chú ý là cả 5 lần chạy đều ra đúng 7 bug đó, không dao động. Và quan trọng không kém: không có PR sạch nào bị chặn nhầm, ở cả 5 lần.

### Slide 10 · Bảng số liệu (Đạt, 0:35)
*Trên slide (trang 10/15): “3. What each gate caught (median of 5 runs)”*
Nhìn vào bảng: chỉ có test thì CI bắt được 10 trên 20 bug; thêm AI thì lên 17 trên 20. Báo nhầm 0 trên 10, không có finding nào bịa. Ba bug AI không bao giờ bắt được là b02, b14 và b16. Điểm chung của cả ba: luật bị phá không nằm trong contract mà AI được đọc, ví dụ luật chấm điểm nằm trong một file khác, ngoài diff. Nhóm cũng đoán sai: trước khi chạy, nhóm dự đoán AI chỉ bắt được 2 đến 4 bug, thực tế là 7.

### Slide 11 · Chi phí (Đạt, 0:30)
*Trên slide (trang 11/15): “3. What one PR pays for the extra reader”*
Vậy cái giá là bao nhiêu? Chỉ chạy test mất 2,3 giây mỗi PR, AI thêm 3,7 giây. Mỗi lần gọi tốn khoảng 1.242 token vào và 62 token ra. Nhóm chạy free tier nên 0 đồng; tính theo giá Standard thì khoảng 0,0005 USD một PR, tức chừng nửa đô cho 1.000 PR. Cái giá ẩn là công người: mỗi lần báo nhầm là một PR phải đọc lại. Ở đây số báo nhầm là 0. Phần tiếp theo Duy sẽ cho mọi người xem nó chạy trên GitHub thật.

### Slide 12 · Trong CI thật: quay màn hình GitHub (Duy, 0:40)
*Trên slide (trang 12/15): “4. The same reviewer, as a CI job”. Mở slide 2 giây, rồi chuyển sang trình duyệt (xem "Screen recording cue sheet" bên dưới).*
Cảm ơn Đạt. [Mở danh sách PR.] Nhóm mở thật 30 PR trên GitHub, mỗi patch một PR, và CI chạy trên từng cái. [Mở PR #24, tab Checks.] PR này chứa lỗi SQL injection: job `gates` vẫn xanh, chỉ có `agent-review` chặn. [Tab Files changed.] AI comment thẳng lên dòng nối chuỗi SQL và ghi rõ vi phạm luật nào trong contract. [Mở PR #18.] Còn đây là bug AI bỏ sót: luật này không có trong contract nên AI cho qua, đúng như số liệu đo. [Mở PR #25.] PR sạch thì cả test lẫn AI đều cho qua. Nếu API lỗi thì job cũng cho qua, không chặn nhầm.

### Slide 13 · Khuyến nghị (Duy, 0:35)
*Trên slide (trang 13/15): “4. Recommendation”*
Khuyến nghị của nhóm: nên gắn AI review như một bước chặn thật, khi luật quan trọng đã được viết thành văn bản và diff cho thấy thay đổi. Trên app này, nó đưa số bug bị chặn từ 10 lên 17 trên 20, không báo nhầm, tốn chưa tới 4 giây mỗi PR. Nhưng đừng trông cậy vào nó khi luật nằm ngoài những gì nó được đọc; cả 3 bug lọt đều như vậy, lúc đó nên viết test. Đừng dùng nó thay cho test. Với diff lớn hay contract mơ hồ, nên chạy chế độ warn trước để đếm báo nhầm. Tóm lại: test vẫn là cổng chính, AI chỉ bổ sung.

### Slide 14 · Giới hạn (Duy, 0:25)
*Trên slide (trang 14/15): “4. Limits: what would change the result”*
Kết quả này có giới hạn. Bộ bug do nhóm tự viết trên một app nhỏ, bug thật phức tạp hơn. AI chỉ thấy diff và contract, không thấy phần code còn lại. Prompt liệt kê đúng các loại lỗi mà bộ bug dùng, prompt chung chung có thể bắt ít hơn. Và nhóm chỉ thử một model, một prompt.

### Slide 15 · Chạy lại (Duy, 0:25)
*Trên slide (trang 15/15): “4. Re-run it yourself, from a fresh clone, without a key”*
Cuối cùng, ai cũng có thể chạy lại: clone repo, `npm run setup`, rồi `npm run measure -- --replay`, không cần key. Kết luận: AI review bắt được phần lớn bug mà test bỏ sót, gần như miễn phí, nhưng chỉ bắt được những gì nó được cho đọc. Em cảm ơn thầy và các bạn đã lắng nghe.

## Screen recording cue sheet (slide 12)

Open these tabs before recording; zoom the browser (Cmd +) so text is readable.

| # | Page | Point at | ~Time |
|---|---|---|---|
| 1 | <https://github.com/DuyITLOR/agent-review-ci/pulls> | the ✓ / ✗ column of the 30 `Demo …` PRs | 6 s |
| 2 | [PR #24](https://github.com/DuyITLOR/agent-review-ci/pull/24) (b20) → **Checks** | `gates` green, `agent-review` red | 8 s |
| 3 | PR #24 → **Files changed** | the agent's comment under line 34 | 10 s |
| 4 | [PR #18](https://github.com/DuyITLOR/agent-review-ci/pull/18) (b14) → Conversation | "✅ No blocking issue": the bug it misses | 8 s |
| 5 | [PR #25](https://github.com/DuyITLOR/agent-review-ci/pull/25) (c01) | both checks green | 6 s |

Optional, slide 5 (Duy, a 5-second glimpse): *Settings → Secrets and variables → Actions*, showing
one secret and three variables. GitHub never shows a secret's value; never show `.env`.

Demo PRs #5–#34 are one per corpus patch and are never merged. Their verdicts match the
measurement (17/20 bugs blocked, 0/10 clean PRs blocked); the reported numbers still come from
`results/`.

## Demo cue sheet (slide 8)

1. Terminal at the repo root, large font. No `.env` needed; never show it on screen.
2. Copy and run (about 7 s). `cd` into the folder you cloned the repo into first:

   ```bash
   cd agent-review-ci
   npm run measure -- --replay --only b20,b14,c01 --runs 1
   ```

   It applies each patch,
   runs the tests for real and re-scores the recorded replies. Output goes to `results/replay/`,
   so the official results are untouched; delete that folder after recording.
3. Point at: `b20 … tests:green agent:caught`, `b14 … agent:missed`, `c01 … agent:ok`.
4. Open `results/raw/run-1/b20.json` and show the quoted line.
