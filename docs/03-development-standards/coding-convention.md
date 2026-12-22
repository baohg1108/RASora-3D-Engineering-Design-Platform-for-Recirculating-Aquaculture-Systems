# RASora – Coding Convention

| Thông tin    | Nội dung                                                                      |
| ------------ | ----------------------------------------------------------------------------- |
| Project      | RASora – 3D Engineering Design Platform for Recirculating Aquaculture Systems |
| Updated Date | 22/12/2026                                                                    |
| Author       | Văn Ngọc Phương                                                               |
| Reviewer     | Hoàng Gia Bảo – Project Leader (dự kiến)                                      |
| Status       | Proposed – Chờ review                                                         |

## 1. Purpose and Scope

Tài liệu quy định cách viết, đặt tên và tổ chức mã nguồn trong dự án RASora nhằm đảm bảo tính thống nhất, dễ đọc, dễ kiểm thử và bảo trì giữa các thành viên.

Quy chuẩn áp dụng cho web frontend (Next.js, React, TypeScript, Tailwind CSS, Three.js), backend (NestJS, TypeScript), ứng dụng mobile (Flutter, Dart), cơ sở dữ liệu và các module tính toán, kiểm tra thiết kế RAS.

Các cấu trúc thư mục và quy tắc định dạng dưới đây là baseline đề xuất cho Sprint 0, dựa trên Technology Stack Document. Khi áp dụng, đối chiếu skeleton, cấu hình formatter/linter và ADR hiện có; không tự ý thay đổi kiến trúc hoặc dependency đã thống nhất. Các ví dụ sử dụng tên nghiệp vụ minh họa, không phải đặc tả API hay schema đã được phê duyệt.

## 2. General Coding Style

### 2.1. Formatting

| Quy tắc             | TypeScript / JavaScript                   | Dart                                 |
| ------------------- | ----------------------------------------- | ------------------------------------ |
| Encoding            | UTF-8                                     | UTF-8                                |
| Indentation         | 2 spaces                                  | 2 spaces                             |
| Quotes              | Single quotes; theo formatter đối với JSX | Single quotes                        |
| Semicolon           | Có dấu chấm phẩy                          | Có dấu chấm phẩy theo cú pháp Dart   |
| Line length         | Mục tiêu 100 ký tự, ưu tiên formatter     | Mục tiêu 80 ký tự, ưu tiên formatter |
| Line ending         | LF                                        | LF                                   |
| Trailing whitespace | Không                                     | Không                                |
| End of file         | Có dòng mới cuối file                     | Có dòng mới cuối file                |

Cấu hình formatter/linter chung sau khi được review là nguồn chuẩn khi có khác biệt với bảng trên. Không định dạng lại các file không liên quan trong cùng một Pull Request.

### 2.2. Code readability and maintainability

- Mỗi hàm, class và module có trách nhiệm rõ ràng; tách logic khi hàm xử lý nhiều nghiệp vụ.
- Ưu tiên tên tiếng Anh có ý nghĩa; tránh tên mơ hồ như `a`, `temp1`, `data2` trong logic nghiệp vụ.
- Không lặp lại logic nghiệp vụ; tái sử dụng hàm hoặc module khi có cùng trách nhiệm.
- Ưu tiên `const`, chỉ dùng `let` khi giá trị cần thay đổi; không dùng `var` trong TypeScript.
- Khai báo kiểu dữ liệu rõ ràng ở ranh giới module, DTO và API; tránh `any`, kiểm tra dữ liệu `unknown` trước khi sử dụng.
- Tránh magic numbers, magic strings và điều kiện lồng nhau quá sâu.
- Sắp xếp import theo nhóm: thư viện ngoài, module nội bộ, sau đó đường dẫn tương đối; bỏ import không dùng.
- Comment giải thích lý do, giả định hoặc điều kiện đặc biệt, không diễn giải lại từng dòng code. TODO cần gắn mã task nếu có.
- Không commit code thử nghiệm không sử dụng, console/debug logs tạm thời hoặc đoạn code bị comment bỏ.

## 3. Naming Convention

### 3.1. Quy tắc đặt tên chung

| Đối tượng                                   | Quy tắc                                                    | Ví dụ                                    |
| ------------------------------------------- | ---------------------------------------------------------- | ---------------------------------------- |
| Biến, thuộc tính                            | camelCase                                                  | `projectId`, `tankVolumeM3`              |
| Hàm, phương thức                            | camelCase, bắt đầu bằng động từ                            | `calculateBiomass()`, `validateDesign()` |
| Boolean                                     | camelCase, tiền tố is/has/can/should                       | `isApproved`, `hasCollision`             |
| Class, interface, type, enum                | PascalCase                                                 | `ProjectService`, `DesignVersion`        |
| Hằng số TypeScript toàn cục hoặc cấp module | UPPER_SNAKE_CASE                                           | `MAX_RETRY_ATTEMPTS`                     |
| React component                             | PascalCase                                                 | `EquipmentPanel`                         |
| React hook                                  | camelCase, tiền tố use                                     | `useDesignWorkspace`                     |
| Tên file/thư mục TypeScript thông thường    | kebab-case                                                 | `design-version.service.ts`              |
| Tên file React component                    | PascalCase (ngoại trừ file đặc biệt do framework quy định) | `EquipmentPanel.tsx`                     |
| Tên file/thư mục Dart                       | snake_case                                                 | `project_detail_screen.dart`             |
| Hằng số và biến Dart                        | lowerCamelCase                                             | `defaultPageSize`                        |
| Biến môi trường                             | UPPER_SNAKE_CASE                                           | `DATABASE_URL`                           |
| File Markdown                               | kebab-case                                                 | `coding-convention.md`                   |

Giữ tên file đặc biệt theo framework và cấu trúc repository, ví dụ `page.tsx`, `layout.tsx`, `main.dart`, `README.md`.

### 3.2. Backend naming

| Thành phần | Tên file                   | Tên class            |
| ---------- | -------------------------- | -------------------- |
| Module     | `projects.module.ts`       | `ProjectsModule`     |
| Controller | `projects.controller.ts`   | `ProjectsController` |
| Service    | `projects.service.ts`      | `ProjectsService`    |
| Repository | `projects.repository.ts`   | `ProjectsRepository` |
| DTO        | `create-project.dto.ts`    | `CreateProjectDto`   |
| Entity     | `project.entity.ts`        | `Project`            |
| Guard      | `project-access.guard.ts`  | `ProjectAccessGuard` |
| Test       | `projects.service.spec.ts` | —                    |

Dùng tên nghiệp vụ nhất quán giữa DTO, service, tài liệu và dữ liệu. Không đặt tên class có hậu tố chung chung như `Manager` hoặc `Helper` khi có thể diễn đạt trách nhiệm cụ thể.

### 3.3. Naming for RAS engineering

Đối với dữ liệu kỹ thuật, tên biến phải thể hiện đại lượng và đơn vị nếu đơn vị không được quản lý bằng kiểu dữ liệu riêng.

| Đại lượng                | Ví dụ                    |
| ------------------------ | ------------------------ |
| Thể tích bể (m³)         | `tankVolumeM3`           |
| Khối lượng sinh học (kg) | `biomassKg`              |
| Mật độ nuôi (kg/m³)      | `stockingDensityKgPerM3` |
| Lưu lượng (m³/h)         | `flowRateM3PerHour`      |
| Nhiệt độ (°C)            | `waterTemperatureC`      |
| Oxy hòa tan (mg/L)       | `dissolvedOxygenMgPerL`  |
| Chiều dài (m)            | `pipeLengthM`            |
| Phiên bản công thức      | `formulaVersion`         |

## 4. Standard Service Structure

### 4.1. Backend module structure

Backend tổ chức theo hướng modular monolith như tài liệu Technology Stack đã đề xuất. Mỗi module nghiệp vụ có ranh giới trách nhiệm rõ ràng. Không mặc định triển khai mỗi module thành một microservice riêng.

Ví dụ cấu trúc một module NestJS bên trong thư mục mã nguồn backend:

```text
src/
├── main.ts
├── app.module.ts
├── config/
├── common/
│   ├── guards/
│   ├── filters/
│   └── pipes/
└── modules/
    └── projects/
        ├── projects.module.ts
        ├── projects.controller.ts
        ├── projects.service.ts
        ├── projects.repository.ts
        ├── dto/
        │   ├── create-project.dto.ts
        │   └── update-project.dto.ts
        ├── entities/
        │   └── project.entity.ts
        └── projects.service.spec.ts
```

Chỉ tạo thư mục hoặc lớp khi module thực sự cần. Vị trí module, kiểu truy cập dữ liệu và file entity thực tế tuân theo skeleton và ORM/ODM mà nhóm lựa chọn.

| Thành phần               | Trách nhiệm                                                              |
| ------------------------ | ------------------------------------------------------------------------ |
| Module                   | Khai báo dependency, controller, provider và hợp đồng export của module. |
| Controller               | Tiếp nhận HTTP request, gọi service và trả response theo hợp đồng API.   |
| DTO                      | Mô tả và kiểm tra dữ liệu đầu vào/đầu ra ở ranh giới API.                |
| Service                  | Xử lý nghiệp vụ, điều phối các thao tác, kiểm tra điều kiện nghiệp vụ.   |
| Repository / Data access | Đọc, ghi dữ liệu; tránh đưa truy vấn trực tiếp vào controller.           |
| Entity / Model           | Biểu diễn dữ liệu nghiệp vụ và cấu trúc lưu trữ theo thiết kế dữ liệu.   |
| Guard                    | Kiểm soát xác thực và quyền truy cập.                                    |
| Filter / Pipe            | Xử lý ngoại lệ và kiểm tra/chuyển đổi dữ liệu dùng chung.                |
| Test                     | Kiểm tra nghiệp vụ, trường hợp lỗi và tích hợp khi cần.                  |

Luồng xử lý tham khảo:

```text
Client → Controller → Service → Repository → Database
                         ↓
              Calculation / Verification
```

- Controller không chứa công thức kỹ thuật hoặc truy vấn database trực tiếp.
- Service nhận dependency qua cơ chế injection, không tự tạo kết nối database cho mỗi request.
- Module khác sử dụng hợp đồng đã export hoặc interface phù hợp, không truy cập trực tiếp vào dữ liệu riêng của module.
- Không tạo phụ thuộc vòng giữa các module.
- Các tích hợp ngoài như Google sign-in và AI nên được đóng gói qua adapter/provider phù hợp.
- Nếu bản triển khai tách các service độc lập theo ADR đã duyệt, mỗi service cần ranh giới nghiệp vụ, cấu hình, kiểm thử và hợp đồng giao tiếp riêng; giữ nguyên nguyên tắc phân tầng này.

### 4.2. Frontend structure

Ví dụ tổ chức web frontend nếu repository sử dụng Next.js App Router:

```text
src/
├── app/
├── components/
│   └── ui/
├── features/
│   └── design-workspace/
│       ├── components/
│       ├── hooks/
│       ├── services/
│       ├── types/
│       └── utils/
├── lib/
└── styles/
```

- `app/`: route, layout và page.
- `components/`: thành phần giao diện tái sử dụng.
- `features/`: nhóm logic, component và kiểu dữ liệu theo chức năng nghiệp vụ.
- `services/`: lớp gọi API, không nhúng trực tiếp toàn bộ logic gọi API vào giao diện.
- `hooks/`: logic React có thể tái sử dụng.
- `lib/`, `utils/`: phần dùng chung; không tập trung mọi logic nghiệp vụ vào một thư mục tiện ích.

### 4.3. Mobile structure

Ví dụ cấu trúc Flutter theo feature:

```text
lib/
├── main.dart
├── core/
│   ├── config/
│   ├── network/
│   └── widgets/
└── features/
    └── projects/
        ├── data/
        ├── domain/
        └── presentation/
test/
```

Tách giao diện, xử lý trạng thái/nghiệp vụ và truy cập API. Không bắt buộc một thư viện quản lý trạng thái cụ thể khi Technology Stack chưa chốt.

## 5. Frontend and 3D Coding Standards

- Component tập trung vào hiển thị và tương tác; tách xử lý phức tạp thành hook hoặc module riêng.
- Props, state và response API phải có kiểu dữ liệu rõ ràng.
- Chỉ sử dụng client-side logic ở nơi cần tương tác, trình duyệt hoặc WebGL; giữ secret và quyền truy cập ở backend.
- Sử dụng Tailwind CSS và component chung để hạn chế giao diện trùng lặp.
- Có trạng thái loading, empty, error và success phù hợp cho thao tác gọi API.
- Tách logic quản lý scene, camera, đối tượng 3D và thao tác chọn/di chuyển/xoay thiết bị khỏi UI thông thường.
- Thống nhất hệ tọa độ, đơn vị kích thước, hướng trục và quy ước góc quay theo thiết kế 3D đã duyệt; quy đổi rõ ràng khi trao đổi dữ liệu.
- Giải phóng geometry, material, texture và listener do component sở hữu khi không còn dùng; không giải phóng tài nguyên đang được dùng chung.
- Dữ liệu thiết kế lưu trữ không phụ thuộc trực tiếp vào các object runtime của Three.js; chuyển đổi qua model/DTO thống nhất.
- Kết quả tính toán kỹ thuật và phê duyệt có thẩm quyền phải lấy từ backend, không chỉ dựa vào dữ liệu hiển thị phía client.

## 6. Engineering Calculation and Verification Standards

- Tách phép tính và quy tắc kiểm tra RAS khỏi controller, giao diện và logic truy cập database.
- Mỗi công thức cần có mô tả nguồn, phạm vi áp dụng, đơn vị đầu vào/đầu ra, giả định và phiên bản công thức.
- Kiểm tra dữ liệu thiếu, không hữu hạn, sai đơn vị, ngoài phạm vi áp dụng và phép chia cho 0 trước khi trả kết quả.
- Quy đổi về đơn vị nhất quán trước khi tính; không làm tròn intermediate results nếu không có yêu cầu kỹ thuật.
- Giữ khả năng truy vết đầu vào, đơn vị, giả định, phiên bản công thức và phiên bản thiết kế liên quan.
- Tính toán cùng đầu vào và phiên bản công thức cần cho kết quả nhất quán; kiểm thử với bộ dữ liệu tham chiếu và sai số cho phép đã duyệt.
- Rule-based verification phải trả thông tin lỗi rõ ràng, xác định quy tắc và đối tượng bị ảnh hưởng.
- AI chỉ diễn giải kết quả và hỗ trợ review; không thay thế công thức hoặc tự phê duyệt thiết kế.

Ví dụ minh họa quy chuẩn đặt tên và kiểm tra hợp lệ đầu vào (không phải công thức thiết kế RAS đã được phê duyệt):

```typescript
export function calculateBiomassKg(
  fishCount: number,
  averageFishWeightKg: number,
): number {
  if (!Number.isSafeInteger(fishCount) || fishCount < 0) {
    throw new RangeError('Fish count must be a non-negative integer.');
  }

  if (!Number.isFinite(averageFishWeightKg) || averageFishWeightKg < 0) {
    throw new RangeError(
      'Average fish weight must be non-negative and finite.',
    );
  }

  const biomassKg = fishCount * averageFishWeightKg;

  if (!Number.isFinite(biomassKg)) {
    throw new RangeError('Calculated biomass must be finite.');
  }

  return biomassKg;
}
```

## 7. API and Data Convention

Tuân theo [API Conventions](../04-api-specification/api-conventions.md) và OpenAPI specification của service tương ứng. API contract hiện hành là nguồn chuẩn cho endpoint, HTTP method, request/response, error code, versioning và pagination. Không định nghĩa lại các hợp đồng trái với tài liệu này.

Quy tắc bổ trợ:

- Validate dữ liệu tại backend; validation phía frontend chỉ hỗ trợ trải nghiệm người dùng.
- Không trả trực tiếp entity chứa trường nội bộ hoặc dữ liệu nhạy cảm; mapping sang response DTO theo hợp đồng.
- Sử dụng database migration có quản lý phiên bản; không tự ý chỉnh schema của môi trường dùng chung.
- PostgreSQL là nguồn dữ liệu nghiệp vụ chính; MongoDB lưu dữ liệu linh hoạt theo phạm vi được giao trong Data Design. Không duy trì hai nguồn dữ liệu nghiệp vụ có thẩm quyền độc lập.
- Quy ước tên bảng, cột và collection cần thống nhất với Data Design; ưu tiên snake_case cho tên bảng/cột PostgreSQL nếu schema chưa có quy chuẩn.
- Dữ liệu tiền tệ, thời gian, số đo và ID cần thể hiện rõ kiểu dữ liệu, đơn vị và cách biểu diễn trong hợp đồng.
- Thực hiện transaction phù hợp cho thao tác cần đồng nhất giữa dữ liệu thiết kế, thiết bị và BOQ.

## 8. Error Handling, Logging and Security

- Phân biệt lỗi validation, xác thực, phân quyền, dữ liệu không tồn tại, xung đột và lỗi hệ thống.
- Không dùng `try/catch` chỉ để bỏ qua lỗi. Chuyển lỗi nghiệp vụ sang phản hồi API theo quy chuẩn chung.
- Không trả stack trace, truy vấn database hoặc thông tin secret cho người dùng.
- Sử dụng logger tập trung của ứng dụng; log có ngữ cảnh request, module và định danh truy vết khi phù hợp.
- Không ghi log token, mật khẩu, API key, OAuth secret hoặc dữ liệu riêng tư không cần thiết.
- Không hard-code thông tin kết nối và credentials. File `.env.example` chỉ chứa tên biến và giá trị mẫu không nhạy cảm.
- Kiểm tra quyền theo vai trò (RBAC) và quyền truy cập từng dự án ở backend trước khi đọc hoặc sửa dữ liệu.
- Kiểm tra file tải lên theo loại, kích thước và quyền truy cập; xác thực dữ liệu trước khi đưa vào các bộ xử lý 3D hoặc tài liệu.
- Không coi kết quả AI hoặc dữ liệu từ client là đáng tin cậy nếu chưa được kiểm tra.

## 9. Code Quality and Testing

| Thành phần    | Công cụ theo Technology Stack                 | Yêu cầu                                                   |
| ------------- | --------------------------------------------- | --------------------------------------------------------- |
| Web / Backend | ESLint, Prettier                              | Không còn lỗi lint; mã nguồn được format thống nhất.      |
| Backend       | TypeScript, Jest                              | Kiểm tra kiểu dữ liệu và unit/integration test liên quan. |
| Mobile        | Dart formatter, Flutter analyze, Flutter test | Định dạng, phân tích tĩnh và chạy test liên quan.         |
| API           | OpenAPI và công cụ kiểm thử API               | Request/response phù hợp hợp đồng.                        |
| CI            | GitHub Actions                                | Tự động hóa kiểm tra theo workflow được nhóm thiết lập.   |

Chạy các lệnh tương ứng tại thư mục ứng dụng. Với Node.js, tên script sau đây là ví dụ khi đã được khai báo trong `package.json`; sử dụng tên script thực tế của repository.

```bash
npm run lint
npm run build
npm test
```

```bash
dart format --output=none --set-exit-if-changed .
flutter analyze
flutter test
```

Ưu tiên test cho luồng xác thực/phân quyền, quản lý dự án và phiên bản thiết kế, bộ tính toán RAS, kiểm tra rule-based, thao tác lưu bố trí 3D, tính BOQ và các trường hợp biên. Dữ liệu test không được chứa thông tin khách hàng thật.

## 10. Pull Request Review Checklist

Trước khi yêu cầu review:

- [ ] File và tên class/hàm/biến tuân thủ naming convention.
- [ ] Code đã format, không còn lỗi lint và kiểm tra kiểu dữ liệu.
- [ ] Module đúng trách nhiệm, controller không chứa logic nghiệp vụ phức tạp.
- [ ] Dữ liệu được kiểm tra, lỗi được xử lý và quyền truy cập được bảo vệ.
- [ ] Không lộ secret, debug log hoặc dữ liệu nhạy cảm.
- [ ] Logic tính toán có đơn vị, giả định và test tham chiếu khi có liên quan.
- [ ] Build và các test liên quan đã chạy thành công.
- [ ] API contract, tài liệu và migration được cập nhật nếu có thay đổi.
- [ ] Pull Request liên kết Jira task và được review theo quy trình của nhóm.

## 11. RAS-24 Completion Criteria

- [x] Xác định quy chuẩn Coding Style.
- [x] Xác định Naming Convention.
- [x] Xác định Standard Service Structure.
- [x] Bổ sung quy chuẩn frontend, backend, mobile và module tính toán phù hợp Technology Stack.
- [ ] Đối chiếu cấu trúc source code, cấu hình formatter/linter và API conventions thực tế.
- [ ] Project Leader hoặc reviewer được phân công review và thống nhất quy chuẩn.
- [ ] Commit tài liệu, tạo Pull Request và liên kết Jira RAS-24.

## 12. References

- [Technology Stack Document](../02-architecture/tech-stack.md)
- [Architecture Decision Records](../02-architecture/adr/)
- [Software Requirements Specification](../01-requirements/srs/)
- [API Conventions](../04-api-specification/api-conventions.md)
- [OpenAPI Specifications](../04-api-specification/openapi/)
