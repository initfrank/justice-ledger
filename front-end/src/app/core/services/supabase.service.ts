import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';
import { ReviewerAuthReadiness } from '../auth/data-access/auth-diagnostics';

@Injectable({
    providedIn: 'root'
})
export class SupabaseService {
    /** The Supabase client instance, only created when credentials are configured. */
    readonly supabaseClient: SupabaseClient | null;
    readonly reviewerAuthReadiness: ReviewerAuthReadiness;

    constructor() {
        const configuration = this.getConfigurationState();
        this.reviewerAuthReadiness = configuration.readiness;

        if (!configuration.configured) {
            this.supabaseClient = null;
            return;
        }

        try {
            // Reviewer routes rely on Supabase auth session restoration across page reloads.
            // Keep the standard browser persistence behavior so guards can recover the active session on refresh.
            this.supabaseClient = createClient(
                environment.SUPABASE.SUPABASE_URL,
                environment.SUPABASE.SUPABASE_KEY,
                {
                    auth: {
                        persistSession: true,
                        autoRefreshToken: true,
                        detectSessionInUrl: true,
                    },
                }
            );
        } catch {
            this.supabaseClient = null;
            this.reviewerAuthReadiness = 'client-error';
        }
    }

    private getConfigurationState(): { configured: boolean; readiness: ReviewerAuthReadiness } {
        const values = [environment.SUPABASE.SUPABASE_URL, environment.SUPABASE.SUPABASE_KEY];
        const hasMissingValue = values.some((value) => !value || value.trim().length === 0 || value.startsWith('YOUR-'));

        return hasMissingValue
            ? { configured: false, readiness: 'missing-config' }
            : { configured: true, readiness: 'configured' };
    }
}
