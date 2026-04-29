import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase credentials');
}

export const supabase = createClient(supabaseUrl, supabaseKey);

// Initialize database tables
export async function initializeDatabase() {
  try {
    // Check if bookings table exists
    const { data, error } = await supabase
      .from('bookings')
      .select('count()', { count: 'exact', head: true })
      .limit(1);

    if (error && error.code === 'PGRST116') {
      // Table doesn't exist, create it
      console.log('Creating tables...');
      
      const { error: createError } = await supabase.rpc('create_tables_if_not_exists', {});
      
      if (createError) {
        console.error('RPC error (expected):', createError);
        // RPC might not exist, that's ok - we'll use SQL directly
      }
    }
  } catch (error) {
    console.error('Database initialization error:', error);
  }
}

export type Booking = {
  id: string;
  phone_number: string;
  name: string | null;
  court_number: number;
  booking_date: string;
  start_time: string;
  end_time: string;
  cancellation_code: string;
  status: string;
  created_at: string;
};

export type BlockedSlot = {
  id: string;
  court_number: number;
  blocked_date: string;
  start_time: string;
  end_time: string;
  reason: string | null;
  created_at: string;
};
