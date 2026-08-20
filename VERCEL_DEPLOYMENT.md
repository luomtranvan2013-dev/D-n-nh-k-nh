# Hướng Dẫn Triển Khai & Cập Nhật Lên Vercel (Vercel Deployment Guide)

Ứng dụng **Smart IoT Greenhouse Hub** đã được cấu hình sẵn sàng 100% để deploy trực tiếp lên [Vercel](https://vercel.com).

---

## 🚀 Cách 1: Triển khai qua GitHub (Khuyên dùng - Tự động cập nhật mỗi khi push code)

1. **Đưa mã nguồn lên GitHub**:
   - Tải source code từ AI Studio (nút **Export to GitHub** hoặc **Download ZIP** ở góc trên).
   - Đẩy (push) source code lên một repository GitHub (Public hoặc Private).

2. **Import vào Vercel**:
   - Truy cập [vercel.com](https://vercel.com) và đăng nhập.
   - Nhấn nút **"Add New..."** -> **"Project"**.
   - Chọn repository GitHub vừa tạo và nhấn **"Import"**.

3. **Cấu hình Cài đặt Dự án trên Vercel**:
   - **Framework Preset**: `Vite` (Vercel tự động nhận diện).
   - **Root Directory**: `./` (mặc định).
   - **Build Command**: `vite build` (hoặc `npm run build`).
   - **Output Directory**: `dist`.

4. **Cài đặt Biến Môi Trường (Environment Variables)**:
   - Trong mục **Environment Variables** trên Vercel:
     - Tên biến: `GEMINI_API_KEY`
     - Giá trị: Nhập API Key Google Gemini của bạn (lấy tại [Google AI Studio](https://aistudio.google.com/app/apikey)).

5. **Nhấn "Deploy"**:
   - Vercel sẽ tự động build Frontend React và đóng gói các API Gemini AI thành Vercel Serverless Functions (`/api/*`).
   - Mỗi lần bạn sửa code và push lên GitHub, Vercel sẽ **tự động build và cập nhật phiên bản mới nhất** ngay lập tức.

---

## ⚡ Cách 2: Triển khai trực tiếp qua Vercel CLI

Nếu bạn đã cài `vercel` trên máy tính:
```bash
# 1. Đăng nhập Vercel
npx vercel login

# 2. Deploy bản xem trước (Preview)
npx vercel

# 3. Deploy bản chính thức (Production)
npx vercel --prod
```

Khi được hỏi:
- *Link to existing project?*: `N`
- *What's your project's name?*: `smart-greenhouse-iot`
- *In which directory is your code located?*: `./`

---

## 📁 Cấu trúc Vercel Serverless đã được tối ưu:

- `vercel.json`: Định tuyến thông minh giữa Frontend SPA (`dist/`) và Backend API (`/api/*`).
- `api/index.ts`: Entry point Serverless Functions xử lý toàn bộ các tính năng AI:
  - `POST /api/ai/advise` (Cố vấn canh tác)
  - `POST /api/ai/diagnose` (Chẩn đoán bệnh)
  - `POST /api/ai/pest-warning` (Ma trận sâu bệnh & IPM)
  - `POST /api/ai/national-crop-lookup` (Checkbot chuẩn quốc gia TCVN)
  - `POST /api/ai/national-plant-audit` (Kiểm định đối chiếu thực tế)
  - `GET /api/health` (Kiểm tra trạng thái)
