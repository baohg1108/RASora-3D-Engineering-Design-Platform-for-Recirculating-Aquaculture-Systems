# ADR-005 – Giao tiếp đồng bộ và bất đồng bộ (Sync/Async Messaging)

| Thông tin | Nội dung |
| --- | --- |
| Dự án | RASora |
| Ngày lập | 22/12/2026 |
| Người lập | Văn Ngọc Phương |
| Người duyệt dự kiến | Hoàng Gia Bảo – Project Leader |
| Trạng thái | Proposed – Chờ nhóm phê duyệt |

## 1. Context – Bối cảnh

RASora cần xử lý đồng thời nhiều loại nghiệp vụ: đăng nhập, quản lý dự án, nhập thông số, tính toán kỹ thuật, bố trí 3D, tổng hợp BOQ, kiểm tra thiết kế, hỗ trợ giải thích AI và xuất hồ sơ đề xuất.

Một số thao tác cần trả kết quả ngay để người dùng tiếp tục thiết kế. Các tác vụ nặng như xuất hồ sơ, kiểm tra toàn bộ mô hình hoặc gọi AI có thể cần thời gian lâu và phụ thuộc dịch vụ bên ngoài. Nếu mọi thao tác đều phải hoàn thành trong một HTTP request, thời gian phản hồi có thể tăng và lỗi của tác vụ bổ trợ có thể ảnh hưởng luồng nghiệp vụ chính.

ADR-001 lựa chọn REST API và đề xuất Modular Monolith. ADR-004 quy định module sở hữu dữ liệu riêng. Vì vậy cần xác định cách giao tiếp phù hợp mà không đưa thêm hạ tầng phân tán không cần thiết vào MVP.

## 2. Decision – Quyết định

Đề xuất kết hợp **Synchronous Communication** và **Asynchronous Processing** theo tính chất nghiệp vụ.

- Web Next.js và mobile Flutter giao tiếp với NestJS qua REST API, JSON và hợp đồng OpenAPI.
- Các module backend giao tiếp đồng bộ thông qua service/interface đã công bố trong cùng ứng dụng NestJS; không bắt buộc gọi HTTP nội bộ giữa module.
- Sử dụng xử lý bất đồng bộ cho tác vụ lâu, có thể thực hiện sau hoặc phụ thuộc dịch vụ bên ngoài.
- MVP sử dụng bảng job/outbox bền vững trong PostgreSQL và bộ xử lý nền của backend. Các sự kiện nội bộ không quan trọng có thể dùng cơ chế event trong tiến trình sau khi commit. Không sử dụng sự kiện chỉ lưu trong bộ nhớ cho công việc bắt buộc phải hoàn thành.
- Chưa đưa RabbitMQ, Kafka hay Redis vào stack bắt buộc. Chỉ xem xét message broker khi cần tách worker/service, tăng tải hoặc có yêu cầu giao tiếp phân tán rõ ràng.

### 2.1. Phân loại nghiệp vụ

| Nghiệp vụ | Hình thức | Lý do |
| --- | --- | --- |
| Đăng nhập, xác thực, phân quyền | Synchronous | Cần xác nhận danh tính và quyền trước khi thực hiện thao tác. |
| Tạo, sửa, lấy thông tin dự án | Synchronous | Cần thông báo kết quả lưu và dữ liệu hợp lệ ngay. |
| Tra cứu catalog và thông số tham chiếu | Synchronous | Người thiết kế cần kết quả để tiếp tục lựa chọn. |
| Tính toán RAS thông thường | Synchronous | Trả kết quả để người dùng tiếp tục thiết kế; các phép tính nặng có thể chuyển sang job. |
| Lưu layout và tạo phiên bản thiết kế | Synchronous | Xác nhận thao tác lưu và revision nhất quán trước khi trả kết quả. |
| Tổng hợp BOQ thông thường | Synchronous | Trả kết quả dự toán ngay khi thời gian xử lý đáp ứng NFR; xử lý nền nếu quy mô lớn. |
| Kiểm tra rule-based | Synchronous hoặc Asynchronous | Kiểm tra nhanh trong lúc chỉnh sửa; kiểm tra toàn bộ thiết kế bằng job nếu cần. |
| Gọi AI giải thích kết quả kiểm tra | Asynchronous | Tách độ trễ và lỗi AI khỏi kết quả kiểm tra chính thức. |
| Tạo hồ sơ đề xuất/PDF | Asynchronous | Có thể mất thời gian xử lý và lưu trữ tệp. |
| Ghi activity log bổ trợ | Asynchronous | Không chặn phản hồi chính; audit nghiệp vụ bắt buộc vẫn được ghi cùng transaction. |
| Phê duyệt hoặc từ chối đề xuất | Synchronous | Phải kiểm tra quyền, phiên bản, điều kiện và xác nhận lưu trạng thái chính thức. |

Việc chọn xử lý đồng bộ hay bất đồng bộ cho một phép tính hoặc tác vụ cụ thể dựa trên kết quả đo hiệu năng, không cam kết thời gian xử lý khi chưa có kiểm thử.

### 2.2. Luồng giao tiếp đồng bộ

```mermaid
sequenceDiagram
    participant C as Web / Mobile
    participant A as NestJS API
    participant S as Business Module
    participant D as PostgreSQL
    C->>A: REST request
    A->>A: Authenticate and authorize
    A->>S: Validate and execute
    S->>D: Read/write transaction
    D-->>S: Result
    S-->>A: Business result
    A-->>C: HTTP response
```

- Kiểm tra input, trạng thái nghiệp vụ và quyền truy cập trước khi xử lý.
- Chỉ xác nhận thao tác thành công sau khi dữ liệu bắt buộc được lưu.
- Áp dụng timeout phù hợp đối với lời gọi dịch vụ ngoài; không chờ vô hạn.
- Tuân theo hợp đồng response và error code tại API Conventions và OpenAPI của dự án.

### 2.3. Luồng xử lý bất đồng bộ

Ví dụ: người dùng yêu cầu xuất proposal PDF từ một phiên bản thiết kế.

```mermaid
sequenceDiagram
    participant C as Web / Mobile
    participant A as NestJS API
    participant D as PostgreSQL Job Store
    participant W as Background Processor
    participant F as File Storage
    C->>A: Request proposal generation
    A->>A: Check access and design revision
    A->>D: Persist job and design reference
    A-->>C: 202 Accepted + jobId
    W->>D: Claim queued job
    W->>F: Generate and save proposal
    W->>D: Save result and mark succeeded
    C->>A: Request job status
    A->>D: Read authorized job
    A-->>C: Job status and result reference
```

API trả xác nhận tiếp nhận tác vụ sau khi job đã được lưu bền vững. HTTP 202, jobId và cấu trúc endpoint trong sơ đồ là hợp đồng đề xuất, cần thống nhất với API Conventions và OpenAPI trước khi triển khai.

Mỗi job lưu tối thiểu:

| Trường | Mục đích |
| --- | --- |
| jobId, jobType | Định danh và loại tác vụ. |
| projectId, designVersionId, inputRevision | Xác định đúng dự án, phiên bản và revision đầu vào. |
| requestedBy | Định danh người yêu cầu; quyền không được kế thừa từ dữ liệu client tự khai. |
| status | QUEUED, PROCESSING, SUCCEEDED hoặc FAILED. |
| attempts, nextAttemptAt | Kiểm soát retry. |
| createdAt, updatedAt | Theo dõi thời gian và xử lý job bị treo. |
| resultRef, errorCode | Tham chiếu kết quả hoặc mã lỗi an toàn. |

### 2.4. Quy tắc xử lý messaging

- Nếu thay đổi nghiệp vụ bắt buộc sinh sự kiện hoặc job, dữ liệu nghiệp vụ và bản ghi job/outbox được lưu trong cùng transaction PostgreSQL; chỉ xử lý sau commit.
- Processor lấy job bằng cơ chế nhận việc nguyên tử, có khóa/lease và thời hạn để phục hồi job khi worker bị dừng.
- Chấp nhận việc job có thể được chạy lại sau lỗi. Dùng idempotency key, ràng buộc duy nhất và kiểm tra trạng thái trước khi ghi để tránh tạo trùng kết quả hoặc proposal.
- Retry chỉ đối với lỗi tạm thời, sử dụng thời gian chờ tăng dần và số lần thử có giới hạn theo cấu hình. Lỗi nghiệp vụ không hợp lệ được kết thúc ngay.
- Đối với công việc tạo tệp hoặc gọi dịch vụ bên ngoài, không giả định tất cả thao tác có thể rollback cùng database; cần xác định cách đối soát kết quả và dọn dữ liệu dở dang.
- Gắn projectId, designVersionId, revision và định danh truy vết vào job hoặc event. Không đưa token, secret hay dữ liệu nhạy cảm không cần thiết vào payload.
- Kiểm tra lại trạng thái dự án/phiên bản, quyền và điều kiện công bố trước khi thực hiện tác vụ nhạy cảm. Nếu đầu vào đã thay đổi, kết quả chỉ gắn với revision gốc, không được thay thế kết quả hiện hành.
- Không tự động phê duyệt thiết kế bằng kết quả AI. Khi AI lỗi hoặc không khả dụng, các phát hiện rule-based vẫn được lưu và hiển thị riêng.
- Module sở hữu dữ liệu là nơi duy nhất thực hiện thay đổi có thẩm quyền theo ADR-004.
- Phiên bản hợp đồng event, thông số timeout/retry và giới hạn tải phải được thống nhất nếu triển khai.

### 2.5. Danh sách event/job đề xuất

| Event hoặc job type | Tác vụ |
| --- | --- |
| DesignInputsUpdated | Đánh dấu các kết quả phụ thuộc cần kiểm tra lại; phần trạng thái có ảnh hưởng nghiệp vụ được cập nhật đồng bộ trong transaction. |
| DesignVerificationRequested | Chạy kiểm tra toàn bộ phiên bản thiết kế khi cần xử lý nền. |
| AiExplanationRequested | Tạo giải thích từ kết quả rule-based đã lưu. |
| ProposalGenerationRequested | Xuất hồ sơ từ dữ liệu phiên bản đã xác định. |
| ActivityRecorded | Ghi hoạt động bổ trợ theo phạm vi Data Design. |

Tên trên mô tả hợp đồng dự kiến, không khẳng định repository đã có event bus hoặc các handler này.

## 3. Rationale – Lý do lựa chọn

| Phương án | Ưu điểm | Hạn chế |
| --- | --- | --- |
| Toàn bộ đồng bộ | Dễ triển khai, trả kết quả trực tiếp. | Tác vụ dài chiếm tài nguyên, dễ timeout và phụ thuộc dịch vụ bên ngoài. |
| Toàn bộ bất đồng bộ qua broker | Các thành phần có thể xử lý độc lập và mở rộng. | Tăng độ phức tạp, khó đáp ứng thao tác cần kết quả tức thời. |
| Kết hợp REST, lời gọi nội bộ và job bền vững (đề xuất) | Phù hợp cả nghiệp vụ tương tác và tác vụ nền; giữ stack MVP gọn. | Cần quản lý trạng thái job, retry, lỗi và tính nhất quán cuối cùng của dữ liệu bổ trợ. |

Phương án kết hợp phù hợp với Modular Monolith và nhóm quy mô nhỏ. Khi cần mở rộng, job/outbox là điểm xuất phát để tách background processor hoặc tích hợp message broker mà không thay đổi luồng nghiệp vụ chính.

## 4. Consequences – Hệ quả

### 4.1. Tích cực

- Người dùng nhận phản hồi sớm đối với tác vụ xử lý nền.
- Lỗi AI hoặc tạo PDF không bắt buộc làm mất kết quả tính toán và kiểm tra đã lưu.
- Giảm phụ thuộc giữa các module và tạo khả năng mở rộng tác vụ nền.
- Job có trạng thái, thông tin truy vết và cơ chế phục hồi khi backend bị gián đoạn.

### 4.2. Hạn chế và biện pháp xử lý

| Hạn chế / rủi ro | Biện pháp xử lý |
| --- | --- |
| Tác vụ có thể chạy trùng hoặc lỗi giữa chừng. | Dùng idempotency key, nhận job nguyên tử, lease và retry giới hạn. |
| Kết quả nền có thể không còn hiện hành khi đầu vào thay đổi. | Gắn đúng DesignVersion/revision và kiểm tra trước khi công bố. |
| Job dài có thể cạnh tranh tài nguyên với HTTP request. | Giới hạn concurrency, theo dõi độ dài hàng đợi và tách processor khi cần. |
| Người dùng phải chờ kết quả nền. | Hiển thị trạng thái job; thông báo lỗi và hỗ trợ thử lại theo quyền. |

## 5. Điều kiện xác nhận quyết định

- [ ] Thống nhất phân loại nghiệp vụ đồng bộ/bất đồng bộ và các API job cần thiết.
- [ ] Kiểm thử tạo job, lưu bền vững và xử lý khi backend restart.
- [ ] Kiểm thử retry, xử lý trùng và job hết lease; xác nhận không tạo trùng dữ liệu.
- [ ] Kiểm thử thay đổi phiên bản thiết kế khi job đang chạy và kiểm soát quyền xem kết quả.
- [ ] Kiểm thử AI lỗi, PDF lỗi và đo thời gian phản hồi theo NFR.
- [ ] Hoàng Gia Bảo review, duyệt ADR và chuyển trạng thái sang Accepted.

