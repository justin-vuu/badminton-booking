'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Check, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

interface BookingDetails {
  id: string;
  phone_number: string;
  name: string | null;
  court_number: number;
  booking_date: string;
  start_time: string;
  end_time: string;
}

export function CancelBooking() {
  const [code, setCode] = useState('');
  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!code.trim()) {
      toast.error('Vui lòng nhập mã hủy');
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('id, phone_number, name, court_number, booking_date, start_time, end_time')
        .eq('cancellation_code', code.toUpperCase())
        .eq('status', 'confirmed')
        .single();

      if (error) {
        toast.error('Không tìm thấy đơn đặt với mã này');
        return;
      }

      setBooking(data);
    } catch (error) {
      console.error('Search error:', error);
      toast.error('Đã có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!booking) return;

    setDeleting(true);

    try {
      const { error } = await supabase
        .from('bookings')
        .delete()
        .eq('id', booking.id);

      if (error) {
        toast.error('Lỗi khi hủy đặt: ' + error.message);
        return;
      }

      setBooking(null);
      setCode('');
      toast.success('Đã hủy đơn đặt sân thành công');
    } catch (error) {
      console.error('Cancel error:', error);
      toast.error('Đã có lỗi xảy ra');
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground">Hủy đặt sân</h1>
          <p className="text-muted-foreground mt-2">Nhập mã hủy để hủy đơn đặt</p>
        </div>

        {!booking ? (
          <Card className="p-6">
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Mã hủy</label>
                <Input
                  type="text"
                  placeholder="Ví dụ: ABC123"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  maxLength={6}
                  autoFocus
                  className="font-mono"
                />
                <p className="text-xs text-muted-foreground">
                  Mã này được gửi khi bạn đặt sân
                </p>
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Đang tìm...' : 'Tìm kiếm'}
              </Button>
            </form>
          </Card>
        ) : (
          <Card className="p-6 space-y-6">
            {/* Success Message */}
            <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 flex gap-3">
              <div className="flex-shrink-0">
                <AlertCircle className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-primary">Đã tìm thấy đơn đặt</p>
              </div>
            </div>

            {/* Booking Details */}
            <div className="bg-secondary/50 rounded-lg p-4 space-y-3">
              <div>
                <p className="text-xs text-muted-foreground">Sân</p>
                <p className="text-lg font-semibold text-foreground">Sân {booking.court_number}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Ngày</p>
                <p className="text-foreground">
                  {new Date(booking.booking_date).toLocaleDateString('vi-VN', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Giờ</p>
                <p className="text-foreground font-medium">
                  {booking.start_time} - {booking.end_time}
                </p>
              </div>
              {booking.name && (
                <div>
                  <p className="text-xs text-muted-foreground">Tên</p>
                  <p className="text-foreground">{booking.name}</p>
                </div>
              )}
              <div>
                <p className="text-xs text-muted-foreground">Số điện thoại</p>
                <p className="text-foreground">{booking.phone_number}</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setBooking(null);
                  setCode('');
                }}
              >
                Quay lại
              </Button>
              <Button
                variant="destructive"
                className="flex-1"
                onClick={() => setConfirmDelete(true)}
              >
                Hủy đặt sân
              </Button>
            </div>
          </Card>
        )}
      </div>

      {/* Confirmation Dialog */}
      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận hủy đặt sân</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn hủy đơn đặt sân {booking?.court_number} vào lúc {booking?.start_time}?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogCancel>Không, giữ lại</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleCancel}
            disabled={deleting}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {deleting ? 'Đang hủy...' : 'Đồng ý hủy'}
          </AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
