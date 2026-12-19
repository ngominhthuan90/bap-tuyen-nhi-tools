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

## Bật hàng đợi Supabase

1. Tạo Supabase project riêng và cài Supabase CLI. Chạy `supabase login`, liên kết project bằng `supabase link --project-ref <project-ref>`, rồi áp dụng migration trong `supabase/migrations/`.
2. Tạo **hai mã độc lập, ngẫu nhiên tối thiểu 16 ký tự** (nên dùng 32 ký tự từ trình quản lý mật khẩu). Mã thành viên cho phép tham gia/xem hàng đợi; mã quản lý cho phép xem, gọi lượt và hoàn tất lượt. Không lưu mã vào Git.
3. Đặt secrets cho Edge Function; URL và service-role key được môi trường Supabase cung cấp cho Function:

   ```sh
   supabase secrets set FAMILY_MEMBER_CODE="<mã-thành-viên>" FAMILY_MANAGER_CODE="<mã-quản-lý>" ALLOWED_ORIGINS="http://localhost:5173,https://ngominhthuan90.github.io"
   ```

   `ALLOWED_ORIGINS` là danh sách origin, ngăn cách bằng dấu phẩy; chỉ ghi scheme + hostname, không thêm đường dẫn `/bap-tuyen-nhi-tools/`. Bỏ origin local khỏi danh sách sau khi không còn phát triển cục bộ.
4. Triển khai hàm và migration:

   ```sh
   supabase db push
   supabase functions deploy family-queue
   ```

5. Đặt `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY` trong `.env.local` để chạy local. Trong GitHub repository, thêm cùng tên vào **Settings → Secrets and variables → Actions → Repository secrets** để workflow có thể nhúng endpoint/key công khai vào bản build.

`SUPABASE_SERVICE_ROLE_KEY`, `FAMILY_MEMBER_CODE` và `FAMILY_MANAGER_CODE` chỉ được dùng phía Supabase Edge Function; tuyệt đối không đặt chúng trong GitHub Pages build secrets có tiền tố `VITE_`, `.env.example`, hoặc source code. Bảng bật RLS, không cấp quyền cho `anon`/`authenticated`; Edge Function kiểm tra mã trước khi đọc hoặc thay đổi dữ liệu. Dữ liệu hàng đợi là tên hiển thị và lượt chờ; chỉ chia sẻ mã với người trong gia đình.

## GitHub Pages cho repository riêng tư

Workflow `.github/workflows/deploy-pages.yml` build khi có thay đổi trên `main` hoặc khi chạy thủ công. Sau khi tài khoản có gói hỗ trợ GitHub Pages cho repository riêng tư:

1. Mở **Settings → Pages** của repository và chọn **GitHub Actions** làm nguồn triển khai.
2. Đảm bảo workflow có quyền ghi Pages và tạo deployment environment `github-pages` (GitHub có thể yêu cầu xác nhận lần đầu).
3. Đưa thay đổi lên `main`; địa chỉ mặc định dự kiến là `https://ngominhthuan90.github.io/bap-tuyen-nhi-tools/`.

Workflow không đổi độ hiển thị repository hoặc gói tài khoản. Nếu Pages chưa được phép cho repository riêng tư, hãy hoàn tất nâng cấp gói trước khi bật deployment.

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
