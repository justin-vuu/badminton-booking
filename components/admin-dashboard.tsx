'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Calendar, Trash2, Download, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import DayPicker from 'react-day-picker';
import 'react-day-picker/dist/style.css';
import { getDateString } from '@/lib/booking-utils';

interface Booking {
  id: string;
  phone_number: string;
  name: string | null;
  court_number: number;
  booking_date: string;
  start_time: string;
  end_time: string;
  cancellation_code: string;
  created_at: string;
}

interface AdminDashboardProps {
  onLogout: () => void;
}

export function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Fetch bookings for selected date
  useEffect(() => {
    const fetchBookings = async () => {
      setLoading(true);
      try {
        const dateStr = getDateString(selectedDate);
        const { data, error } = await supabase
          .from('bookings')
          .select('*')
          .eq('booking_date', dateStr)
          .order('start_time', { ascending: true });

        if (error) {
          console.error('Error fetching bookings:', error);
          return;
        }

        setBookings(data || []);
      } catch (error) {
        console.error('Fetch error:', error);
        toast.error('Không thể tải dữ liệu');
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [selectedDate]);

  const handleDelete = async (bookingId: string) => {
    setDeleting(true);
    try {
      const { error } = await supabase
        .from('bookings')
        .delete()
        .eq('id', bookingId);

      if (error) {
        toast.error('Lỗi khi hủy đặt: ' + error.message);
        return;
      }

      setBookings((prev) => prev.filter((b) => b.id !== bookingId));
      toast.success('Đã hủy đặt sân');
      setDeleteId(null);
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Đã có lỗi xảy ra');
    } finally {
      setDeleting(false);
    }
  };

  const groupByCourtAndTime = () => {
    const grouped: { [key: string]: Booking[] } = {};

    bookings.forEach((booking) => {
      const key = `${booking.court_number}-${booking.start_time}`;
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(booking);
    });

    return grouped;
  };

  const exportToCSV = () => {
    const csv = [
      ['Sân', 'Giờ', 'Số điện thoại', 'Tên', 'Mã hủy', 'Thời gian đặt'],
      ...bookings.map((b) => [
        `Sân ${b.court_number}`,
        `${b.start_time} - ${b.end_time}`,
        b.phone_number,
        b.name || '',
        b.cancellation_code,
        new Date(b.created_at).toLocaleString('vi-VN'),
      ]),
    ]
      .map((row) => row.map((cell) => `"${cell}"`).join(','))
      .join('\n');

    const element = document.createElement('a');
    element.setAttribute(
      'href',
      'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)
    );
    element.setAttribute(
      'download',
      `bookings-${getDateString(selectedDate)}.csv`
    );
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast.success('Đã tải xuống file CSV');
  };

  const grouped = groupByCourtAndTime();
  const sortedKeys = Object.keys(grouped).sort();

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Quản lý đặt sân</h1>
            <p className="text-muted-foreground mt-1">Quản lý tất cả các đơn đặt sân</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={onLogout}
            className="gap-2"
          >
            <LogOut className="w-4 h-4" />
            Đăng xuất
          </Button>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap gap-4 mb-8">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Calendar className="w-4 h-4" />
                {selectedDate.toLocaleDateString('vi-VN', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <DayPicker
                mode="single"
                selected={selectedDate}
                onSelect={(date) => date && setSelectedDate(date)}
                className="bg-card p-3"
              />
            </PopoverContent>
          </Popover>

          <Button onClick={exportToCSV} variant="outline" className="gap-2" disabled={bookings.length === 0}>
            <Download className="w-4 h-4" />
            Xuất CSV
          </Button>

          <div className="text-sm text-muted-foreground flex items-center">
            Tổng: <span className="font-semibold ml-1">{bookings.length}</span> đơn
          </div>
        </div>

        {/* Bookings List */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Đang tải...</p>
          </div>
        ) : bookings.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Không có đơn đặt sân nào trong ngày này</p>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedKeys.map((key) => {
              const [court, time] = key.split('-');
              const booking = grouped[key][0];

              return (
                <div key={key} className="bg-white rounded-lg border border-border p-4">
                  <div className="flex justify-between items-start gap-4 flex-wrap">
                    <div className="flex-1 min-w-[200px]">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-semibold text-sm">
                          {court}
                        </span>
                        <span className="font-semibold text-foreground">{time} - {booking.end_time}</span>
                      </div>
                      <div className="space-y-1 text-sm text-foreground">
                        <p><span className="font-medium">SĐT:</span> {booking.phone_number}</p>
                        {booking.name && <p><span className="font-medium">Tên:</span> {booking.name}</p>}
                        <p className="text-xs text-muted-foreground">
                          Mã: <code className="font-mono bg-muted px-1 rounded">{booking.cancellation_code}</code>
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setDeleteId(booking.id)}
                      className="gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      Hủy
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteId !== null} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận hủy đặt sân</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn hủy đơn đặt này? Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogCancel>Hủy bỏ</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => deleteId && handleDelete(deleteId)}
            disabled={deleting}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {deleting ? 'Đang xử lý...' : 'Xác nhận hủy'}
          </AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
