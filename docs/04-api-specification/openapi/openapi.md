# RASora - Đặc tả OpenAPI (API Contracts)

Thư mục này lưu trữ các file hợp đồng API theo chuẩn **OpenAPI 3.1.0** cho từng microservice trong hệ thống **RASora**. Tất cả các file đặc tả tại đây đều phải tuân thủ quy chuẩn chung tại `docs/architecture/api-conventions.md` (`RAS-18`).

## 1. Danh sách đặc tả hiện có

| Dịch vụ (Service)      | File đặc tả                                                        |       Trạng thái       | Ticket Jira |
| :--------------------- | :----------------------------------------------------------------- | :--------------------: | :---------: |
| `identity-service`     | [`identity-service.openapi.yaml`](./identity-service.openapi.yaml) | Khung chuẩn (Skeleton) |  `RAS-19`   |
| `catalog-service`      | _(Đang cập nhật)_                                                  |        Dự kiến         |      -      |
| `project-service`      | _(Đang cập nhật)_                                                  |        Dự kiến         |      -      |
| `calculation-service`  | _(Đang cập nhật)_                                                  |        Dự kiến         |      -      |
| `verification-service` | _(Đang cập nhật)_                                                  |        Dự kiến         |      -      |
| `proposal-service`     | _(Đang cập nhật)_                                                  |        Dự kiến         |      -      |

## 2. Cách xem tài liệu API trực quan

Bạn có thể chọn một trong 3 cách sau để mở giao diện Swagger UI:

- **Cách 1 - Swagger Editor trực tuyến (nhanh nhất):**
  Truy cập [editor.swagger.io](https://editor.swagger.io/), dán nội dung file `.openapi.yaml` vào khung bên trái để xem giao diện và kiểm tra lỗi cú pháp ngay lập tức.
- **Cách 2 - Xem trực tiếp trong VS Code:**
  Cài extension **OpenAPI (Swagger) Editor** (`42crunch.vscode-openapi`), mở file `.openapi.yaml` và nhấn `Shift + Alt + P` để xem trước.
- **Cách 3 - Chạy Swagger UI cục bộ bằng Docker:**
  ```bash
  docker run -p 8081:8080 \
    -e SWAGGER_JSON=/spec/identity-service.openapi.yaml \
    -v $(pwd)/docs/openapi:/spec \
    swaggerapi/swagger-ui
  ```
  Sau đó mở trình duyệt tại `http://localhost:8081`.

## 3. Kiểm tra hợp lệ (Linting)

Trước khi tạo Pull Request, chạy **Spectral** để đảm bảo file đặc tả không có lỗi cú pháp hoặc sai tham chiếu `$ref`:

```bash
npx @stoplight/spectral-cli lint docs/openapi/*.openapi.yaml
```

## 4. Quy trình thêm đặc tả cho Microservice mới

1. Tạo file mới theo quy tắc đặt tên: `docs/openapi/<tên-service>.openapi.yaml`.
2. Tái sử dụng các thành phần chuẩn từ `identity-service.openapi.yaml`:
   - `BearerAuth` trong `components/securitySchemes`.
   - `ProblemDetails` (lỗi chuẩn RFC 9457) và `PaginationMeta` trong `components/schemas`.
   - Header truy vết `X-Correlation-Id` và `Idempotency-Key` trong `components/parameters`.
3. Đảm bảo tuân thủ đúng quy ước ở `RAS-18`:
   - Đường dẫn `kebab-case`, số nhiều (`/api/v1/projects`).
   - Tên trường JSON `camelCase`, ngày giờ ISO-8601 UTC (`Z`).
   - Khai báo đủ `operationId`, `tags`, `example` và các mã lỗi (`400`, `401`, `403`, `404`, `422`).
4. Cập nhật bảng danh sách ở Mục 1 trong file `README.md` này và tạo PR để Frontend/Mobile cùng review.
