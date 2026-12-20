# ADR-001 – Lựa chọn ngôn ngữ và framework (Language & Framework)

| Thông tin | Nội dung |
| --- | --- |
| Dự án | RASora – Hệ thống thiết kế hạ tầng và bố trí mặt bằng 3D cho hệ thống tuần hoàn thủy sản |
| Ngày lập | 20/12/2026 |
| Người lập | Văn Ngọc Phương |
| Người duyệt dự kiến | Hoàng Gia Bảo – Project Leader |
| Trạng thái | Proposed – Chờ nhóm phê duyệt |

## 1. Context – Bối cảnh

RASora cần tích hợp quy trình nhập thông số nuôi, tính toán kỹ thuật RAS, lựa chọn thiết bị, bố trí mặt bằng 2D/3D, tính BOQ (Bill of Quantities – bảng khối lượng), kiểm tra thiết kế, quản lý phiên bản và trình duyệt đề xuất. Hệ thống gồm ứng dụng web cho nghiệp vụ thiết kế, ứng dụng mobile cho các nghiệp vụ quản lý và xét duyệt, cùng backend dùng chung.

Nhóm có hai thành viên và kế hoạch thực hiện 14 tuần. Công nghệ cần hỗ trợ xử lý nghiệp vụ rõ ràng, trực quan hóa 3D, kiểm thử công thức và duy trì tính nhất quán của dữ liệu giữa các ứng dụng. Lựa chọn phải phù hợp với công nghệ đã nêu trong Capstone Project Proposal.

## 2. Decision – Quyết định

Đề xuất sử dụng bộ công nghệ sau:

| Thành phần | Công nghệ lựa chọn | Phạm vi sử dụng |
| --- | --- | --- |
| Web frontend | Next.js, TypeScript | Quản lý dự án, nhập thông số, hiển thị tính toán, so sánh phương án và xem hồ sơ đề xuất. |
| Giao diện web | Tailwind CSS | Xây dựng giao diện và các thành phần hiển thị nhất quán. |
| Thiết kế 2D/3D | Three.js | Bố trí thiết bị, thao tác trên mô hình, hiển thị đường ống và quan hệ không gian. |
| Backend | NestJS, TypeScript | Xác thực, RBAC, quản lý dự án, bộ tính toán RAS, catalog, BOQ, phiên bản, kiểm duyệt và tích hợp AI. |
| Mobile | Flutter, Dart | Theo dõi dự án, giao việc, xem trước thiết kế, phản hồi và duyệt đề xuất theo quyền người dùng; chức năng quản trị theo phạm vi SRS. |
| Dữ liệu quan hệ | PostgreSQL | Dự án, thông số, kết quả tính toán, thiết bị, BOQ, phiên bản, quyền truy cập và dữ liệu tài chính cần tính nhất quán. |
| Dữ liệu linh hoạt | MongoDB | Metadata linh hoạt và bản ghi hoạt động được xác định rõ trong thiết kế dữ liệu. |
| Giao tiếp | REST API, JSON | Giao tiếp giữa web, mobile và backend; gRPC chỉ được xem xét khi có nhu cầu cụ thể. |
| AI | Dịch vụ AI thông qua backend | Diễn giải kết quả kiểm tra quy tắc và hỗ trợ người thiết kế; không thay thế công thức hoặc tự phê duyệt. |

### 2.1. Nguyên tắc tổ chức kỹ thuật

- Đề xuất backend dạng modular monolith: một ứng dụng NestJS triển khai chung, các module nghiệp vụ tách rõ trách nhiệm. Chưa bắt buộc tách microservices trong MVP.
- Bộ tính toán và bộ kiểm tra quy tắc được tách khỏi lớp giao diện và truy cập dữ liệu để có thể kiểm thử độc lập.
- Kết quả tính toán phải lưu thông số đầu vào, đơn vị, giả định và phiên bản mô hình/công thức; dữ liệu BOQ và layout phải liên kết với đúng phiên bản thiết kế.
- Backend là nơi kiểm tra quyền, trạng thái nghiệp vụ và tính hợp lệ của dữ liệu. Frontend không phải nguồn kết quả kỹ thuật có thẩm quyền.
- PostgreSQL là nguồn dữ liệu chính của nghiệp vụ. MongoDB chỉ lưu nhóm dữ liệu linh hoạt được phân quyền sở hữu rõ ràng; không duy trì hai nguồn dữ liệu nghiệp vụ có thể cập nhật độc lập.
- Phiên bản cụ thể của runtime, framework và thư viện sẽ được nhóm thống nhất, ghi vào cấu hình dự án và khóa dependency trước khi phát triển.

## 3. Rationale – Lý do lựa chọn

| Quyết định | Lý do |
| --- | --- |
| Next.js + TypeScript thay vì xây dựng web thuần JavaScript | Hỗ trợ tổ chức giao diện theo trang và component; kiểu dữ liệu giúp phát hiện một số lỗi hợp đồng dữ liệu sớm. Đồng nhất ngôn ngữ với backend. |
| NestJS thay vì backend ít cấu trúc như Express độc lập | Tổ chức module, controller và service rõ ràng, phù hợp với nhiều nhóm nghiệp vụ và kiểm thử. |
| Three.js thay vì chỉ sử dụng bản vẽ tĩnh | Cần thao tác trực tiếp trên mặt bằng, thiết bị và mô hình 3D; bản vẽ tĩnh không đáp ứng đầy đủ quy trình thiết kế tương tác. |
| Flutter thay vì hai ứng dụng native riêng | Giảm việc phải duy trì hai mã nguồn mobile độc lập. Phù hợp với nhóm nhỏ và nhu cầu theo dõi, xét duyệt. |
| PostgreSQL kết hợp MongoDB thay vì dùng MongoDB cho toàn bộ dữ liệu | Nghiệp vụ dự án, thiết bị, BOQ có nhiều quan hệ và cần ràng buộc nhất quán; metadata linh hoạt có thể tách riêng khi phù hợp. |
| REST + modular monolith thay vì microservices/gRPC ngay từ đầu | Giảm chi phí vận hành và tích hợp ở giai đoạn Capstone; vẫn giữ ranh giới module để có thể thay đổi kiến trúc sau này. |

## 4. Consequences – Hệ quả

### 4.1. Tích cực

- TypeScript dùng chung giữa web và backend giúp nhóm dễ trao đổi, đồng bộ kiểu dữ liệu và bảo trì.
- Bộ tính toán, quy tắc và giao diện được tách biệt, thuận tiện kiểm thử theo các bài tính tham chiếu.
- Three.js hỗ trợ thể hiện phương án RAS trực quan; Flutter hỗ trợ các nghiệp vụ mobile mà không phải xây hai ứng dụng riêng.
- Cấu trúc module giúp nhóm nhỏ phân chia công việc và phát triển theo từng Sprint.

### 4.2. Hạn chế và biện pháp xử lý

| Hạn chế / rủi ro | Biện pháp xử lý |
| --- | --- |
| Hiệu năng 3D phụ thuộc vào độ phức tạp mô hình và thiết bị. | Giới hạn bộ model demo, đo hiệu năng với dự án tham chiếu theo NFR. |
| Hai hệ quản trị dữ liệu làm tăng công sức vận hành. | Xác định quyền sở hữu từng nhóm dữ liệu; không ghi trùng dữ liệu nghiệp vụ giữa hai DB. |
| Tính đúng công thức không được đảm bảo chỉ nhờ framework hay kiểm tra kiểu. | Kiểm tra đơn vị, lưu giả định, lập bài tính tham chiếu và kiểm thử sai số. |
| AI có thể đưa ra giải thích không chính xác hoặc không khả dụng. | Hiển thị AI như hỗ trợ; giữ kết quả kiểm tra quy tắc độc lập và yêu cầu người có thẩm quyền xem xét. |
| Flutter, Three.js và các công nghệ bổ sung đòi hỏi thời gian học. | Thực hiện prototype sớm, ưu tiên tính năng Must theo SRS. |

## 5. Điều kiện xác nhận quyết định

- [ ] Nhóm thống nhất stack phù hợp với Proposal và SRS.
- [ ] Xác nhận runtime, phiên bản framework/thư viện và cơ chế quản lý dependency.
- [ ] Chạy thử web kết nối NestJS, PostgreSQL; kiểm chứng kết nối MongoDB cho nhóm dữ liệu được phân công.
- [ ] Chạy thử hiển thị một mô hình 3D và mobile gọi API mẫu.
- [ ] Hoàng Gia Bảo duyệt ADR và chuyển trạng thái sang Accepted.


