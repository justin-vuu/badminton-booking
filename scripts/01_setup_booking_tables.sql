-- Create bookings table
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

-- Create index for faster queries
CREATE INDEX idx_bookings_date_court ON bookings(booking_date, court_number);
CREATE INDEX idx_bookings_phone ON bookings(phone_number);
CREATE INDEX idx_bookings_cancellation_code ON bookings(cancellation_code);

-- Create blocked_slots table for maintenance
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

-- Enable RLS
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_slots ENABLE ROW LEVEL SECURITY;

-- RLS Policies for bookings (anyone can insert/select/delete)
CREATE POLICY "Anyone can view bookings" ON bookings
  FOR SELECT USING (true);

CREATE POLICY "Anyone can create bookings" ON bookings
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can delete their booking" ON bookings
  FOR DELETE USING (true);

-- RLS Policies for blocked_slots (anyone can view)
CREATE POLICY "Anyone can view blocked slots" ON blocked_slots
  FOR SELECT USING (true);
