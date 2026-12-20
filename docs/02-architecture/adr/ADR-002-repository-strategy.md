# ADR-002 – Chiến lược quản lý repository (Repository Strategy)

| Thông tin           | Nội dung                       |
| ------------------- | ------------------------------ |
| Dự án               | RASora                         |
| Ngày lập            | 20/12/2026                     |
| Người lập           | Văn Ngọc Phương                |
| Người duyệt dự kiến | Hoàng Gia Bảo – Project Leader |
| Trạng thái          | Proposed – Chờ nhóm phê duyệt  |

## 1. Context – Bối cảnh

RASora gồm web Next.js/Three.js, backend NestJS và mobile Flutter. Các ứng dụng dùng chung nghiệp vụ, dữ liệu dự án và hợp đồng API. Khi backend thay đổi kết quả tính toán, dữ liệu thiết bị hoặc trạng thái phiên bản, các ứng dụng liên quan cần cập nhật tương ứng.

Nhóm có hai thành viên và sử dụng Scrum, Jira để quản lý công việc. Cần lựa chọn cách lưu trữ mã nguồn, quản lý thay đổi, review và truy vết từ task đến code mà không làm tăng quá mức công sức phối hợp.

## 2. Decision – Quyết định

Đề xuất dùng **Monorepo**: một Git repository riêng tư chứa toàn bộ ứng dụng, tài liệu kỹ thuật và cấu hình triển khai. GitHub được đề xuất làm nền tảng lưu trữ mã nguồn và quản lý pull request.

### 2.1. Cấu trúc thư mục đề xuất

```text
rasora/
├── apps/
│   ├── web/                 # Next.js, Three.js, Tailwind CSS
│   ├── api/                 # NestJS, calculation engine, rules
│   └── mobile/              # Flutter
├── packages/
│   └── contracts/           # Hợp đồng API / kiểu dữ liệu dùng chung
├── docs/
│   ├── requirements/        # URD, SRS, Use Case
│   ├── architecture/
│   │   └── adr/            # Các quyết định kiến trúc ADR
│   ├── api/                 # Đặc tả API
│   ├── data-design/         # Thiết kế dữ liệu
│   ├── testing/             # Test plan, test cases
│   └── deployment/          # Hướng dẫn triển khai
├── infra/                   # Docker, cấu hình môi trường
├── .github/
│   └── workflows/           # Kiểm tra và CI/CD
├── .gitignore
└── README.md
```

Cấu trúc trên là phương án tổ chức ban đầu, có thể điều chỉnh trước khi tạo repository chính thức. Mỗi ứng dụng có công cụ build và dependency riêng. Không bắt buộc dùng chung package TypeScript trực tiếp với Dart; mobile sử dụng hợp đồng API được công bố và kiểm thử.

### 2.2. Chiến lược branch

Áp dụng nhánh chính ổn định và các nhánh công việc ngắn hạn (main-based workflow).

| Nhánh      | Mục đích                                     | Ví dụ                           |
| ---------- | -------------------------------------------- | ------------------------------- |
| `main`     | Mã nguồn tích hợp, đã qua kiểm tra và review | `main`                          |
| `feature/` | Phát triển chức năng                         | `feature/RAS-XX-create-project` |
| `fix/`     | Sửa lỗi                                      | `fix/RAS-XX-layout-validation`  |
| `docs/`    | Cập nhật tài liệu                            | `docs/RAS-15-adr-group-1`       |
| `chore/`   | Cấu hình, dependency, bảo trì                | `chore/RAS-XX-ci-setup`         |

Không tạo nhánh dài hạn riêng nếu chưa có nhu cầu release song song. Dùng tag Git cho các bản demo hoặc release đã được kiểm chứng.

### 2.3. Quy trình làm việc

1. Nhận task trên Jira, cập nhật trạng thái In Progress.
2. Tạo nhánh từ `main` mới nhất; tên nhánh có mã task.
3. Thực hiện công việc, kiểm thử và commit các thay đổi liên quan.
4. Tạo Pull Request (PR) về `main`, ghi mục đích, mã Jira và kết quả kiểm thử.
5. Thành viên còn lại review; sửa các lỗi được phát hiện.
6. Merge sau khi CI bắt buộc thành công và được review chấp thuận.
7. Gắn link PR hoặc commit vào Jira; chuyển Done khi đạt tiêu chí nghiệm thu.

### 2.4. Quy ước commit

Sử dụng dạng:

```text
<type>(<scope>): <description> [RAS-XX]
```

| Type     | Mục đích                       |
| -------- | ------------------------------ |
| feat     | Thêm chức năng                 |
| fix      | Sửa lỗi                        |
| docs     | Cập nhật tài liệu              |
| test     | Thêm hoặc sửa kiểm thử         |
| refactor | Tái cấu trúc không đổi hành vi |
| chore    | Bảo trì và cấu hình            |

Ví dụ cho task hiện tại:

```text
docs(arch): add three architecture decision records [RAS-15]
```

### 2.5. Quy định quản lý repository

- Bảo vệ `main`: yêu cầu PR, review bởi thành viên còn lại và CI bắt buộc; không push trực tiếp hoặc force-push theo quy trình thông thường.
- Không commit mật khẩu, API key, token, OAuth secret, dữ liệu khách hàng thật, file `.env` hoặc file build/cache. Lưu file cấu hình mẫu không chứa bí mật.
- Commit lockfile và cấu hình dependency cần thiết để môi trường build có thể tái lập.
- Mỗi thay đổi API phải cập nhật đặc tả và các consumer chịu ảnh hưởng; thay đổi dữ liệu phải kèm migration phù hợp và hướng dẫn xử lý khi cần.
- Đối với model 3D dung lượng lớn, nhóm xác định giới hạn dung lượng và cơ chế lưu trữ; chỉ đưa tài sản được phép sử dụng vào kho mã nguồn.
- Không nhầm lịch sử commit/tag của Git với DesignVersion của nghiệp vụ RASora. DesignVersion được backend quản lý trong dữ liệu dự án theo quy tắc SRS.

## 3. Rationale – Lý do lựa chọn

| Phương án          | Ưu điểm                                                                                                                | Hạn chế                                                                             |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Monorepo (đề xuất) | Một nơi quản lý code, tài liệu và hợp đồng API; các thay đổi liên quan nhiều ứng dụng có thể được review trong một PR. | Repository lớn hơn; cần phân tách thư mục, dependency và CI.                        |
| Multi-repo         | Kho mã nguồn độc lập cho web, backend, mobile; thuận tiện khi các nhóm phát triển và phát hành riêng.                  | Tăng công sức đồng bộ phiên bản và thay đổi API; cần theo dõi nhiều PR và pipeline. |

Monorepo phù hợp với nhóm hai thành viên trong 14 tuần vì giảm chi phí phối hợp và giúp truy vết thay đổi xuyên suốt từ yêu cầu đến mã nguồn. Nhánh công việc ngắn hạn giúp tránh duy trì nhiều nhánh tích hợp lâu dài không cần thiết.

## 4. Consequences – Hệ quả

### 4.1. Tích cực

- Dễ theo dõi tiến độ và thay đổi liên quan dựa trên mã task Jira.
- Giảm nguy cơ web/mobile sử dụng hợp đồng API cũ khi backend thay đổi.
- Thành viên dễ review tài liệu và mã nguồn tại cùng một nơi.
- Có thể thiết lập kiểm tra và cấu hình triển khai tập trung.

### 4.2. Hạn chế và biện pháp xử lý

| Hạn chế / rủi ro                                            | Biện pháp xử lý                                                                                 |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| CI có thể mất nhiều thời gian khi chạy tất cả ứng dụng.     | Lọc theo đường dẫn thay đổi; sửa contract dùng chung phải chạy kiểm tra các ứng dụng liên quan. |
| Hai thành viên dễ sửa cùng file và sinh merge conflict.     | Phân công task rõ, PR nhỏ, cập nhật từ main thường xuyên.                                       |
| Monorepo không có nghĩa các ứng dụng phải release cùng lúc. | Đóng gói từng ứng dụng độc lập, ghi rõ phiên bản tương thích API.                               |
| Reviewer có thể vắng mặt gây chậm merge.                    | Thống nhất thời gian review; ghi nhận ngoại lệ khẩn cấp và kiểm tra lại sau đó.                 |

## 5. Điều kiện xác nhận quyết định

- [ ] Thống nhất Monorepo và nền tảng GitHub.
- [ ] Tạo repository riêng tư, phân quyền hai thành viên.
- [ ] Tạo cấu trúc thư mục, README, .gitignore và cấu hình mẫu.
- [ ] Thống nhất quy ước branch, commit và PR liên kết Jira.
- [ ] Kiểm tra quy trình bảo vệ main, review và CI.
- [ ] Hoàng Gia Bảo duyệt ADR và chuyển trạng thái sang Accepted.
