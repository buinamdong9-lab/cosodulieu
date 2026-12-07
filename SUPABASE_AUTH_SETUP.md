# Hướng dẫn cấu hình phân quyền với Supabase

Tài liệu này hướng dẫn từng bước kích hoạt hệ thống xác thực (Google + Email/Mật khẩu), phân quyền (`guest` / `pending` / `student` / `admin`), bảo vệ học liệu bằng Private Storage và màn hình quản trị `#admin` cho **Database Study Hub** (`cosodulieu.vercel.app`).

## Bước 1: Tạo dự án Supabase (miễn phí, không cần thẻ tín dụng)

1. Truy cập [supabase.com](https://supabase.com) và tạo dự án mới.
2. Chọn Region **Southeast Asia (Singapore)** để tốc độ tải PDF tại Việt Nam nhanh nhất.
3. Vào **Project Settings → API** và ghi lại:
   - `Project URL` (dạng `https://<PROJECT_REF>.supabase.co`)
   - `anon public` key (dùng cho frontend trong `site/auth-config.js`)
   - `service_role` key (CHỈ dùng tạm trên máy cá nhân khi chạy script upload — **tuyệt đối không đưa vào mã nguồn hay đẩy lên GitHub**).

## Bước 2: Khởi tạo bảng phân quyền, RLS và Private Storage

1. Mở **SQL Editor → New query** trong Supabase Dashboard.
2. Dán toàn bộ nội dung tệp [supabase/schema.sql](supabase/schema.sql) và bấm **Run**.
3. Kiểm tra lại:
   - **Table Editor**: đã có bảng `profiles` (có cột `role`, `is_active`) với trạng thái **RLS enabled**.
   - **Storage**: đã có bucket `protected-content` ở chế độ **Private**.

## Bước 3: Bật đăng nhập Email/Mật khẩu và Google OAuth

1. Vào **Authentication → URL Configuration**:
   - **Site URL**: `https://cosodulieu.vercel.app`
   - **Redirect URLs**: thêm:
     - `https://cosodulieu.vercel.app`
     - `https://cosodulieu.vercel.app/`
     - `http://localhost:8000` (nếu muốn thử ở máy cục bộ)
2. Vào **Authentication → Providers → Email**: bật sẵn (mặc định đã bật).
3. Vào **Authentication → Providers → Google**:
   - Tạo OAuth 2.0 Client ID (Web application) tại [Google Cloud Console](https://console.cloud.google.com/apis/credentials).
   - Trong Authorized redirect URIs của Google, dán **Callback URL** mà Supabase hiển thị (dạng `https://<PROJECT_REF>.supabase.co/auth/v1/callback`).
   - Dán Client ID và Client Secret vào Supabase rồi bấm **Save**.

## Bước 4: Upload các học liệu cần bảo vệ lên Private Storage

Mở PowerShell tại thư mục gốc của dự án và chạy:

```powershell
$env:SUPABASE_URL = "https://<PROJECT_REF>.supabase.co"
$env:SUPABASE_SERVICE_ROLE_KEY = "<service_role_key_cua_ban>"
node supabase/upload-protected.mjs
```

Script sẽ tải toàn bộ 7 tệp PDF (680 trang) và các tệp dữ liệu bảo vệ (`gv-exams.json`, `30-de-giao-vien.md`, `gv-detai.sql`, `programming.json`, `function-trigger-practice.sql`, `pages.json`) lên bucket riêng tư `protected-content`.

## Bước 5: Điền cấu hình vào `site/auth-config.js` và siết CSP

1. Mở `site/auth-config.js` và điền `supabaseUrl` + `supabaseAnonKey`:
   ```js
   export const AUTH_CONFIG = {
     supabaseUrl: 'https://<PROJECT_REF>.supabase.co',
     supabaseAnonKey: '<anon_public_key>',
     protectedBucket: 'protected-content',
     signedUrlTtlSeconds: 300,
     protectedRoutes: ['papers', 'tsql', 'library']
   };
   ```
2. (Khuyến nghị) Trong `vercel.json`, thay `https://*.supabase.co` bằng đúng `https://<PROJECT_REF>.supabase.co` để siết chặt CSP nhất có thể.

## Bước 6: Gỡ bản sao công khai khỏi `site/` và bảo vệ GitHub Repo

Sau khi đã xác nhận upload lên Supabase Storage thành công:

```powershell
node supabase/upload-protected.mjs --clean-public
```

Lệnh này xóa bản sao công khai của các tệp bảo vệ trong `site/pdf/` và `site/data/` (bản PDF gốc ở thư mục ngoài `site/` vẫn được giữ lại cục bộ để sao lưu). Đồng thời hãy chuyển kho GitHub `buinamdong9-lab/cosodulieu` sang **Private** để người ngoài không thể tải tài liệu trực tiếp từ GitHub.

## Bước 7: Cấp quyền Admin cho tài khoản đầu tiên

1. Đẩy mã nguồn lên GitHub để Vercel deploy lại.
2. Mở `https://cosodulieu.vercel.app`, bấm **Đăng nhập** và đăng ký/đăng nhập bằng email của bạn.
3. Vào **Supabase → SQL Editor** chạy 1 lần duy nhất:
   ```sql
   update public.profiles
   set role = 'admin', is_active = true
   where lower(email) = lower('email-cua-ban@gmail.com');
   ```
4. Tải lại website — mục **Quản trị phân quyền (`#admin`)** sẽ xuất hiện trên thanh bên để bạn duyệt tài khoản sinh viên mới, đổi vai trò hoặc khóa tài khoản trực tiếp trên web.
