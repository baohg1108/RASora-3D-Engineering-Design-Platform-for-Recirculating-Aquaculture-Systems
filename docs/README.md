# Tài liệu dự án Rasora

Thư mục `docs/` chứa toàn bộ tài liệu của dự án. File này giúp bạn:

1. Biết tài liệu nào nằm ở đâu.
2. Hiểu cách một tài liệu LaTeX được tổ chức, để sửa đúng chỗ và không gây conflict.
3. Biết quy tắc cập nhật version khi sửa tài liệu.

---

## 1. Lưu ý quan trọng

- Tài liệu chính thức viết bằng **LaTeX**, tài liệu làm việc hằng ngày viết bằng **Markdown**.
- Mỗi tài liệu LaTeX là **một thư mục** gồm `main.tex`, `meta.tex`, `sections/`, `figures/`.
- **Bạn chỉ sửa trong `sections/`** (nội dung) và, nếu là owner, sửa `meta.tex` (version). Không sửa `_shared/` trừ khi có PR riêng.
- **Không tạo bản sao** kiểu `srs_v2.tex`. Lịch sử do **Git** giữ, nhãn phiên bản nằm trong `meta.tex`.
- **Sửa nội dung tài liệu chính thức thì phải tăng version `MAJOR.MINOR.PATCH` và ghi Revision History trong cùng PR.**

---

## 2. Bản đồ thư mục

```
docs/
├── README.md              ← file này
├── _shared/               ← LaTeX dùng chung (giao diện, lệnh, cover, revision history)
├── _templates/            ← khung rỗng để copy khi tạo tài liệu mới
├── _build/                ← file PDF sinh ra (KHÔNG commit)
│
├── 00-governance/         ← luật chơi: policy, glossary, stakeholder, RACI, change request
├── 01-requirements/       ← BRD, SRS, câu hỏi mở
├── 02-architecture/       ← SAD, ADR
├── 03-database-design/    ← thiết kế dữ liệu từng service
├── 04-api-specification/  ← quy ước API + OpenAPI
├── 05-development/        ← dev setup, coding standard, git workflow, DoD
├── 06-testing-qa/         ← test plan, test report, test case
├── 07-deployment-devops/  ← môi trường, CI/CD, triển khai, runbook
├── 08-user-documentation/ ← hướng dẫn người dùng
└── 09-project-management/ ← sprint, retrospective, họp, roadmap, risk register
```

Chọn định dạng theo vai trò:

| Loại                                    | Định dạng                                  | Ví dụ                                                               |
| --------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------- |
| Tài liệu chính thức, cần duyệt hoặc nộp | `.tex`                                     | BRD, SRS, SAD, Database Design, Test Plan, Test Report, User Manual |
| Bản ghi làm việc, thay đổi thường xuyên | `.md`                                      | ADR, biên bản họp, sprint plan, dev guide                           |
| Dữ liệu máy đọc được                    | `.yaml`                                    | OpenAPI                                                             |
| Sơ đồ                                   | nguồn `.drawio` / `.mmd` + bản xuất `.pdf` | ERD, sơ đồ kiến trúc                                                |

---

## 3. Một tài liệu LaTeX gồm những gì?

Mọi tài liệu `.tex` đều có **cùng một bố cục**:

```
srs/
├── main.tex       ← "bộ khung": ghép các phần lại thành một tài liệu
├── meta.tex       ← "thẻ thông tin": ID, version, status, người phụ trách, revision history
├── sections/      ← "nội dung": mỗi chương một file
│   ├── 01-introduction.tex
│   ├── 02-overall-description.tex
│   └── ...
└── figures/       ← hình: file nguồn (.drawio) và bản xuất (.pdf)
```

Ngoài ra có một thư mục dùng chung cho **tất cả** tài liệu: `docs/_shared/`.

### Hình dung bằng ví dụ quyển sách

| Thành phần       | Giống như                                                                | Ai sửa                                         |
| ---------------- | ------------------------------------------------------------------------ | ---------------------------------------------- |
| `_shared/`       | **Khuôn in** của nhà xuất bản: font, lề, bìa, header/footer              | Chỉ người phụ trách tài liệu hóa, qua PR riêng |
| `meta.tex`       | **Trang thông tin sách**: tên, mã số, lần tái bản, tác giả, bảng sửa đổi | Document Owner                                 |
| `main.tex`       | **Mục lục** quyết định chương nào vào sách, theo thứ tự nào              | Hiếm khi sửa                                   |
| `sections/*.tex` | **Các chương**                                                           | Mọi tác giả                                    |

### Vì sao tổ chức như vậy?

| Cách làm                                  | Lợi ích                                                                                                                                       |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| **Dùng chung `_shared/`**                 | Đổi font, lề, màu, mẫu trang bìa **một lần**, mọi tài liệu đổi theo. Không tài liệu nào "lệch style".                                         |
| **Tách `sections/`, mỗi chương một file** | Hai người sửa hai chương khác nhau thì sửa hai file khác nhau, **gần như không conflict**. Review PR cũng gọn vì chỉ thấy đúng chương bị đổi. |
| **`meta.tex` riêng**                      | Version, status, revision history ở một chỗ cố định, ai cũng biết tìm ở đâu. Nội dung chương không bị lẫn với thông tin quản lý.              |
| **`main.tex` mỏng**                       | Chỉ khai báo "dùng khuôn nào" và "ghép chương nào", nên đọc 30 giây là hiểu cấu trúc tài liệu.                                                |

### `main.tex` làm gì

`main.tex` không chứa nội dung nghiệp vụ. Nó chỉ làm ba việc: nạp cấu hình dùng chung, nạp `meta.tex`, rồi liệt kê các chương theo thứ tự. Dạng minh họa:

```latex
\documentclass{...}          % nạp khuôn dùng chung từ _shared (Part 2)
\input{meta}                 % nạp thông tin tài liệu

\begin{document}
  % trang bìa, Document Control, mục lục: sinh tự động từ meta
  \input{sections/01-introduction}
  \input{sections/02-overall-description}
  \input{sections/03-functional-requirements}
  % ...
\end{document}
```

**Thêm chương mới** = tạo file mới trong `sections/` rồi thêm **một dòng** `\input{...}` vào `main.tex`. **Đổi thứ tự chương** = đổi thứ tự các dòng đó.

### `meta.tex` làm gì

Chứa thông tin quản lý của **riêng tài liệu đó** (mỗi tài liệu có version độc lập). Dạng minh họa:

```latex
\DocID{RAS.SRS.01}
\DocTitle{Đặc tả yêu cầu phần mềm}
\DocVersion{0.1.0}
\DocStatus{Draft}              % Draft | Review | Approved
\DocOwner{...}
\DocAuthors{...}
\DocReviewer{...}
\DocApprover{...}

\AddRevision{0.1.0}{2026-12-19}{Tên tác giả}{Khởi tạo khung tài liệu}{RAS-12}
```

Từ các thông tin này, trang bìa, bảng Document Control và Revision History được **sinh tự động**. Bạn không phải vẽ bảng bằng tay.

---

## 4. Làm việc với một tài liệu LaTeX

### 4.1. Tôi muốn sửa nội dung một chương

1. Tạo nhánh theo quy ước, ví dụ `docs/RAS-12-srs-auth-requirements`.
2. Mở đúng file trong `sections/`, ví dụ `03-functional-requirements.tex`, và chỉ sửa trong đó.
3. Chỗ chưa có thông tin: dùng lệnh đánh dấu `\todo{...}` (chữ đỏ, dễ search `TODO`). Không để trống im lặng.
4. Build thử và đọc PDF.
5. **Cập nhật version** (mục 5), rồi commit và mở PR.

### 4.2. Tôi muốn tạo tài liệu mới

1. Copy thư mục tương ứng từ `_templates/` vào đúng nhóm (ví dụ vào `01-requirements/`).
2. Điền `meta.tex`: Document ID, version khởi tạo `0.1.0`, status `Draft`, owner.
3. Đăng ký tài liệu vào `00-governance/document-register.md`.

### 4.3. Tôi muốn chèn hình, bảng, code

- Hình đặt trong `figures/` của **chính tài liệu đó**, tên theo dạng `<tài-liệu>-<mô-tả>.pdf`. Commit **cả file nguồn** (`.drawio`, `.mmd`) **và bản xuất** (`.pdf`) để người khác sửa được và build được mà không cần cài thêm công cụ.
- Mọi hình và bảng có `\caption` và `\label` để tham chiếu chéo bằng `\ref{...}`, đừng gõ số thủ công.
- Thuật ngữ dùng đúng cách viết trong `00-governance/glossary.md`.

### 4.4. Build ra PDF

Dạng lệnh (chính thức hóa ở Part 2):

```bash
cd docs/01-requirements/srs
latexmk -xelatex main.tex
```

- Luôn dùng **XeLaTeX** (hỗ trợ tiếng Việt). Dùng `pdflatex` sẽ lỗi font.
- File PDF và file tạm (`.aux`, `.log`, `.toc`...) **không commit**. Chúng đã nằm trong `.gitignore`.

### 4.5. Những điều không nên làm

| Không nên                                                        | Thay bằng                                   |
| ---------------------------------------------------------------- | ------------------------------------------- |
| Sửa file trong `_shared/` chỉ vì "tài liệu của mình cần đẹp hơn" | Tạo PR riêng, báo người phụ trách           |
| Chép nội dung từ tài liệu này sang tài liệu khác                 | Tham chiếu tới nơi lưu gốc                  |
| Tạo `main_new.tex`, `srs_final.tex`, `srs_v2.tex`                | Sửa trực tiếp, Git giữ bản cũ               |
| Commit file PDF                                                  | Dùng GitHub Release hoặc tag để lưu bản nộp |
| Dồn nội dung vào `main.tex`                                      | Đặt vào file trong `sections/`              |
| Dùng tiếng Anh lẫn tiếng Việt cho cùng một khái niệm             | Theo glossary                               |
| Ghi mật khẩu, khóa API, dữ liệu thật vào tài liệu                | Không đưa vào repo                          |

---

## 5. Quản lý phiên bản: Team hãy đọc kỹ phần này

### 5.1. Quy tắc bắt buộc

> **Mọi PR có thay đổi nội dung một tài liệu chính thức phải, trong cùng PR đó:**
>
> 1. **Tăng `\DocVersion`** trong `meta.tex` theo `MAJOR.MINOR.PATCH`.
> 2. **Thêm một dòng vào Revision History** (`\AddRevision` trong `meta.tex`): version, ngày, tác giả, tóm tắt, mã Jira.
> 3. **Cập nhật `\DocStatus`** nếu trạng thái đổi.

Reviewer sẽ **từ chối PR** nếu thiếu một trong ba mục trên.

### 5.2. Tăng số nào?

| Số                            | Khi nào tăng                                                  | Ví dụ                                                  |
| ----------------------------- | ------------------------------------------------------------- | ------------------------------------------------------ |
| **MAJOR** (`1.0.0` → `2.0.0`) | Thay đổi lớn về phạm vi hoặc cấu trúc nghiệp vụ               | Bỏ hoặc thêm cả một nhóm chức năng, đổi hướng sản phẩm |
| **MINOR** (`1.0.0` → `1.1.0`) | Thêm chức năng hoặc yêu cầu mới, nội dung mới có ý nghĩa      | Thêm FR mới, thêm chương mới                           |
| **PATCH** (`1.0.0` → `1.0.1`) | Sửa chính tả, diễn đạt, làm rõ, **không đổi ý nghĩa yêu cầu** | Sửa lỗi gõ, chỉnh câu cho rõ                           |

Khi nhiều thay đổi thuộc nhiều mức trong một PR, tăng theo **mức cao nhất**, và các số thấp hơn về `0`.

### 5.3. Vòng đời trạng thái

| Status     | Dải version thường gặp        | Ý nghĩa                          |
| ---------- | ----------------------------- | -------------------------------- |
| `Draft`    | `0.x.y`                       | Đang viết, nội dung có thể đổi   |
| `Review`   | `0.x.y` hoặc ứng viên `1.0.0` | Đã viết xong, chờ reviewer góp ý |
| `Approved` | `1.0.0` trở lên               | Đã duyệt, dùng làm baseline      |

Sau khi `Approved`, mọi thay đổi đều phải qua PR và tăng version. Thay đổi phạm vi sau baseline đi qua change request (`00-governance/change-requests/`).

### 5.4. Bốn loại "phiên bản" đừng nhầm lẫn

| Khái niệm                    | Nó là gì                           | Nằm ở đâu                            | Ví dụ                  |
| ---------------------------- | ---------------------------------- | ------------------------------------ | ---------------------- |
| **Document Version**         | Nhãn nội dung của **một tài liệu** | `meta.tex`                           | SRS `1.2.0`            |
| **Git commit**               | Ảnh chụp toàn repo ở một thời điểm | Git history                          | `a1b2c3d`              |
| **Git tag**                  | Cột mốc đặt tên trên một commit    | Git                                  | `v0.1.0`, mốc baseline |
| **Software release version** | Phiên bản **phần mềm** Rasora      | `CHANGELOG.md` gốc repo, tag release | `v1.0.0`               |

Ghi nhớ: **mỗi tài liệu có version riêng**, độc lập nhau và độc lập với phiên bản phần mềm. SRS có thể đang `1.3.0` trong khi phần mềm mới `0.2.0`.

### 5.5. Xem lịch sử và bản cũ (thay cho `srs_v1.tex`)

Không cần file bản sao, Git trả lời được mọi câu hỏi:

```bash
# Lịch sử thay đổi của SRS
git log --oneline -- docs/01-requirements/srs/

# Ai sửa dòng này, lúc nào, vì sao
git blame docs/01-requirements/srs/sections/03-functional-requirements.tex

# So sánh hai thời điểm
git diff <commit-cũ> <commit-mới> -- docs/01-requirements/srs/

# Xem lại toàn bộ file ở một bản cũ
git show <commit-hoặc-tag>:docs/01-requirements/srs/main.tex
```

Revision History **trong tài liệu** trả lời "version nào thay đổi gì" cho người đọc PDF. Git history trả lời "chính xác ai sửa dòng nào" cho nhóm phát triển. Hai thứ bổ sung nhau, **không thay thế nhau**.

---

## 6. Quy trình cộng tác

### Quy tắc chung

1. **Mỗi ticket Jira một nhánh một PR.** Tên nhánh có mã Jira đúng như hiển thị, ví dụ `RAS-12` (không thêm số 0).
2. Nhánh tài liệu: `docs/RAS-12-mô-tả-ngắn`, tạo từ `develop`.
3. Commit theo quy ước: `docs(srs): RAS-12 add auth functional requirements`.
4. Mở PR vào `develop`, gán reviewer là Document Owner.
5. Merge xong thì xóa nhánh (có thể không cần xóa).

### Giảm conflict

| Việc                               | Cách làm                                                                                                          |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Hai người sửa cùng tài liệu        | Mỗi người nhận **chương khác nhau** trong `sections/`                                                             |
| Cần sửa chương người khác đang sửa | Báo trong nhóm, chờ PR của họ merge rồi mới làm                                                                   |
| Trước khi mở PR                    | `git fetch` rồi cập nhật `develop` mới nhất vào nhánh của mình                                                    |
| Cả hai cùng cần tăng version       | Người merge sau sẽ gặp conflict ở `meta.tex`, **giữ cả hai dòng Revision**, chọn số version mới theo thứ tự merge |

**Conflict ở `meta.tex` là bình thường**, vì đó là file duy nhất nhiều PR cùng chạm vào. Cách xử lý: giữ **tất cả** các dòng `\AddRevision`, đặt đúng thứ tự thời gian, và đặt `\DocVersion` bằng version của dòng mới nhất.

### Checklist khi mở PR

- [ ] Chỉ sửa trong `sections/` của tài liệu mình phụ trách (và `meta.tex`)
- [ ] Đã tăng `\DocVersion` đúng mức
- [ ] Đã thêm dòng Revision History kèm mã Jira
- [ ] Build XeLaTeX thành công, không lỗi, đã đọc lại PDF
- [ ] Không còn `\todo{}` ngoài ý muốn
- [ ] Hình có cả file nguồn và bản xuất
- [ ] Không commit file PDF hay file tạm

---

## 7. Cài đặt môi trường

Hướng dẫn cài đặt TeX, cấu hình VS Code và LaTeX Workshop đầy đủ nằm ở Part 5. Tóm tắt:

- **Cài:** một bản TeX (TeX Live hoặc MiKTeX) có `xelatex` và `latexmk`.
- **VS Code:** extension **LaTeX Workshop**, cấu hình dùng recipe `latexmk (xelatex)`.
- **Kiểm tra:** chạy `xelatex --version` và `latexmk -v` trong terminal.

---

## 8. Tra cứu nhanh

| Tôi muốn...                              | Làm gì                                                                |
| ---------------------------------------- | --------------------------------------------------------------------- |
| Sửa nội dung một chương                  | Sửa file trong `sections/`, tăng version, ghi revision                |
| Thêm chương mới                          | Tạo file trong `sections/`, thêm một dòng `\input` vào `main.tex`     |
| Đổi tên người duyệt, trạng thái          | Sửa `meta.tex`                                                        |
| Đổi font, lề, trang bìa cho mọi tài liệu | PR riêng sửa `_shared/`                                               |
| Xem bản cũ của tài liệu                  | `git show <commit>:<đường-dẫn>`                                       |
| Biết ai sửa dòng nào                     | `git blame`                                                           |
| Tạo tài liệu mới                         | Copy từ `_templates/`, điền `meta.tex`, đăng ký vào document register |
| Ghi một quyết định kiến trúc             | Tạo file ADR mới trong `02-architecture/adr/`                         |
| Ghi nhận thay đổi phạm vi sau baseline   | Tạo change request trong `00-governance/change-requests/`             |

---

## 9. Câu hỏi thường gặp

**Vì sao không giữ `srs_v1.tex`, `srs_v2.tex` cho dễ xem?**
Bản sao làm repo phình, dễ sửa nhầm bản cũ, và không cho biết ai sửa gì. Git đã làm tốt việc này. Nhãn version trong `meta.tex` đủ để người đọc PDF biết đang xem bản nào.

**Sửa chính tả có phải tăng version không?**
Có, tăng PATCH. Quy tắc áp dụng cho mọi thay đổi nội dung của tài liệu chính thức, để Revision History luôn phản ánh đúng thực tế.

**Biên bản họp, sprint plan có cần version không?**
Không. Đó là bản ghi làm việc (`.md`), chỉ dùng lịch sử Git.

**Tôi cần một lệnh hay kiểu bảng mới mà `_shared/` chưa có?**
Đừng tự định nghĩa riêng trong chương của mình. Báo người phụ trách để bổ sung vào `_shared/`, mọi tài liệu cùng dùng được.

**Build lỗi thì làm sao?**
Đọc file `.log` (dòng bắt đầu bằng `!`). Lỗi thường gặp: quên đóng `}`, ký tự đặc biệt chưa escape (`%`, `&`, `_`, `#`, `$`), dùng sai trình biên dịch (không phải XeLaTeX). Vẫn không tìm ra thì hỏi nhóm kèm đoạn log.

## 10. Lưu ý

**Mọi thắc mắc về tài liệu xin vui lòng gửi đến `baohg2455@gmail.com`. Cảm ơn!!!**
