# 🗄️ Hướng dẫn Setup Supabase Database

## Bước 1: Tạo Project Supabase

1. Truy cập https://supabase.com và đăng nhập
2. Tạo một project mới
3. Đợi project được khởi tạo (mất vài phút)

## Bước 2: Chạy SQL Schema

1. Vào **SQL Editor** trong Supabase Dashboard
2. Copy toàn bộ nội dung file `backend/schema.sql`
3. Paste vào SQL Editor
4. Nhấn **Run** để tạo bảng và policies

## Bước 3: Lấy API Keys

1. Vào **Settings** > **API** trong Supabase Dashboard
2. Copy các giá trị sau:
   - **Project URL** → Đây là `SUPABASE_URL`
   - **anon/public key** → Đây là `SUPABASE_ANON_KEY`

## Bước 4: Cập nhật Environment Variables

Cập nhật file `.env.local` với các giá trị từ Supabase:

```env
GEMINI_API_KEY=your_gemini_api_key_here
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key_here
```

## Bước 5: Khởi động lại Dev Server

Sau khi cập nhật `.env.local`, khởi động lại server:

```bash
npm run dev
```

## Kiểm tra kết nối

Mở browser console và kiểm tra:
- Nếu thấy log `[DB][...]` màu xanh → Kết nối thành công
- Nếu thấy `Supabase not configured` → Kiểm tra lại `.env.local`

## Lưu ý

- File `schema.sql` đã được tạo sẵn với đầy đủ RLS policies
- Database sẽ tự động tạo `updated_at` timestamp khi có thay đổi
- Mỗi user chỉ có thể xem/sửa/xóa file của chính họ

