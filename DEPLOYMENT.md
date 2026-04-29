# 🚀 Hướng Dẫn Deploy Hệ Thống Đặt Sân Cầu Lông

## **Phương Án 1: Deploy Lên Vercel (Recommended - Dễ Nhất)**

### Bước 1: Đăng Ký/Đăng Nhập Vercel
1. Truy cập [vercel.com](https://vercel.com)
2. Đăng nhập bằng GitHub (hoặc email)

### Bước 2: Deploy Dự Án
**Cách A: Deploy Trực Tiếp từ v0**
- Trong v0.app, nhấn nút **"Publish"** (góc trên bên phải)
- Chọn tài khoản Vercel
- Vercel sẽ tự động deploy ứng dụng

**Cách B: Deploy từ GitHub**
1. Push code lên GitHub repo của bạn
2. Vào [vercel.com/new](https://vercel.com/new)
3. Chọn repo vừa tạo
4. Nhấn "Deploy"

### Bước 3: Cấu Hình Environment Variables
1. Vào **Project Settings** → **Environment Variables**
2. Thêm các biến:
   - `NEXT_PUBLIC_ADMIN_PASSWORD`: Mật khẩu admin (ví dụ: `admin123`)
   - `NEXT_PUBLIC_SUPABASE_URL`: Từ Supabase dashboard
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Từ Supabase dashboard

3. Nhấn "Save"
4. Vercel sẽ tự động redeploy

### Bước 4: Lấy Link Chia Sẻ
- Vercel sẽ sinh ra URL tự động (ví dụ: `https://badminton-booking-xyz.vercel.app`)
- Chia sẻ link này cho nhân viên nội bộ

---

## **Phương Án 2: Deploy Lên Netlify**

1. Vào [netlify.com](https://netlify.com) → **New site from Git**
2. Chọn repo GitHub của bạn
3. Cấu hình:
   - **Build command**: `pnpm build`
   - **Publish directory**: `.next`
4. Thêm environment variables trong **Site settings**
5. Deploy!

---

## **Phương Án 3: Deploy Tự Hosting (VPS)**

### Yêu cầu:
- Một VPS hoặc server (ví dụ: DigitalOcean, Linode, AWS)
- Node.js 18+ và pnpm cài đặt

### Các Bước:
```bash
# 1. Clone repo
git clone <repo-url>
cd badminton-booking

# 2. Cài dependencies
pnpm install

# 3. Build
pnpm build

# 4. Tạo .env.local với biến environment
echo "NEXT_PUBLIC_ADMIN_PASSWORD=admin123" > .env.local
echo "NEXT_PUBLIC_SUPABASE_URL=..." >> .env.local
echo "NEXT_PUBLIC_SUPABASE_ANON_KEY=..." >> .env.local

# 5. Chạy server
pnpm start
```

Server sẽ chạy tại `http://localhost:3000`

### Dùng PM2 để Keep Server Chạy 24/7:
```bash
npm install -g pm2
pm2 start "pnpm start" --name badminton-booking
pm2 startup
pm2 save
```

---

## **Cấu Hình Domain Custom (Optional)**

### Trên Vercel:
1. Project Settings → **Domains**
2. Thêm domain của bạn (ví dụ: `booking.caudong.com`)
3. Cấu hình DNS theo hướng dẫn Vercel

### Trên Netlify:
1. Site settings → **Domain management**
2. Thêm custom domain

---

## **Setup Database Lần Đầu**

Sau khi deploy, **TRƯỚC TIÊN** truy cập:
```
https://<your-domain>/api/setup
```

Điều này sẽ tự động tạo bảng `bookings` trong Supabase.

---

## **Hỗ Trợ**

Nếu gặp lỗi:
1. Kiểm tra **Build Logs** trong Vercel/Netlify
2. Đảm bảo environment variables đã thêm
3. Kiểm tra Supabase connection (SUPABASE_URL & KEY)

---

## **Link Chia Sẻ Cho Nhân Viên**

Sau deploy, chia sẻ:
- **Booking**: `https://your-domain.com`
- **Admin**: `https://your-domain.com/admin` (nhập password)
- **Hủy Đặt**: `https://your-domain.com/cancel`

**Xong! Mọi người có thể bắt đầu sử dụng.** 🎉
