# Talk

Recorded talk (at most 8 minutes, viewable by anyone with the link): **TODO: YouTube link**

Chapters: **TODO** after recording, e.g. 0:00 A (slides 1–5) · 2:30 B (slides 6–9, demo) · 5:00 C (slides 10–14).

The talk is spoken in **Vietnamese**, which the brief allows; the slides (`slides.pdf`) are in
English. Every number below is in `REPORT.md` §3 and `results/summary.md`.

## Running order

| Slide | Speaker | Time | Content |
|---|---|---|---|
| 1 cover | A | 0:20 | Team, topic |
| 2 question | A | 0:30 | The question |
| 3 gap | A | 0:30 | Why tests leave a gap (example `b18`) |
| 4 setup | A | 0:40 | Baseline vs change: one step |
| 5 corpus | A | 0:30 | 30 fake PRs |
| 6 scoring | B | 0:35 | What counts as caught, false alarm, invented |
| 7 run | B | 1:15 | Demo: `npm run measure -- --only b20,b14,c01 --runs 1`, or the log |
| 8 headline | B | 0:35 | 7/10, 0 false alarms |
| 9 breakdown | B | 0:40 | What it never caught, and why |
| 10 cost | C | 0:30 | 3.7 s, about USD 0.0005 per PR |
| 11 ci | C | 0:30 | The same reviewer as a CI job |
| 12 recommend | C | 0:40 | When to add it, when not to rely on it |
| 13 limits | C | 0:30 | What would change the result |
| 14 rerun | C | 0:25 | Re-run without a key; closing line |
| | | **7:50** | |

Speakers: **A = Lê Nhựt Duy (23127178)**, **B = Nguyễn Thành Dâng (23127334)**, **C = Trương Thành Đạt (23127344)**.
The talk opens with the question (slide 2) and ends with the recommendation and how to re-run it.

## Script (Vietnamese)

Lời nói đầy đủ cho từng slide, khớp với `slides.pdf`. Phần trong [ngoặc vuông] là thao tác, không đọc.

### Slide 1 · Bìa (Duy, 0:20)
*Trên slide (trang 1/14): “Does an LLM reviewer catch the bugs our tests miss?”*
Em chào thầy và các bạn. Nhóm em gồm ba người: em là Lê Nhựt Duy, cùng với Nguyễn Thành Dâng và Trương Thành Đạt. Topic của nhóm là F3, Agent code review in CI, tức là cho AI vào review code ngay trong CI.

### Slide 2 · Câu hỏi (Duy, 0:30)
*Trên slide (trang 2/14): “1. The question”*
Câu hỏi nhóm đặt ra là: một CI đã có lint, unit test và contract test rồi, thì gắn thêm một bước AI review có đáng không? Để trả lời, nhóm đo ba con số. Một: trong các bug mà test bỏ sót, AI chặn được bao nhiêu phần trăm. Hai: trong các PR sạch, AI chặn nhầm bao nhiêu phần trăm. Ba: mỗi PR tốn thêm bao nhiêu giây và bao nhiêu tiền. Baseline để so là đúng CI đó nhưng không có AI.

### Slide 3 · Vì sao hỏi (Duy, 0:30)
*Trên slide (trang 3/14): “1. Why ask: tests only check what someone wrote a test for”*
Vì test chỉ kiểm tra những gì người viết test nghĩ tới. Bên trái là ba luật trong contract của endpoint publish, bên phải là những gì test thật sự kiểm. Ví dụ contract nói người ngoài lớp, kể cả sinh viên lớp khác, phải nhận 404 giống như lab không tồn tại; nhưng test chỉ kiểm TA lớp khác, không kiểm sinh viên lớp khác. Nên một PR trả 403 cho mọi sinh viên, tức là để lộ lab có tồn tại, thì CI vẫn xanh. Mỗi chỗ hở như vậy là một bug trong bộ thử của nhóm. Câu hỏi là: một AI đọc diff và contract có lấp được khoảng trống này không?

### Slide 4 · Một thay đổi (Duy, 0:40)
*Trên slide (trang 4/14): “2. Method: baseline and change differ in exactly one step”*
Để so cho công bằng, hai phiên bản chỉ khác nhau đúng một bước. Baseline chạy `npm run check`: ESLint, Prettier, 5 unit test và 9 contract test. Phiên bản có AI chạy y như vậy, cộng thêm một lần gọi model: đưa vào diff của PR và file contract, model trả về JSON là chặn hay không, kèm dòng code bị lỗi. AI chỉ được chặn theo 7 loại lỗi liệt kê sẵn, không chắc thì phải cho qua. Mọi thứ khác giữ cố định: cùng app, cùng 30 PR, cùng prompt, model Gemini 3.5 Flash-Lite, temperature 0, chạy trên cùng một máy.

### Slide 5 · Bộ 30 PR (Duy, 0:30)
*Trên slide (trang 5/14): “2. Method: 30 fake pull requests against a clean app”*
Dữ liệu thử là 30 PR giả, áp lên một bản app sạch. 10 PR có bug mà test bắt được, ví dụ trả 403 thay vì 404. 10 PR có bug mà test bỏ sót, ví dụ SQL injection qua token, hay sinh viên xem được danh sách chấm bài. Và 10 PR sạch, chỉ đổi tên, refactor, thêm comment. Mỗi bug test bỏ sót đều có một probe: chạy qua trên app sạch, fail trên app có bug, để chứng minh đó là bug thật. Phần tiếp theo mời Dâng.

### Slide 6 · Cách chạy và cách chấm (Dâng, 0:35)
*Trên slide (trang 6/14): “2. Method: every PR, every run, tests first, then the reviewer”*
Cảm ơn Duy. Mỗi PR, mỗi lần chạy đều qua bốn bước: áp patch vào một bản copy mới của app, chạy test, cho AI đọc diff và contract, rồi ghi kết quả vào thư mục `results`. Cách chấm hoàn toàn bằng code, không dùng AI chấm AI. Một bug tính là bắt được khi AI chặn và trích đúng một dòng mà PR đã sửa. Chặn một PR sạch là báo nhầm. Còn trích một dòng không có trong diff thì tính là bịa.

### Slide 7 · Demo (Dâng, 1:15)
*Trên slide (trang 7/14): “3. One command, five runs, every reply recorded”*
Đây là lệnh đo, chỉ một lệnh: `npm run measure`. [Chạy `npm run measure -- --only b20,b14,c01 --runs 1` trong bản clone nháp, hoặc mở `results/run-1/`.] Em chạy thử 3 PR cho nhanh. Script copy app, áp patch, chạy test rồi gọi AI. Các bạn để ý dòng b20: đây là lỗi SQL injection, test vẫn xanh, nhưng AI chặn và trích đúng dòng nối chuỗi SQL. Dòng b14: test xanh, AI cũng cho qua, tức là bug này lọt cả hai. Dòng c01 là PR sạch, cả test lẫn AI đều cho qua, đúng như mong đợi. [Mở `results/raw/run-1/b20.json`.] Mỗi câu trả lời của model đều được lưu nguyên văn; đây là câu trả lời cho b20, có dòng code bị trích và lý do. Bản chính thức chạy đủ 30 PR, lặp 5 lần. Vì mọi câu trả lời đã được lưu, ai cũng chạy được `npm run measure -- --replay` để chấm lại, không cần API key, không tốn tiền.

### Slide 8 · Kết quả chính (Dâng, 0:35)
*Trên slide (trang 8/14): “7 / 10”*
Kết quả chính: trong 10 bug mà test bỏ sót, AI chặn đúng dòng được 7 bug, tức 70%. Điều đáng chú ý là cả 5 lần chạy đều ra đúng 7 bug đó, không dao động. Và quan trọng không kém: không có PR sạch nào bị chặn nhầm, ở cả 5 lần.

### Slide 9 · Bảng số liệu (Dâng, 0:40)
*Trên slide (trang 9/14): “3. What each gate caught (median of 5 runs)”*
Nhìn vào bảng: chỉ có test thì CI bắt được 10 trên 20 bug; thêm AI thì lên 17 trên 20. Báo nhầm 0 trên 10, không có finding nào bịa. Ba bug AI không bao giờ bắt được là b02, b14 và b16. Điểm chung của cả ba: luật bị phá không nằm trong contract mà AI được đọc, ví dụ luật chấm điểm nằm trong một file khác, ngoài diff. Nhóm cũng đoán sai: trước khi chạy, nhóm dự đoán AI chỉ bắt được 2 đến 4 bug, thực tế là 7. Phần cuối mời Đạt.

### Slide 10 · Chi phí (Đạt, 0:30)
*Trên slide (trang 10/14): “3. What one PR pays for the extra reader”*
Cảm ơn Dâng. Vậy cái giá là bao nhiêu? Chỉ chạy test mất 2,3 giây mỗi PR, AI thêm 3,7 giây. Mỗi lần gọi tốn khoảng 1.242 token vào và 62 token ra. Nhóm chạy free tier nên 0 đồng; tính theo giá Standard thì khoảng 0,0005 USD một PR, tức chừng nửa đô cho 1.000 PR. Cái giá ẩn là công người: mỗi lần báo nhầm là một PR phải đọc lại. Ở đây số báo nhầm là 0.

### Slide 11 · Trong CI thật (Đạt, 0:30)
*Trên slide (trang 11/14): “4. The same reviewer, as a CI job”*
Ngoài phần đo, nhóm gắn reviewer này vào CI thật trên GitHub. Job `gates` chạy test và phải xanh mới được merge. Job `agent-review` comment thẳng lên dòng code bị lỗi. Như trong hình là PR số 4: trông như một PR refactor nhưng chứa SQL injection; test xanh, AI chặn ở dòng 34 và ghi rõ vi phạm luật nào trong contract. Nếu API lỗi thì job cho qua, không chặn nhầm.

### Slide 12 · Khuyến nghị (Đạt, 0:40)
*Trên slide (trang 12/14): “4. Recommendation”*
Khuyến nghị của nhóm: nên gắn AI review như một bước chặn thật, khi luật quan trọng đã được viết thành văn bản và diff cho thấy thay đổi. Trên app này, nó đưa số bug bị chặn từ 10 lên 17 trên 20, không báo nhầm, tốn chưa tới 4 giây mỗi PR. Nhưng đừng trông cậy vào nó khi luật nằm ngoài những gì nó được đọc; cả 3 bug lọt đều như vậy, lúc đó nên viết test. Đừng dùng nó thay cho test. Với diff lớn hay contract mơ hồ, nên chạy chế độ warn trước để đếm báo nhầm. Tóm lại: test vẫn là cổng chính, AI chỉ bổ sung.

### Slide 13 · Giới hạn (Đạt, 0:30)
*Trên slide (trang 13/14): “4. Limits: what would change the result”*
Kết quả này có giới hạn. Bộ bug do nhóm tự viết trên một app nhỏ, bug thật phức tạp hơn. AI chỉ thấy diff và contract, không thấy phần code còn lại. Prompt liệt kê đúng các loại lỗi mà bộ bug dùng, prompt chung chung có thể bắt ít hơn. Và nhóm chỉ thử một model, một prompt.

### Slide 14 · Chạy lại (Đạt, 0:25)
*Trên slide (trang 14/14): “4. Re-run it yourself, from a fresh clone, without a key”*
Cuối cùng, ai cũng có thể chạy lại: clone repo, `npm run setup`, rồi `npm run measure -- --replay`, không cần key. Kết luận: AI review bắt được phần lớn bug mà test bỏ sót, gần như miễn phí, nhưng chỉ bắt được những gì nó được cho đọc. Em cảm ơn thầy và các bạn đã lắng nghe.

## Demo cue sheet (slide 7)

1. Terminal at the repo root, font large; `.env` already filled (never show it on screen).
2. `npm run measure -- --only b20,b14,c01 --runs 1` (about 20 s). It writes to `results/`: run it
   in a scratch clone so the official results stay untouched, or show `results/run-1/` instead.
3. Point at the lines: `b20 … tests:green agent:caught`, `b14 … agent:missed`, `c01 … agent:ok`.
4. Open `results/raw/run-1/b20.json` and show the quoted line.
