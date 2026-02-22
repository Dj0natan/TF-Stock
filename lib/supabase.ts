import { createClient } from '@supabase/supabase-js';

// Using the provided credentials directly to ensure it works in the preview environment
// while still allowing override via environment variables if present.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://atyxckvrczklcbwefyir.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_kFt72QHwlKH7dfKtdJu61A_td-LIQ6z';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
