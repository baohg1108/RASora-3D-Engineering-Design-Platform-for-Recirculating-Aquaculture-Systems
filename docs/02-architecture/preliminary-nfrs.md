# RASora – Preliminary Non-Functional Requirements (NFRs)

| Thông tin           | Nội dung                                                                      |
| ------------------- | ----------------------------------------------------------------------------- |
| Dự án               | RASora – 3D Engineering Design Platform for Recirculating Aquaculture Systems |
| Ngày lập            | 22/12/2026                                                                    |
| Người lập           | Văn Ngọc Phương                                                               |
| Người duyệt dự kiến | Hoàng Gia Bảo – Project Leader                                                |
| Trạng thái          | Proposed – Chờ review                                                         |

## 1. Purpose and Scope – Mục đích và phạm vi

Tài liệu xác định các yêu cầu phi chức năng sơ bộ có ảnh hưởng trực tiếp đến kiến trúc RASora, tập trung vào Performance (hiệu năng), Security (bảo mật) và Availability (tính sẵn sàng), theo mô tả task RAS-20.

Các chỉ tiêu được tổng hợp từ SRS v0.3 – bản dự thảo có Use Case UC-01 đến UC-15, Chương 4, và liên kết với các ADR kiến trúc. Đây là mục tiêu kiểm thử MVP đề xuất, chưa phải kết quả đo hoặc cam kết SLA (Service Level Agreement) của hệ thống đã triển khai. Không thay thế Chương 4 của SRS; nếu SRS trong repository có phiên bản mới hơn, cần đối chiếu mã và ngưỡng trước khi duyệt.

## 2. Performance – Hiệu năng

- **Engineering Calculation (NFR-05, Must):** Một lượt tính toán RAS hợp lệ trên dự án chuẩn có thời gian xử lý p95 không quá 2 giây, đo với 30 lần chạy, không bao gồm AI.
- **3D Workspace (NFR-06, Must):** Duy trì FPS trung vị tối thiểu 30 khi thao tác chọn, di chuyển, xoay và quan sát mô hình gồm 50 thiết bị và 100 đoạn ống chuẩn trong 60 giây; không treo hoặc mất dữ liệu.
- **API Response Time (NFR-07, Should):** API đọc/lưu thông thường có thời gian phản hồi p95 không quá 2 giây với 10 phiên đồng thời.
- **Proposal Export (NFR-07, Should):** Tạo PDF của dự án chuẩn trong tối đa 15 giây, không tính thời gian tải tệp qua mạng phía người dùng. Nếu xử lý nền, đo từ lúc tiếp nhận hợp lệ đến lúc kết quả sẵn sàng, không đánh đồng thời gian trả jobId với thời gian hoàn tất.
- **Load and Scalability (NFR-21, Should):** Khi thử nghiệm 20 phiên đồng thời, 100 dự án giả lập và 10 phiên bản mỗi dự án trong 10 phút, p95 API đọc thông thường không quá 3 giây, không phát sinh lỗi dữ liệu và tỷ lệ yêu cầu thất bại ngoài lỗi chủ động dưới 1%.

**Ảnh hưởng đến kiến trúc:**

- Tách bộ tính toán, logic nghiệp vụ và giao diện 3D; tối ưu truy vấn PostgreSQL, index và tài nguyên Three.js theo kết quả đo.
- Áp dụng xử lý nền cho AI, xuất proposal và các tác vụ lâu theo ADR-005; giới hạn concurrency để không ảnh hưởng API chính.
- Đo và ghi nhận thời gian xử lý API, job, tài nguyên hệ thống và FPS trong môi trường staging.

## 3. Security – Bảo mật

- **Authentication and Session (NFR-09, Must):** Xác thực Google theo ADR-006; kiểm tra phiên/token tại backend, thực hiện hết hạn và thu hồi khi đăng xuất theo cơ chế đã thống nhất.
- **Authorization (NFR-08, Must):** Áp dụng RBAC kết hợp quyền theo dự án và phiên bản thiết kế. 100% ca kiểm thử trái quyền hoặc truy cập chéo dự án phải bị từ chối; ca truy cập hợp lệ phải thành công. Customer không có quyền chỉnh sửa BOQ hoặc thiết kế 3D.
- **Secure Communication (NFR-09, Must):** Web/API sử dụng HTTPS khi triển khai; bảo vệ thông tin xác thực, không ghi mật khẩu, token hay secret vào log hoặc repository.
- **Input Validation (NFR-10, Must):** Kiểm tra kiểu, phạm vi, dữ liệu bắt buộc và giới hạn tệp tại server; bộ ca dữ liệu không hợp lệ, XSS/injection và tệp quá giới hạn không được làm sai dữ liệu hoặc lộ thông tin.
- **Audit Logging (NFR-13, Must):** Ghi dấu vết thao tác phân quyền, sửa dữ liệu tham chiếu, thay đổi phiên bản, phê duyệt và phát hành. Mỗi sự kiện trong bộ ca mẫu truy vết được người thực hiện, thời điểm, đối tượng và kết quả; chỉ người có quyền được xem log bảo vệ.
- **Data Privacy (NFR-23, Must):** Chỉ thu thập và chia sẻ dữ liệu cần thiết; 100% ca thử truy cập trái quyền vào hồ sơ cá nhân phải bị từ chối. Dữ liệu gửi AI và xuất PDF chỉ gồm trường được phép. Chính sách retention cần được duyệt trước khi phát hành thực tế.

**Ảnh hưởng đến kiến trúc:**

- Sử dụng reverse proxy, Identity & Access Module, authentication/authorization guard và kiểm tra quyền nghiệp vụ tại backend theo ADR-006.
- Database và file lưu trữ chỉ cho phép truy cập từ thành phần được cấp quyền; phân tách cấu hình và secrets theo từng môi trường.
- Kiểm tra quyền truy cập trong API, tác vụ nền và quá trình tải proposal/model 3D; không coi việc ẩn chức năng tại UI là đủ.

## 4. Availability – Tính sẵn sàng và khả năng phục hồi

- **Service Availability (NFR-20, Should):** Đạt mục tiêu từ 99% trong cửa sổ 7 ngày staging đối với các nghiệp vụ trọng yếu: đăng nhập, mở dự án, lưu phiên bản và kiểm tra quy tắc. Thăm dò mỗi phút; loại trừ thời gian bảo trì đã thông báo trước.
- **Backup and Recovery (NFR-15, Must):** Đề xuất sao lưu mỗi 24 giờ, RPO không quá 24 giờ và RTO không quá 4 giờ trong môi trường thử nghiệm; kiểm thử phục hồi ít nhất một lần và đối chiếu phiên bản thiết kế, BOQ cùng tài nguyên lưu trữ.
- **Failure Recovery (NFR-14, Must):** Lỗi tính toán, lưu mặt bằng, mất mạng hoặc AI không được làm mất phiên bản đã lưu. Khi thử lại không tạo kết quả hoặc BOQ trùng; không công bố phiên bản lỗi.
- **External Dependency (NFR-17, Must):** Lỗi dịch vụ AI không được thay đổi kết quả xác minh rule-based hoặc tự động phê duyệt thiết kế. Kiểm thử tối thiểu 10 lỗi mẫu theo SRS. Sự cố AI không tính là lỗi toàn hệ thống khi các nghiệp vụ trọng yếu vẫn hoạt động.
- **Monitoring and Diagnostics (NFR-22, Must):** Kiểm thử ít nhất 5 loại sự cố giả lập (tính toán, lưu bản, xác thực, AI, PDF); mỗi sự cố có log với mã tương quan, thời điểm, loại lỗi và thành phần liên quan để truy vết. Theo dõi trạng thái dịch vụ và thời gian phản hồi.

**Ảnh hưởng đến kiến trúc:**

- Docker Compose, health check, backup/restore, staging và quy trình rollback theo ADR-003.
- Đảm bảo lưu dữ liệu nhất quán theo ADR-004; job bền vững, retry giới hạn và idempotency theo ADR-005.
- Không bắt buộc triển khai hạ tầng high availability nhiều máy chủ trong MVP. Một VPS là điểm lỗi chung; cần đo khả năng đáp ứng mục tiêu staging, chuẩn bị bản demo dự phòng và cập nhật phương án nếu không đạt.

**Cách đo availability:**

`Availability (%) = (Số lần thăm dò thành công / Tổng số lần thăm dò theo lịch ngoài bảo trì đã thông báo) × 100`

Các thăm dò phải kiểm tra khả năng phục vụ nghiệp vụ trọng yếu, không chỉ trạng thái container đang chạy. RPO (Recovery Point Objective) là mức mất dữ liệu tối đa theo thời gian; RTO (Recovery Time Objective) là thời gian khôi phục mục tiêu.

## 5. Verification – Điều kiện kiểm thử và nghiệm thu

- Môi trường đo: staging, dữ liệu giả lập; dự án chuẩn gồm 50 thiết bị, 100 đoạn ống; ca tính toán tham chiếu cá rô phi Nile theo SRS.
- Máy mục tiêu đề xuất: 4 lõi, RAM tối thiểu 8 GB, trình duyệt Chrome hỗ trợ WebGL2. Test Plan cần ghi GPU/driver, phiên bản trình duyệt, cấu hình backend, mạng, thiết bị mobile, số mẫu và thời gian đo.
- p95 là phân vị thứ 95 của thời gian xử lý, tức ít nhất khoảng 95% mẫu đo có thời gian không vượt ngưỡng tương ứng.
- Must và Should kế thừa mức ưu tiên M/S của SRS dự thảo. Các ngưỡng chưa được xác nhận bằng kiểm thử thực tế; chỉ thay đổi sau khi nhóm thống nhất và cập nhật đồng thời SRS/Test Plan.
- Các yêu cầu kỹ thuật khác như độ chính xác công thức, nhất quán phiên bản, usability, compatibility và maintainability được quy định chi tiết tại SRS, không lặp lại trong task sơ bộ này.

### RAS-20 Completion Checklist

- [x] Xác định các yêu cầu sơ bộ về Performance.
- [x] Xác định các yêu cầu sơ bộ về Security.
- [x] Xác định các yêu cầu sơ bộ về Availability.
- [x] Liên kết chỉ tiêu SRS và các quyết định kiến trúc liên quan.
- [ ] Đối chiếu phiên bản SRS mới nhất trong repository và xác nhận chỉ tiêu với nhóm.
- [ ] Project Leader review tài liệu; cập nhật trạng thái Accepted sau khi được duyệt.
- [ ] Commit tài liệu, tạo Pull Request và gắn link vào Jira RAS-20.
