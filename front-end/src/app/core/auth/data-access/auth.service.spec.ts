import { TestBed } from '@angular/core/testing';
import { AuthError } from '@supabase/supabase-js';
import { AuthService } from './auth.service';
import { SupabaseService } from '../../services/supabase.service';

describe('AuthService diagnostics', () => {
  function configure(readiness: 'configured' | 'missing-config' | 'client-error', signInImpl?: () => Promise<unknown>) {
    const signInWithPassword = jasmine.createSpy('signInWithPassword');
    if (signInImpl) {
      signInWithPassword.and.callFake(signInImpl as never);
    }

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        {
          provide: SupabaseService,
          useValue: {
            reviewerAuthReadiness: readiness,
            supabaseClient: readiness === 'configured'
              ? {
                  auth: {
                    signInWithPassword,
                    signInWithOAuth: jasmine.createSpy('signInWithOAuth'),
                    signUp: jasmine.createSpy('signUp'),
                    getSession: jasmine.createSpy('getSession').and.resolveTo({ data: { session: null }, error: null }),
                    signOut: jasmine.createSpy('signOut').and.resolveTo({ error: null }),
                    onAuthStateChange: jasmine.createSpy('onAuthStateChange'),
                  },
                }
              : null,
          },
        },
      ],
    });

    return {
      service: TestBed.inject(AuthService),
      signInWithPassword,
    };
  }

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('starts in missing-config mode when Supabase reviewer auth is absent', () => {
    const { service } = configure('missing-config');

    expect(service.reviewerAuthDiagnostics()).toEqual({
      readiness: 'missing-config',
      outcome: 'missing-config',
      message: 'La autenticación de revisor está deshabilitada en este entorno hasta configurar Supabase.',
      recoverable: true,
    });
  });

  it('throws an explicit missing-config error before any sign-in attempt', async () => {
    const { service } = configure('missing-config');

    await expectAsync(
      service.signIn({ email: 'reviewer@example.com', password: 'reviewer-password' }),
    ).toBeRejectedWith(jasmine.any(AuthError));

    expect(service.reviewerAuthDiagnostics().outcome).toBe('missing-config');
    expect(service.reviewerAuthDiagnostics().message).toContain('deshabilitada');
  });

  it('maps Supabase credential rejection to invalid-credentials diagnostics', async () => {
    const rejectionMessage = 'Invalid login credentials';
    const { service, signInWithPassword } = configure('configured', async () => ({
      data: { session: null, user: null },
      error: new AuthError(rejectionMessage),
    }));

    const result = await service.signIn({ email: 'reviewer@example.com', password: 'bad-password' });

    expect(signInWithPassword).toHaveBeenCalledWith({ email: 'reviewer@example.com', password: 'bad-password' });
    expect(result.error?.message).toBe(rejectionMessage);
    expect(service.reviewerAuthDiagnostics()).toEqual({
      readiness: 'configured',
      outcome: 'invalid-credentials',
      message: 'No pudimos iniciar sesión con esas credenciales. Revisa el correo y la contraseña del revisor.',
      recoverable: true,
    });
  });
});
