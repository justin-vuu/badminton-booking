'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { BookingForm } from './booking-form';
import { generateTimeSlots, getDateString, isPastDate } from '@/lib/booking-utils';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/dist/style.css';

const COURTS = [1, 2, 3, 4];
const TIME_SLOTS = generateTimeSlots();

interface Booking {
  court_number: number;
  booking_date: string;
  start_time: string;
  end_time: string;
}

export function BookingPage() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSlots, setSelectedSlots] = useState<{ court: number; slot: number }[]>([]);
  
  const [formOpen, setFormOpen] = useState(false);
  const [currentBooking, setCurrentBooking] = useState<{
    court: number;
    startTime: string;
    duration: number;
  } | null>(null);

  // Fetch bookings for selected date
  useEffect(() => {
    const fetchBookings = async () => {
      setLoading(true);
      try {
        const dateStr = getDateString(selectedDate);
        const { data, error } = await supabase
          .from('bookings')
          .select('court_number, booking_date, start_time, end_time')
          .eq('booking_date', dateStr)
          .eq('status', 'confirmed');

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

  const isSlotBooked = (court: number, time: string): boolean => {
    return bookings.some(
      (b) =>
        b.court_number === court &&
        b.booking_date === getDateString(selectedDate) &&
        TIME_SLOTS.indexOf(time) >= TIME_SLOTS.indexOf(b.start_time) &&
        TIME_SLOTS.indexOf(time) < TIME_SLOTS.indexOf(b.end_time)
    );
  };

  const getSlotColor = (court: number, time: string, slotIndex: number) => {
    const isSelected = selectedSlots.some((s) => s.court === court && s.slot === slotIndex);
    const isBooked = isSlotBooked(court, time);

    if (isBooked) return 'bg-red-200 text-red-900 border-red-300';
    if (isSelected) return 'bg-primary text-primary-foreground border-primary';
    return 'bg-secondary hover:bg-secondary/80 border-secondary cursor-pointer';
  };

  const toggleSlot = (court: number, slotIndex: number) => {
    const time = TIME_SLOTS[slotIndex];
    
    if (isSlotBooked(court, time)) {
      toast.error('Slot này đã được đặt');
      return;
    }

    setSelectedSlots((prev) => {
      const exists = prev.find((s) => s.court === court && s.slot === slotIndex);
      if (exists) {
        return prev.filter((s) => !(s.court === court && s.slot === slotIndex));
      }
      
      // Only allow consecutive slots
      const lastSlot = prev.filter((s) => s.court === court).pop();
      if (lastSlot && Math.abs(lastSlot.slot - slotIndex) > 1) {
        toast.error('Chỉ được chọn các slot liên tiếp');
        return prev;
      }

      return [...prev, { court, slot: slotIndex }];
    });
  };

  const handleBookClick = (court: number) => {
    const courtSlots = selectedSlots.filter((s) => s.court === court).sort((a, b) => a.slot - b.slot);
    
    if (courtSlots.length === 0) {
      toast.error('Vui lòng chọn slot');
      return;
    }

    const startSlot = courtSlots[0];
    const duration = courtSlots.length;

    setCurrentBooking({
      court,
      startTime: TIME_SLOTS[startSlot.slot],
      duration,
    });
    setFormOpen(true);
  };

  const handleFormClose = () => {
    setFormOpen(false);
    setCurrentBooking(null);
    setSelectedSlots([]);
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">⚽ Đặt Sân Cầu Lông</h1>
          <p className="text-muted-foreground">Chọn ngày, sân và giờ phù hợp</p>
        </div>

        {/* Date Picker */}
        <div className="flex justify-center mb-8">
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
            <PopoverContent className="w-auto p-0" align="center">
              <DayPicker
                mode="single"
                selected={selectedDate}
                onSelect={(date) => date && setSelectedDate(date)}
                disabled={(date) => isPastDate(date)}
                className="bg-card p-3"
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* Main Booking Grid */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Đang tải...</p>
          </div>
        ) : (
          <div className="space-y-6">
            {COURTS.map((court) => (
              <div key={court} className="bg-white rounded-lg shadow-sm border border-border p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold text-foreground">Sân {court}</h2>
                  <Button
                    onClick={() => handleBookClick(court)}
                    disabled={!selectedSlots.some((s) => s.court === court)}
                    className="gap-2"
                  >
                    Đặt ngay
                  </Button>
                </div>

                {/* Time Slots Grid */}
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
                  {TIME_SLOTS.map((time, index) => (
                    <button
                      key={time}
                      onClick={() => toggleSlot(court, index)}
                      disabled={isSlotBooked(court, time)}
                      className={`p-2 rounded-lg border transition-all text-xs font-medium ${getSlotColor(
                        court,
                        time,
                        index
                      )}`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Legend */}
        <div className="mt-8 p-4 bg-secondary/30 rounded-lg border border-border">
          <p className="text-sm font-semibold text-foreground mb-3">Hướng dẫn:</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-secondary border border-secondary"></div>
              <span>Slot trống</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-primary border border-primary"></div>
              <span>Đã chọn</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-red-200 border border-red-300"></div>
              <span>Đã được đặt</span>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Form Modal */}
      {currentBooking && (
        <BookingForm
          isOpen={formOpen}
          onClose={handleFormClose}
          court={currentBooking.court}
          date={getDateString(selectedDate)}
          startTime={currentBooking.startTime}
          duration={currentBooking.duration}
        />
      )}
    </div>
  );
}
