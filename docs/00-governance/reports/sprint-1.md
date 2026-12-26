# Sprint 0 -Foundation

> **Mục tiêu Sprint (Sprint Goal):** Tiến hành phân tích nghiệp vụ, thể hiện các sơ đồ, luồng kỹ thuật nghiệp vụ để đầu ra có các file tài liệu chuẩn, các luồng kĩ thuật chuẩn.

---

## 1. Thông tin chung

| Hạng mục                | Nội dung                              |
| :---------------------- | :------------------------------------ |
| **Thời gian**           | `12/12/2026` – `24/12/2026` (13 ngày) |
| **Môi trường Demo**     | N/A                                   |
| **Release Branch**      | Thuộc Release V1.0.0                  |
| **Người điều phối**     | Hoàng Gia Bảo                         |
| **Thành viên tham gia** | Hoàng Gia Bảo, Văn Ngọc Phương        |

---

## 2. Bảng công việc

> **Quy ước trạng thái:** `To Do` → `In Progress` → `In Review` → `Done` | `Implement`  
> Chi tiết tại Jira Sprint-0

---

## 3. Tiêu chuẩn đánh giá hoàn thành

Một task chỉ được chuyển sang trạng thái **`Done`** khi đạt đủ các điều kiện sau:

- Code đã đẩy lên nhánh riêng, tạo Pull Request và pass build/lint.
- Đã có ít nhất 1 thành viên khác review (hoặc tự check kỹ theo checklist) và merge vào nhánh chung.
- Đã test luồng chính (happy case) và tối thiểu 1–2 case lỗi phổ biến (nhập sai, thiếu dữ liệu, mất quyền).
- Đã cập nhật tài liệu API (Swagger/Postman) hoặc file `.env.example` nếu có thay đổi cấu hình.
- Nếu là tài liệu thì đã được team đọc qua, góp ý và chốt nội dung.

---

## 4. Vướng mắc

| Ngày | Vấn đề đang kẹt (Blocker) | Task ảnh hưởng | Hướng xử lý / Người hỗ trợ | Trạng thái |
| :--- | :------------------------ | :------------: | :------------------------- | :--------: |
| xx   | Mẫu dùng chung            |   `RAS-XXX`    | Test                       |   Đã gỡ    |

---

## 5. Báo cáo & Kịch bản Demo

### 5.1. Tổng kết nhanh

- **Tỷ lệ hoàn thành:** `96%`
- **Điểm nổi bật:**
  - [VD: Tính năng 1 đã chạy ổn định trên Staging]
  - [VD: Tính năng 2 đã hoàn thiện và pass test]
- **Task dời sang Sprint sau**
  -SRS tiếp tục được triển khai xuyên suốt dự án, bản v1.0.0 chỉ là bản khởi tạo

### 5.2. Kịch bản Demo

> Trên đây chỉ là ví dụ, sprint-1 chưa có task demo

| STT | Tính năng Demo       | Luồng thao tác (Input → Kết quả kỳ vọng)                                         | Môi trường / Công cụ | Người trình bày |
| :-: | :------------------- | :------------------------------------------------------------------------------- | :------------------: | :-------------: |
|  1  | Đăng ký & Xác thực   | Nhập email mới → Bấm Đăng ký → Mở mail xác nhận → Tài khoản chuyển sang `active` |     Web Staging      |      @DevB      |
|  2  | Kiểm tra bảo mật API | Gọi API lấy thông tin user không kèm Token → Trả về `401 Unauthorized`           |  Postman / Swagger   |      @DevA      |
|  3  | Xử lý lỗi đầu vào    | Nhập trùng email đã đăng ký → Hiển thị thông báo lỗi rõ ràng, không crash        |     Web Staging      |      @DevB      |

---

## 6. Rút kinh nghiệm nhanh

- **Giữ nguyên (Keep):**
  - [VD: Chốt API contract bằng Postman từ Thứ 2 nên FE không bị chờ BE.]
- **Cần cải thiện (Improve):**
  - [VD: Thứ 6 mới merge code dồn dập dễ gây conflict trước giờ demo.]
- **Hành động cho Sprint sau (Action Items):**
  - [ ] [VD: Code freeze trước 18h Thứ 6 để sáng Thứ 7 chỉ chạy test luồng demo — **Phụ trách:** Cả team]

---

## 7. Họp hằng ngày

| Thời điểm                | Hoạt động        |  Thời lượng  | Mục tiêu                                                                                         |
| :----------------------- | :--------------- | :----------: | :----------------------------------------------------------------------------------------------- |
| **Chủ nhật**             | Sprint Planning  |  30–45 phút  | Chốt Sprint Goal, chia task, ước lượng giờ, thống nhất API contract.                             |
| **Thứ 3 – Thứ 7 (Sáng)** | Dev & Quick Sync | 10 phút/ngày | Báo cáo 3 ý: _Hôm qua làm gì – Hôm nay làm gì – Có kẹt gì không?_ trong mục `Daily Meet History` |
