# RASora – Event/Message Contract Skeleton

| Thông tin           | Nội dung                       |
| ------------------- | ------------------------------ |
| Dự án               | RASora                         |
| Ngày lập            | 22/12/2026                     |
| Người lập           | Văn Ngọc Phương                |
| Người duyệt dự kiến | Hoàng Gia Bảo – Project Leader |
| Trạng thái          | Proposed – Chờ review          |

## 1. Purpose and Scope

Tài liệu liệt kê các topic, event/job chính và cấu trúc message dùng khi giao tiếp bất đồng bộ trong RASora. Đây là skeleton theo ADR-005, không phải yêu cầu triển khai một message broker trong Sprint 0.

MVP sử dụng backend NestJS theo Modular Monolith, PostgreSQL job/outbox và background processor. Topic trong tài liệu là tên định tuyến logic của message, chưa phải topic Kafka, queue RabbitMQ hoặc cấu hình hạ tầng thực tế. Các thao tác cần xác nhận tức thời vẫn sử dụng REST API hoặc lời gọi module đồng bộ.

Hợp đồng JSON kiểm tra được bằng công cụ validation: [Event Message JSON Schema](event-message-schemas.json).

## 2. Main Topics and Event Types

Quy ước topic: `rasora.<domain>.<action>.v1`. Message loại EVENT ghi nhận việc đã xảy ra; COMMAND yêu cầu processor thực hiện một tác vụ. Tên và ranh giới module dưới đây là đề xuất theo ADR-004/005, không khẳng định đã được triển khai.

| Topic                                     | Message type / kind                   | Producer                             | Consumer / Handler                | Mục đích                                                       |
| ----------------------------------------- | ------------------------------------- | ------------------------------------ | --------------------------------- | -------------------------------------------------------------- |
| `rasora.design.inputs.updated.v1`         | DesignInputsUpdated / EVENT           | Project & Design module              | Calculation, Verification, BOQ    | Thông báo thay đổi đầu vào; xác định kết quả cần kiểm tra lại. |
| `rasora.verification.requested.v1`        | DesignVerificationRequested / COMMAND | Design / Verification module         | Verification Background Processor | Chạy kiểm tra rule-based cho revision cụ thể.                  |
| `rasora.ai.explanation.requested.v1`      | AiExplanationRequested / COMMAND      | Verification module                  | AI Integration Processor          | Diễn giải kết quả rule-based đã lưu.                           |
| `rasora.proposal.generation.requested.v1` | ProposalGenerationRequested / COMMAND | Proposal / Review module             | Document Generation Processor     | Xuất hồ sơ PDF từ đúng phiên bản thiết kế.                     |
| `rasora.activity.recorded.v1`             | ActivityRecorded / EVENT              | Module nghiệp vụ phát sinh hoạt động | Activity & Metadata module        | Đồng bộ bản ghi hoạt động bổ trợ.                              |

Việc đánh dấu kết quả tính toán/BOQ không còn hiện hành khi input thay đổi phải được thực hiện đồng bộ trong transaction nghiệp vụ; event DesignInputsUpdated chỉ dùng cho xử lý bổ trợ sau commit. Audit nghiệp vụ bắt buộc và quyết định phê duyệt không được chuyển thành event bổ trợ duy nhất.

## 3. Common Message Envelope – Cấu trúc message chung

| Trường          | Kiểu dữ liệu       | Bắt buộc    | Ý nghĩa                                                                                              |
| --------------- | ------------------ | ----------- | ---------------------------------------------------------------------------------------------------- |
| messageId       | string             | Có          | ID duy nhất của một message; giữ nguyên khi xử lý lại.                                               |
| messageType     | string             | Có          | Tên event hoặc command đã đăng ký.                                                                   |
| kind            | string enum        | Có          | EVENT hoặc COMMAND.                                                                                  |
| topic           | string             | Có          | Topic logic phù hợp với messageType/kind.                                                            |
| schemaVersion   | integer            | Có          | Phiên bản schema, baseline là 1.                                                                     |
| createdAt       | string (date-time) | Có          | Thời điểm phát sinh message, ghi theo UTC.                                                           |
| correlationId   | string             | Có          | ID truy vết luồng request/event/job liên quan.                                                       |
| idempotencyKey  | string             | Có          | Khóa nhận diện xử lý lặp theo hợp đồng của producer/consumer.                                        |
| projectId       | string             | Có          | ID dự án.                                                                                            |
| designVersionId | string             | Có          | ID phiên bản thiết kế được tham chiếu.                                                               |
| inputRevision   | string             | Có          | Định danh revision đầu vào tại thời điểm tạo message. Không giả định đây là số tăng dần.             |
| actorId         | string             | Có          | ID người thực hiện/yêu cầu do backend xác nhận (hoặc principal hệ thống có kiểm soát đối với event). |
| jobId           | string             | Chỉ COMMAND | ID công việc bền vững liên kết bản ghi job trong PostgreSQL.                                         |
| payload         | object             | Có          | Dữ liệu riêng theo messageType, ưu tiên tham chiếu thay cho sao chép dữ liệu lớn.                    |

Các ID là chuỗi định danh không rỗng. Cách biểu diễn UUID, số được chuyển thành chuỗi hay revision ID được chốt theo Data Design/API Specification. Không sử dụng ID làm bằng chứng xác thực hoặc cấp quyền. Trong COMMAND, actorId tương ứng requestedBy lưu trong Job Store theo ADR-005.

## 4. Event Schemas – Danh sách payload

Envelope dùng chung cho cả 5 message; mỗi payload có schema riêng trong file JSON đính kèm. Các trường dưới đây là bắt buộc trong payload tương ứng.

| Message type                | Trường payload                    | Kiểu                        | Ý nghĩa                                                                                                                        |
| --------------------------- | --------------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| DesignInputsUpdated         | changedAreas                      | array of strings            | Nhóm đầu vào đã thay đổi, ví dụ CULTURE, SITE, WATER_QUALITY, BUDGET hoặc REFERENCE_DATA. Không chứa giá trị đầu vào nhạy cảm. |
| DesignVerificationRequested | ruleSetVersion                    | string                      | Phiên bản bộ quy tắc được dùng để kiểm tra.                                                                                    |
| AiExplanationRequested      | verificationResultId              | string                      | Tham chiếu kết quả rule-based đã lưu của cùng revision.                                                                        |
| ProposalGenerationRequested | format                            | string enum (PDF)           | Định dạng hồ sơ cần tạo.                                                                                                       |
| ActivityRecorded            | activityType, resourceId, outcome | string, string, string enum | Loại hoạt động bổ trợ, tài nguyên liên quan, kết quả SUCCESS/FAILURE. Skeleton chỉ bao gồm hoạt động trong phạm vi thiết kế.   |

Ví dụ COMMAND yêu cầu tạo proposal PDF (dữ liệu minh họa):

```json
{
  "messageId": "msg-1004",
  "messageType": "ProposalGenerationRequested",
  "kind": "COMMAND",
  "topic": "rasora.proposal.generation.requested.v1",
  "schemaVersion": 1,
  "createdAt": "2026-12-22T09:00:00Z",
  "correlationId": "req-1001",
  "idempotencyKey": "proposal:job-2004",
  "projectId": "project-001",
  "designVersionId": "version-003",
  "inputRevision": "rev-007",
  "actorId": "user-001",
  "jobId": "job-2004",
  "payload": {
    "format": "PDF"
  }
}
```

JSON Schema cấm thêm trường ngoài hợp đồng v1, kiểm tra messageType, kind và topic tương ứng, yêu cầu jobId đối với COMMAND và kiểm tra payload theo đúng loại message. Khi triển khai validator, bật kiểm tra date-time format và kiểm tra UTC theo quy ước. Schema không tự kiểm tra quyền truy cập hoặc sự tồn tại, tính nhất quán của các ID trong database; đó là trách nhiệm backend.

## 5. Processing and Delivery Rules

- Producer lưu job/outbox trong cùng transaction với thay đổi nghiệp vụ nếu tác vụ bắt buộc sinh message; chỉ dispatch sau khi commit.
- Với EVENT: không có jobId trong envelope v1; sự kiện quan trọng lưu outbox bền vững, activity bổ trợ có thể xử lý sau commit theo ADR-005.
- Với COMMAND: job có các trạng thái QUEUED, PROCESSING, SUCCEEDED, FAILED trong Job Store; attempts, nextAttemptAt, lease, updatedAt, resultRef và errorCode là metadata xử lý, không phải trường của message bất biến.
- Processor nhận job nguyên tử và có thể xử lý lại khi gặp lỗi. Giữ nguyên messageId, jobId và idempotencyKey khi retry cùng message; chỉ retry lỗi tạm thời, giới hạn số lần theo cấu hình đã duyệt.
- Consumer kiểm tra và ghi nhận idempotency trong phạm vi handler của mình; việc xử lý trùng không được tạo thêm proposal, dữ liệu hoặc kết quả có thẩm quyền. Một yêu cầu mới được phép có jobId riêng.
- Kiểm tra lại quyền, project, DesignVersion, revision và điều kiện công bố trước khi thực hiện. Không ghi đè kết quả hiện hành bằng kết quả từ revision cũ.
- AI chỉ tạo phần giải thích của kết quả rule-based đã lưu. Không dùng message để tự phê duyệt hoặc thay đổi kết quả kỹ thuật.
- Job/handler chỉ trả resultRef và errorCode đã quy định; không đưa token, mật khẩu, OAuth secret, nội dung PDF/model hoặc dữ liệu cá nhân không cần thiết vào message.
- Không yêu cầu một thứ tự nhận message toàn cục. Xử lý xung đột bằng kiểm tra revision và trạng thái nghiệp vụ.
- Khi soạn hợp đồng v2 có thay đổi không tương thích, tăng schemaVersion và hậu tố topic; duy trì consumer v1 trong thời gian chuyển tiếp đã thống nhất. Vì v1 dùng schema nghiêm ngặt, việc thêm trường cũng cần được đánh giá và phối hợp nâng version trước khi phát hành.

## 6. Contract Validation and Completion Checklist

- [x] Liệt kê 5 topic và event/job type theo ADR-005.
- [x] Xác định producer, consumer, envelope, định nghĩa payload và version.
- [x] Tạo JSON Schema v1 và ví dụ minh họa cho message.
- [x] Kiểm tra schema bằng validator Draft 2020-12 (mẫu hợp lệ cho cả 5 message; từ chối sai topic/kind, thiếu jobId, sai payload và trường không khai báo).
- [ ] Đối chiếu ID/revision, module và hợp đồng API thực tế với Data Design.
- [ ] Thống nhất retry/timeout, idempotency storage và cơ chế xử lý background job.
- [ ] Reviewer duyệt tài liệu, gắn link PR vào Jira RAS-21.

## 7. References

- [ADR-005 – Sync/Async Messaging](../../02-architecture/adr/ADR-005-sync-async-messaging.md).
- [ADR-004 – Database per Service](../../02-architecture/adr/ADR-004-database-per-service.md).
- [ADR-006 – API Gateway & Auth](../../02-architecture/adr/ADR-006-api-gateway-auth.md).
- [Preliminary NFRs](../../02-architecture/preliminary-nfrs.md).
- [API Conventions](../api-conventions.md).
- [Event Message JSON Schema](event-message-schemas.json).

> Task RAS-21 là stretch task ở Sprint 0, chỉ xác định hợp đồng sơ bộ. Không khẳng định job store, message dispatcher, consumer hoặc broker đã được xây dựng; các phần đó thuộc task triển khai tiếp theo.
