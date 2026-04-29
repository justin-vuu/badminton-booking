# Hướng dẫn thiết lập hệ thống đặt sân cầu lông

## 1. Cấu hình Supabase

### Bước 1: Tạo bảng dữ liệu
Đăng nhập vào Supabase Dashboard của bạn và chạy SQL sau trong SQL Editor:

```sql
-- Tạo bảng bookings
CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone_number VARCHAR(20) NOT NULL,
  name VARCHAR(100),
  court_number INT NOT NULL CHECK (court_number BETWEEN 1 AND 4),
  booking_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  cancellation_code VARCHAR(20) NOT NULL UNIQUE,
  status VARCHAR(20) DEFAULT 'confirmed',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(court_number, booking_date, start_time, end_time)
);

-- Tạo chỉ mục để tăng tốc độ truy vấn
CREATE INDEX idx_bookings_date_court ON bookings(booking_date, court_number);
CREATE INDEX idx_bookings_phone ON bookings(phone_number);
CREATE INDEX idx_bookings_cancellation_code ON bookings(cancellation_code);

-- Tạo bảng blocked_slots (để khóa slot bảo trì)
CREATE TABLE IF NOT EXISTS blocked_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  court_number INT NOT NULL CHECK (court_number BETWEEN 1 AND 4),
  blocked_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  reason VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(court_number, blocked_date, start_time, end_time)
);

-- Bật Row Level Security
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_slots ENABLE ROW LEVEL SECURITY;

-- Tạo các policy RLS
CREATE POLICY "Anyone can view bookings" ON bookings
  FOR SELECT USING (true);

CREATE POLICY "Anyone can create bookings" ON bookings
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can delete their booking" ON bookings
  FOR DELETE USING (true);

CREATE POLICY "Anyone can view blocked slots" ON blocked_slots
  FOR SELECT USING (true);
```

### Bước 2: Cấu hình Environment Variables
Thêm các biến môi trường sau vào tệp `.env.local` hoặc cấu hình trong Vercel:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
NEXT_PUBLIC_ADMIN_PASSWORD=admin123
```

## 2. Cấu hình mật khẩu Admin

Để thay đổi mật khẩu trang quản lý, sửa biến `NEXT_PUBLIC_ADMIN_PASSWORD` trong:
- `.env.local` (local development)
- Vercel Settings → Environment Variables (production)

Mật khẩu mặc định: `admin123`

## 3. Cấu trúc ứng dụng

### Các trang chính:

- **`/`** - Trang đặt sân chính
  - Khách chọn ngày, sân, giờ
  - Nhập số điện thoại để xác nhận
  - Nhận mã hủy để hủy đặt sau

- **`/cancel`** - Hủy đặt sân
  - Nhập mã hủy
  - Xác nhận hủy

- **`/admin`** - Quản lý đặt sân (cần mật khẩu)
  - Xem toàn bộ đơn đặt theo ngày
  - Hủy đơn đặt
  - Xuất CSV

## 4. Các tính năng

### Trang chủ (/)
- ✅ Lịch chọn ngày
- ✅ Hiển thị 4 sân cầu lông
- ✅ Lưới slot 30 phút (6:00 - 22:30)
- ✅ Chọn nhiều slot liên tiếp
- ✅ Form nhập SĐT + tên
- ✅ Mã hủy tự động sinh
- ✅ Màu tím pastel đẹp mắt

### Trang Admin (/admin)
- ✅ Đăng nhập bằng mật khẩu
- ✅ Xem đơn đặt theo ngày
- ✅ Hủy đơn nhanh chóng
- ✅ Xuất dữ liệu CSV
- ✅ Giao diện quản lý chuyên nghiệp

### Trang Hủy (/cancel)
- ✅ Tìm đơn bằng mã hủy
- ✅ Xem chi tiết đơn đặt
- ✅ Hủy liên tục mà không cần admin

## 5. Dữ liệu lưu trữ

Tất cả dữ liệu được lưu trong Supabase PostgreSQL:

| Trường | Kiểu | Mô tả |
|--------|------|-------|
| id | UUID | ID duy nhất của đơn |
| phone_number | VARCHAR(20) | Số điện thoại khách |
| name | VARCHAR(100) | Tên khách (tùy chọn) |
| court_number | INT | Sân (1-4) |
| booking_date | DATE | Ngày đặt |
| start_time | TIME | Giờ bắt đầu |
| end_time | TIME | Giờ kết thúc |
| cancellation_code | VARCHAR(20) | Mã hủy duy nhất |
| status | VARCHAR(20) | Trạng thái (confirmed/cancelled) |
| created_at | TIMESTAMP | Thời gian tạo đơn |

## 6. Xuất dữ liệu Excel

Để lưu dữ liệu vào Excel theo tuần/tháng:

1. Truy cập `/admin`
2. Chọn ngày muốn xuất
3. Nhấn "Xuất CSV"
4. Mở file CSV bằng Excel
5. Lưu dưới định dạng `.xlsx` với tên: `bookings-week-xx.xlsx` hoặc `bookings-month-xx.xlsx`

## 7. Troubleshooting

### Không thể kết nối Supabase?
- Kiểm tra `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Đảm bảo RLS policies được tạo đúng

### Không thể tạo đơn?
- Kiểm tra bảng `bookings` đã được tạo chưa
- Đảm bảo các constraint UNIQUE hoạt động

### Mật khẩu admin không hoạt động?
- Kiểm tra giá trị `NEXT_PUBLIC_ADMIN_PASSWORD`
- Đảm bảo biến được cập nhật trong Vercel/local env

## 8. Deployment

### Triển khai lên Vercel:
1. Push code lên GitHub
2. Kết nối với Vercel
3. Thêm Environment Variables trong Vercel Settings
4. Deploy!

### Database Backup:
Supabase cung cấp backup tự động. Bạn có thể export dữ liệu thủ công từ dashboard.

---

**Hỗ trợ**: Nếu có vấn đề, kiểm tra console browser (F12) hoặc xem logs trong Vercel.
