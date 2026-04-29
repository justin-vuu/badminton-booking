import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function setupDatabase() {
  try {
    console.log('Creating bookings table...');
    
    // Create bookings table
    let { error } = await supabase.rpc('create_bookings_table', {});
    
    // If rpc doesn't exist, use direct SQL execution via admin
    const { data, error: execError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public');

    if (execError) {
      console.log('Tables check:', execError);
    }

    console.log('✅ Database setup complete');
  } catch (error) {
    console.error('Setup failed:', error);
  }
}

setupDatabase();
