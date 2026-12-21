# RASora – Release Roadmap

|                     |                                    |
| ------------------- | ---------------------------------- |
| **Ticket**          | RAS-10                             |
| **Phiên bản**       | 0.0.1 – DRAFT                      |
| **Ngày**            | 21/12/2026                         |
| **Người lập**       | Hoàng Gia Bảo                      |
| **Thời gian dự án** | 12/12/2026 → 27/02/2027 (~11 tuần) |
| **Nhận xét**        | Cuối mỗi sprint                    |

---

## 1. Mục đích và phạm vi

Phác thảo lộ trình phát hành ở mức tổng quan cho dự án RASora. Đây là bản _rough_: dùng khoảng thời gian, không cam kết ngày cho từng tính năng; cập nhật lại sau Sprint 1–2 khi có tốc độ làm việc thực tế.

So với proposal gốc (14 tuần):

- Rút còn ~11 tuần.
- Bỏ ứng dụng Flutter; phần review/feedback của Head Designer và Customer làm trên web responsive.
- Các work package làm song song, không bắt buộc đúng thứ tự gốc.

## 2. Timeline

| Sprint                                                  | Thời gian               | Nội dung chính                                                                                                                                                                                                                                     | Kết quả cuối sprint                            |
| ------------------------------------------------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| **Sprint 0 – Foundation**                               | 12/12/2026 → 23/12/2026 | URD, SRS; chốt phạm vi (loài, thiết bị, mô hình tính toán, thao tác layout); reference calc cases + sai số chấp nhận; acceptance criteria; roadmap; setup Jira, repo                                                                               | Bộ tài liệu nền được duyệt                     |
| **Sprint 1 – Core Platform**                            | 24/12/2026 → 06/01/2027 | Đăng nhập Google; phân quyền 4 role; CRUD project và đầu vào thiết kế; schema DB; catalog loài/thiết bị mẫu; khởi tạo web (login, quản lý project); Docker, CI; SAD, DDD, API spec nháp                                                            | Backend nền và web login/project chạy được     |
| **Sprint 2 – Engineering Engine**                       | 07/01/2027 → 20/01/2027 | Validate input/đơn vị; engine tính toán (mass balance, lọc sinh học, thủy lực, bơm); chọn thiết bị, process train; BOQ v1; giao diện nhập liệu, kết quả, chọn thiết bị; Three.js scene cơ bản; rule verification v1; test calc với reference cases | Tính đúng reference cases, có BOQ v1           |
| **Sprint 3 – Design Workspace**                         | 21/01/2027 → 03/02/2027 | Editor 2D/3D (đặt, di chuyển, xoay, nối thiết bị); phát hiện xung đột; lưu/tải layout theo version; layout cập nhật BOQ; cảnh báo kết quả lỗi thời khi input đổi; rule verification v2; test layout và phân quyền; **chốt scope Must**             | Thiết kế được mặt bằng 2D/3D, lưu theo version |
| **Sprint 4 – Proposal & Review** _(Tết, giảm tải ~50%)_ | 04/02/2027 → 17/02/2027 | Giao việc, submit, review, duyệt; xuất proposal; giao diện Head Designer và Customer; so sánh phương án; AI giải thích verification (nếu kịp); hướng dẫn sử dụng bản nháp                                                                          | Luồng review và xuất proposal chạy trên web    |
| **Sprint 5 – Release Candidate**                        | 18/02/2027 → 25/02/2027 | Test E2E; sửa lỗi; deploy + backup DB; dự án demo chạy trọn luồng; hoàn thiện tài liệu; slide bảo vệ; code freeze                                                                                                                                  | Bản nộp / bảo vệ                               |

## 3. Ưu tiên và quy tắc cắt phạm vi

| Mức                              | Hạng mục                                                                                                                                                      |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Must**                         | Auth + phân quyền, quản lý project, engine tính toán, chọn thiết bị + BOQ, editor 2D/3D cơ bản, version, xuất proposal, luồng review/duyệt, rule verification |
| **Should**                       | So sánh phương án, customer feedback, kiểm tra xung đột đầy đủ, bộ tài liệu đủ (URD, SRS, SAD, DDD, API, test plan/result, hướng dẫn)                         |
| **Could** (cắt đầu tiên nếu trễ) | AI giải thích verification, activity log MongoDB, inventory/doanh thu, piping nâng cao                                                                        |

- Cuối Sprint 3, nếu trễ quá 20%: bỏ toàn bộ mục Could, giữ nguyên Must.
- Sprint 4 chỉ có ~50% công suất do Tết: ưu tiên giao việc/review, xuất proposal, giao diện Head Designer; phần còn lại dời sang Sprint 5 hoặc cắt.

## 4. Ngoài phạm vi

- Ứng dụng mobile Flutter.
- Bản vẽ thi công và kiểm định kỹ thuật chính thức: kết quả chỉ phục vụ thiết kế sơ bộ và proposal, cần chuyên gia xác nhận trước khi thi công.
- Loài và thiết bị ngoài catalog demo đã thống nhất.
