import { inject, Injectable, signal } from '@angular/core';
import { SupabaseService } from '../../services/supabase.service';
import { AuthError, AuthResponse, AuthTokenResponsePassword, OAuthResponse, Session, User } from '@supabase/supabase-js';
import { SupabaseRegisteredUser } from '../models/SupabaseRegisteredUser';
import { environment } from '../../../../environments/environment';
import { SignInSignUpCredentials } from '../models/SignInSignUpCredentials';
import {
    createClientErrorDiagnostics,
    createClientInitializationAuthError,
    createInvalidCredentialsDiagnostics,
    createMissingConfigAuthError,
    createMissingConfigDiagnostics,
    createSuccessDiagnostics,
    ReviewerAuthDiagnostics,
} from './auth-diagnostics';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private readonly supabaseService = inject(SupabaseService);
    private readonly supabaseClient = this.supabaseService.supabaseClient;
    public userObject = signal<User | null>(null);
    public registeredUser = signal<SupabaseRegisteredUser | null>(null);
    readonly reviewerAuthDiagnostics = signal<ReviewerAuthDiagnostics>(this.buildInitialDiagnostics());

    constructor() {
        this.supabaseClient?.auth.getSession().then(({ data }) => {
            this.userObject.set(data.session?.user ?? null);
        });

        this.supabaseClient?.auth.onAuthStateChange((_event, session) => {
            this.userObject.set(session?.user ?? null);
            if (session) {
                this.reviewerAuthDiagnostics.set(createSuccessDiagnostics());
            }
        });
    }

    async signInWithGoogleOAuth(): Promise<OAuthResponse> {
        const client = this.requireClient();

        return await client.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${environment.BASE_URL}/dashboard`,
            }
        });
    }

    async signIn(credentials: SignInSignUpCredentials): Promise<AuthTokenResponsePassword> {
        const client = this.requireClient();
        const response = await client.auth.signInWithPassword(credentials);

        if (response.error) {
            this.reviewerAuthDiagnostics.set(createInvalidCredentialsDiagnostics());
        } else {
            this.reviewerAuthDiagnostics.set(createSuccessDiagnostics());
        }

        return response;
    }

    async signUp(credentials: SignInSignUpCredentials): Promise<AuthResponse> {
        const client = this.requireClient();
        return await client.auth.signUp(credentials);
    }

    session(): Promise<{ data: { session: Session | null }, error: AuthError | null }> {
        if (!this.supabaseClient) {
            return Promise.resolve({
                data: { session: null },
                error: null,
            });
        }

        return this.supabaseClient.auth.getSession();
    }

    async signOut() {
        if (!this.supabaseClient) {
            return { error: null };
        }

        return await this.supabaseClient.auth.signOut();
    }

    private requireClient() {
        if (this.supabaseService.reviewerAuthReadiness === 'missing-config') {
            this.reviewerAuthDiagnostics.set(createMissingConfigDiagnostics());
            throw createMissingConfigAuthError();
        }

        if (!this.supabaseClient) {
            this.reviewerAuthDiagnostics.set(createClientErrorDiagnostics());
            throw createClientInitializationAuthError();
        }

        return this.supabaseClient;
    }

    private buildInitialDiagnostics(): ReviewerAuthDiagnostics {
        if (this.supabaseService.reviewerAuthReadiness === 'missing-config') {
            return createMissingConfigDiagnostics();
        }

        if (this.supabaseService.reviewerAuthReadiness === 'client-error') {
            return createClientErrorDiagnostics();
        }

        return {
            readiness: 'configured',
            outcome: 'idle',
            message: 'La autenticación de revisor está lista para intentar iniciar sesión.',
            recoverable: false,
        };
    }
}
