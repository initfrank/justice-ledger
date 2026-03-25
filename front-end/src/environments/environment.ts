/**
 * Production Environment Configuration
 * 
 * To get your Supabase credentials:
 * 1. Go to https://supabase.com and sign in
 * 2. Select your project
 * 3. Go to Settings (gear icon) → API
 * 4. Copy your "Project URL" and "anon public" key
 * 
 * Replace the placeholder values below with your actual credentials.
 * 
 * Note: The anon/public key is safe to use in frontend applications.
 * Supabase uses Row Level Security (RLS) to protect your data.
 */
export const environment = {
    production: true,
    SUPABASE: {
        SUPABASE_URL: "https://caggarfggwuytfygaryl.supabase.co",
        SUPABASE_KEY: "sb_publishable_qo4OMPjmUIeo08M1PML6hA_tlWQNmqB",
    },
    BASE_URL: "http://localhost:4200"
}