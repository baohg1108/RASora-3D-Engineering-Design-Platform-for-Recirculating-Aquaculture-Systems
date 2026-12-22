# ADR-004 – Chiến lược phân chia cơ sở dữ liệu (Database per Service)

| Thông tin           | Nội dung                       |
| ------------------- | ------------------------------ |
| Dự án               | RASora                         |
| Ngày lập            | 22/12/2026                     |
| Người lập           | Văn Ngọc Phương                |
| Người duyệt dự kiến | Hoàng Gia Bảo – Project Leader |
| Trạng thái          | Proposed – Chờ nhóm phê duyệt  |

## 1. Context – Bối cảnh

RASora quản lý nhiều nhóm dữ liệu có liên hệ chặt chẽ với nhau, gồm người dùng, dự án, thông số nuôi, kết quả tính toán RAS, thiết bị, bố trí 2D/3D, BOQ (Bill of Quantities), phiên bản thiết kế và hồ sơ đề xuất.

Hệ thống cần đảm bảo mỗi nhóm dữ liệu có một nơi chịu trách nhiệm quản lý, tránh việc nhiều module cập nhật cùng dữ liệu theo các quy tắc khác nhau. Đặc biệt, khi thông số thiết kế thay đổi, các kết quả tính toán, thiết bị, layout và BOQ liên quan phải được kiểm tra tính nhất quán theo phiên bản thiết kế.

ADR-001 và Technology Stack Document đề xuất kiến trúc Modular Monolith trên NestJS, sử dụng PostgreSQL cho dữ liệu nghiệp vụ quan hệ và MongoDB cho dữ liệu linh hoạt. Với nhóm hai thành viên trong 14 tuần, việc triển khai một database server độc lập cho từng service ngay từ MVP sẽ tăng công sức tích hợp và vận hành.

## 2. Decision – Quyết định

Đề xuất áp dụng nguyên tắc **Database per Service theo ranh giới sở hữu dữ liệu logic (Database Ownership per Module)** trong giai đoạn MVP.

- Backend vẫn là Modular Monolith, được tổ chức theo các module nghiệp vụ và triển khai chung.
- Sử dụng một PostgreSQL instance cho các module nghiệp vụ, với các bảng hoặc schema được phân nhóm theo trách nhiệm.
- Sử dụng MongoDB cho metadata linh hoạt và bản ghi hoạt động đã được phân công trong Data Design.
- Mỗi module chịu trách nhiệm đọc, ghi, kiểm tra và duy trì dữ liệu thuộc phạm vi của mình. Module khác sử dụng interface/service đã công bố, không tự ý cập nhật bảng hay collection của module sở hữu.
- Không bắt buộc tách database vật lý cho từng module trong MVP. Khi tách thành service độc lập trong tương lai, xem xét database riêng và cập nhật ADR tương ứng.

Cách tiếp cận này giữ nguyên nguyên tắc quyền sở hữu dữ liệu của Database per Service nhưng không đồng nghĩa với triển khai đầy đủ mô hình microservices với database độc lập.

### 2.1. Phân chia quyền sở hữu dữ liệu

Bảng sau là phân chia đề xuất theo nghiệp vụ, không phải danh sách service đã triển khai hoặc đặc tả schema chính thức.

| Module nghiệp vụ                   | Dữ liệu sở hữu                                                                                                         | Cơ sở dữ liệu/lưu trữ                                                               |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Identity & Access                  | Người dùng, liên kết tài khoản Google, vai trò, phiên đăng nhập.                                                       | PostgreSQL                                                                          |
| Project & Collaboration            | Dự án, thành viên, phân công công việc, thông số và trạng thái dự án.                                                  | PostgreSQL                                                                          |
| Reference Data & Equipment Catalog | Loài nuôi, tham số tham chiếu, thông số thiết bị và mẫu thiết kế.                                                      | PostgreSQL                                                                          |
| Engineering Calculation            | Dữ liệu đầu vào, kết quả, đơn vị, giả định và phiên bản công thức.                                                     | PostgreSQL                                                                          |
| Design Workspace & Versioning      | Phiên bản thiết kế, cấu hình mặt bằng, vị trí thiết bị, kết nối và tham chiếu model.                                   | PostgreSQL; metadata linh hoạt không có thẩm quyền nghiệp vụ trong MongoDB nếu cần. |
| BOQ & Cost Estimation              | Danh sách thiết bị, số lượng, đơn giá tham chiếu, tổng dự toán và phương án so sánh.                                   | PostgreSQL                                                                          |
| Verification & Review              | Kết quả kiểm tra quy tắc, lỗi thiết kế, phản hồi, trạng thái xét duyệt và tham chiếu proposal.                         | PostgreSQL                                                                          |
| Activity & Metadata                | Bản ghi hoạt động bổ trợ, metadata phục vụ theo dõi và tra cứu.                                                        | MongoDB                                                                             |
| File Storage                       | Nội dung tệp model 3D, tài liệu và proposal đã xuất; metadata định danh và quyền truy cập do module nghiệp vụ quản lý. | Docker volume hoặc object storage (TBD); tham chiếu trong PostgreSQL.               |

Dữ liệu quyết định quyền truy cập, trạng thái phê duyệt và lịch sử thiết kế có giá trị nghiệp vụ phải nằm trong PostgreSQL. Bản ghi bổ trợ trong MongoDB không thay thế các dữ liệu này.

### 2.2. Mô hình dữ liệu tổng quát

```mermaid
flowchart TD
    C[Web / Mobile] --> A[NestJS Modular Monolith]
    A --> I[Identity and Access]
    A --> P[Project and Collaboration]
    A --> E[Calculation and Catalog]
    A --> D[Design and Versioning]
    A --> B[BOQ and Review]
    A --> M[Activity and Metadata]
    I --> PG[(PostgreSQL)]
    P --> PG
    E --> PG
    D --> PG
    B --> PG
    M --> MG[(MongoDB)]
    D --> F[(File Storage)]
    B --> F
```

### 2.3. Quy tắc truy cập và tính nhất quán

- Mỗi thực thể có một nguồn dữ liệu có thẩm quyền. Không duy trì hai bản sao có thể cập nhật độc lập trong PostgreSQL và MongoDB.
- Module chỉ truy cập trực tiếp dữ liệu thuộc quyền sở hữu của mình thông qua repository/data-access layer. Các báo cáo đọc liên module cần dùng view, read model hoặc truy vấn được thống nhất, không bỏ qua quyền truy cập.
- Data Design phải xác định chủ sở hữu bảng/collection, khóa chính, khóa ngoại, index, ràng buộc, đơn vị đo và chính sách lưu giữ. Quan hệ khóa ngoại giữa các nhóm bảng PostgreSQL được dùng khi phù hợp để đảm bảo tính toàn vẹn.
- Khi một thao tác cần cập nhật nhiều nhóm dữ liệu PostgreSQL một cách nguyên tử, application service điều phối transaction qua các module tham gia. Lỗi trong transaction phải rollback toàn bộ phần ghi liên quan.
- Mỗi kết quả tính toán, bố trí thiết bị, BOQ và hồ sơ đề xuất phải tham chiếu đúng DesignVersion hoặc revision đầu vào. Khi đầu vào thay đổi, đánh dấu kết quả phụ thuộc cũ là không còn hiện hành cho phiên bản đang chỉnh sửa; không tự ghi đè lịch sử đã phát hành.
- Các bản ghi bổ trợ ở MongoDB hoặc file storage không tham gia trực tiếp vào transaction PostgreSQL. Khi cần xử lý đáng tin cậy, sử dụng job/outbox trong PostgreSQL và cơ chế retry/idempotency theo ADR-005.
- Nếu ghi tệp thành công nhưng lưu metadata thất bại, cần cơ chế dọn tệp mồ côi. Không công bố proposal hoặc tài sản là sẵn sàng khi tệp chưa được lưu và xác minh.
- Backup, migration, restore và phân tách môi trường thực hiện theo ADR-003. Database không được mở trực tiếp ra Internet; tài khoản kết nối áp dụng quyền tối thiểu, secrets lưu ngoài repository.

### 2.4. Phạm vi triển khai

Chưa chốt ORM/ODM, tên schema/collection vật lý, chiến lược partition, hạ tầng lưu trữ và thông số retention. Các chi tiết này được xác nhận trong Data Design, Tech Stack và bài kiểm thử thực tế. Nếu repository đã tách service vật lý, phải rà soát lại ADR-001/003 trước khi áp dụng phương án này.

## 3. Rationale – Lý do lựa chọn

| Phương án                                                                                          | Ưu điểm                                                                         | Hạn chế                                                                                |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Shared database không phân quyền sở hữu                                                            | Dễ thiết lập và truy vấn ban đầu.                                               | Phụ thuộc chặt giữa module, dễ phát sinh thay đổi dữ liệu ngoài trách nhiệm.           |
| Một database PostgreSQL, phân quyền sở hữu logic theo module; MongoDB cho dữ liệu bổ trợ (đề xuất) | Giữ tính nhất quán của nghiệp vụ, tách trách nhiệm và phù hợp Modular Monolith. | Cần kỷ luật về ranh giới module; chưa có mức cô lập vật lý của các microservice.       |
| Database vật lý riêng cho từng microservice                                                        | Độc lập lưu trữ, vận hành và mở rộng theo service.                              | Tăng số kết nối, chi phí vận hành, xử lý tính nhất quán phân tán và kiểm thử tích hợp. |

Phương án đề xuất phù hợp quy mô MVP vì dữ liệu thiết kế RAS có nhiều quan hệ cần xử lý nhất quán. Việc xác định rõ quyền sở hữu ngay từ đầu giúp giảm phụ thuộc và tạo điều kiện tách service nếu có nhu cầu sau này.

## 4. Consequences – Hệ quả

### 4.1. Tích cực

- Dữ liệu có nơi chịu trách nhiệm rõ ràng, giảm trùng lặp và cập nhật sai.
- Dễ kiểm tra tính nhất quán giữa kết quả tính toán, layout, BOQ và DesignVersion.
- Giảm số database cần quản trị so với microservices triển khai độc lập.
- Nhóm có thể triển khai từng nghiệp vụ theo module và mở rộng khi có nhu cầu.

### 4.2. Hạn chế và biện pháp xử lý

| Hạn chế / rủi ro                                                       | Biện pháp xử lý                                                                 |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| PostgreSQL dùng chung có thể trở thành điểm nghẽn hoặc điểm lỗi chung. | Đo tải, tối ưu truy vấn và index, thiết lập backup và kiểm tra phục hồi.        |
| Module có thể bỏ qua ranh giới sở hữu thông qua truy vấn trực tiếp.    | Review mã nguồn, định rõ repository và interface, hạn chế quyền DB khi khả thi. |
| Dữ liệu phụ trợ PostgreSQL–MongoDB có thể cập nhật chậm hoặc thất bại. | Dùng job bền vững, retry có giới hạn, khóa idempotency và cơ chế đối soát.      |
| Tệp hoặc kết quả thiết kế có thể không khớp version đầu vào.           | Kiểm tra revision trước khi lưu/công bố kết quả, tổ chức truy vết phiên bản.    |

## 5. Điều kiện xác nhận quyết định

- [ ] Thống nhất mô hình sở hữu dữ liệu với ADR-001 và cấu trúc backend thực tế.
- [ ] Xác định module sở hữu của từng nhóm dữ liệu trong Data Design.
- [ ] Kiểm thử transaction rollback và ngăn ghi dữ liệu sai phiên bản thiết kế.
- [ ] Kiểm thử lỗi lưu metadata, lỗi lưu tệp và cơ chế phục hồi dữ liệu bổ trợ.
- [ ] Xác nhận việc phân quyền database, migration, backup/restore.
- [ ] Hoàng Gia Bảo review, duyệt ADR và chuyển trạng thái sang Accepted.
