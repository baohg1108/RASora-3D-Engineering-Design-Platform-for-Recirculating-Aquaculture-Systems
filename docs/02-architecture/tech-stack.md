# RASora – Technology Stack Document

| Thông tin           | Nội dung                                                                                 |
| ------------------- | ---------------------------------------------------------------------------------------- |
| Dự án               | RASora – Hệ thống thiết kế hạ tầng và bố trí mặt bằng 3D cho hệ thống tuần hoàn thủy sản |
| Ngày cập nhật       | 20/12/2026                                                                               |
| Người lập           | Văn Ngọc Phương                                                                          |
| Người duyệt dự kiến | Hoàng Gia Bảo – Project Leader                                                           |
| Trạng thái          | Proposed – Chờ xác nhận phiên bản và phê duyệt                                           |

## 1. Mục đích và phạm vi

Tài liệu xác định công nghệ, phiên bản mục tiêu và vai trò của từng thành phần trong hệ thống RASora, làm cơ sở thiết lập môi trường phát triển, quản lý dependency, kiểm thử và triển khai.

Phạm vi gồm ứng dụng web, không gian thiết kế 2D/3D, backend, bộ tính toán RAS, dữ liệu, ứng dụng mobile, tích hợp AI và hạ tầng. Các lựa chọn công nghệ nền tảng bám sát Capstone Project Proposal và ADR-001; cách tổ chức và triển khai tham chiếu ADR-002, ADR-003.

**Quy ước phiên bản:**

- **Đề xuất (baseline):** dòng phiên bản mục tiêu để nhóm xem xét, không phải phiên bản đang cài trong repository. Ký hiệu `x` đại diện cho các bản cập nhật trong dòng nêu trên.
- **Thực tế:** phiên bản chính xác được xác nhận từ cấu hình, lockfile hoặc môi trường thực thi của nhóm.
- **TBD (To Be Determined):** chưa xác nhận; cần bổ sung trước khi chốt tài liệu.
- **N/A:** không áp dụng phiên bản package cục bộ (ví dụ: dịch vụ quản lý trực tuyến hoặc phương pháp kiến trúc).

Tại thời điểm lập tài liệu, chưa có bản sao repository, lockfile và thông tin môi trường của nhóm để kiểm tra. Các phiên bản thực tế vì vậy chưa được xác nhận. Không tự nâng cấp skeleton hiện có chỉ để khớp bảng đề xuất.

## 2. Technology stack theo từng tầng

### 2.1. Presentation Layer – Web frontend và thiết kế 3D

| Công nghệ         | Phiên bản đề xuất                    | Phiên bản thực tế    | Mục đích                                                                    |
| ----------------- | ------------------------------------ | -------------------- | --------------------------------------------------------------------------- |
| Next.js           | 16.x (LTS)                           | TBD                  | Xây dựng ứng dụng web, trang quản lý dự án, nhập thông số và hồ sơ đề xuất. |
| React / React DOM | 19.x                                 | TBD                  | Tổ chức component, render giao diện và tương tác người dùng.                |
| TypeScript        | 5.9.x                                | TBD                  | Kiểm tra kiểu dữ liệu và hợp đồng giữa các thành phần.                      |
| Tailwind CSS      | 4.x                                  | TBD                  | Thiết kế giao diện đáp ứng và thống nhất.                                   |
| Three.js          | r187 (npm 0.187.x)                   | TBD                  | Hiển thị mô hình, đặt/move/rotate thiết bị, biểu diễn kết nối và đường ống. |
| WebGL             | 2.0                                  | TBD theo trình duyệt | Đồ họa tăng tốc phần cứng cho không gian thiết kế 3D.                       |
| HTML / CSS        | HTML Living Standard / CSS hiện hành | N/A                  | Cấu trúc và trình bày giao diện web.                                        |

Web là môi trường chính để nhà thiết kế thực hiện tính toán, lựa chọn thiết bị, bố trí mặt bằng 2D/3D, so sánh phương án, xem BOQ và chuẩn bị đề xuất.

### 2.2. Application & Domain Layer – Backend và nghiệp vụ

| Công nghệ               | Phiên bản đề xuất                                                | Phiên bản thực tế | Mục đích                                                                                                                     |
| ----------------------- | ---------------------------------------------------------------- | ----------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Node.js                 | 24.x LTS                                                         | TBD               | Runtime thống nhất cho backend và công cụ build web.                                                                         |
| NestJS                  | 11.x                                                             | TBD               | REST API, xác thực, phân quyền, quản lý dự án và module nghiệp vụ.                                                           |
| TypeScript              | 5.9.x                                                            | TBD               | Phát triển logic nghiệp vụ và kiểm soát kiểu dữ liệu.                                                                        |
| npm                     | Bản tương thích với Node.js 24.x; khóa sau kiểm tra              | TBD               | Quản lý dependency cho web và backend.                                                                                       |
| Calculation Engine      | Module nội bộ RASora; version 1.0 dự kiến cho baseline công thức | TBD               | Tính sinh khối, thể tích bể, lượng thức ăn, tải xử lý, lọc sinh học, lưu lượng, thủy lực và chọn bơm trong phạm vi đã duyệt. |
| Rule-based Verification | Module nội bộ RASora; version 1.0 dự kiến cho bộ quy tắc         | TBD               | Kiểm tra dữ liệu, phù hợp công suất, xung đột bố trí và tính nhất quán thiết kế.                                             |
| BOQ & Design Versioning | Module nội bộ RASora; phiên bản theo bản phát hành API           | TBD               | Tổng hợp thiết bị, chi phí, so sánh phương án và lưu lịch sử các phiên bản thiết kế.                                         |

Đề xuất backend dạng modular monolith theo ADR-001. Mỗi module có trách nhiệm riêng dù triển khai cùng một ứng dụng. Kết quả tính toán và kiểm duyệt do backend quản lý; frontend không thay thế bộ tính toán kỹ thuật. Phiên bản công thức/quy tắc được ghi nhận độc lập với phiên bản package và phiên bản thiết kế của dự án.

### 2.3. Data Layer – Cơ sở dữ liệu và lưu trữ

| Công nghệ                   | Phiên bản đề xuất                       | Phiên bản thực tế | Mục đích                                                                                                            |
| --------------------------- | --------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------- |
| PostgreSQL                  | 17.x                                    | TBD               | Nguồn dữ liệu nghiệp vụ chính: người dùng, dự án, thông số, kết quả, thiết bị, BOQ, quản lý phiên bản và tài chính. |
| MongoDB                     | 8.0.x                                   | TBD               | Metadata linh hoạt, bản ghi hoạt động theo phạm vi thiết kế dữ liệu đã phân công.                                   |
| Database driver / ORM / ODM | TBD – chốt theo skeleton và thử nghiệm  | TBD               | Truy cập database, quản lý migration và mapping dữ liệu.                                                            |
| File storage                | Docker volume hoặc object storage (TBD) | TBD               | Lưu model 3D, tài liệu và hồ sơ đề xuất theo quyền truy cập.                                                        |
| glTF / GLB                  | glTF 2.0 (đề xuất định dạng tài sản 3D) | TBD               | Lưu/chuyển mô hình thiết bị phục vụ không gian thiết kế.                                                            |

PostgreSQL và MongoDB phải có ranh giới sở hữu dữ liệu rõ ràng. Không duy trì hai bản ghi nghiệp vụ có thẩm quyền được cập nhật độc lập. Schema, mapping, migration và loại lưu trữ model cụ thể được mô tả tại tài liệu Data Design.

### 2.4. Mobile Layer – Ứng dụng di động

| Công nghệ                             | Phiên bản đề xuất                                                   | Phiên bản thực tế | Mục đích                                                       |
| ------------------------------------- | ------------------------------------------------------------------- | ----------------- | -------------------------------------------------------------- |
| Flutter                               | 3.50.x stable                                                       | TBD               | Phát triển giao diện mobile theo vai trò người dùng.           |
| Dart                                  | Bản SDK đi kèm Flutter 3.50.x; lấy chính xác từ `flutter --version` | TBD               | Ngôn ngữ lập trình ứng dụng di động.                           |
| Android SDK / Gradle / JDK            | Theo bộ công cụ tương thích Flutter đã chọn                         | TBD               | Build ứng dụng Android phục vụ demo; chốt theo cấu hình dự án. |
| Thư viện gọi API / quản lý trạng thái | TBD                                                                 | TBD               | Kết nối backend, quản lý trạng thái và xử lý lỗi.              |

Mobile hỗ trợ Head Designer theo dõi và duyệt thiết kế, Customer xem tóm tắt và phản hồi đề xuất, Admin sử dụng các chức năng quản lý trong phạm vi SRS. Chưa giả định mobile có đầy đủ chức năng chỉnh sửa 3D như web. Nền tảng Android/iOS cần được nhóm xác nhận.

### 2.5. Integration & Security Layer – Giao tiếp, xác thực và AI

| Công nghệ / giao thức | Phiên bản đề xuất                            | Phiên bản thực tế | Mục đích                                                                |
| --------------------- | -------------------------------------------- | ----------------- | ----------------------------------------------------------------------- |
| REST API              | API version v1 dự kiến                       | TBD               | Giao tiếp giữa web, mobile và backend.                                  |
| JSON                  | RFC 8259                                     | N/A               | Định dạng trao đổi dữ liệu.                                             |
| OpenAPI               | 3.0.x (đề xuất)                              | TBD               | Đặc tả endpoint, input, output, mã lỗi và hợp đồng API.                 |
| Google sign-in        | OAuth 2.0 / OpenID Connect 1.0               | TBD cấu hình      | Đăng nhập qua Google theo yêu cầu tài khoản; không lưu mật khẩu Google. |
| RBAC                  | Quy tắc nội bộ theo SRS                      | TBD               | Phân quyền theo vai trò và quyền truy cập từng dự án.                   |
| HTTPS / TLS           | TLS 1.2 trở lên; ưu tiên 1.3 khi tương thích | TBD cấu hình      | Mã hóa kết nối web/API và dịch vụ ngoài.                                |
| AI service            | Nhà cung cấp, API version và model ID: TBD   | TBD               | Diễn giải phát hiện của bộ kiểm tra quy tắc và hỗ trợ review thiết kế.  |

Backend chịu trách nhiệm kiểm tra quyền truy cập và tính hợp lệ của thao tác. Chọn cơ chế session/token, thư viện xác thực và cấu hình OAuth trong thiết kế chi tiết. AI không thay thế công thức, không tự kết luận thiết kế đạt chuẩn kỹ thuật và không có quyền phê duyệt.

### 2.6. Infrastructure & Deployment Layer – Hạ tầng triển khai

| Công nghệ      | Phiên bản đề xuất                                      | Phiên bản thực tế | Mục đích                                                             |
| -------------- | ------------------------------------------------------ | ----------------- | -------------------------------------------------------------------- |
| Docker Engine  | 29.x (baseline đề xuất)                                | TBD               | Đóng gói web, API và dịch vụ phụ thuộc.                              |
| Docker Compose | CLI v5.x hoặc v2.x tương thích môi trường đã kiểm thử  | TBD               | Quản lý container, network và volume; chốt một dòng phiên bản chung. |
| GitHub Actions | Dịch vụ SaaS; phiên bản/action ref chốt trong workflow | TBD workflow      | CI/CD, build, kiểm thử và triển khai staging.                        |
| Linux/VPS      | Bản Linux LTS còn hỗ trợ; distro và release TBD        | TBD               | Máy chủ staging và demo.                                             |
| Reverse proxy  | Nginx hoặc phương án tương đương; release TBD          | TBD               | HTTPS và định tuyến truy cập.                                        |
| Git            | 2.x; chọn bản được cập nhật bảo mật                    | TBD               | Quản lý mã nguồn, branch, commit và release tag.                     |
| GitHub         | Dịch vụ SaaS (N/A)                                     | N/A               | Repository, Pull Request và review.                                  |

Phân tách Development, Staging và Production/Demo; chọn nhà cung cấp máy chủ, image tag/digest, tài nguyên và lưu trữ sau khi nhóm xác nhận ngân sách và NFR. Không dùng tag `latest` cố định cho bản release. Tham chiếu ADR-003.

### 2.7. Testing, Documentation & Project Management

| Công cụ                  | Phiên bản đề xuất                                              | Phiên bản thực tế | Mục đích                                          |
| ------------------------ | -------------------------------------------------------------- | ----------------- | ------------------------------------------------- |
| Jest                     | Bản tương thích skeleton NestJS (TBD)                          | TBD               | Unit/integration test, kiểm thử tính toán và API. |
| Flutter test             | Đi kèm Flutter SDK                                             | TBD               | Kiểm thử unit/widget của mobile.                  |
| ESLint / Prettier        | Bản tương thích dependency hiện có (TBD)                       | TBD               | Kiểm tra và định dạng mã nguồn TypeScript.        |
| Postman hoặc tương đương | TBD                                                            | TBD               | Kiểm thử API thủ công và collection demo.         |
| Jira                     | Dịch vụ SaaS (N/A)                                             | N/A               | Quản lý Sprint, task, lỗi và truy vết công việc.  |
| Markdown / Mermaid       | Theo renderer của repository                                   | TBD               | ADR, tech stack, tài liệu và sơ đồ kiến trúc.     |
| LaTeX / XeLaTeX          | Phiên bản môi trường build tài liệu TBD                        | TBD               | Soạn và build BRD, SRS theo cấu trúc hiện có.     |
| Draw.io / Figma          | Công cụ thiết kế hỗ trợ (không bắt buộc là dependency runtime) | N/A               | Sơ đồ UML/kiến trúc và thiết kế giao diện.        |

## 3. Kiểm tra phiên bản và khả năng tương thích

Phiên bản mục tiêu được chọn để thảo luận, không mặc định là bản mới nhất hay cấu hình đã kiểm thử. Next.js 16 yêu cầu tối thiểu Node.js 20.9 và TypeScript 5.1; NestJS 11 yêu cầu Node.js từ 20 trở lên. Node.js 24 LTS được đề xuất làm runtime dài hạn, nhưng vẫn phải kiểm tra toàn bộ package, build và test hiện có trước khi áp dụng.

Tại thư mục thực tế chứa dự án Node.js (repository hiện tại hoặc từng ứng dụng sau khi tổ chức monorepo), chạy:

```bash
node --version
npm --version
npm ls --depth=0
```

Tại thư mục ứng dụng Flutter hoặc máy đã cài SDK, chạy:

```bash
flutter --version
dart --version
flutter doctor -v
flutter pub deps --style=compact
```

Tại môi trường triển khai hoặc máy đã cài công cụ:

```bash
git --version
docker --version
docker compose version
```

Kiểm tra DB bằng truy vấn `SELECT version();` trên PostgreSQL và `db.version()` trong MongoDB shell khi đã kết nối đúng môi trường.

| Thành phần     | Nguồn xác nhận phiên bản chính xác                                              |
| -------------- | ------------------------------------------------------------------------------- |
| Node.js / npm  | Kết quả lệnh version, trường engines/packageManager, cấu hình CI và Dockerfile. |
| Web / Backend  | package.json và lockfile tương ứng (ví dụ package-lock.json nếu dùng npm).      |
| Flutter / Dart | flutter --version, pubspec.yaml, pubspec.lock, cấu hình SDK và CI.              |
| Database       | Kết quả truy vấn phiên bản server, tag/digest image và cấu hình triển khai.     |
| Hạ tầng / CI   | Dockerfile, compose.yaml, workflow GitHub Actions và cấu hình máy chủ.          |
| AI             | Provider, API version, model ID do backend cấu hình; không ghi secret.          |

## 4. Quy định quản lý phiên bản

- Chốt cùng một dòng Node.js và công cụ quản lý dependency cho môi trường dev, CI và container liên quan.
- Commit lockfile ứng dụng; ghi nhận phiên bản chính xác đã kiểm thử, không chỉ phạm vi semver trong manifest.
- Chọn bản vá còn được duy trì và đã kiểm tra bảo mật; không nâng major version tự động giữa Sprint.
- Khi thay đổi stack hoặc dependency quan trọng, đánh giá tương thích, chạy lại test và cập nhật tài liệu này cùng ADR liên quan nếu quyết định kiến trúc thay đổi.
- Không lưu mật khẩu, API key, OAuth secret hay dữ liệu khách hàng thật trong tài liệu hoặc Git.
- Các module nội bộ phải theo dõi phiên bản mô hình tính toán/quy tắc và hợp đồng API phù hợp. Không đánh đồng với DesignVersion nghiệp vụ.

## 5. Checklist hoàn thành RAS-14

- [x] Liệt kê công nghệ và mục đích theo từng tầng.
- [x] Đề xuất dòng phiên bản cho các thành phần nền tảng, liên kết ADR nhóm 1.
- [ ] Đối chiếu phiên bản thực tế của repository và máy thành viên; điền các ô TBD cần thiết.
- [ ] Chốt ORM/ODM, AI provider/model, phạm vi mobile, công cụ kiểm thử và hạ tầng.
- [ ] Chạy build, test cơ bản và thử tích hợp để xác nhận bộ phiên bản tương thích.
- [ ] Hoàng Gia Bảo review và duyệt tài liệu.
- [ ] Commit tài liệu vào `docs/02-architecture/tech-stack.md` và gắn PR vào Jira RAS-14.
