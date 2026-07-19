import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || '';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function test() {
  console.log('Testing connection to counselling_plans...');
  try {
    const { data, error } = await supabase.from('counselling_plans').select('*').limit(1);
    console.log('counselling_plans response:', { data, error });
  } catch (err) {
    console.error('Error during test:', err);
  }
}

test();
