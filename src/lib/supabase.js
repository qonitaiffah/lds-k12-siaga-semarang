import { createClient } from '@supabase/supabase-js'

// Kunci publishable aman untuk sisi klien: akses tulis dibatasi Row Level Security (hanya admin).
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://kxbzxwcemrfyicghzbar.supabase.co'
export const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_VpCvp0yGSumBL9AHaZY8ZQ_Z1PFroez'

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)
