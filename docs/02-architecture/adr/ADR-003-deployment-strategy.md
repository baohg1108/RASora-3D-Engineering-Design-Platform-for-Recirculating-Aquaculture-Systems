# ADR-003 – Chiến lược triển khai hệ thống (Deployment Strategy)

| Thông tin           | Nội dung                       |
| ------------------- | ------------------------------ |
| Dự án               | RASora                         |
| Ngày lập            | 20/12/2026                     |
| Người lập           | Văn Ngọc Phương                |
| Người duyệt dự kiến | Hoàng Gia Bảo – Project Leader |
| Trạng thái          | Proposed – Chờ nhóm phê duyệt  |

## 1. Context – Bối cảnh

RASora cần triển khai web Next.js, API NestJS, PostgreSQL, MongoDB và ứng dụng Flutter để kiểm thử quy trình thiết kế, xem phương án 3D, quản lý phiên bản và phê duyệt đề xuất. Các môi trường cần hạn chế khác biệt cấu hình, bảo vệ dữ liệu, hỗ trợ kiểm thử và phục hồi khi phát hành gặp lỗi.

Nhóm có hai thành viên và thời gian Capstone 14 tuần. Giải pháp triển khai phải dễ thiết lập, chi phí phù hợp, đủ ổn định cho staging và buổi demo. Proposal chưa quy định nhà cung cấp hosting cụ thể, vì vậy quyết định này tập trung vào mô hình triển khai thay vì cam kết một dịch vụ thương mại.

## 2. Decision – Quyết định

Đề xuất đóng gói web và backend bằng Docker, điều phối các dịch vụ bằng Docker Compose, sử dụng GitHub Actions cho CI/CD và triển khai bản demo trên máy chủ Linux/VPS phù hợp. Mobile được build và phân phối riêng, kết nối đến cùng backend theo môi trường.

### 2.1. Phân chia môi trường

| Môi trường             | Mục đích                                          | Phương án triển khai                                                                          |
| ---------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Development (DEV)      | Lập trình, kiểm thử nội bộ                        | Máy thành viên; Docker Compose dựng các dịch vụ phụ thuộc; web/API chạy local hoặc container. |
| Staging (STG)          | Kiểm thử tích hợp, nghiệm thu SRS, chạy dự án mẫu | Máy chủ kiểm thử; thông tin kết nối, cơ sở dữ liệu và dữ liệu mẫu riêng.                      |
| Production/Demo (PROD) | Bản ổn định trình diễn, bàn giao Capstone         | Máy chủ Linux/VPS; phiên bản đã qua staging, endpoint HTTPS, dữ liệu độc lập.                 |

Production trong ADR này là môi trường demo/bàn giao Capstone, không phải cam kết hệ thống giám sát hoặc điều khiển trại nuôi thật. DEV, STG và PROD phải có cấu hình, credentials và dữ liệu phân tách. Nếu ngân sách hạn chế và STG/PROD dùng chung máy chủ, cần tách container/network, database/volume, secrets và tên miền; chấp nhận rủi ro cùng điểm lỗi máy chủ.

### 2.2. Mô hình triển khai

```mermaid
flowchart TD
    U[Trinh duyet web] -->|HTTPS| P[Reverse proxy]
    M[Flutter mobile] -->|HTTPS API| P
    P --> W[Next.js web]
    P --> A[NestJS API]
    W -->|REST API| A
    A --> DB[(PostgreSQL)]
    A --> MD[(MongoDB)]
    A -->|HTTPS| AI[Dich vu AI]
    A --> F[(Luu tru tep / proposal)]
    DB --> B[Backup]
    MD --> B
    F --> B
```

| Thành phần                 | Cách triển khai                                                                                                                                       |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Web                        | Container Next.js; công bố qua reverse proxy và HTTPS.                                                                                                |
| API                        | Container NestJS; kiểm soát xác thực, phân quyền và nghiệp vụ ở backend.                                                                              |
| PostgreSQL                 | Dịch vụ DB trong mạng nội bộ; volume lưu trữ bền vững và backup.                                                                                      |
| MongoDB                    | Dịch vụ DB trong mạng nội bộ; volume riêng và backup.                                                                                                 |
| Tệp, model và proposal PDF | Lưu trữ bền vững thông qua volume hoặc object storage phù hợp; tài liệu giới hạn quyền truy cập.                                                      |
| Reverse proxy              | Điểm truy cập HTTPS, chuyển tiếp request đến web và API; đề xuất Nginx hoặc phương án tương đương.                                                    |
| Mobile                     | Build Flutter với cấu hình endpoint theo môi trường; ưu tiên Android APK để demo nếu nhóm thống nhất phạm vi Android, iOS xem xét theo điều kiện SRS. |
| AI                         | Backend gọi dịch vụ bên ngoài; API key chỉ lưu phía server. Lỗi dịch vụ phải được xử lý rõ ràng.                                                      |

Chưa lựa chọn tên nhà cung cấp VPS, tên miền, cấu hình CPU/RAM, quota lưu trữ hoặc chi phí cụ thể. Các thông số này sẽ được xác nhận theo bài kiểm thử tải, dữ liệu demo, ngân sách và NFR.

### 2.3. Quy trình CI/CD

| Giai đoạn                 | Hoạt động                                                                                                           |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Pull Request              | Kiểm tra lint, kiểu dữ liệu, unit test, test công thức RAS, API và các build bị ảnh hưởng.                          |
| Merge vào main            | Build artifact/image có định danh phiên bản; chỉ phát hành lên staging khi các kiểm tra bắt buộc thành công.        |
| Staging                   | Chạy migration phù hợp, deploy, kiểm tra health và smoke test các luồng chính; ghi nhận kết quả.                    |
| Phát hành production/demo | Project Leader xác nhận staging đạt yêu cầu; sao lưu dữ liệu, triển khai đúng artifact đã kiểm thử và kiểm tra lại. |
| Mobile                    | Build APK/bản thử nghiệm theo môi trường và bản API tương thích; phân phối bản release đã được kiểm tra.            |

Không tự động nâng cấp production theo mọi commit. CI/CD cần có dấu vết phiên bản, người duyệt, thời điểm phát hành và kết quả kiểm thử.

### 2.4. Bảo mật, dữ liệu và khả năng phục hồi

- Dùng HTTPS cho truy cập web/API ở staging và production; DB không mở trực tiếp ra Internet. Giới hạn quyền truy cập máy chủ và database.
- Quản lý mật khẩu, token, OAuth credentials và AI secret bằng secrets của CI hoặc cấu hình server có giới hạn quyền; không commit vào repository.
- Tách thông tin xác thực theo môi trường; dữ liệu staging dùng bộ dữ liệu giả lập hoặc được phép sử dụng.
- Backup PostgreSQL, MongoDB và tệp cần thiết trước release có migration; đề xuất backup định kỳ hằng ngày cho demo và kiểm thử phục hồi trước bàn giao. Lịch lưu giữ backup và mục tiêu RPO/RTO cần đối chiếu NFR để chốt.
- Dùng health check, log lỗi có định danh request, theo dõi tài nguyên và trạng thái dịch vụ; không ghi bí mật hay thông tin nhạy cảm vào log.
- Khi release lỗi, dừng phát hành, đánh giá tình trạng migration/dữ liệu, quay về artifact trước nếu schema tương thích; nếu không, dùng phương án migration phục hồi đã kiểm thử hoặc khôi phục backup theo quy trình và xác nhận nguy cơ mất dữ liệu trước khi thực hiện.
- Kiểm tra tính nhất quán giữa thông số, kết quả tính toán, layout, BOQ và hồ sơ PDF theo cùng DesignVersion sau khi deploy.

## 3. Rationale – Lý do lựa chọn

| Phương án                            | Đánh giá                                                                                                                                                                    |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Linux/VPS + Docker Compose (đề xuất) | Hỗ trợ chạy nhiều dịch vụ với cấu hình tái lập; phù hợp phạm vi demo, dễ quản lý trong một nhóm nhỏ. Nhóm chịu trách nhiệm bảo trì, backup và bảo mật máy chủ.              |
| PaaS / managed database              | Có thể giảm công sức quản trị hạ tầng, nhưng cần kiểm tra chi phí, giới hạn tài nguyên, lưu trữ và khả năng triển khai từng dịch vụ. Đây là phương án thay thế khi phù hợp. |
| Kubernetes                           | Có lợi khi cần quản lý nhiều instance và mở rộng phức tạp; chưa cần thiết với quy mô Capstone hiện tại, làm tăng công sức học và vận hành.                                  |

Docker Compose giúp chuẩn hóa các dịch vụ ở DEV và máy chủ demo. CI/CD giảm thao tác thủ công; staging giúp nhóm phát hiện lỗi tích hợp trước khi bàn giao. Việc tách bản release ổn định khỏi môi trường phát triển phù hợp yêu cầu kiểm thử và phục hồi của SRS.

## 4. Consequences – Hệ quả

### 4.1. Tích cực

- Có môi trường phát triển và triển khai nhất quán, dễ hướng dẫn thành viên mới thiết lập.
- Mỗi bản phát hành có thể truy vết về commit và bộ kiểm thử tương ứng.
- Giảm nguy cơ đưa code chưa kiểm thử vào bản demo.
- Dữ liệu lưu trên volume/lưu trữ bền vững, không mất chỉ vì thay container.

### 4.2. Hạn chế và biện pháp xử lý

| Hạn chế / rủi ro                                                      | Biện pháp xử lý                                                                                                          |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Một VPS có thể là điểm lỗi duy nhất, không bảo đảm tính sẵn sàng cao. | Backup ngoài máy chủ, kiểm tra phục hồi, chuẩn bị dự án demo local dự phòng.                                             |
| Phải quản lý hai DB và storage.                                       | Tách volume, thiết lập backup và kiểm tra phục hồi đủ các thành phần liên quan.                                          |
| Migration có thể làm schema cũ không tương thích khi rollback.        | Kiểm tra migration trên staging, backup trước release và xác định quy trình phục hồi.                                    |
| OAuth hoặc AI phụ thuộc dịch vụ ngoài.                                | Quản lý timeout, thông báo lỗi rõ ràng, không cho AI làm gián đoạn bộ kiểm tra quy tắc. Chuẩn bị phương án demo phù hợp. |
| Chi phí và hiệu năng phụ thuộc hạ tầng và dữ liệu.                    | Đo trên dự án mẫu, chọn tài nguyên theo kết quả thực tế và ngân sách, không cam kết thông số khi chưa kiểm thử.          |

## 5. Điều kiện xác nhận quyết định

- [ ] Nhóm thống nhất Docker Compose, CI/CD GitHub Actions và mô hình môi trường.
- [ ] Chốt nhà cung cấp, ngân sách, phạm vi mobile demo và cấu hình hạ tầng.
- [ ] Kiểm thử triển khai staging; truy cập được web/API qua HTTPS và mobile kết nối đúng môi trường.
- [ ] Kiểm tra việc lưu dữ liệu bền vững, backup/restore, xử lý migration và rollback.
- [ ] Kiểm thử luồng tạo dự án → tính toán → chọn thiết bị → layout → BOQ → kiểm duyệt → xuất proposal.
- [ ] Chốt các chỉ tiêu NFR, log, thời gian lưu backup và mục tiêu khôi phục.
- [ ] Hoàng Gia Bảo duyệt ADR và chuyển trạng thái sang Accepted.
