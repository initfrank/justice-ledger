/**
 * Development Environment Configuration
 * 
 * To get your Supabase credentials:
 * 1. Go to https://supabase.com and sign in
 * 2. Select your project
 * 3. Go to Settings (gear icon) → API
 * 4. Copy your "Project URL" and "anon public" key
 * 
 * Replace the placeholder values below with your actual credentials.
 */
export const environment = {
    production: false,
    SUPABASE: {
        SUPABASE_URL: "https://caggarfggwuytfygaryl.supabase.co",
        SUPABASE_KEY: "sb_publishable_qo4OMPjmUIeo08M1PML6hA_tlWQNmqB",   // Your anon/public key (safe for frontend use),
    },
    BASE_URL: "http://localhost:4200",
};
