#AWADSeminar23KTPM1

Seminar F3 - Agent code review in CI: AI có bắt được bug mà test bỏ sót không?

Test chỉ kiểm tra những gì người viết test nghĩ tới. Nhóm mình thử gắn thêm một bước AI review vào CI (đã có lint và test) rồi đo xem nó có đáng không.

Nhóm tạo 30 PR giả trên một web app nhỏ: 10 bug test bắt được, 10 bug test bỏ sót, 10 PR sạch. Mỗi PR chạy qua CI có và không có AI, lặp 5 lần, chấm tự động bằng code.

Kết quả với Gemini 3.5 Flash-Lite: AI bắt được 7/10 bug mà test bỏ sót, cả 5 lần như nhau, và không chặn nhầm PR sạch nào. Mỗi PR chậm thêm khoảng 3,7 giây, chi phí khoảng 0,0005 USD theo giá Standard (0 đồng trên free tier).

Điều bất ngờ: 3 bug AI không bao giờ bắt được đều phá một luật không nằm trong tài liệu AI được đọc. Nên AI review là người đọc thứ hai, không thay được test.

Repo có đủ log để chấm lại mà không cần API key: npm run measure -- --replay.

Video thuyết trình: https://youtu.be/9IL26jHp9sU

Repo, code và log để kiểm tra lại: https://github.com/DuyITLOR/agent-review-ci

Nhóm: 23127178 Lê Nhựt Duy · 23127334 Nguyễn Thành Dâng · 23127344 Trương Thành Đạt
