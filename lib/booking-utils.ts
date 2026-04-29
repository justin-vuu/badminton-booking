// Generate time slots for a day (00:00 - 23:30 in 30-min intervals)
export function generateTimeSlots(): string[] {
  const slots: string[] = [];
  let hour = 0;
  let minute = 0;

  while (hour < 23 || (hour === 23 && minute === 0)) {
    const timeStr = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
    slots.push(timeStr);
    
    minute += 30;
    if (minute === 60) {
      minute = 0;
      hour += 1;
    }
  }

  return slots;
}

// Convert time string to minutes for comparison
export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

// Get next 30 min slot
export function getNextSlot(currentTime: string): string {
  const [hours, minutes] = currentTime.split(':').map(Number);
  let newMinutes = minutes + 30;
  let newHours = hours;

  if (newMinutes === 60) {
    newMinutes = 0;
    newHours += 1;
  }

  return `${newHours.toString().padStart(2, '0')}:${newMinutes.toString().padStart(2, '0')}`;
}

// Generate random cancellation code
export function generateCancellationCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

// Format date for display
export function formatDate(date: Date): string {
  return date.toLocaleDateString('vi-VN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

// Check if date is in the past
export function isPastDate(date: Date): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date < today;
}

// Get ISO date string (YYYY-MM-DD)
export function getDateString(date: Date): string {
  return date.toISOString().split('T')[0];
}
