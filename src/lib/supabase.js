import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase settings. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.',
  )
}

// Only the public anon key is used here. Never put the service_role key in the frontend.
export const supabase = createClient(supabaseUrl, supabaseAnonKey)
