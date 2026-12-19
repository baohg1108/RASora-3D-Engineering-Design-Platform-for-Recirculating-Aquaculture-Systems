# RASora – RACI & Communication Plan

| Thông tin           | Nội dung                               |
| ------------------- | -------------------------------------- |
| Dự án               | RASora                                 |
| Task Jira           | RAS-7 – GOV: RACI + Communication Plan |
| Ngày cập nhật       | 19/12/2026                             |
| Người lập           | Văn Ngọc Phương                        |
| Người duyệt dự kiến | Hoàng Gia Bảo                          |
| Trạng thái          | Dự thảo chờ nhóm xác nhận              |

## 1. Mục đích

Xác định trách nhiệm, quyền ra quyết định và cách thức trao đổi thông tin giữa các thành viên, giảng viên hướng dẫn và các bên liên quan trong dự án RASora.

## 2. Danh sách thành viên và vai trò

| Vai trò                            | Họ tên                         | Trách nhiệm chính                                                                                                                                                    |
| ---------------------------------- | ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Project Leader (PL)                | Hoàng Gia Bảo                  | Owns the 14-week Scrum schedule, sets sprint priorities, coordinates deliverables across teams, tracks risks, and manages final proposal readiness.                  |
| Business Analyst (BA)              | Văn Ngọc Phương                | Elicits user workflows, defines the engineering scope, authors URD/SRS and acceptance criteria, and aligns business rules with technical tasks.                      |
| Backend Developer (BE)             | Hoàng Gia Bảo, Văn Ngọc Phương | Builds NestJS APIs, PostgreSQL/MongoDB schemas, RBAC, the engineering calculation engine, versioning, BOQ logic, and AI verification integration.                    |
| Frontend/3D Developer (FE)         | Hoàng Gia Bảo, Văn Ngọc Phương | Develops the Next.js/TypeScript web app and interactive Three.js 2D/3D layout workspace, connecting visual components to calculations and proposals.                 |
| Mobile Developer (MB)              | Hoàng Gia Bảo, Văn Ngọc Phương | Builds the Flutter app for head designers (tracking, task assignment, reviews), customers (summaries, layout previews, approvals), and admins (inventory, finance).  |
| Tester/QA (QA)                     | Hoàng Gia Bảo, Văn Ngọc Phương | Designs test plans and reference cases, validates calculation accuracy, 2D/3D conflict rules, API security/RBAC, and end-to-end version consistency.                 |
| Giảng viên hướng dẫn (GV)          | Nguyễn Văn Chiến               | Advises on capstone scope and academic standards, reviews technical milestones and documentation, validates engineering methodology, and guides defense preparation. |
| Khách hàng/đại diện nghiệp vụ (KH) | N/A                            | N/A – Chưa có khách hàng/đại diện nghiệp vụ thực tế.                                                                                                                 |

## 3. RACI Matrix – Ma trận phân công trách nhiệm

### 3.1. Quy ước

- **R (Responsible):** Người trực tiếp thực hiện công việc.
- **A (Accountable):** Người chịu trách nhiệm cuối cùng, có quyền phê duyệt hoặc ra quyết định trong phạm vi quản trị nội bộ.
- **C (Consulted):** Người cần được tham vấn trước khi quyết định.
- **I (Informed):** Người cần được thông báo về tiến độ hoặc kết quả.
- **R/A:** Cùng một vai trò vừa thực hiện vừa chịu trách nhiệm cuối cùng.
- **–:** Không tham gia công việc đó.

Mỗi công việc có ít nhất một R và đúng một A. Ma trận dưới đây là đề xuất phân công theo vai trò; do nhóm có hai thành viên kiêm nhiệm BE, FE, MB và QA, mỗi task Jira cần gán một assignee cụ thể là Hoàng Gia Bảo hoặc Văn Ngọc Phương. Người còn lại phối hợp hoặc kiểm tra chéo khi cần. Quyền phê duyệt nội bộ của PL không thay thế việc đánh giá học thuật của giảng viên. KH chưa có người đảm nhiệm nên cột này để –.

### 3.2. Bảng phân công

| Công việc / quyết định                              | PL  | BA  | BE  | FE  | MB  | QA  | GV  | KH  |
| --------------------------------------------------- | --- | --- | --- | --- | --- | --- | --- | --- |
| Xác định phạm vi và yêu cầu dự án                   | A   | R   | C   | C   | C   | C   | C   | –   |
| Xây dựng URD, SRS và Use Case                       | A   | R   | C   | C   | C   | C   | C   | –   |
| Thiết kế kiến trúc, cơ sở dữ liệu và API            | A   | C   | R   | C   | C   | C   | C   | –   |
| Xác minh công thức và thông số kỹ thuật RAS         | A   | R   | R   | –   | –   | C   | C   | –   |
| Phát triển bộ tính toán và lựa chọn thiết bị        | A   | C   | R   | C   | –   | C   | C   | –   |
| Phát triển giao diện web, bố trí 2D/3D và đường ống | A   | C   | C   | R   | –   | C   | I   | –   |
| Phát triển bộ kiểm tra quy tắc và hỗ trợ AI         | A   | C   | R   | R   | –   | C   | C   | –   |
| Phát triển BOQ, dự toán và so sánh phương án        | A   | C   | R   | R   | –   | C   | I   | –   |
| Quản lý phiên bản, kiểm duyệt và hồ sơ đề xuất      | A   | C   | R   | R   | C   | C   | I   | –   |
| Phát triển ứng dụng di động                         | A   | C   | C   | C   | R   | C   | I   | –   |
| Kiểm thử và xác nhận tiêu chí nghiệm thu            | A   | C   | C   | C   | C   | R   | C   | –   |
| Quản lý Sprint, tiến độ và thay đổi phạm vi         | R/A | R   | C   | C   | C   | I   | C   | –   |
| Triển khai, demo và bàn giao                        | A   | R   | R   | R   | R   | R   | C   | –   |

Lưu ý kiểm thử: hai thành viên kiểm tra chéo phần việc của nhau khi có thể. Bộ ca tính toán tham chiếu và kết quả kiểm thử cần có bằng chứng; không coi việc phê duyệt nội bộ là xác nhận thiết kế RAS đủ điều kiện thi công.

### 3.3. Quyền ra quyết định

| Quyết định                                  | Người quyết định / phê duyệt                                                              | Người cần tham vấn                                                    | Người cần thông báo                        | Nơi ghi nhận quyết định                                                       |
| ------------------------------------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------- |
| Thay đổi phạm vi hoặc yêu cầu               | Hoàng Gia Bảo (PL) – quyết định nội bộ sau khi tham vấn GV nếu ảnh hưởng phạm vi Capstone | Văn Ngọc Phương (BA), Nguyễn Văn Chiến (GV)                           | Toàn nhóm; GV về kết quả thay đổi phạm vi  | Jira – Change Request; URD/SRS cập nhật                                       |
| Thay đổi kiến trúc / công nghệ              | Hoàng Gia Bảo (PL)                                                                        | Văn Ngọc Phương (BE/FE/MB); GV nếu ảnh hưởng phạm vi hoặc phương pháp | Toàn nhóm                                  | Jira – quyết định kỹ thuật; ADR/SAD trong Git repository                      |
| Thay đổi công thức / giả định tính toán RAS | Hoàng Gia Bảo (PL) – sau khi rà soát tài liệu và tham vấn GV                              | Văn Ngọc Phương (BA/BE/QA), Nguyễn Văn Chiến (GV)                     | Toàn nhóm                                  | Jira – quyết định kỹ thuật; tài liệu công thức, nguồn tham chiếu, ca kiểm thử |
| Thay đổi kế hoạch Sprint / thời hạn         | Hoàng Gia Bảo (PL) – trong phạm vi kế hoạch nội bộ                                        | Văn Ngọc Phương; Nguyễn Văn Chiến nếu ảnh hưởng mốc Capstone          | Toàn nhóm; GV khi ảnh hưởng mốc chính thức | Jira – Sprint Backlog, kế hoạch 14 tuần                                       |
| Phê duyệt kết quả kiểm thử và bản bàn giao  | Hoàng Gia Bảo (PL) – xác nhận nội bộ; đánh giá học thuật theo quy định của trường         | Văn Ngọc Phương (QA/BA), Nguyễn Văn Chiến (GV)                        | Toàn nhóm; GV nhận hồ sơ bàn giao          | Jira – Test Report, checklist nghiệm thu, release/demo notes                  |

## 4. Communication Plan – Kế hoạch giao tiếp

Kế hoạch dưới đây đề xuất sử dụng Jira làm nơi theo dõi công việc chính, nhóm chat Zalo để trao đổi nhanh, Google Meet để họp trực tuyến, Git để quản lý mã nguồn và tài liệu kỹ thuật, email hoặc kênh do giảng viên thống nhất để báo cáo. Kênh ngoài Jira và tần suất họp cần được nhóm xác nhận trước khi áp dụng.

| Hoạt động / thông tin                      | Người phụ trách                                                    | Người tham gia / nhận thông tin                            | Kênh trao đổi                                    | Tần suất / thời điểm                  | Kết quả cần ghi nhận                                               |
| ------------------------------------------ | ------------------------------------------------------------------ | ---------------------------------------------------------- | ------------------------------------------------ | ------------------------------------- | ------------------------------------------------------------------ |
| Daily Stand-up                             | Hoàng Gia Bảo (PL)                                                 | Hoàng Gia Bảo, Văn Ngọc Phương                             | Zalo / Google Meet                               | Mỗi ngày làm việc, 10–15 phút         | Việc đã làm, việc tiếp theo, blocker và người xử lý                |
| Sprint Planning                            | Hoàng Gia Bảo (PL)                                                 | Hoàng Gia Bảo, Văn Ngọc Phương                             | Jira + Google Meet                               | Đầu mỗi Sprint                        | Sprint Goal, danh sách task, assignee và thời hạn                  |
| Sprint Review                              | Hoàng Gia Bảo (PL)                                                 | Hoàng Gia Bảo, Văn Ngọc Phương; GV nếu có lịch review      | Google Meet / họp trực tiếp + Jira               | Cuối mỗi Sprint                       | Kết quả demo, phản hồi, việc cần điều chỉnh                        |
| Sprint Retrospective                       | Hoàng Gia Bảo (PL)                                                 | Hoàng Gia Bảo, Văn Ngọc Phương                             | Google Meet / Zalo                               | Cuối mỗi Sprint, sau Sprint Review    | Điểm làm tốt, vấn đề cần cải thiện, hành động cho Sprint sau       |
| Cập nhật tiến độ task                      | Người được gán task                                                | Hai thành viên                                             | Jira                                             | Hằng ngày và khi trạng thái thay đổi  | Trạng thái task, tiến độ, ghi chú, liên kết PR hoặc bằng chứng     |
| Báo cáo giảng viên                         | Hoàng Gia Bảo (PL), Văn Ngọc Phương tổng hợp tài liệu              | Nguyễn Văn Chiến (GV), toàn nhóm                           | Email / Google Meet / họp trực tiếp theo lịch GV | Hằng tuần hoặc theo lịch GV           | Tiến độ, rủi ro, sản phẩm đã hoàn thành và phản hồi GV             |
| Thảo luận yêu cầu hoặc quyết định kỹ thuật | Văn Ngọc Phương (BA) hoặc người phụ trách task; PL chốt quyết định | Hai thành viên; GV khi cần tham vấn                        | Zalo / Google Meet; kết luận lưu Jira hoặc Git   | Khi có thay đổi, trước khi triển khai | Nội dung thay đổi, lý do, ảnh hưởng, quyết định và người thực hiện |
| Thông báo lỗi, rủi ro hoặc blocker         | Người phát hiện                                                    | Hoàng Gia Bảo (PL), Văn Ngọc Phương; GV nếu cần chuyển cấp | Zalo thông báo nhanh + Jira ghi nhận             | Ngay khi phát hiện                    | Mô tả, mức độ, ảnh hưởng, assignee, thời hạn và trạng thái xử lý   |

## 5. Quy trình xử lý vấn đề phát sinh

| Nội dung                                  | Quy định của nhóm (đề xuất)                                                                                                                                                                       |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Kênh báo cáo vấn đề / blocker             | Tạo hoặc cập nhật issue trên Jira. Với blocker nghiêm trọng, thông báo đồng thời qua nhóm Zalo.                                                                                                   |
| Người tiếp nhận và chịu trách nhiệm xử lý | Hoàng Gia Bảo (PL) tiếp nhận, đánh giá mức ưu tiên và phân công cho Hoàng Gia Bảo hoặc Văn Ngọc Phương theo phạm vi công việc. Người được gán task cập nhật tiến độ.                              |
| Thời hạn phản hồi vấn đề thông thường     | Trong vòng 1 ngày làm việc kể từ khi được báo cáo; ghi nhận assignee và thời điểm dự kiến xử lý.                                                                                                  |
| Thời hạn phản hồi vấn đề khẩn cấp         | Trong vòng 4 giờ làm việc đối với blocker ảnh hưởng Sprint, lỗi bảo mật hoặc mất dữ liệu nghiêm trọng; nếu ngoài giờ làm việc thì phản hồi khi nhóm bắt đầu làm việc, trừ khi có thỏa thuận khác. |
| Người có quyền giải quyết hoặc chuyển cấp | Hoàng Gia Bảo (PL) quyết định cách xử lý nội bộ. Nếu vấn đề vượt thẩm quyền hoặc ảnh hưởng phạm vi, phương pháp kỹ thuật và mốc Capstone thì tham vấn Nguyễn Văn Chiến (GV).                      |
| Nơi lưu quyết định và kết quả xử lý       | Jira issue, liên kết PR/commit trên Git nếu có, tài liệu quyết định hoặc biên bản họp liên quan.                                                                                                  |

Quy trình: phát hiện vấn đề → ghi nhận trên Jira → đánh giá mức độ và tác động → phân công người xử lý → thực hiện và kiểm tra chéo → cập nhật kết quả, quyết định và đóng issue. Nếu không thể xử lý trong thời hạn dự kiến, báo PL để điều chỉnh kế hoạch hoặc chuyển cấp. Thời hạn nêu trên là thời hạn phản hồi, không phải cam kết giải quyết hoàn toàn.
