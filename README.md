# 🏸 Hệ Thống Đặt Sân Cầu Lông Online

Ứng dụng web để khách hàng nội bộ dễ dàng đặt sân cầu lông của bạn.

## ✨ Tính Năng

- ✅ **Lịch Đặt Trực Quan**: Chọn ngày → chọn sân → chọn giờ
- ✅ **4 Sân Chuẩn**: Hiển thị sân nào trống, giờ nào trống
- ✅ **Time Slots 30 Phút**: Cả ngày 00:00 - 23:30
- ✅ **Hủy Qua Code**: Khách có thể tự hủy bằng booking code
- ✅ **Admin Dashboard**: Quản lý, hủy, export Excel
- ✅ **Design Đẹp**: Tím pastel, responsive, UX tốt

## 🚀 Quick Start

### 1. Local Development
```bash
pnpm install
pnpm dev
```
Truy cập: `http://localhost:3000`

### 2. Setup Database
```
http://localhost:3000/api/setup
```

### 3. Sử Dụng
- **Đặt Sân**: http://localhost:3000
- **Admin**: http://localhost:3000/admin (password: từ env var)
- **Hủy Đặt**: http://localhost:3000/cancel

## 📦 Deploy

### Cách Nhanh Nhất: Deploy Lên Vercel

1. **Click "Publish"** trong v0.app
2. **Thêm Environment Variables**:
   - `NEXT_PUBLIC_ADMIN_PASSWORD=admin123`
   - Supabase keys (tự động từ integration)
3. **Deploy** → Lấy link chia sẻ cho nhân viên

Chi tiết xem: **[DEPLOYMENT.md](./DEPLOYMENT.md)**

## 🔧 Environment Variables

```
NEXT_PUBLIC_ADMIN_PASSWORD=your_admin_password
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

## 📚 File Structure

```
├── app/
│   ├── page.tsx                 # Trang chủ booking
│   ├── admin/page.tsx           # Trang admin
│   ├── cancel/page.tsx          # Trang hủy đặt
│   └── api/setup/route.ts       # Setup database
├── components/
│   ├── booking-page.tsx         # Booking interface
│   ├── booking-form.tsx         # Form nhập info
│   ├── admin-dashboard.tsx      # Admin panel
│   └── cancel-booking.tsx       # Cancel interface
├── lib/
│   ├── supabase.ts              # Supabase client
│   └── booking-utils.ts         # Utility functions
└── DEPLOYMENT.md                # Hướng dẫn deploy chi tiết
```

## 🎨 Design

- **Color**: Tím Pastel (#E5D7EF, #F3E8FF)
- **Font**: Geist (sans-serif)
- **Layout**: Flexbox, responsive mobile-first
- **UI Library**: shadcn/ui components

## 💾 Database Schema

### `bookings` Table
| Column | Type | Note |
|--------|------|------|
| id | UUID | Primary Key |
| phone | TEXT | Số điện thoại |
| name | TEXT | Tên khách |
| court | INTEGER | Sân 1-4 |
| booking_date | DATE | Ngày đặt |
| time_start | TEXT | Giờ bắt đầu (HH:MM) |
| time_end | TEXT | Giờ kết thúc (HH:MM) |
| cancellation_code | TEXT | Code hủy đặt |
| status | TEXT | 'confirmed' / 'cancelled' |
| created_at | TIMESTAMP | Thời gian tạo |

## 👤 Admin Features

- 📋 Xem danh sách booking
- 🗓️ Lọc theo ngày/sân
- ❌ Hủy booking (manual)
- 📥 Export Excel
- 🔒 Khóa slot bảo trì (coming soon)

## 📞 Support

- Kiểm tra logs: `npm run dev` → xem console
- Setup database: `/api/setup`
- Vercel logs: Dashboard → Logs

---

**Made with ❤️ for your badminton court business**
