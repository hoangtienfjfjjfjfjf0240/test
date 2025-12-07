# 🚀 Hướng dẫn Deploy lên Vercel

## Các lỗi đã được sửa

✅ **Lỗi `index.css` 404**: Đã tạo file và import đúng cách  
✅ **Warning Tailwind CDN**: Đã cài đặt Tailwind CSS đúng cách với PostCSS  
✅ **Lỗi `favicon.ico` 404**: Đã thêm favicon inline  

## Bước 1: Chuẩn bị

Đảm bảo các file sau đã có:
- ✅ `vercel.json` - Cấu hình Vercel
- ✅ `tailwind.config.js` - Cấu hình Tailwind
- ✅ `postcss.config.js` - Cấu hình PostCSS
- ✅ `index.css` - File CSS với Tailwind directives

## Bước 2: Deploy lên Vercel

### Cách 1: Deploy qua Vercel CLI

```bash
# Cài đặt Vercel CLI (nếu chưa có)
npm i -g vercel

# Deploy
vercel

# Deploy production
vercel --prod
```

### Cách 2: Deploy qua GitHub

1. Push code lên GitHub repository
2. Vào https://vercel.com và đăng nhập
3. Click **Add New Project**
4. Import repository từ GitHub
5. Vercel sẽ tự động detect Vite và cấu hình

## Bước 3: Cấu hình Environment Variables

Trong Vercel Dashboard, vào **Settings** > **Environment Variables** và thêm:

```
GEMINI_API_KEY=your_gemini_api_key_here
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key_here
```

**Lưu ý**: 
- Thêm cho cả **Production**, **Preview**, và **Development**
- Sau khi thêm, cần **Redeploy** để áp dụng

## Bước 4: Kiểm tra Build

Vercel sẽ tự động:
- Chạy `npm install`
- Chạy `npm run build`
- Deploy folder `dist`

Nếu build fail, kiểm tra:
- Console logs trong Vercel Dashboard
- Environment variables đã được set đúng chưa
- Dependencies trong `package.json`

## Cấu trúc Build

```
dist/
├── index.html
├── assets/
│   ├── index-[hash].css  (Tailwind CSS đã được compile)
│   └── index-[hash].js
```

## Troubleshooting

### Build fails với Tailwind
- Đảm bảo `@tailwindcss/postcss` đã được cài đặt
- Kiểm tra `postcss.config.js` có đúng cấu hình

### Environment variables không hoạt động
- Đảm bảo đã redeploy sau khi thêm env vars
- Kiểm tra tên biến có đúng với code không (GEMINI_API_KEY, SUPABASE_URL, SUPABASE_ANON_KEY)

### 404 trên các routes
- File `vercel.json` đã có cấu hình `rewrites` để redirect về `index.html`

## Tối ưu hóa (Optional)

Để giảm bundle size, có thể:
1. Code splitting với dynamic imports
2. Lazy load các components lớn
3. Optimize images và assets

## Liên kết hữu ích

- [Vercel Documentation](https://vercel.com/docs)
- [Vite Deployment Guide](https://vitejs.dev/guide/static-deploy.html)

