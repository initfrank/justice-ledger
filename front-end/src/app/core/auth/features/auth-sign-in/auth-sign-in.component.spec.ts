import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter, Router } from '@angular/router';
import { AuthError } from '@supabase/supabase-js';
import { AuthSignInComponent } from './auth-sign-in.component';
import { AuthService } from '../../data-access/auth.service';
import { ReviewerAuthDiagnostics } from '../../data-access/auth-diagnostics';

describe('AuthSignInComponent', () => {
  let fixture: ComponentFixture<AuthSignInComponent>;
  let component: AuthSignInComponent;
  let authService: jasmine.SpyObj<AuthService> & {
    reviewerAuthDiagnostics: ReturnType<typeof signal<ReviewerAuthDiagnostics>>;
  };
  let router: Router;

  const diagnosticsState = signal<ReviewerAuthDiagnostics>({
    readiness: 'missing-config',
    outcome: 'missing-config',
    message: 'La autenticación de revisor está deshabilitada en este entorno hasta configurar Supabase.',
    recoverable: true,
  });

  beforeEach(async () => {
    diagnosticsState.set({
      readiness: 'missing-config',
      outcome: 'missing-config',
      message: 'La autenticación de revisor está deshabilitada en este entorno hasta configurar Supabase.',
      recoverable: true,
    });

    authService = jasmine.createSpyObj<AuthService>('AuthService', ['signIn'], {
      reviewerAuthDiagnostics: diagnosticsState,
    }) as typeof authService;

    await TestBed.configureTestingModule({
      imports: [AuthSignInComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AuthSignInComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('renders the current reviewer auth diagnostics for missing config', () => {
    const diagnosticsText = fixture.nativeElement.querySelector('[data-testid="reviewer-auth-diagnostics"]')?.textContent ?? '';

    expect(diagnosticsText).toContain('La autenticación de revisor está deshabilitada en este entorno hasta configurar Supabase.');
    expect(diagnosticsText).toContain('Preparación: missing-config');
    expect(diagnosticsText).toContain('Resultado: missing-config');
  });

  it('shows an explicit invalid-credentials error without exposing secret values', async () => {
    diagnosticsState.set({
      readiness: 'configured',
      outcome: 'invalid-credentials',
      message: 'No pudimos iniciar sesión con esas credenciales. Revisa el correo y la contraseña del revisor.',
      recoverable: true,
    });

    authService.signIn.and.resolveTo({
      data: { session: null, user: null },
      error: new AuthError(diagnosticsState().message),
    } as never);

    component.signinForm.patchValue({
      email: 'reviewer@example.com',
      password: 'bad-password',
    });

    await component.onSignIn();
    fixture.detectChanges();

    const diagnosticsText = fixture.nativeElement.querySelector('[data-testid="reviewer-auth-diagnostics"]')?.textContent ?? '';
    const errorText = fixture.nativeElement.querySelector('[data-testid="reviewer-auth-error"]')?.textContent ?? '';

    expect(authService.signIn).toHaveBeenCalledWith({
      email: 'reviewer@example.com',
      password: 'bad-password',
    });
    expect(diagnosticsText).toContain('Resultado: invalid-credentials');
    expect(errorText).toContain('No pudimos iniciar sesión con esas credenciales');
    expect(errorText).not.toContain('bad-password');
  });

  it('navigates to /dashboard after a successful sign-in', async () => {
    diagnosticsState.set({
      readiness: 'configured',
      outcome: 'success',
      message: 'Sesión de revisor iniciada correctamente.',
      recoverable: false,
    });

    spyOn(router, 'navigateByUrl').and.resolveTo(true);
    authService.signIn.and.resolveTo({
      data: { session: { access_token: 'session-token' } },
      error: null,
    } as never);

    component.signinForm.patchValue({
      email: 'reviewer@example.com',
      password: 'reviewer-password',
    });

    await component.onSignIn();

    expect(router.navigateByUrl).toHaveBeenCalledWith('/dashboard');
  });

  it('submits reviewer credentials from the real form button click path', async () => {
    diagnosticsState.set({
      readiness: 'configured',
      outcome: 'success',
      message: 'Sesión de revisor iniciada correctamente.',
      recoverable: false,
    });

    spyOn(router, 'navigateByUrl').and.resolveTo(true);
    authService.signIn.and.resolveTo({
      data: { session: { access_token: 'session-token' } },
      error: null,
    } as never);

    component.signinForm.patchValue({
      email: 'reviewer@example.com',
      password: 'reviewer-password',
    });
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement).click();
    await fixture.whenStable();

    expect(authService.signIn).toHaveBeenCalledWith({
      email: 'reviewer@example.com',
      password: 'reviewer-password',
    });
    expect(router.navigateByUrl).toHaveBeenCalledWith('/dashboard');
  });
});
