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
| 3 gap | A | 0:30 | Why tests leave a gap (example `b14`) |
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

### Slide 1 · cover (A, 0:20)
Em chào thầy và các bạn. Nhóm em gồm Duy, Dâng và Đạt, làm topic F3: Agent code review in CI.

### Slide 2 · question (A, 0:30)
Câu hỏi của nhóm: CI đã có lint và test rồi, thì gắn thêm một AI review có đáng không? Cụ thể, AI chặn được bao nhiêu phần trăm bug mà test bỏ sót, chặn nhầm bao nhiêu phần trăm PR sạch, và mỗi PR tốn thêm bao nhiêu giây, bao nhiêu tiền. Baseline là cùng CI đó nhưng không có AI.

### Slide 3 · gap (A, 0:30)
Test chỉ kiểm tra những gì người viết test nghĩ tới. Ví dụ bug b14: một PR lỡ cho sinh viên xem danh sách bài cần chấm. Không có test nào kiểm tra chuyện này, nên CI vẫn xanh và bug lọt lên production.

### Slide 4 · setup (A, 0:40)
Hai phiên bản chỉ khác đúng một bước. Baseline chạy `npm run check`: lint, format, 5 unit test, 9 contract test. Phiên bản có AI chạy thêm một lần gọi model: đưa diff của PR và file contract, model trả về JSON là chặn hay không, kèm dòng code bị lỗi. Giữ cố định: app, prompt, model Gemini 3.5 Flash-Lite, temperature 0 và máy chạy.

### Slide 5 · corpus (A, 0:30)
Nhóm tạo 30 PR giả trên một app sạch: 10 bug test bắt được, 10 bug test bỏ sót, và 10 PR sạch chỉ đổi tên hay thêm comment. Mỗi bug test bỏ sót đều có một probe chứng minh đó là bug thật. Giờ mời Dâng.

### Slide 6 · scoring (B, 0:35)
Cảm ơn Duy. Cách chấm hoàn toàn bằng code. Một bug tính là "bắt được" khi AI chặn và trích đúng một dòng mà PR thêm hoặc xoá. Chặn PR sạch là báo nhầm. Trích một dòng không có trong diff là bịa.

### Slide 7 · run (B, 1:15)
Đây là lệnh đo. (Chạy `npm run measure -- --only b20,b14,c01 --runs 1` hoặc mở `results/run-1/`.) Với mỗi PR, script copy app, áp patch, chạy test, rồi gọi AI. b20 là lỗi SQL injection: test xanh, nhưng AI chặn và trích đúng dòng nối chuỗi SQL. b14: test xanh, AI cũng cho qua. c01 là PR sạch: cả hai đều cho qua. Bản chính thức chạy 30 PR, lặp 5 lần, mọi câu trả lời của model đều được lưu lại.

### Slide 8 · headline (B, 0:35)
Kết quả chính: trong 10 bug test bỏ sót, AI bắt được 7, tức 70%, và cả 5 lần chạy đều giống nhau. Cả gate từ 10 trên 20 bug lên 17 trên 20. Quan trọng là 0 trên 10 PR sạch bị chặn nhầm, ở cả 5 lần, và không có finding nào bịa.

### Slide 9 · breakdown (B, 0:40)
Ba bug AI không bao giờ bắt được là b02, b14 và b16. Điểm chung: luật bị phá **không nằm trong contract mà AI được đọc**. Contract chỉ mô tả endpoint publish; giá trị hợp lệ của decision nằm trong ràng buộc CHECK của database, còn luật chấm điểm nằm trong file khác. Nhóm cũng đoán sai: dự đoán AI chỉ bắt 2 đến 4 bug, thực tế bắt 7. Mời Đạt.

### Slide 10 · cost (C, 0:30)
Cảm ơn Dâng. Cái giá: mỗi PR chậm thêm 3,7 giây, trên một gate vốn mất 2,3 giây. Mỗi PR tốn khoảng 1.242 token vào và 62 token ra. Free tier là 0 đồng; quy theo giá Standard thì khoảng 0,0005 USD một PR, tức chừng nửa đô cho 1.000 PR.

### Slide 11 · ci (C, 0:30)
Trong CI, cùng reviewer đó chạy thành job `agent-review` trên mỗi PR, comment kết quả lên PR, và chặn merge nếu AI chặn. Nếu API lỗi thì cho qua, không chặn nhầm.

### Slide 12 · recommend (C, 0:40)
Khuyến nghị của nhóm: nên gắn, để chặn thật, khi luật quan trọng đã được viết thành văn bản và diff cho thấy thay đổi. Không nên trông cậy vào nó khi luật không nằm trong những gì nó đọc được; khi đó nên viết test. Và đừng dùng nó thay cho test. Với diff lớn, nên chạy chế độ warn trước để đếm báo nhầm.

### Slide 13 · limits (C, 0:30)
Giới hạn: bộ bug do nhóm tự viết trên một app nhỏ; prompt liệt kê đúng 7 loại lỗi mà bộ bug lấy ra; chỉ một model, một prompt. Diff lớn hơn, contract mơ hồ hơn, hay model khác đều có thể cho kết quả khác.

### Slide 14 · rerun (C, 0:25)
Ai cũng chạy lại được: clone repo, `npm run setup`, rồi `npm run measure -- --replay` để chấm lại từ các câu trả lời đã lưu, không cần key. Kết luận: AI review bắt được phần lớn bug mà test bỏ sót, gần như miễn phí, nhưng chỉ bắt được những gì nó được cho đọc. Cảm ơn thầy và các bạn.

## Demo cue sheet (slide 7)

1. Terminal at the repo root, font large; `.env` already filled (never show it on screen).
2. `npm run measure -- --only b20,b14,c01 --runs 1` (about 20 s). It writes to `results/`: run it
   in a scratch clone so the official results stay untouched, or show `results/run-1/` instead.
3. Point at the lines: `b20 … tests:green agent:caught`, `b14 … agent:missed`, `c01 … agent:ok`.
4. Open `results/raw/run-1/b20.json` and show the quoted line.
