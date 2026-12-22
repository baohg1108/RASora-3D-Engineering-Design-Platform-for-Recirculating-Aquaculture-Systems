# RASora – Test Strategy (Short Version)

| Thông tin           | Nội dung                                                                      |
| ------------------- | ----------------------------------------------------------------------------- |
| Dự án               | RASora – 3D Engineering Design Platform for Recirculating Aquaculture Systems |
| Ngày lập            | 22/12/2026                                                                    |
| Người lập           | Văn Ngọc Phương                                                               |
| Người duyệt dự kiến | Hoàng Gia Bảo – Project Leader                                                |
| Trạng thái          | Proposed – Chờ nhóm phê duyệt                                                 |

## 1. Purpose and Scope – Mục đích và phạm vi

Thiết lập chiến lược kiểm thử chung cho RASora, đảm bảo các chức năng hoạt động đúng yêu cầu, dữ liệu nhất quán giữa các module và các lỗi quan trọng được phát hiện trước khi merge hoặc phát hành.

Phạm vi gồm web Next.js/Three.js, backend NestJS, ứng dụng Flutter, PostgreSQL/MongoDB, REST API, bộ tính toán kỹ thuật RAS, thiết kế 3D, BOQ (Bill of Quantities), kiểm tra rule-based, AI hỗ trợ và quy trình quản lý phiên bản, phê duyệt đề xuất.

## 2. Test Levels – Các cấp độ kiểm thử

| Cấp độ                   | Mục tiêu                                                         | Phạm vi kiểm thử RASora                                                                                                                                                                                                                | Công cụ dự kiến                                                                                  |
| ------------------------ | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Unit Testing             | Kiểm tra hàm, class và module nghiệp vụ riêng lẻ.                | Công thức RAS, đổi đơn vị, kiểm tra input, tính BOQ, các quy tắc xác minh, logic component/hook cần kiểm thử. So sánh với bài tính tham chiếu đã duyệt.                                                                                | Jest cho NestJS; Dart/Flutter test; bộ test frontend được nhóm chốt.                             |
| Integration Testing      | Kiểm tra các thành phần hoạt động cùng nhau và lưu dữ liệu đúng. | Controller–service–database, migration, transaction rollback, lưu DesignVersion, tính toán–layout–BOQ, quyền truy cập, job nền, retry và idempotency.                                                                                  | Jest, database kiểm thử PostgreSQL/MongoDB, Docker Compose.                                      |
| Contract Testing         | Đảm bảo backend và các ứng dụng sử dụng cùng hợp đồng giao tiếp. | Đối chiếu request/response, HTTP status, error format, kiểu dữ liệu, đơn vị, trường bắt buộc và version API với OpenAPI. Kiểm tra web/mobile đọc được response mẫu hợp lệ và xử lý response lỗi; phát hiện thay đổi không tương thích. | OpenAPI validation và công cụ test HTTP; Jest/Postman hoặc tương đương.                          |
| End-to-End (E2E) Testing | Kiểm tra toàn bộ luồng nghiệp vụ dưới góc nhìn người dùng.       | Đăng nhập, tạo dự án, nhập thông số, tính toán, chọn thiết bị, bố trí 3D, BOQ, xác minh, trình duyệt/phê duyệt và xem proposal theo vai trò. Kiểm tra các luồng mobile thuộc SRS.                                                      | Playwright (đề xuất cho web), Flutter integration_test (đề xuất cho mobile), môi trường staging. |

Ưu tiên tự động hóa unit, integration và contract test; duy trì số lượng E2E vừa đủ cho các luồng chính. Các thao tác 3D phức tạp cần kết hợp kiểm thử tự động với kiểm tra trực quan theo kịch bản cố định. Công cụ bổ sung chỉ được đưa vào dependency sau khi nhóm xác nhận tương thích với Tech Stack.

## 3. Coverage Targets – Mục tiêu độ bao phủ

| Phạm vi                                       | Chỉ tiêu đề xuất                                                                                    | Cách xác minh                                                                                               |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Calculation Engine và Rule-based Verification | Branch coverage >= 80% cho từng module trọng yếu, theo NFR-16 trong SRS v0.3.                       | Báo cáo Jest Coverage; đảm bảo kiểm thử nhánh hợp lệ, không hợp lệ và trường hợp biên.                      |
| Backend business logic                        | Line coverage >= 70% cho mã nghiệp vụ backend (mục tiêu bổ sung, chờ nhóm duyệt).                   | Báo cáo coverage; loại trừ file sinh tự động và cấu hình không chứa nghiệp vụ theo danh sách đã thống nhất. |
| API Contract                                  | 100% endpoint được triển khai trong phạm vi release có ca kiểm tra hợp đồng tương ứng.              | Đối chiếu test với OpenAPI; chạy ca thành công và lỗi/phân quyền áp dụng cho endpoint.                      |
| Critical E2E flows                            | 100% luồng E2E trọng yếu đã xác định cho release có ít nhất một ca test và đều đạt trước phát hành. | Kết quả test/smoke test trên staging theo ma trận vai trò.                                                  |
| Must-have requirements                        | 100% yêu cầu Must trong phạm vi release có test case hoặc tiêu chí nghiệm thu truy vết được.        | Ma trận FR/NFR – Test Case; không đồng nhất tỷ lệ truy vết với code coverage.                               |

Branch coverage là tỷ lệ nhánh rẽ của mã đã được thực thi; line coverage là tỷ lệ dòng mã đã được thực thi. Coverage không thay thế việc kiểm tra độ đúng của công thức, assertion và các tình huống lỗi. Không giảm ngưỡng hoặc loại trừ mã nghiệp vụ chỉ để đạt chỉ tiêu.

## 4. Critical Test Scenarios – Kịch bản kiểm thử trọng yếu

- **Identity & Access:** đăng nhập Google, đăng xuất, hết phiên, RBAC và truy cập chéo dự án. Dùng tài khoản giả lập hoặc test identity trong kiểm thử tự động; thử tích hợp Google bằng tài khoản kiểm thử được phép trên staging.
- **Engineering Calculation & Verification:** bộ ca vàng cá rô phi Nile, đơn vị SI, input thiếu/sai, giá trị biên, truy xuất phiên bản công thức; mục tiêu sai số tương đối <= 1% đối với phép tính số học tham chiếu khác 0, hoặc sai số tuyệt đối đã duyệt khi kết quả gần 0 (NFR-01). Không xem đây là sai số thiết kế sinh học thực tế.
- **Design Workspace & BOQ:** thêm/xoay/di chuyển thiết bị, kết nối, lưu và mở layout, xung đột, tính số lượng/chi phí và đồng bộ đúng DesignVersion. Bản đã phát hành không bị ghi đè.
- **Review & Proposal:** gửi thiết kế, review, phát hành proposal đúng phiên bản, kiểm tra quyền Head Designer/Designer/Customer, tải PDF và xác nhận/phản hồi theo SRS.
- **Background Job & AI:** lỗi/timeout AI, lỗi xuất tệp, restart, retry, tác vụ chạy lại không tạo dữ liệu trùng; AI không thay đổi kết quả rule-based hoặc tự phê duyệt thiết kế.
- **Non-functional Testing:** áp dụng Test Plan theo [Preliminary NFRs](../02-architecture/preliminary-nfrs.md), gồm API p95 <= 2 giây với 10 phiên đồng thời, 3D FPS trung vị >= 30 trên dự án chuẩn, bảo mật, availability staging >= 99%, sao lưu và phục hồi. Thử nghiệm tải, thời gian và cấu hình phải tuân điều kiện đo đã nêu trong NFR.

## 5. Test Execution and Quality Gate – Thực hiện và điều kiện nghiệm thu

| Giai đoạn               | Hoạt động                                                                                                                                                                                              |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Local development       | Lập trình viên viết test cho chức năng thay đổi, chạy lint, type check và các test liên quan trước khi commit.                                                                                         |
| Pull Request            | CI GitHub Actions chạy build, unit, integration, contract test và kiểm tra coverage theo phạm vi thay đổi; thay đổi contract phải kiểm tra consumer liên quan. Review test và kết quả trước khi merge. |
| Staging / Sprint review | Chạy E2E, regression, smoke test và kiểm thử NFR theo kế hoạch; dùng database và bộ dữ liệu giả lập tách biệt với môi trường phát hành.                                                                |
| Demo / Release          | Các test bắt buộc của release phải đạt; không còn lỗi chặn hoặc nghiêm trọng chưa xử lý, đáp ứng các tiêu chí Must và chỉ tiêu coverage đã duyệt. Project Leader xác nhận trước khi phát hành.         |

Mỗi test case có mã test, tham chiếu FR/NFR hoặc Jira task, điều kiện trước, dữ liệu, bước thực hiện, kết quả mong đợi và kết quả thực tế. Lỗi ghi nhận trên Jira kèm mức độ, bước tái hiện và bằng chứng; sau khi sửa phải chạy lại test tương ứng và regression liên quan.

Không sử dụng dữ liệu khách hàng thật, credential thật không được phép hay môi trường production để chạy test phá hủy dữ liệu.

## 6. RAS-26 Completion Checklist

- [x] Xác định bốn cấp độ kiểm thử: Unit, Integration, Contract và E2E.
- [x] Xác định phạm vi và mục tiêu coverage.
- [x] Liên kết chiến lược với SRS, NFR, Tech Stack và ADR.
- [ ] Đối chiếu SRS/Tech Stack và công cụ test thực tế; chốt ngưỡng coverage bổ sung.
- [ ] Reviewer duyệt tài liệu và chuyển trạng thái Accepted.
- [ ] Commit tài liệu, tạo Pull Request và gắn link Jira RAS-26.
