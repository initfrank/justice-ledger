import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthError } from '@supabase/supabase-js';
import { AuthService } from '../../data-access/auth.service';

@Component({
  selector: 'app-auth-sign-up',
  imports: [ReactiveFormsModule],
  templateUrl: 'auth-sign-up.component.html',
  styleUrl: './auth-sign-up.component.css'
})
export class AuthSignUpComponent {
  constructor(private router: Router, private authService: AuthService) {}

  private formBuilder = inject(FormBuilder);

  signUpForm = this.formBuilder.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  navigateToSignIn() {
    this.router.navigate(['/auth/sign-in']);
  }

  navigateToLanding() {
    this.router.navigate(['/']);
  }

  async onSignUp() {
    this.signUpForm.setErrors(null);

    if (this.signUpForm.invalid) {
      return;
    }

    try {
      const { error } = await this.authService.signUp({
        email: this.signUpForm.value.email ?? '',
        password: this.signUpForm.value.password ?? '',
      });

      if (error) {
        throw error;
      }

      await this.router.navigate(['/auth/sign-in']);
    } catch (error) {
      if (error instanceof AuthError) {
        this.signUpForm.setErrors({
          serverError: error.message
        });
        return;
      }

      this.signUpForm.setErrors({
        serverError: 'Ocurrió un error inesperado al crear el acceso del revisor.'
      });
    }
  }
}
