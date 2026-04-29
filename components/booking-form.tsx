'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/lib/supabase';
import { generateCancellationCode } from '@/lib/booking-utils';
import { Copy, Check } from 'lucide-react';
import { toast } from 'sonner';

interface BookingFormProps {
  isOpen: boolean;
  onClose: () => void;
  court: number;
  date: string;
  startTime: string;
  duration: number;
}

export function BookingForm({ isOpen, onClose, court, date, startTime, duration }: BookingFormProps) {
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [bookingResult, setBookingResult] = useState<{ code: string; id: string } | null>(null);
  const [copied, setCopied] = useState(false);

  // Calculate end time
  const getEndTime = () => {
    const [hours, minutes] = startTime.split(':').map(Number);
    const totalMinutes = hours * 60 + minutes + duration * 30;
    const endHours = Math.floor(totalMinutes / 60);
    const endMinutes = totalMinutes % 60;
    return `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!phone.trim()) {
      toast.error('Vui lòng nhập số điện thoại');
      return;
    }

    setLoading(true);

    try {
      const cancellationCode = generateCancellationCode();
      const endTime = getEndTime();

      const { data, error } = await supabase
        .from('bookings')
        .insert({
          phone_number: phone.trim(),
          name: name.trim() || null,
          court_number: court,
          booking_date: date,
          start_time: startTime,
          end_time: endTime,
          cancellation_code: cancellationCode,
          status: 'confirmed',
        })
        .select('id, cancellation_code')
        .single();

      if (error) {
        if (error.code === '23505') {
          toast.error('Slot này đã được đặt rồi, vui lòng chọn slot khác');
        } else {
          toast.error('Lỗi khi đặt sân: ' + error.message);
        }
        return;
      }

      setBookingResult({
        code: data.cancellation_code,
        id: data.id,
      });
      setPhone('');
      setName('');
      toast.success('Đặt sân thành công!');
    } catch (error) {
      console.error('Booking error:', error);
      toast.error('Đã có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(bookingResult?.code || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Đã sao chép mã hủy');
  };

  const endTime = getEndTime();

  if (bookingResult) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Đặt sân thành công!</DialogTitle>
            <DialogDescription>Chi tiết đặt sân của bạn</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-secondary/50 rounded-lg p-4 space-y-2">
              <p className="text-sm"><span className="font-semibold">Sân:</span> Sân {court}</p>
              <p className="text-sm"><span className="font-semibold">Ngày:</span> {new Date(date).toLocaleDateString('vi-VN')}</p>
              <p className="text-sm"><span className="font-semibold">Giờ:</span> {startTime} - {endTime}</p>
              <p className="text-sm"><span className="font-semibold">SĐT:</span> {phone}</p>
              {name && <p className="text-sm"><span className="font-semibold">Tên:</span> {name}</p>}
            </div>
            <div className="bg-primary/10 border border-primary/20 rounded-lg p-4">
              <p className="text-xs text-muted-foreground mb-2">MÃ HỦY ĐẶT (Lưu lại để hủy sau)</p>
              <div className="flex gap-2 items-center">
                <code className="font-mono font-bold text-lg flex-1 text-primary">{bookingResult.code}</code>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={copyCode}
                  className="flex gap-2"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
            </div>
            <Button onClick={() => {
              setBookingResult(null);
              onClose();
            }} className="w-full">
              Hoàn tất
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen && !bookingResult} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Đặt sân cầu lông</DialogTitle>
          <DialogDescription>
            Sân {court} - {new Date(date).toLocaleDateString('vi-VN')} - {startTime} - {endTime}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleBooking} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Số điện thoại *</label>
            <Input
              type="tel"
              placeholder="0901234567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Tên (Tùy chọn)</label>
            <Input
              type="text"
              placeholder="Nhập tên của bạn"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Đang xử lý...' : 'Xác nhận đặt sân'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
