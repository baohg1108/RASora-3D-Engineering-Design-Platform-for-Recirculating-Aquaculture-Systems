# ADR-006 – API Gateway và xác thực (API Gateway & Authentication)

| Thông tin           | Nội dung                       |
| ------------------- | ------------------------------ |
| Dự án               | RASora                         |
| Ngày lập            | 22/12/2026                     |
| Người lập           | Văn Ngọc Phương                |
| Người duyệt dự kiến | Hoàng Gia Bảo – Project Leader |
| Trạng thái          | Proposed – Chờ nhóm phê duyệt  |

## 1. Context – Bối cảnh

RASora có ứng dụng web Next.js và mobile Flutter sử dụng chung backend NestJS. Hệ thống cung cấp các chức năng quản lý dự án, nhập thông số, tính toán kỹ thuật, thiết kế 3D, quản lý thiết bị, BOQ và phê duyệt đề xuất.

Dữ liệu thuộc từng dự án cần được bảo vệ để người dùng chỉ thực hiện các thao tác phù hợp với vai trò, nhiệm vụ và phạm vi dự án được cấp quyền. Proposal đặt ra yêu cầu đăng nhập bằng Google, quản lý phiên và phân quyền theo các vai trò Admin, Head Designer, Designer và Customer.

ADR-001 đề xuất Modular Monolith; ADR-003 đề xuất reverse proxy và HTTPS khi triển khai. Do đó, cần một điểm truy cập API thống nhất cùng cơ chế xác thực và phân quyền tập trung, không bắt buộc bổ sung API Gateway độc lập như trong kiến trúc microservices.

## 2. Decision – Quyết định

Đề xuất mô hình **API Gateway theo chức năng**, gồm reverse proxy làm điểm truy cập công khai và NestJS API trực tiếp xử lý định tuyến nghiệp vụ, xác thực, phân quyền.

- Nginx hoặc reverse proxy tương đương, phù hợp ADR-003, tiếp nhận HTTPS và chuyển request tới web hoặc API.
- Next.js và Flutter sử dụng một REST API có version theo API Conventions và OpenAPI; đề xuất baseline /api/v1 nếu chưa chốt.
- Identity & Access Module chịu trách nhiệm xác thực Google qua OpenID Connect (OIDC) trên OAuth 2.0 và quản lý session riêng của RASora.
- API sử dụng authentication guard và authorization guard/policy để kiểm tra quyền; mỗi module nghiệp vụ vẫn kiểm tra quyền truy cập đối tượng và điều kiện nghiệp vụ.
- MVP không yêu cầu Kong, AWS API Gateway hay một gateway microservice riêng. Khi tách backend thành các service độc lập, xem xét dedicated API Gateway trong ADR mới.

### 2.1. Mô hình truy cập hệ thống

```mermaid
flowchart TD
    W[Web browser] -->|HTTPS| G[Reverse proxy / API entry point]
    M[Flutter mobile] -->|HTTPS| G
    G -->|Web routes| N[Next.js Web]
    G -->|API routes| A[NestJS API]
    N -->|REST API| A
    A --> I[Identity and Access Module]
    I -->|OIDC / OAuth 2.0| O[Google Identity]
    A --> P[Authentication and Authorization Guards]
    P --> S[Business Modules]
    I --> D[(PostgreSQL: Users and Sessions)]
    S --> D
```

| Thành phần                   | Trách nhiệm                                                                                                                                  |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Reverse proxy                | Kết thúc TLS theo thiết kế triển khai, định tuyến web/API, giới hạn kích thước request và rate limit phù hợp, tạo/chuyển request ID tin cậy. |
| NestJS API                   | Điều phối API, kiểm tra dữ liệu, xử lý lỗi và gọi module nghiệp vụ.                                                                          |
| Identity & Access            | Xác minh danh tính Google, ánh xạ sang user nội bộ, quản lý session và trạng thái tài khoản.                                                 |
| Authentication guard         | Kiểm tra thông tin xác thực hợp lệ cho các endpoint được bảo vệ.                                                                             |
| Authorization guard / Policy | Kiểm tra vai trò và quyền đối với hành động.                                                                                                 |
| Business module              | Kiểm tra quan hệ với project, quyền đối với đối tượng, trạng thái/version và các điều kiện nghiệp vụ.                                        |

Đường truy cập nội bộ từ web đến API cũng phải áp dụng xác thực và phân quyền phù hợp. Không tin cậy header chứa userId/role do client gửi. Backend và database không mở trực tiếp ra Internet theo ADR-003.

### 2.2. Authentication – Xác thực người dùng

Đăng nhập sử dụng Google OIDC thay vì yêu cầu người dùng cung cấp mật khẩu Google cho RASora.

1. Người dùng chọn Sign in with Google trên web hoặc mobile.
2. Ứng dụng thực hiện luồng Authorization Code tương ứng với loại client thông qua thư viện/SDK đáng tin cậy; sử dụng PKCE và các kiểm tra chống giả mạo giao dịch phù hợp. Mobile ưu tiên luồng xác thực qua trình duyệt hệ thống, không nhúng WebView để đăng nhập.
3. Backend hoàn tất trao đổi hoặc xác minh thông tin xác thực Google theo cơ chế tích hợp đã chọn. Backend kiểm tra chữ ký ID token qua khóa xác thực của Google và các claim bắt buộc như issuer, audience, expiration, nonce khi áp dụng; kiểm tra azp nếu luồng có yêu cầu.
4. Dùng cặp issuer và subject (iss, sub) làm định danh tài khoản Google ổn định; không dùng email làm khóa danh tính duy nhất. Việc tạo/liên kết tài khoản tuân theo chính sách người dùng của RASora.
5. Tải user, trạng thái tài khoản và vai trò từ dữ liệu nội bộ. Không tự động cấp quyền Admin hoặc Head Designer theo thông tin từ Google.
6. Nếu tài khoản đủ điều kiện, backend thiết lập phiên xác thực riêng của RASora.
7. Với các request tiếp theo, backend kiểm tra phiên và quyền truy cập nghiệp vụ; không dùng Google ID token như access token của toàn bộ API RASora.
8. Khi đăng xuất, thu hồi session liên quan và xóa thông tin xác thực phía client. Nếu session hết hạn hoặc bị thu hồi, người dùng xác thực lại hoặc làm mới session theo chính sách cho phép.

### 2.3. Session and Credential Management – Quản lý phiên

Đề xuất phiên do backend quản lý, lưu trạng thái và khả năng thu hồi trong PostgreSQL thuộc Identity & Access Module.

| Đối tượng           | Phương án đề xuất                                                                                                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Web frontend        | Session ID ngẫu nhiên, khó đoán, truyền bằng cookie HttpOnly, Secure ở môi trường HTTPS và SameSite phù hợp. Đổi session ID khi đăng nhập; chống CSRF cho thao tác thay đổi dữ liệu. |
| Mobile frontend     | Bearer credential do RASora cấp, thời hạn ngắn; lưu trong vùng lưu trữ an toàn của hệ điều hành. Nếu cần đăng nhập kéo dài, dùng refresh credential có thể thu hồi và rotation.      |
| Session store       | PostgreSQL lưu định danh người dùng, thời hạn, trạng thái thu hồi và hash credential dạng opaque; giới hạn quyền đọc dữ liệu session.                                                |
| Logout / Revocation | Thu hồi session/refresh credential liên quan; xử lý tài khoản bị vô hiệu hóa hoặc thay đổi quyền.                                                                                    |
| OAuth configuration | Client ID, redirect URI được cấu hình riêng theo môi trường; client secret (nếu có) chỉ sử dụng ở thành phần server được phép lưu bí mật.                                            |

Baseline đề xuất sử dụng opaque credential do server quản lý thay vì tự triển khai cơ chế JWT. Nếu Identity Service/OpenAPI thực tế đã quy định JWT hoặc phương án session khác, cần đối chiếu, thống nhất lại quyết định và cập nhật ADR/API contract trước khi triển khai.

Thời hạn phiên, thời hạn access/refresh credential, cơ chế lưu trữ và thư viện xác thực được xác nhận khi thiết kế chi tiết. Không ghi credential vào URL, log hoặc localStorage của web; không commit secrets vào Git.

### 2.4. Authorization – Phân quyền RBAC và phạm vi dự án

RBAC (Role-Based Access Control) xác định nhóm quyền theo vai trò. Quyền thực tế còn phụ thuộc quyền truy cập dự án, phân công, trạng thái và phiên bản thiết kế.

| Vai trò       | Phạm vi nghiệp vụ tham khảo                                                                                                             |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Admin         | Quản lý người dùng/quyền, catalog hoặc dữ liệu quản trị và báo cáo theo SRS. Không mặc định được phê duyệt thiết kế thay Head Designer. |
| Head Designer | Tổ chức dự án được quản lý, phân công, xem xét thiết kế và thực hiện duyệt phát hành đề xuất theo quyền được cấp.                       |
| Designer      | Thực hiện công việc được giao, nhập thông số, tính toán, bố trí thiết bị, BOQ và gửi thiết kế để review.                                |
| Customer      | Xem dự án và proposal được chia sẻ, gửi phản hồi và thực hiện xác nhận đề xuất theo trạng thái nghiệp vụ.                               |

Bảng này mô tả phạm vi vai trò dự kiến, không thay thế ma trận quyền chi tiết theo SRS.

- Mặc định từ chối truy cập nếu thiếu quyền hoặc không đủ thông tin xác định quyền.
- Tất cả thao tác sửa, xuất hoặc duyệt thiết kế phải kiểm tra cả role và project-level authorization tại backend.
- Người dùng không được truy cập dự án khác chỉ bằng cách thay đổi projectId hoặc designVersionId trên request.
- Chỉ những endpoint công khai có chủ đích như khởi tạo đăng nhập được bỏ qua authentication guard.
- Việc đổi role, khóa tài khoản hoặc thu hồi quyền phải được phản ánh trong kiểm tra quyền phía server; không chỉ dựa vào role cache ở client.
- AI hoặc background processor không có quyền phê duyệt thiết kế thay người dùng.

### 2.5. API Gateway Security and Error Handling

- Áp dụng HTTPS, CORS với origin cho phép cụ thể, kiểm tra input và giới hạn request/rate phù hợp. Nếu sử dụng cookie giữa các origin, không cấu hình wildcard origin kèm credentials.
- Cấu hình redirect URI theo danh sách đã đăng ký; dùng PKCE, state và nonce phù hợp với luồng OIDC/OAuth. Không dùng implicit grant hoặc truyền access token qua query string.
- Phân biệt lỗi 401 (thiếu hoặc không hợp lệ thông tin xác thực) và 403 (đã xác thực nhưng thiếu quyền); thực hiện chính sách 404 đối với tài nguyên cần tránh lộ sự tồn tại nếu API Conventions quy định.
- Throttling tập trung vào đăng nhập, endpoint nặng và thao tác xuất tệp; ngưỡng cấu hình theo kết quả kiểm thử, không cam kết mức tải khi chưa đo.
- Tệp model 3D và proposal không được truy cập công khai chỉ bằng đường dẫn đoán được. Kiểm tra quyền tải hoặc cấp link ngắn hạn theo cơ chế lưu trữ đã chốt.
- Ghi audit log cho hành động thay đổi quyền, trạng thái thiết kế, review và phê duyệt có ý nghĩa nghiệp vụ; không ghi token, secret hoặc dữ liệu nhạy cảm không cần thiết.
- Hợp đồng path, request/response, error codes và endpoint Identity phải đối chiếu [API Conventions](../../04-api-specification/api-conventions.md) và [Identity Service OpenAPI](../../04-api-specification/openapi/identity-service.openapi.yaml). Không mặc định các endpoint đã được triển khai.

## 3. Rationale – Lý do lựa chọn

| Phương án                                             | Ưu điểm                                                                             | Hạn chế                                                                                           |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Expose riêng từng backend/module                      | Giảm một lớp định tuyến.                                                            | Quản lý URL, TLS, quyền và chính sách truy cập phân tán; không phù hợp Modular Monolith hiện tại. |
| Reverse proxy + NestJS + Google OIDC + RBAC (đề xuất) | Điểm truy cập thống nhất, giảm hạ tầng bổ sung, kiểm soát quyền và phiên ở backend. | Backend/proxy là điểm phụ thuộc chung; cần thiết kế session và phân quyền cẩn thận.               |
| Dedicated API Gateway cho microservices               | Hỗ trợ định tuyến và chính sách chung cho nhiều service độc lập.                    | Tăng công sức cấu hình, vận hành và kiểm thử; chưa có nhu cầu rõ ràng trong baseline MVP.         |

Sử dụng Google OIDC giảm trách nhiệm xử lý mật khẩu của hệ thống nhưng không thay thế quản lý tài khoản nội bộ, session và kiểm tra quyền truy cập từng dự án. Phương án đề xuất cân bằng yêu cầu bảo mật và khả năng triển khai của nhóm.

## 4. Consequences – Hệ quả

### 4.1. Tích cực

- Web và mobile dùng chung hợp đồng API và cơ chế xác thực nghiệp vụ.
- Quyền truy cập được kiểm tra thống nhất từ backend, thuận lợi review và kiểm thử.
- Hạn chế lưu thông tin xác thực nhạy cảm và dễ thu hồi session.
- Có thể mở rộng sang gateway chuyên dụng khi kiến trúc thay đổi.

### 4.2. Hạn chế và biện pháp xử lý

| Hạn chế / rủi ro                                   | Biện pháp xử lý                                                                                                  |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Google hoặc dịch vụ xác thực ngoài không khả dụng. | Timeout phù hợp, thông báo lỗi rõ; không bỏ qua xác thực. Chính sách phiên đang tồn tại vẫn do RASora kiểm soát. |
| Session hoặc credential bị lộ.                     | HTTPS, lưu trữ an toàn, hết hạn, thu hồi, rotation và kiểm tra log không chứa bí mật.                            |
| Chỉ kiểm tra role dẫn đến truy cập sai dự án.      | Kiểm tra quyền theo đối tượng, phân công và trạng thái; test truy cập chéo dự án.                                |
| Reverse proxy/backend là điểm truy cập chung.      | Cấu hình health check, theo dõi lỗi/độ trễ, rate limit và phương án phục hồi theo ADR-003.                       |

## 5. Điều kiện xác nhận quyết định

- [ ] Đối chiếu cơ chế gateway và session với repository, Identity Service OpenAPI và SRS thực tế.
- [ ] Kiểm thử đăng nhập Google từ web/mobile, token sai audience/issuer/hết hạn và giao dịch callback không hợp lệ.
- [ ] Kiểm thử logout, session hết hạn, thu hồi quyền và tài khoản bị vô hiệu hóa.
- [ ] Kiểm thử các vai trò và truy cập chéo dự án, đổi ID tài nguyên hoặc duyệt sai trạng thái.
- [ ] Kiểm thử HTTPS, CORS, CSRF đối với cookie, rate limit và kiểm tra việc không ghi credential vào log.
- [ ] Hoàng Gia Bảo review, duyệt ADR và chuyển trạng thái sang Accepted.
