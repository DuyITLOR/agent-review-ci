# Talk

Recorded talk (at most 8 minutes, viewable by anyone with the link): **TODO: YouTube link**

Chapters: **TODO** after recording, e.g. 0:00 A (slides 1–4) · 1:40 B (slides 5–8, demo) · 3:45 C (slides 9–11) · 5:05 B (slides 12–15, GitHub demo, recommendation).

The talk is spoken in **Vietnamese**, which the brief allows; the slides (`slides.pdf`) are in
English. Every number below is in `REPORT.md` §3 and `results/summary.md`.

## Running order

| Slide | Speaker | Time | Content |
|---|---|---|---|
| 1 cover | A | 0:15 | Team, topic |
| 2 question | A | 0:20 | The question |
| 3 gap | A | 0:40 | Why tests leave a gap (example `b12`: unsure reviews forgotten, wrong grades published) |
| 4 setup | A | 0:25 | Baseline vs change: one step |
| 5 built | B | 0:25 | How the agent review is built: CI jobs, flow, setup, repo |
| 6 corpus | B | 0:25 | 30 fake PRs |
| 7 scoring | B | 0:25 | What counts as caught, false alarm, invented |
| 8 run | B | 0:50 | Demo (screen recording): `npm run measure -- --replay --only b20,b14,c01 --runs 1` |
| 9 headline | C | 0:20 | 7/10, 0 false alarms |
| 10 breakdown | C | 0:30 | What it never caught, and why |
| 11 cost | C | 0:30 | 3.7 s, about USD 0.0005 per PR |
| 12 ci | B | 0:45 | Screen recording on GitHub: the 30 demo PRs, #24 caught, #18 missed, #25 clean |
| 13 recommend | B | 0:30 | When to add it, when not to rely on it |
| 14 limits | B | 0:20 | What would change the result |
| 15 rerun | B | 0:20 | Re-run without a key; closing line |
| | | **7:00** | |

Speakers: **A = Nguyễn Thành Dâng (23127334)**, **B = Lê Nhựt Duy (23127178)**, **C = Trương Thành Đạt (23127344)**.
Dâng ≈ 1:40 · Duy ≈ 4:00 (both demos) · Đạt ≈ 1:20. Planned 7:00, leaving a minute of headroom under the 8-minute limit for the demo waits.
The talk opens with the question (slide 2) and ends with the recommendation and how to re-run it.

## Script (Vietnamese)

Lời nói đầy đủ cho từng slide, khớp với `slides.pdf`. Phần trong [ngoặc vuông] là thao tác, không đọc.

### Slide 1 · Bìa (Dâng, 0:15)
*Trên slide (trang 1/15): “Does an LLM reviewer catch the bugs our tests miss?”*
Em chào thầy và các bạn. Nhóm em có ba người: Nguyễn Thành Dâng, Lê Nhựt Duy và Trương Thành Đạt. Nhóm em làm topic F3, Agent code review in CI. Nói gọn là cho AI đọc code ngay trong CI.

### Slide 2 · Câu hỏi (Dâng, 0:20)
*Trên slide (trang 2/15): “1. The question”*
Nhóm em muốn trả lời một câu. CI đã có lint, unit test và contract test rồi, giờ gắn thêm một bước AI review thì nó chặn được bao nhiêu phần trăm bug mà test để lọt? Chặn được thôi thì chưa đủ, còn phải tính cái giá. Nó chặn nhầm bao nhiêu phần trăm PR sạch, mỗi PR phải chờ thêm mấy giây, tốn thêm bao nhiêu tiền. Để so sánh, baseline là đúng CI đó nhưng không có AI.

### Slide 3 · Vì sao hỏi (Dâng, 0:40)
*Trên slide (trang 3/15): “1. Why ask: tests only check what someone wrote a test for”*
Đã có test rồi thì cần AI làm gì? Vì test chỉ kiểm những gì có người nghĩ ra để viết test. Lấy app chấm lab ở Session 7. Contract ghi: còn bài vi phạm, hoặc bài AI không chắc, mà TA chưa xem thì không được publish điểm. Test thì chỉ thử bài vi phạm, quên bài không chắc. Giờ có người sửa đúng một dòng, bỏ mất bài không chắc. Test vẫn xanh, người review cũng khó thấy vì chỉ khác một chữ. PR được merge, sinh viên nhận điểm sai, và không rút lại được. Muốn chặn bằng test thì phải có người nghĩ ra trường hợp đó trước, mà thường chỉ nghĩ ra sau khi bug xảy ra. Slide này có ba chỗ hở như vậy. AI thì đọc được contract, và đọc mọi PR. Vậy nó có bắt được mấy bug này trước khi merge không?

### Slide 4 · Một thay đổi (Dâng, 0:25)
*Trên slide (trang 4/15): “2. Method: baseline and change differ in exactly one step”*
Vậy nhóm em đo bằng cách nào? Nhóm em so hai bản CI. Bản thứ nhất là baseline, tức CI bình thường: chạy `npm run check`, gồm lint, 5 unit test và 9 contract test. Bản thứ hai y hệt, chỉ thêm đúng một bước: đưa diff của PR và contract cho AI đọc, AI trả lời có chặn PR không và lỗi ở dòng nào. AI chỉ được chặn khi thấy một trong 7 loại bug đã liệt kê, không chắc thì phải cho qua. Ngoài bước đó, mọi thứ giữ nguyên: cùng app, cùng 30 PR, cùng prompt, cùng model Gemini 3.5 Flash-Lite, temperature 0 để câu trả lời ổn định, chạy trên cùng một máy. Nhờ vậy, hai bản khác nhau bao nhiêu thì đó đúng là phần AI thêm vào. Hệ thống được dựng ra sao thì mời Duy.

### Slide 5 · Hệ thống được dựng ra sao (Duy, 0:25)
*Trên slide (trang 5/15): “2. Method: how the agent review is built”*
Cảm ơn Dâng. Mỗi PR, GitHub Actions chạy hai job. `gates` chạy test và bắt buộc phải xanh. `agent-review` lấy diff và contract, gọi Gemini với prompt cố định, rồi comment thẳng lên dòng lỗi trong PR. Setup chỉ cần một secret là API key và ba biến. Phần đo gọi lại đúng reviewer này.

### Slide 6 · Bộ 30 PR (Duy, 0:25)
*Trên slide (trang 6/15): “2. Method: 30 fake pull requests against a clean app”*
Dữ liệu là 30 PR giả trên một bản app sạch: 10 bug test bắt được, ví dụ trả 403 thay vì 404; 10 bug test bỏ sót, ví dụ SQL injection qua token; và 10 PR sạch, chỉ đổi tên hay refactor. Mỗi bug test bỏ sót có một probe: qua trên app sạch, fail trên app có bug, chứng minh đó là bug thật.

### Slide 7 · Cách chạy và cách chấm (Duy, 0:25)
*Trên slide (trang 7/15): “2. Method: every PR, every run, tests first, then the reviewer”*
Mỗi PR, mỗi lần chạy: áp patch vào bản copy mới, chạy test, cho AI đọc, ghi kết quả vào `results`. Chấm bằng code, không dùng AI chấm AI. Bắt được là AI chặn và trích đúng dòng PR sửa. Chặn PR sạch là báo nhầm. Trích dòng không có trong diff là bịa.

### Slide 8 · Demo (Duy, 0:50)
*Trên slide (trang 8/15): “3. One command, five runs, every reply recorded”*
[Quay màn hình terminal ở thư mục repo, chữ to.] Chỉ một lệnh đo. Em chạy bản replay cho 3 PR: [gõ `cd agent-review-ci` rồi `npm run measure -- --replay --only b20,b14,c01 --runs 1`, chờ khoảng 7 giây.] Test chạy thật; câu trả lời của AI đọc lại từ lần chạy chính thức, nên không cần key. b20 là SQL injection: test xanh, AI chặn. b14: test xanh, AI cũng cho qua, lọt cả hai. c01 là PR sạch, cả hai cho qua. [Mở `results/raw/run-1/b20.json`.] Đây là câu trả lời gốc: trích đúng dòng nối chuỗi SQL. Bản chính thức chạy 30 PR, 5 lần. Kết quả mời Đạt.

### Slide 9 · Kết quả chính (Đạt, 0:20)
*Trên slide (trang 9/15): “7 / 10”*
Cảm ơn Duy. Đây là kết quả chính. Có 10 bug mà test để lọt, AI chặn được 7, và chỉ ra đúng dòng code bị lỗi. Nhóm chạy lại 5 lần, lần nào cũng đúng 7 bug đó. Và quan trọng không kém: không có PR sạch nào bị chặn oan.

### Slide 10 · Bảng số liệu (Đạt, 0:30)
*Trên slide (trang 10/15): “3. What each gate caught (median of 5 runs)”*
Giờ nhìn cả 20 bug. Nếu chỉ có test, CI bắt được 10. Thêm AI vào thì lên 17. Suốt 5 lần chạy, AI không chặn oan PR sạch nào, và cũng không bịa ra lỗi nào. Còn 3 bug AI chưa lần nào bắt được: b02, b14 và b16. Lý do chung là luật bị vi phạm không có trong contract, và dấu hiệu lỗi cũng không nằm ở những dòng bị sửa. Ví dụ b02, lỗi 500 đến từ một ràng buộc trong database, mà AI thì không đọc database. Lúc đầu nhóm chỉ đoán AI bắt được 2 đến 4 bug, nên con số 7 khá bất ngờ.

### Slide 11 · Chi phí (Đạt, 0:30)
*Trên slide (trang 11/15): “3. What one PR pays for the extra reader”*
Vậy phải trả giá bao nhiêu? Về thời gian, test mất khoảng 2,3 giây mỗi PR, AI thêm khoảng 3,7 giây, tức chưa tới 4 giây. Về tiền, nhóm dùng gói miễn phí nên không mất đồng nào. Nếu trả theo giá Standard thì khoảng 0,0005 đô một PR, 1.000 PR mới tốn nửa đô. Thật ra cái tốn nhất là công người: mỗi lần AI chặn oan là có người phải đọc lại PR đó. Mà ở đây số lần chặn oan là 0. Giờ mời Duy cho mọi người xem nó chạy thật trên GitHub.

### Slide 12 · Trong CI thật: quay màn hình GitHub (Duy, 0:45)
*Trên slide (trang 12/15): “4. The same reviewer, as a CI job”. Mở slide 2 giây, rồi chuyển sang trình duyệt (xem "Screen recording cue sheet" bên dưới).*
Cảm ơn Đạt. [Mở danh sách PR.] Nhóm mở 30 PR thật, mỗi patch một PR. [Mở PR #24, tab Checks.] PR này là SQL injection: `gates` xanh, chỉ `agent-review` chặn. [Tab Files changed.] AI comment lên dòng nối chuỗi SQL, ghi rõ luật nào. [Mở PR #18.] Đây là bug AI bỏ sót, đúng như số liệu. [Mở PR #25.] PR sạch: cả hai cho qua. API lỗi thì job cũng cho qua, không chặn nhầm.

### Slide 13 · Khuyến nghị (Duy, 0:30)
*Trên slide (trang 13/15): “4. Recommendation”*
Khuyến nghị: nên gắn AI review làm bước chặn, khi luật quan trọng đã viết ra và diff cho thấy thay đổi. Ở đây nó đưa gate từ 10 lên 17 trên 20, không báo nhầm, chưa tới 4 giây mỗi PR. Đừng trông vào nó khi luật không có trong những gì nó đọc, lúc đó hãy viết test. Đừng dùng thay test. Diff lớn hay contract mơ hồ thì chạy chế độ warn trước.

### Slide 14 · Giới hạn (Duy, 0:20)
*Trên slide (trang 14/15): “4. Limits: what would change the result”*
Giới hạn: bộ bug do nhóm tự viết trên một app nhỏ, và prompt được viết khi đã biết bộ bug, nên 7 trên 10 là mức cao nhất. Reviewer chỉ gọi model một lần, chưa phải agent đọc thêm file. Và chỉ một model.

### Slide 15 · Chạy lại (Duy, 0:20)
*Trên slide (trang 15/15): “4. Re-run it yourself, from a fresh clone, without a key”*
Ai cũng chạy lại được: clone repo, `npm run setup`, `npm run measure -- --replay`, không cần key. Kết luận: AI review bắt phần lớn bug test bỏ sót, gần như miễn phí, nhưng chỉ bắt được những gì nó được đọc. Em cảm ơn thầy và các bạn.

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
