# Bộ công cụ gia đình · Bắp Tuyền Nhi

Ứng dụng web tiếng Việt, responsive, dành cho các thành viên gia đình. Nội dung PDF/Word/Excel và ảnh được xử lý ngay trong trình duyệt; hàng đợi dùng chung chỉ hoạt động sau khi quản trị viên cấu hình Supabase.

## Các công cụ

- **Tài liệu & PDF:** PDF có văn bản → DOCX hoặc XLSX; DOCX/XLSX/XLS → bản xem trước, sau đó người dùng chủ động chọn “In / Lưu PDF”.
- **Phòng ảnh:** các bộ lọc màu, ảnh ghép lưới tối đa 12 ảnh và tải PNG (mỗi ảnh tối đa 20 MB, 30 megapixel).
- **Gọi số gia đình:** hàng đợi dùng chung có mã thành viên và mã quản lý riêng; hiện trạng thái được làm mới thủ công.
- **Tạo trang từ GitHub:** trang giới thiệu tính năng đang lên kế hoạch. Chưa kết nối hoặc tự chọn repository.

## Chạy trên máy

Cần Node.js 20 trở lên và npm.

```sh
npm install
npm run dev
```

Mở URL Vite hiển thị trong terminal. Tạo `.env.local` (không commit) nếu muốn dùng hàng đợi:

```dotenv
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<supabase-publishable-or-anon-key>
```

Không đặt `service_role`, mã thành viên hoặc mã quản lý trong biến `VITE_*`: các giá trị đó sẽ bị đóng gói và công khai trong website. Khi chưa có hai biến Supabase công khai, hàng đợi hiện rõ trạng thái chưa cấu hình và không giả lập thành công.

## Bật hàng đợi Supabase bằng GitHub Actions

Workflow `.github/workflows/enable-family-queue.yml` chỉ chạy thủ công. Khi bạn chủ động chọn chạy, nó sẽ kiểm tra cấu hình (không in giá trị), liên kết đúng Supabase project, áp dụng migration, cập nhật secrets cho Edge Function, triển khai `family-queue`, rồi build và deploy website lên GitHub Pages. Workflow không được chạy tự động khi push và không thay đổi visibility của repository.

### 1. Chuẩn bị Supabase

- Tạo project Supabase hoặc xác nhận bạn có quyền quản trị project ref `ordbrfnbzspechxhuewq`.
- Tạo **hai mã độc lập, ngẫu nhiên**, mỗi mã ít nhất 16 ký tự (khuyến nghị 32 ký tự do trình quản lý mật khẩu tạo). Một mã thành viên và một mã quản lý; không dùng cùng một mã.
- Lấy URL và public key của project từ **Supabase Dashboard → Project Settings → API**. Dùng publishable key mới hoặc legacy `anon` key; không dùng `service_role` key.
- Lấy database password đã tạo khi khởi tạo project. Nếu không nhớ, đặt lại trong **Project Settings → Database**.
- Tạo Supabase personal access token tại **Supabase Dashboard → Account → Access Tokens**. Dùng token có quyền tối thiểu cần thiết cho project. Không gửi token qua chat.

### 2. Thêm GitHub Actions secrets và variables

Trong repository, mở **Settings → Secrets and variables → Actions**. Thêm các mục dưới **Repository secrets**:

| Secret | Giá trị |
|---|---|
| `SUPABASE_ACCESS_TOKEN` | Supabase personal access token |
| `SUPABASE_DB_PASSWORD` | Database password của project Supabase |
| `FAMILY_MEMBER_CODE` | Mã thành viên ngẫu nhiên, tối thiểu 16 ký tự |
| `FAMILY_MANAGER_CODE` | Mã quản lý riêng, khác mã thành viên và tối thiểu 16 ký tự |
| `VITE_SUPABASE_URL` | Project URL từ Supabase Dashboard → Project Settings → API |
| `VITE_SUPABASE_ANON_KEY` | Publishable key hoặc legacy `anon` key của project |

Thêm các mục dưới **Repository variables** (không phải secrets):

| Variable | Giá trị |
|---|---|
| `SUPABASE_PROJECT_REF` | `ordbrfnbzspechxhuewq` |
| `ALLOWED_ORIGINS` | `https://ngominhthuan90.github.io` |

`ALLOWED_ORIGINS` là danh sách origin phân cách bằng dấu phẩy. Chỉ ghi scheme + hostname, không thêm đường dẫn `/bap-tuyen-nhi-tools/` hay dấu `/` cuối. Có thể thêm `http://localhost:5173` để thử local; xóa origin local khi không còn cần. Workflow kiểm tra origin GitHub Pages bắt buộc trước khi thay đổi Supabase.

Không đặt `SUPABASE_SERVICE_ROLE_KEY` làm GitHub secret: Supabase cung cấp key này sẵn trong môi trường Edge Function. Workflow chỉ đưa hai mã truy cập và `ALLOWED_ORIGINS` vào Supabase Function secrets; các mã truy cập không được đưa vào bản build frontend. `VITE_SUPABASE_URL` và public key sẽ xuất hiện trong bundle website theo thiết kế của Supabase; chúng không phải khóa quản trị.

### 3. Bật Pages và chạy khi đã sẵn sàng

1. Nếu chưa cấu hình, mở **Settings → Pages** và chọn **GitHub Actions** làm nguồn triển khai.
2. Mở tab **Actions**, chọn **Enable family queue and deploy Pages**, bấm **Run workflow** trên nhánh `main`.
3. Chờ các bước áp dụng migration, triển khai Edge Function, build và deploy Pages hoàn tất. Chỉ chạy sau khi đã thêm đủ secrets và variables. Nếu bước kiểm tra cấu hình thất bại, workflow sẽ dừng trước khi kết nối Supabase.

Workflow `.github/workflows/deploy-pages.yml` vẫn dùng được để build/deploy Pages thủ công mà không thay đổi Supabase. Địa chỉ website là `https://ngominhthuan90.github.io/bap-tuyen-nhi-tools/`.

Bảng bật RLS, không cấp quyền cho `anon`/`authenticated`; Edge Function kiểm tra mã trước khi đọc hoặc thay đổi dữ liệu. Dữ liệu hàng đợi là tên hiển thị và lượt chờ; chỉ chia sẻ mã với người trong gia đình. Khi chạy local, tiếp tục dùng `.env.local` cho `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY`; không đưa mã thành viên, mã quản lý hoặc service-role key vào biến `VITE_*`, Git hay source code.

## Giới hạn chuyển đổi

- PDF → Word/Excel trích xuất **văn bản có thể chọn được**; PDF scan, ảnh chụp và tài liệu cần OCR chưa được nhận dạng.
- Chuyển PDF → DOCX ưu tiên văn bản theo trang. Chuyển PDF → XLSX tạo bảng gồm số trang và từng dòng văn bản, không suy đoán cấu trúc bảng gốc.
- DOCX → PDF đọc phần văn bản; XLSX → PDF đưa các sheet thành bảng. Công cụ mở bản xem trước trước, rồi người dùng bấm “In / Lưu PDF” để mở hộp thoại in của trình duyệt. Bố cục, font, ảnh, công thức, bảng phức tạp hoặc phân trang có thể thay đổi; cần kiểm tra lại trước khi sử dụng.
- Tệp chuyển đổi giới hạn 60 MB. Tệp được đọc cục bộ; website không tải tài liệu lên dịch vụ chuyển đổi bên ngoài.
- Ảnh ghép tạo lưới đều, tối đa 12 ảnh; hiệu ứng và xuất PNG chạy cục bộ trên thiết bị.

## Kiểm tra bản build

```sh
npm install
npm run build
```
