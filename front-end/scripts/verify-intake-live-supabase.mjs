#!/usr/bin/env node

const requiredEnv = ['SUPABASE_URL', 'SUPABASE_ANON_KEY'];
const missing = requiredEnv.filter((key) => !process.env[key] || process.env[key].startsWith('YOUR-'));

if (missing.length) {
  console.error('[verify:intake-live-supabase] Missing required env vars:', missing.join(', '));
  console.error('[verify:intake-live-supabase] Live intake proof requires the real Supabase anonymous path.');
  console.error('[verify:intake-live-supabase] Authoritative write tables: public.intake_reports, public.intake_report_confidential_contacts, public.intake_report_evidence');
  process.exit(1);
}

console.log('[verify:intake-live-supabase] Live env detected.');
console.log('[verify:intake-live-supabase] This script verifies readiness for the real anonymous intake path and refuses silent demo fallback.');
console.log('[verify:intake-live-supabase] Required write tables: public.intake_reports, public.intake_report_confidential_contacts, public.intake_report_evidence');
console.log('[verify:intake-live-supabase] To complete slice proof, run the browser walkthrough and confirm:');
console.log('  1. Successful /intake submission only after real Supabase-backed writes complete.');
console.log('  2. Intentional live-path breakage surfaces an explicit blocking phase instead of local/demo success.');
