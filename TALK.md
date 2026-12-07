# Talk

Recorded talk (7:51, unlisted, viewable by anyone with the link): **https://youtu.be/9IL26jHp9sU**

Chapters (also in the video description): 0:00 the question and baseline, Dâng (slides 1–4; the question is on screen from 0:27) · 3:25 how it is built and scored, Duy (slides 5–7) · 4:56 the measurement running in a terminal, Duy (slide 8) · 5:43 headline 7/10, Đạt (slide 9) · 5:54 the table with spread (slide 10) · 6:17 cost (slide 11) · 6:38 the reviewer as a CI job on a real PR, Duy (slide 12) · 7:03 recommendation (slide 13) · 7:34 re-run without a key (slide 14).

The four parts were recorded separately, joined, and played at 1.5× with long pauses shortened (pitch kept), so the times in the running order below are the planned ones at normal speed.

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
| 8 run | B | 0:50 | Demo (screen recording): `npm run measure -- --replay --only b12,b20,c01 --runs 1` |
| 9 headline | C | 0:20 | 7/10, 0 false alarms |
| 10 breakdown | C | 0:30 | What it never caught, and why |
| 11 cost | C | 0:30 | 3.7 s, about USD 0.0005 per PR |
| 12 ci | B | 0:30 | The reviewer as a CI job; the PR #4 screenshot on the slide (b20 blocked on line 34) |
| 13 recommend | B | 0:30 | When to add it, when not to rely on it |
| 14 rerun | B | 0:25 | Re-run without a key; closing line |
| | | **6:30** | |

Speakers: **A = Nguyễn Thành Dâng (23127334)**, **B = Lê Nhựt Duy (23127178)**, **C = Trương Thành Đạt (23127344)**.
Dâng ≈ 1:40 · Duy ≈ 3:30 (one terminal demo, slide 8) · Đạt ≈ 1:20. Planned 6:30, leaving over a minute of headroom under the 8-minute limit for the demo wait.
The talk opens with the question (slide 2) and ends with the recommendation and how to re-run it.

## Script (Vietnamese)

Lời nói đầy đủ cho từng slide, khớp với `slides.pdf`. Phần trong [ngoặc vuông] là thao tác, không đọc.

### Slide 1 · Bìa (Dâng, 0:15)
*Trên slide (trang 1/14): “Does an LLM reviewer catch the bugs our tests miss?”*
Em chào thầy và các bạn. Nhóm em có ba người: Nguyễn Thành Dâng, Lê Nhựt Duy và Trương Thành Đạt. Nhóm em làm topic F3, Agent code review in CI. Nói gọn là cho AI đọc code ngay trong CI.

### Slide 2 · Câu hỏi (Dâng, 0:20)
*Trên slide (trang 2/14): “1. The question”*
Nhóm em muốn trả lời một câu. CI đã có lint, unit test và contract test rồi, giờ gắn thêm một bước AI review thì nó chặn được bao nhiêu phần trăm bug mà test để lọt? Chặn được thôi thì chưa đủ, còn phải tính cái giá. Nó chặn nhầm bao nhiêu phần trăm PR sạch, mỗi PR phải chờ thêm mấy giây, tốn thêm bao nhiêu tiền. Để so sánh, baseline là đúng CI đó nhưng không có AI.

### Slide 3 · Vì sao hỏi (Dâng, 0:40)
*Trên slide (trang 3/14): “1. Why ask: tests only check what someone wrote a test for”*
Đã có test rồi thì cần AI làm gì? Vì test chỉ kiểm những gì có người nghĩ ra để viết test. Lấy app chấm lab ở Session 7. Contract ghi: còn bài vi phạm, hoặc bài AI không chắc, mà TA chưa xem thì không được publish điểm. Test thì chỉ thử bài vi phạm, quên bài không chắc. Giờ có người sửa đúng một dòng, bỏ mất bài không chắc. Test vẫn xanh, người review cũng khó thấy vì chỉ khác một chữ. PR được merge, sinh viên nhận điểm sai, và không rút lại được. Muốn chặn bằng test thì phải có người nghĩ ra trường hợp đó trước, mà thường chỉ nghĩ ra sau khi bug xảy ra. Slide này có ba chỗ hở như vậy. AI thì đọc được contract, và đọc mọi PR. Vậy nó có bắt được mấy bug này trước khi merge không?

### Slide 4 · Một thay đổi (Dâng, 0:25)
*Trên slide (trang 4/14): “2. Method: baseline and change differ in exactly one step”*
Vậy nhóm em đo bằng cách nào? Nhóm em so hai bản CI. Bản thứ nhất là baseline, tức CI bình thường: chạy `npm run check`, gồm lint, 5 unit test và 9 contract test. Bản thứ hai y hệt, chỉ thêm đúng một bước: đưa diff của PR và contract cho AI đọc, AI trả lời có chặn PR không và lỗi ở dòng nào. AI chỉ được chặn khi thấy một trong 7 loại bug đã liệt kê, không chắc thì phải cho qua. Ngoài bước đó, mọi thứ giữ nguyên: cùng app, cùng 30 PR, cùng prompt, cùng model Gemini 3.5 Flash-Lite, temperature 0 để câu trả lời ổn định, chạy trên cùng một máy. Nhờ vậy, hai bản khác nhau bao nhiêu thì đó đúng là phần AI thêm vào. Hệ thống được dựng ra sao thì mời Duy.

### Slide 5 · Hệ thống được dựng ra sao (Duy, 0:25)
*Trên slide (trang 5/14): “2. Method: how the agent review is built”*
Cảm ơn Dâng. Vậy hệ thống này chạy thế nào? Mỗi khi có PR, GitHub Actions sẽ chạy hai job. Job thứ nhất là `gates`: chạy toàn bộ test, và PR chỉ được merge khi job này xanh. Job thứ hai là `agent-review`: nó lấy diff của PR cùng file contract, gửi cho Gemini với một prompt cố định, rồi comment thẳng lên dòng code có lỗi. Muốn cài vào repo khác thì chỉ cần một API key và ba biến cấu hình. Phần đo em sắp trình bày cũng dùng lại đúng reviewer này.

### Slide 6 · Bộ 30 PR (Duy, 0:25)
*Trên slide (trang 6/14): “2. Method: 30 fake pull requests against a clean app”*
Dữ liệu là 30 PR giả trên một bản app sạch: 10 bug test bắt được, ví dụ trả 403 thay vì 404; 10 bug test bỏ sót, ví dụ SQL injection qua token; và 10 PR sạch, chỉ đổi tên hay refactor.

### Slide 7 · Cách chạy và cách chấm (Duy, 0:25)
*Trên slide (trang 7/14): “2. Method: every PR, every run, tests first, then the reviewer”*
Mỗi PR, mỗi lần chạy: áp patch vào bản copy mới, chạy test, cho AI đọc, ghi kết quả vào `results`. Chấm bằng code, không dùng AI chấm AI. Bắt được là AI chặn và trích đúng dòng PR sửa. Chặn PR sạch là báo nhầm. Trích dòng không có trong diff là bịa.

### Slide 8 · Demo (Duy, 0:50)
*Trên slide (trang 8/14): “3. One command, five runs, every reply recorded”*
Bây giờ em cho mọi người xem phép đo chạy thật. Với mỗi PR, script áp PR vào một bản copy của app, chạy test, cho AI đọc diff, rồi chấm xem AI có chặn đúng không, và tất cả chỉ cần một lệnh. [Gõ `cd agent-review-ci` rồi `npm run measure -- --replay --only b12,b20,c01 --runs 1`, chờ khoảng 7 giây.] Lệnh này chạy 3 PR, mỗi PR một lần. Chữ `--replay` nghĩa là test vẫn chạy thật, còn câu trả lời của AI lấy lại từ lần chạy chính thức, nên ai cũng chạy được mà không cần API key. [Chỉ 3 dòng đầu.] Mỗi dòng là một PR: chữ b là PR có bug, chữ c là PR sạch; `tests` cho biết test có phát hiện không, `agent` cho biết AI làm gì. b12 chính là lỗi Dâng vừa kể: bài "không chắc" bị quên, test vẫn xanh, nhưng AI chặn được. b20 là lỗi SQL injection: test cũng xanh, và AI cũng chặn. c01 là PR sạch, cả hai đều cho qua, AI không báo nhầm. Bảng bên dưới chỉ tính trên 3 PR này. Bản chính thức chạy đủ 30 PR, lặp 5 lần, và kết quả thì mời Đạt.

### Slide 9 · Kết quả chính (Đạt, 0:20)
*Trên slide (trang 9/14): “7 / 10”*
Cảm ơn Duy. Đây là kết quả chính. Có 10 bug mà test để lọt, AI chặn được 7, và chỉ ra đúng dòng code bị lỗi. Nhóm chạy lại 5 lần, lần nào cũng đúng 7 bug đó. Và quan trọng không kém: không có PR sạch nào bị chặn oan.

### Slide 10 · Bảng số liệu (Đạt, 0:30)
*Trên slide (trang 10/14): “3. What each gate caught (median of 5 runs)”*
Giờ nhìn cả 20 bug. Nếu chỉ có test, CI bắt được 10. Thêm AI vào thì lên 17. Suốt 5 lần chạy, AI không chặn oan PR sạch nào, và cũng không bịa ra lỗi nào. Còn 3 bug AI chưa lần nào bắt được: b02, b14 và b16. Lý do chung là luật bị vi phạm không có trong contract, và dấu hiệu lỗi cũng không nằm ở những dòng bị sửa. Ví dụ b02, lỗi 500 đến từ một ràng buộc trong database, mà AI thì không đọc database. Lúc đầu nhóm chỉ đoán AI bắt được 2 đến 4 bug, nên con số 7 khá bất ngờ.

### Slide 11 · Chi phí (Đạt, 0:30)
*Trên slide (trang 11/14): “3. What one PR pays for the extra reader”*
Vậy phải trả giá bao nhiêu? Về thời gian, test mất khoảng 2,3 giây mỗi PR, AI thêm khoảng 3,7 giây, tức chưa tới 4 giây. Về tiền, nhóm dùng gói miễn phí nên không mất đồng nào. Nếu trả theo giá Standard thì khoảng 0,0005 đô một PR, 1.000 PR mới tốn nửa đô. Thật ra cái tốn nhất là công người: mỗi lần AI chặn oan là có người phải đọc lại PR đó. Mà ở đây số lần chặn oan là 0. Giờ mời Duy cho mọi người xem nó chạy thật trên GitHub.

### Slide 12 · Trong CI thật (Duy, 0:30)
*Trên slide (trang 12/14): “4. The same reviewer, as a CI job”. Nói theo slide, không chuyển màn hình.*
Cảm ơn Đạt. Phần cuối là AI review khi chạy thật trên GitHub. Ví dụ ảnh bên phải: PR này sửa đoạn đăng nhập, nhét thẳng token vào câu SQL, tức là lỗi SQL injection. Job test vẫn xanh, nhưng AI để lại comment ngay dòng 34: “token bị chèn thẳng vào câu SQL mà không tham số hoá”, kèm luật trong contract bị vi phạm. Người review chỉ cần đọc comment là biết phải sửa chỗ nào.

### Slide 13 · Khuyến nghị (Duy, 0:30)
*Trên slide (trang 13/14): “4. Recommendation”*
Khuyến nghị: nên dùng AI review khi repo có contract và quy định viết rõ. Ở đây nó nâng số bug bị chặn từ 10 lên 17 trên 20, không chặn nhầm, chỉ thêm chưa tới 4 giây mỗi PR. Quy định nào không có trong contract thì AI không bắt được, chỗ đó vẫn phải viết test. AI chỉ bổ sung, không thay test.

### Slide 14 · Chạy lại (Duy, 0:25)
*Trên slide (trang 14/14): “4. Re-run it yourself, from a fresh clone, without a key”*
Cuối cùng, ai cũng chạy lại được kết quả này. Clone repo về, chạy `npm run setup` để cài thư viện. `verify-corpus` kiểm tra bộ 30 PR có đúng như nhóm mô tả không. Còn `measure --replay` chạy lại toàn bộ phép đo, dùng lại câu trả lời AI đã lưu, nên không cần API key và không tốn tiền. Kết luận: AI review bắt được phần lớn bug mà test bỏ sót, gần như miễn phí, nhưng chỉ bắt được những gì nó được đọc. Em cảm ơn thầy và các bạn.

## Real PRs on GitHub (backup for questions)

Slide 12 is presented from the slide; no browser recording. If asked live, the demo PRs are
#5–#34, one per corpus patch, never merged: e.g. [PR #24](https://github.com/DuyITLOR/agent-review-ci/pull/24)
(b20, blocked on line 34), [PR #18](https://github.com/DuyITLOR/agent-review-ci/pull/18) (b14, the miss),
[PR #25](https://github.com/DuyITLOR/agent-review-ci/pull/25) (c01, clean). Their verdicts match the
measurement; the reported numbers still come from `results/`.

## Demo cue sheet (slide 8)

1. Terminal at the repo root, large font. No `.env` needed; never show it on screen.
2. Copy and run (about 7 s). `cd` into the folder you cloned the repo into first:

   ```bash
   cd agent-review-ci
   npm run measure -- --replay --only b12,b20,c01 --runs 1
   ```

   It applies each patch,
   runs the tests for real and re-scores the recorded replies. Output goes to `results/replay/`,
   so the official results are untouched; delete that folder after recording.
3. Point at the first three lines: `b12 … tests:green agent:caught`, `b20 … tests:green
   agent:caught`, `c01 … agent:ok`. Do not read the table below: it covers these 3 PRs only.
4. After recording: `rm -r results/replay`.
