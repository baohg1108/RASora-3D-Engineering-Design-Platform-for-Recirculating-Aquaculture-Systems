# RASora - Quy chuẩn Thiết kế API và Tích hợp Microservices

| Thông tin           | Chi tiết                                                                                                                          |
| :------------------ | :-------------------------------------------------------------------------------------------------------------------------------- |
| **Mã tài liệu**     | Jira `RAS-18`                                                                                                                     |
| **Trạng thái**      | `Đề xuất`                                                                                                                         |
| **Phiên bản**       | `1.0.0`                                                                                                                           |
| **Phạm vi áp dụng** | REST API công khai (qua Kong), RPC nội bộ (NestJS TCP), Sự kiện bất đồng bộ (RabbitMQ)                                            |
| **Công nghệ**       | Web: Next.js + Tailwind CSS + Three.js (TS) · Mobile: Flutter · Backend: NestJS (TS) · Gateway: Kong (DB-less) · Broker: RabbitMQ |

---

## 1. Mục đích và Phạm vi áp dụng

Tài liệu này quy định các tiêu chuẩn bắt buộc về thiết kế API và giao tiếp liên dịch vụ trong nền tảng **RASora**, nhằm đảm bảo:

1. **Tính nhất quán:** Mọi microservice đều cung cấp cấu trúc đường dẫn, dữ liệu JSON, phân trang và định dạng lỗi đồng nhất cho Web App và Mobile App.
2. **Che giấu kiến trúc nội bộ:** API công khai được thiết kế theo miền tài nguyên (Domain Resource) đứng sau **Kong API Gateway**, không làm lộ cấu trúc hay cổng nội bộ của từng microservice.
3. **Chuẩn hóa đầu vào cho OpenAPI:** Là tiêu chuẩn trực tiếp để viết đặc tả OpenAPI 3.1 (`RAS-19`) và rà soát Pull Request từ Sprint 1 trở đi.

Quy chuẩn áp dụng cho **3 lớp giao tiếp**:

- **Lớp 1 (Bên ngoài - Client ↔ Gateway):** `web-app` / `mobile-app` → `api-gateway` (Kong) → Microservices qua **HTTP/REST (JSON)**.
- **Lớp 2 (Đồng bộ nội bộ - Service ↔ Service):** Gọi trực tiếp giữa các service NestJS qua **NestJS TCP (`Transport.TCP`)**.
- **Lớp 3 (Bất đồng bộ nội bộ - Event-Driven):** Phát và nhận sự kiện nghiệp vụ qua **RabbitMQ**.

---

## 2. Định tuyến qua Kong API Gateway

Kong vận hành theo chế độ **DB-less (cấu hình qua file `kong.yml` lưu trên Git)** và mở các tuyến đường theo miền nghiệp vụ dưới tiền tố `/api/v1/...`. Client tuyệt đối không gọi trực tiếp vào port của microservice và không đưa hậu tố `-service` vào URL công khai.

| Đường dẫn công khai (Kong)             | Dịch vụ đích (Upstream)     | Trách nhiệm chính                                                                    | Cơ chế xác thực                |
| :------------------------------------- | :-------------------------- | :----------------------------------------------------------------------------------- | :----------------------------- |
| `/api/v1/auth/**`                      | `identity-service`          | Đăng nhập (Google OAuth / Email), làm mới token, đăng xuất                           | Công khai / Refresh Cookie     |
| `/api/v1/users/**`                     | `identity-service`          | Hồ sơ cá nhân, quản trị tài khoản và phân quyền (Admin)                              | JWT (RBAC)                     |
| `/api/v1/catalog/**`                   | `catalog-service`           | Danh mục loài nuôi, thiết bị, đơn giá, thông số tham chiếu                           | JWT (Đọc: Tất cả · Ghi: Admin) |
| `/api/v1/projects/**`                  | `project-service`           | Dự án, phiên bản (`MAJOR.MINOR.PATCH`), đầu vào, mặt bằng 2D/3D, duyệt nội bộ        | JWT (RBAC)                     |
| `/api/v1/calculations/**`              | `calculation-service`       | Tính toán kỹ thuật RAS và đề xuất/chọn thiết bị                                      | JWT (RBAC)                     |
| `/api/v1/verifications/**`             | `verification-service`      | Kiểm tra theo bộ quy tắc xác định trước và giải thích qua AI                         | JWT (RBAC)                     |
| `/api/v1/proposals/**`                 | `proposal-service`          | Bảng BOQ, so sánh phương án, xuất PDF, quản lý liên kết chia sẻ                      | JWT (RBAC)                     |
| `/api/v1/public/shares/**`             | `proposal-service`          | Cổng xem hồ sơ **chỉ đọc** cho khách hàng qua liên kết chia sẻ (không cần tài khoản) | Share Token (Chỉ `GET`)        |
| `/api/v1/notifications/**` _(Mở rộng)_ | `notification-service`      | Danh sách thông báo trong ứng dụng                                                   | JWT                            |
| `/api/v1/audit-logs/**` _(Mở rộng)_    | `audit-service`             | Tra cứu nhật ký kiểm toán hệ thống                                                   | JWT (Admin)                    |
| `/api/v1/inventory/**` _(Mở rộng)_     | `inventory-finance-service` | Tra cứu tồn kho thiết bị và thống kê doanh thu cơ bản                                | JWT (Admin)                    |

> **Quy tắc bảo mật cổng biên:** Các đường dẫn nội bộ như `/health/live`, `/health/ready`, `/metrics` và giao diện `/docs` (Swagger) không được mở ra internet trên môi trường production.

---

## 3. Quy ước URL, Phương thức HTTP và Định dạng Dữ liệu

### 3.1. Quy tắc đặt đường dẫn (URI Path)

- **Chữ thường và `kebab-case`:** `/api/v1/equipment-items`, `/api/v1/design-inputs` (không dùng dấu gạch dưới `_`, không dùng `camelCase` trên URL).
- **Danh từ số nhiều cho tập tài nguyên:** `/projects`, `/versions`, `/proposals`.
- **Không có dấu `/` ở cuối:** Dùng `/api/v1/projects`, không dùng `/api/v1/projects/`.
- **Lồng cấp tối đa 2 tầng:**
  - Nên dùng: `/api/v1/projects/{projectId}/versions` hoặc làm phẳng thành `/api/v1/versions/{versionId}/boq-items`.
  - Tránh: `/api/v1/projects/{projectId}/versions/{versionId}/boq/{boqId}/items/{itemId}`.
- **Endpoint hành động nghiệp vụ (chuyển trạng thái / tính toán / xuất file):** Dùng phương thức `POST` kèm động từ ở nhánh con:
  - `POST /api/v1/versions/{versionId}/submit` (Gửi duyệt nội bộ)
  - `POST /api/v1/versions/{versionId}/approve-internal` (Trưởng nhóm thiết kế phê duyệt)
  - `POST /api/v1/versions/{versionId}/reject-internal` (Yêu cầu chỉnh sửa)
  - `POST /api/v1/versions/{versionId}/calculations/run` (Chạy bộ tính toán RAS)
  - `POST /api/v1/proposals/{proposalId}/export-pdf` (Kích hoạt tác vụ xuất PDF nền)

### 3.2. Ánh xạ Phương thức HTTP và Mã trạng thái

| Phương thức | Ý nghĩa sử dụng                                                      | Idempotent | Mã thành công chuẩn                                                                  |
| :---------- | :------------------------------------------------------------------- | :--------: | :----------------------------------------------------------------------------------- |
| `GET`       | Lấy danh sách hoặc chi tiết tài nguyên                               |     Có     | `200 OK`                                                                             |
| `POST`      | Tạo mới tài nguyên, chạy hành động nghiệp vụ hoặc tạo tác vụ nền     |   Không*   | `201 Created` (tạo mới) · `200 OK` (hành động đồng bộ) · `202 Accepted` (tác vụ nền) |
| `PUT`       | Thay thế toàn bộ tài nguyên (ví dụ: lưu trọn bộ bản vẽ mặt bằng 3D)  |     Có     | `200 OK`                                                                             |
| `PATCH`     | Cập nhật một phần trường dữ liệu (ví dụ: đổi tên dự án, đổi vai trò) |   Không*   | `200 OK`                                                                             |
| `DELETE`    | Xóa hoặc xóa mềm tài nguyên                                          |     Có     | `204 No Content`                                                                     |

_\*Các lệnh `POST` quan trọng hỗ trợ chống gửi trùng thông qua header `Idempotency-Key` (mục 6.2)._

### 3.3. Quy ước đặt tên và kiểu dữ liệu JSON

- **Tên trường JSON:** Thống nhất dùng **`camelCase`** cho toàn bộ request body, response body và query params (đồng bộ giữa NestJS DTO và Next.js TypeScript).
- **Mã định danh (ID):** Dùng chuỗi **UUID v4 / UUID v7** (`"550e8400-e29b-41d4-a716-446655440000"`). Không để lộ số nguyên tự tăng (auto-increment) ra API công khai.
- **Ngày giờ:** Chuẩn **ISO-8601 theo múi giờ UTC** có hậu tố `Z` (`"2026-12-21T08:00:00.000Z"`). Tầng giao diện chịu trách nhiệm quy đổi sang giờ địa phương (`Asia/Ho_Chi_Minh`).
- **Giá trị liệt kê (Enum):** Dùng chuỗi `UPPER_SNAKE_CASE` (ví dụ: `"DRAFT"`, `"IN_REVIEW"`, `"APPROVED_INTERNAL"`, `"CLOSED"`).
- **Tiền tệ (BOQ / Dự toán):** Biểu diễn số tiền dưới dạng chuỗi thập phân (hoặc số nguyên đơn vị nhỏ nhất) đi kèm mã tiền tệ ISO-4217 để tránh sai số dấu phẩy động:
  ```json
  { "amount": "125000000", "currency": "VND" }
  ```
- **Thông số kỹ thuật RAS:** Chuẩn hóa theo hệ đo lường **SI** (`m`, `m3`, `m3/h`, `kg/m3`, `kW`, `bar`) và ghi rõ đơn vị trong tài liệu OpenAPI. Khi cần làm rõ đơn vị động, trả về đối tượng có kèm trường `unit`:
  ```json
  { "flowRate": { "value": 45.5, "unit": "m3/h" } }
  ```
- **Quy tắc `null` và trường rỗng:**
  - Trong `PATCH`: không gửi trường = _giữ nguyên_; gửi `null` = _xóa giá trị trường đó_.
  - Danh sách rỗng bắt buộc trả về `[]`, tuyệt đối không trả về `null`.

---

## 4. Phiên bản hóa API (Versioning) và Chính sách Ngừng hỗ trợ

- **Chiến lược:** Đánh số phiên bản chính trên đường dẫn URI: `/api/v1/...`.
- **Thay đổi tương thích ngược (giữ nguyên `v1`):** Thêm trường tùy chọn mới vào response/request, thêm endpoint mới, thêm bộ lọc query không bắt buộc.
- **Thay đổi phá vỡ tương thích (bắt buộc nâng lên `v2`):** Xóa/đổi tên trường, đổi kiểu dữ liệu, đổi trường tùy chọn thành bắt buộc, hoặc thay đổi cấu trúc phân trang/lỗi.
- **Ngừng hỗ trợ (Deprecation):** Khi có phiên bản mới thay thế, endpoint cũ phải trả kèm các header chuẩn RFC 8594 ít nhất 1 sprint trước khi gỡ bỏ:
  ```http
  Deprecation: true
  Sunset: Wed, 01 Jul 2027 00:00:00 GMT
  Link: </api/v2/proposals>; rel="successor-version"
  ```

---

## 5. Xác thực, Phân quyền và Truy cập Không cần Tài khoản

### 5.1. Người dùng có tài khoản (`ADMIN`, `HEAD_DESIGNER`, `DESIGNER`, `CUSTOMER`)

- **Thuật toán ký JWT:** Sử dụng mã hóa bất đối xứng **RS256**.
  - Duy nhất `identity-service` nắm giữ **Private Key** để ký token và công bố **Public Key** tại `/.well-known/jwks.json`.
  - **Access Token:** Thời hạn ngắn (`15 phút`), gửi qua HTTP header:
    ```http
    Authorization: Bearer <access_token>
    ```
  - **Refresh Token:** Thời hạn `7 ngày`, xoay vòng (rotate) sau mỗi lần làm mới và lưu trong cookie `HttpOnly; Secure; SameSite=Lax` (`Path=/api/v1/auth/refresh`) nhằm chống tấn công XSS trên Next.js.
- **Cấu trúc payload JWT chuẩn:**
  ```json
  {
    "sub": "8a9f2d3c-1234-4abc-9def-0123456789ab",
    "email": "designer@rasora.vn",
    "role": "DESIGNER",
    "iat": 1797825360,
    "exp": 1797826260,
    "iss": "rasora-identity"
  }
  ```
- **Luồng bảo vệ 2 lớp (Kong + NestJS):**
  1. **Tại Kong (Lớp biên):** Kiểm tra chữ ký và hạn dùng JWT bằng Public Key (RS256). Token không hợp lệ hoặc hết hạn bị chặn ngay (`401 Unauthorized`). Kong đồng thời xóa toàn bộ header `X-User-*` từ client gửi lên để chống giả mạo danh tính.
  2. **Tại từng NestJS Service:** Dùng chung thư viện nội bộ `@rasora/auth` (Guard) để đọc thông tin người dùng từ token, kiểm tra phân quyền vai trò (`@Roles(...)`) và kiểm tra quyền sở hữu dự án ở tầng nghiệp vụ.

### 5.2. Khách hàng xem qua liên kết chia sẻ (Không cần tạo tài khoản - Chỉ đọc)

Dành cho khách hàng chỉ cần mở liên kết để xem hồ sơ đề xuất (mặt bằng 3D, tóm tắt kỹ thuật, BOQ/PDF) và **tuyệt đối không có quyền sửa, xóa hay truy cập dữ liệu khác**:

- **Sinh mã chia sẻ:** `proposal-service` sinh chuỗi ngẫu nhiên mật mã 256-bit (URL-safe), chỉ lưu giá trị băm **SHA-256** vào CSDL kèm `proposalId`, `versionId`, `expiresAt` và `revokedAt`.
- **Phạm vi truy cập (CHỈ CHO PHÉP `GET`):**
  - `GET /api/v1/public/shares/{shareToken}` - Lấy thông tin đề xuất, ảnh/mô hình 3D xem trước và bảng BOQ chỉ đọc.
  - `GET /api/v1/public/shares/{shareToken}/pdf` - Lấy đường dẫn tải file PDF có thời hạn ngắn (hoặc trả trực tiếp luồng PDF).
- **Ràng buộc bảo mật:**
  - Mọi phương thức `POST`, `PUT`, `PATCH`, `DELETE` gọi vào `/api/v1/public/shares/**` bị chặn ngay tại Kong (`405 Method Not Allowed`).
  - Dữ liệu trả về sử dụng DTO riêng, loại bỏ hoàn toàn nhận xét duyệt nội bộ, giá vốn và mã dự án khác.
  - Áp dụng giới hạn tần suất nghiêm ngặt theo IP tại Kong (`30 yêu cầu/phút`) để chống dò mã.
  - Mã chia sẻ hết hạn hoặc bị thu hồi trả về `410 Gone`; mã không tồn tại trả về `404 Not Found`.

---

## 6. Header Chuẩn, Truy vết và Chống gửi trùng

### 6.1. Danh sách Header chuẩn

| Header             |   Chiều    |             Bắt buộc              | Mô tả                                                                                                |
| :----------------- | :--------: | :-------------------------------: | :--------------------------------------------------------------------------------------------------- |
| `Content-Type`     | Gửi / Nhận |         Có (khi có body)          | `application/json` (thành công) · `application/problem+json` (lỗi) · `multipart/form-data` (tải tệp) |
| `Accept`           |    Gửi     |            Khuyến nghị            | `application/json`                                                                                   |
| `Authorization`    |    Gửi     |           Route bảo vệ            | `Bearer <accessToken>`                                                                               |
| `X-Correlation-Id` | Gửi / Nhận |            Kong tự cấp            | UUID v4 dùng để truy vết log xuyên suốt Kong, các lệnh NestJS TCP và sự kiện RabbitMQ                |
| `Idempotency-Key`  |    Gửi     | Khuyến nghị cho `POST` quan trọng | UUID v4 do Client sinh để chống thực thi lặp (xuất PDF, tạo version, duyệt nội bộ)                   |
| `X-RateLimit-*`    |    Nhận    |            Kong Plugin            | Thông tin hạn mức gọi API (`Limit`, `Remaining`, `Reset`)                                            |

### 6.2. Cơ chế Idempotency (Chống thực thi trùng)

Với các thao tác `POST` tạo tác động nghiệp vụ (`export-pdf`, `submit`, `approve-internal`), dịch vụ lưu tạm kết quả theo khóa `(userId, route, Idempotency-Key)` trong **24 giờ**:

- Cùng khóa + cùng nội dung request → trả về kết quả đã lưu mà không chạy lại.
- Cùng khóa + khác nội dung request → trả về lỗi `409 Conflict` (`COMMON_IDEMPOTENCY_CONFLICT`).

---

## 7. Cấu trúc Phản hồi, Phân trang, Lọc và Sắp xếp

### 7.1. Phản hồi một bản ghi đơn

Bọc dữ liệu trong trường `data` để dễ mở rộng thêm `meta` sau này mà không gây breaking change:

```json
{
  "data": {
    "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
    "code": "RAS-2026-001",
    "name": "Trang trại RAS Cá Chẽm - Long An",
    "currentVersion": "1.2.0",
    "status": "IN_REVIEW",
    "isStale": false,
    "createdAt": "2026-12-01T08:00:00.000Z",
    "updatedAt": "2026-12-21T03:45:00.000Z"
  }
}
```

### 7.2. Phản hồi danh sách và Phân trang mặc định (Offset)

Tham số truy vấn chuẩn:

- `page`: Số trang (bắt đầu từ `1`, mặc định `1`).
- `limit`: Số bản ghi mỗi trang (mặc định `20`, tối đa `100`; vượt quá 100 trả về `422`).
- `sort`: Sắp xếp dạng `tenTruong:asc|desc`, phân tách bằng dấu phẩy (chỉ cho phép các trường nằm trong danh sách trắng). Ví dụ: `?sort=updatedAt:desc,name:asc`.
- `search`: Tìm kiếm theo từ khóa tự do.
- Bộ lọc trường: khớp chính xác (`?status=IN_REVIEW`) hoặc nhiều giá trị (`?status=DRAFT,IN_REVIEW`).

Ví dụ: `GET /api/v1/projects?status=IN_REVIEW&page=1&limit=20&sort=updatedAt:desc`

```json
{
  "data": [
    {
      "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
      "code": "RAS-2026-001",
      "name": "Trang trại RAS Cá Chẽm - Long An",
      "status": "IN_REVIEW"
    }
  ],
  "meta": {
    "pagination": {
      "page": 1,
      "limit": 20,
      "totalItems": 48,
      "totalPages": 3,
      "hasNext": true,
      "hasPrev": false
    }
  }
}
```

> _Ghi chú:_ Với các bảng nhật ký phát sinh liên tục khối lượng lớn (`audit-logs`, `notifications`), có thể dùng phân trang theo con trỏ (`?cursor=<token>&limit=20`) và trả về `meta.pagination.nextCursor`.

---

## 8. Chuẩn Xử lý Lỗi - RFC 9457 (`application/problem+json`)

Mọi phản hồi lỗi từ Kong hoặc bất kỳ dịch vụ NestJS nào đều phải tuân thủ chuẩn **RFC 9457** với header `Content-Type: application/problem+json`.

### 8.1. Cấu trúc JSON lỗi chuẩn

```json
{
  "type": "https://api.rasora.vn/errors/validation-failed",
  "title": "Dữ liệu đầu vào không hợp lệ",
  "status": 422,
  "detail": "Một hoặc nhiều thông số thiết kế không thỏa mãn điều kiện kỹ thuật.",
  "instance": "/api/v1/versions/3fa85f64-5717-4562-b3fc-2c963f66afa6/calculations/run",
  "errorCode": "CALC_VALIDATION_FAILED",
  "correlationId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "timestamp": "2026-12-21T03:56:00.000Z",
  "errors": [
    {
      "field": "stockingDensity",
      "code": "MIN_VALUE",
      "message": "Mật độ nuôi phải lớn hơn 0 kg/m3."
    }
  ]
}
```

### 8.2. Quy tắc bắt buộc

- **Không lộ thông tin nội bộ:** Tuyệt đối không trả stack trace, câu lệnh SQL hay tên host nội bộ trong trường `detail` trên môi trường staging/production.
- **Mã lỗi `errorCode` ổn định:** Đặt theo quy tắc `<MIỀN>_<TÊN_LỖI>` viết hoa (`AUTH_*`, `PROJECT_*`, `CALC_*`, `CATALOG_*`, `PROPOSAL_*`, `VERIFY_*`, `COMMON_*`) để Frontend ánh xạ thông báo hiển thị chính xác.
- Mảng `errors` chỉ xuất hiện khi có lỗi kiểm tra dữ liệu (`400` / `422`), các lỗi khác lược bỏ trường này.

### 8.3. Bảng ánh xạ Mã HTTP Status chuẩn

| Mã HTTP                     | `errorCode` mặc định                                   | Tình huống sử dụng trong RASora                                                                |
| :-------------------------- | :----------------------------------------------------- | :--------------------------------------------------------------------------------------------- |
| `400 Bad Request`           | `COMMON_MALFORMED_REQUEST`                             | JSON sai cú pháp, UUID trên đường dẫn không đúng định dạng                                     |
| `401 Unauthorized`          | `AUTH_UNAUTHORIZED` / `AUTH_TOKEN_EXPIRED`             | Thiếu JWT, token sai chữ ký hoặc đã hết hạn                                                    |
| `403 Forbidden`             | `AUTH_FORBIDDEN`                                       | Đã đăng nhập nhưng không đủ vai trò hoặc không được phân công dự án                            |
| `404 Not Found`             | `COMMON_RESOURCE_NOT_FOUND`                            | Không tìm thấy tài nguyên                                                                      |
| `405 Method Not Allowed`    | `COMMON_METHOD_NOT_ALLOWED`                            | Gọi `POST`/`PATCH`/`DELETE` vào cổng chỉ đọc `/public/shares/**`                               |
| `409 Conflict`              | `PROJECT_INVALID_STATE_TRANSITION` / `COMMON_CONFLICT` | Trùng email/mã dự án, duyệt bản nháp sai quy trình, xung đột sửa đồng thời                     |
| `410 Gone`                  | `PROPOSAL_SHARE_LINK_EXPIRED`                          | Liên kết chia sẻ đã hết hạn hoặc bị thu hồi                                                    |
| `422 Unprocessable Entity`  | `COMMON_VALIDATION_FAILED` / `PROPOSAL_STALE_DATA`     | Sai dữ liệu đầu vào hoặc xuất báo giá khi dữ liệu Tính toán – 3D – BOQ đang lỗi thời (`stale`) |
| `429 Too Many Requests`     | `COMMON_RATE_LIMIT_EXCEEDED`                           | Vượt ngưỡng gọi API tại Kong (trả kèm header `Retry-After`)                                    |
| `500 Internal Server Error` | `COMMON_INTERNAL_ERROR`                                | Lỗi máy chủ không lường trước                                                                  |
| `503 Service Unavailable`   | `COMMON_UPSTREAM_UNAVAILABLE`                          | Dịch vụ nội bộ hoặc dịch vụ AI bên ngoài tạm gián đoạn / quá thời gian chờ                     |

---

## 9. Xử lý Tác vụ chạy lâu (`202 Accepted`)

Các tác vụ mất trên 2 giây (xuất file PDF báo giá, phân tích giải thích AI phức tạp) không được giữ kết nối HTTP chờ đồng bộ:

1. **Client kích hoạt:** `POST /api/v1/proposals/{proposalId}/export-pdf`
2. **Hệ thống trả ngay `202 Accepted`** kèm header `Location`:
   ```json
   {
     "data": {
       "jobId": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
       "status": "QUEUED",
       "statusUrl": "/api/v1/proposals/jobs/7c9e6679-7425-40de-944b-e07fc1f90ae7"
     }
   }
   ```
3. **Client kiểm tra tiến độ:** `GET /api/v1/proposals/jobs/{jobId}` (`QUEUED` → `PROCESSING` → `COMPLETED` / `FAILED`). Khi `COMPLETED`, phản hồi trả về đường dẫn tải file PDF có thời hạn.

---

## 10. Giao tiếp Nội bộ giữa các Microservices

### 10.1. Giao tiếp đồng bộ nội bộ - NestJS TCP (`Transport.TCP`)

Áp dụng cho truy vấn liên dịch vụ cần kết quả ngay (ví dụ: `calculation-service` lấy thông số thiết bị từ `catalog-service`).

- **Quy tắc đặt tên mẫu thông điệp (`MessagePattern`):** Bắt buộc dạng đối tượng `{ cmd: '<tên-miền>.<thực-thể>.<hành-động>' }` viết thường:
  - `{ cmd: 'catalog.equipment.getByIds' }`
  - `{ cmd: 'catalog.species.getById' }`
  - `{ cmd: 'project.version.getSnapshot' }`
  - `{ cmd: 'calculation.result.getByVersion' }`
- **Gói dữ liệu chuẩn (truyền ngữ cảnh truy vết):** Mọi lời gọi TCP phải kèm `meta.correlationId`:
  ```ts
  export interface InternalRpcRequest<T> {
    meta: {
      correlationId: string;
      actorId?: string;
      actorRole?: string;
    };
    payload: T;
  }
  ```
- **Giới hạn thời gian (Timeout):** Mọi lời gọi `ClientProxy.send(...)` phải bọc `timeout(3000)` (mặc định 3 giây; tối đa 10 giây cho luồng gọi AI) để tránh nghẽn dây chuyền.
- **Chuẩn hóa lỗi (`RpcException`):** Service đích ném lỗi có cấu trúc thống nhất để service gọi chuyển ngược thành phản hồi HTTP RFC 9457 thông qua Global Exception Filter:
  ```ts
  throw new RpcException({
    status: 404,
    errorCode: 'CATALOG_EQUIPMENT_NOT_FOUND',
    message: 'Không tìm thấy thiết bị trong danh mục.',
  });
  ```
- **Nguyên tắc đóng gói (Adapter Pattern):** Mọi lời gọi TCP phải đặt trong lớp Client riêng (ví dụ `CatalogRpcClient`) để nếu sau này cần chuyển sang gRPC hoặc REST nội bộ thì không ảnh hưởng tầng nghiệp vụ.

### 10.2. Giao tiếp bất đồng bộ - RabbitMQ

Áp dụng cho các luồng tách phụ thuộc (cập nhật cờ dữ liệu lỗi thời `stale`, xuất PDF, gửi thông báo, ghi nhật ký kiểm toán).

- **Exchange:** Topic exchange `rasora.events` (`durable = true`).
- **Định dạng Routing Key:** `<miền-phát>.<thực-thể>.<sự-kiện-quá-khứ>.v1`
- **Danh mục sự kiện chuẩn (khớp sơ đồ hệ thống):**

| Tên sự kiện             | Routing Key                       | Dịch vụ phát           | Dịch vụ nhận                                                                   |
| :---------------------- | :-------------------------------- | :--------------------- | :----------------------------------------------------------------------------- |
| `InputChanged`          | `project.input.changed.v1`        | `project-service`      | `calculation-service`, `proposal-service`, `audit-service`                     |
| `LayoutSaved`           | `project.layout.saved.v1`         | `project-service`      | `verification-service`, `proposal-service`, `audit-service`                    |
| `VersionSubmitted`      | `project.version.submitted.v1`    | `project-service`      | `notification-service`, `audit-service`                                        |
| `ProposalApproved`      | `project.proposal.approved.v1`    | `project-service`      | `notification-service`, `inventory-finance-service`, `audit-service`           |
| `CalculationCompleted`  | `calculation.run.completed.v1`    | `calculation-service`  | `project-service`, `proposal-service`, `verification-service`, `audit-service` |
| `BoqUpdated`            | `proposal.boq.updated.v1`         | `proposal-service`     | `project-service`, `audit-service`                                             |
| `ProposalExported`      | `proposal.pdf.exported.v1`        | `proposal-service`     | `notification-service`, `audit-service`                                        |
| `VerificationCompleted` | `verification.check.completed.v1` | `verification-service` | `project-service`, `audit-service`                                             |

- **Gói sự kiện tiêu chuẩn:**
  ```json
  {
    "eventId": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    "eventType": "CalculationCompleted",
    "eventVersion": 1,
    "occurredAt": "2026-12-21T03:56:00.000Z",
    "producer": "calculation-service",
    "correlationId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
    "data": {
      "projectId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
      "versionId": "2c963f66-afa6-4562-b3fc-3fa85f645717",
      "calculationId": "a1b2c3d4-0000-4000-8000-112233445566"
    }
  }
  ```
- **Quy tắc độ tin cậy:**
  - **Chống xử lý trùng (Idempotent Consumer):** Mỗi service nhận phải kiểm tra `eventId` đã xử lý hay chưa.
  - **Hàng đợi lỗi (Dead Letter Queue):** Thử lại tối đa 3 lần theo cấp số nhân, sau đó đẩy sang `<tên-queue>.dlq` để kiểm tra.

---
