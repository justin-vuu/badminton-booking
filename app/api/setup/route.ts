import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json(
        { error: 'Missing Supabase credentials' },
        { status: 500 }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Create bookings table
    const { error: bookingsError } = await supabase.rpc('exec', {
      statement: `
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
      `,
    });

    if (bookingsError && !bookingsError.message.includes('already exists')) {
      console.log('Note: RPC exec may not be available, will use SQL directly');
    }

    // Try to check if table exists
    const { data, error } = await supabase
      .from('bookings')
      .select('count()', { count: 'exact', head: true })
      .limit(1);

    if (error && error.code === 'PGRST116') {
      // Table doesn't exist - we need to create it via Dashboard
      return NextResponse.json(
        {
          status: 'warning',
          message: 'Tables need to be created manually via Supabase Dashboard',
          instructions: `Run this SQL in your Supabase dashboard:
          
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

CREATE INDEX idx_bookings_date_court ON bookings(booking_date, court_number);
CREATE INDEX idx_bookings_phone ON bookings(phone_number);
CREATE INDEX idx_bookings_cancellation_code ON bookings(cancellation_code);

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

ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_slots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view bookings" ON bookings FOR SELECT USING (true);
CREATE POLICY "Anyone can create bookings" ON bookings FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can delete their booking" ON bookings FOR DELETE USING (true);
CREATE POLICY "Anyone can view blocked slots" ON blocked_slots FOR SELECT USING (true);`,
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      {
        status: 'success',
        message: 'Database is ready',
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Setup error:', error);
    return NextResponse.json(
      { error: 'Setup failed', details: String(error) },
      { status: 500 }
    );
  }
}
