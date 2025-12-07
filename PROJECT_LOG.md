# 📂 Lottie Studio AI - Project Log & Master Plan

**Last Updated:** 25/05/2024
**Current Version:** v2.3 (Full Stack Integrated - Ready for Production)
**Maintainer:** Senior Frontend Engineer & AI Agent

---

## 1. 📝 Executive Summary (Tóm tắt điều hành)

Dự án **Lottie Studio AI** là một trình biên tập Lottie JSON chuyên nghiệp trên web, tích hợp trí tuệ nhân tạo để hỗ trợ thiết kế.

**Trạng thái hiện tại:**
*   Hệ thống đã hoàn thiện **Full Stack** về mặt logic code.
*   **Frontend (React/Vite):** Đã hoàn tất UI/UX, Editor, Preview và Logic xử lý Lottie phức tạp.
*   **Backend (Supabase):** Đã thiết lập Client, Schema Database và cơ chế Sync dữ liệu.
*   **Database:** Đã có file Schema SQL chuẩn và logic **Seed Data** (tự động tạo dữ liệu mẫu khi người dùng mới đăng nhập) để Mocking data hiệu quả.
*   **AI:** Đã tích hợp Google Gemini (Thinking Mode & Search Grounding).

---

## 2. ✅ Nhật ký tiến độ (Progress Log)

### Giai đoạn 1: Khởi tạo & Core Frontend (Hoàn thành)
*   [x] Thiết lập cấu trúc dự án React + TypeScript + TailwindCSS.
*   [x] Tích hợp `lottie-web` để render animation 60FPS.
*   [x] Xây dựng UI chính: `EditorPanel`, `PreviewPanel`, `LibraryPanel`, `Header`.
*   [x] Xử lý Dark Mode và Responsive Design.

### Giai đoạn 2: Lottie Logic Deep-Dive (Hoàn thành)
*   [x] Xây dựng `lottieService.ts` để parse JSON cấu trúc sâu.
*   [x] Trích xuất và chỉnh sửa Layer: Text, Shape Colors (Fill/Stroke), Image Assets.
*   [x] Xử lý logic Gradient Ramp và Global Color Replace.
*   [x] Khắc phục vấn đề Expressions (`.x`) trong Lottie gây lỗi khi sửa Text.

### Giai đoạn 3: AI Intelligence (Hoàn thành)
*   [x] Tích hợp **Gemini 3.0 Pro Thinking Mode**: Tạo bảng màu thông minh dựa trên tư duy trừu tượng.
*   [x] Tích hợp **Gemini 2.5 Flash Grounding**: Tìm kiếm xu hướng thiết kế thời gian thực qua Google Search.
*   [x] Xây dựng UI `AIPanel` để tương tác với các mô hình.

### Giai đoạn 4: Backend & Data Integration (Vừa hoàn thành)
*   [x] **SQL Schema Design:** Tạo file `backend/schema.sql` định nghĩa bảng `lottie_files` với hỗ trợ JSONB và RLS (Row Level Security).
*   [x] **Supabase Client:** Cấu hình `services/supabaseClient.ts` khớp 100% với Schema.
*   [x] **Data Seeding & Mocking:**
    *   Viết hàm `seedDatabase` để tự động đẩy dữ liệu mẫu (`MOCK_TEMPLATES`) vào Database thật khi người dùng mới đăng nhập.
    *   Đảm bảo trải nghiệm người dùng liền mạch (không bị màn hình trắng khi mới đăng ký).
*   [x] **Authentication Flow:** Hoàn thiện luồng Login/Register và Guest Mode (Dev Mode).

---

## 3. 🗺️ Lộ trình & Việc cần làm (Roadmap & Next Steps)

Đây là danh sách nhiệm vụ dành cho AI trong các phiên làm việc tiếp theo.

### Ưu tiên cao (High Priority)
1.  **Storage Integration:**
    *   Hiện tại ảnh đang lưu dạng Base64 trong JSON (gây nặng file).
    *   *Nhiệm vụ:* Thiết lập Supabase Storage bucket `lottie-assets`, update logic upload ảnh để lấy URL thay vì Base64.
2.  **Performance Optimization:**
    *   Lazy loading cho danh sách thư viện (hiện tại đang load toàn bộ content JSON).
    *   Virtualization cho danh sách Layer nếu file Lottie quá lớn (>100 layers).

### Ưu tiên trung bình (Medium Priority)
3.  **Collaboration Features:**
    *   Cho phép chia sẻ file Lottie qua link (update RLS policy thành `public-read` cho các file được share).
    *   Real-time presence (ai đang xem file này).
4.  **Advanced Export:**
    *   Export ra GIF hoặc MP4 (sử dụng thư viện ffmpeg.wasm hoặc server-side rendering).

---

## 4. 🤖 Hướng dẫn bắt buộc cho AI (Instructions for AI Agent)

Nếu bạn là AI tiếp nhận dự án này, hãy tuân thủ nghiêm ngặt các quy tắc sau:

1.  **Database Authority:**
    *   Mọi thay đổi về cấu trúc dữ liệu **BẮT BUỘC** phải cập nhật vào `backend/schema.sql` trước.
    *   Không được tự ý sửa đổi tên cột trong code TypeScript nếu chưa update SQL.
    *   Luôn kiểm tra `services/supabaseClient.ts` để đảm bảo type `LottieFileDB` khớp với SQL.

2.  **Gemini Usage:**
    *   Sử dụng đúng model: `gemini-3-pro-preview` cho các tác vụ cần suy luận (Thinking), `gemini-2.5-flash` cho các tác vụ nhanh hoặc cần Search.
    *   Tuyệt đối không dùng các model đã deprecated (1.0, 1.5 cũ).
    *   API Key luôn lấy từ `process.env.API_KEY`.

3.  **Code Style:**
    *   Giữ cấu trúc component phẳng, tách nhỏ nếu file vượt quá 300 dòng.
    *   Sử dụng TailwindCSS cho mọi style, hạn chế style inline hoặc CSS file rời.
    *   Luôn giữ logic "Safe Fail": Nếu Backend lỗi, App phải fallback về chế độ Local (Guest Mode) mượt mà.

4.  **Context Awareness:**
    *   Bạn đang làm việc trong môi trường giả lập (WebContainer/Browser). Không có terminal server-side thực thụ. Mọi logic Backend là "Serverless" qua Supabase SDK.

---

**Ghi chú cho Developer:** Để chạy Backend thực tế, hãy copy nội dung từ `backend/schema.sql` và chạy trong SQL Editor của Supabase Dashboard.
