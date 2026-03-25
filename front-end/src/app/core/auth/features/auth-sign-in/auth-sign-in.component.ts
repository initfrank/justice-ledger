import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthError } from '@supabase/supabase-js';
import { AuthService } from '../../data-access/auth.service';

@Component({
  selector: 'app-auth-sign-in',
  imports: [ReactiveFormsModule],
  templateUrl: 'auth-sign-in.component.html',
  styleUrl: './auth-sign-in.component.css'
})
export class AuthSignInComponent {
  constructor(private router: Router, private authService: AuthService) {}

  private formBuilder = inject(FormBuilder);
  readonly submitState = signal<'idle' | 'submitting'>('idle');
  readonly diagnostics = computed(() => this.authService.reviewerAuthDiagnostics());

  signinForm = this.formBuilder.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  navigateToSignUp() {
    this.router.navigate(['/auth/sign-up']);
  }

  navigateToLanding() {
    this.router.navigate(['/']);
  }

  async onSignIn() {
    this.signinForm.setErrors(null);

    if (this.signinForm.invalid || this.submitState() === 'submitting') {
      return;
    }

    this.submitState.set('submitting');

    try {
      const { error } = await this.authService.signIn({
        email: this.signinForm.value.email ?? '',
        password: this.signinForm.value.password ?? '',
      });

      if (error) {
        throw error;
      }

      await this.router.navigateByUrl('/dashboard');
    } catch (error) {
      this.captureAuthError(error);
    } finally {
      this.submitState.set('idle');
    }
  }

  private captureAuthError(error: unknown) {
    if (error instanceof AuthError) {
      this.signinForm.setErrors({
        serverError: error.message
      });
      return;
    }

    this.signinForm.setErrors({
      serverError: 'Ocurrió un error inesperado al iniciar sesión del revisor.'
    });
  }
}
