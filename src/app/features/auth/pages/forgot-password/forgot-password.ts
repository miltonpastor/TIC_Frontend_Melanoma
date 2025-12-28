import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { RequestStatus } from '../../../../shared/types/request-status.type';
import { AuthService } from '../../../../core/services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-forgot-password',
  imports: [
    CommonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    ReactiveFormsModule,
    RouterModule
  ],
  templateUrl: './forgot-password.html'
  selector: 'app-forgot-password',
  imports: [
    CommonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    ReactiveFormsModule,
    RouterModule
  ],
  templateUrl: './forgot-password.html'
})
export class ForgotPassword {
  public title: string = 'Recuperar contraseña';
  public status: RequestStatus = 'init';
  public statusMessage: string = '';
  public forgotForm!: FormGroup;
  public title: string = 'Recuperar contraseña';
  public status: RequestStatus = 'init';
  public statusMessage: string = '';
  public forgotForm!: FormGroup;

  constructor(
    private readonly _authService: AuthService,
    private readonly _router: Router,
    private readonly _formBuilder: FormBuilder,
  ) {
    this.buildForm();
  }
  constructor(
    private readonly _authService: AuthService,
    private readonly _router: Router,
    private readonly _formBuilder: FormBuilder,
  ) {
    this.buildForm();
  }

  private buildForm() {
    this.forgotForm = this._formBuilder.group({
      email: [
        '',
        [
          Validators.required,
          Validators.pattern(
            /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
          ),
        ],
      ],
    });
  }
  private buildForm() {
    this.forgotForm = this._formBuilder.group({
      email: [
        '',
        [
          Validators.required,
          Validators.pattern(
            /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
          ),
        ],
      ],
    });
  }

  get email() {
    return this.forgotForm.get('email');
  }
  get email() {
    return this.forgotForm.get('email');
  }

  get emailInvalid() {
    return this.email?.touched && this.email.invalid;
  }
  get emailInvalid() {
    return this.email?.touched && this.email.invalid;
  }

  sendResetLink() {
    if (this.forgotForm.valid) {
      this.status = 'loading';
      this._authService
        .forgotPassword({ email: this.email?.value })
        .subscribe({
          next: (response) => {
            this.status = 'success';
            this.statusMessage = 'Se ha enviado un código de recuperación a tu correo electrónico.';
            // Redirigir a reset-password después de 2 segundos
            setTimeout(() => {
              this._router.navigate(['/auth/reset-password'], {
                state: { email: this.email?.value }
              });
            }, 2000);
          },
          error: (err) => {
            this.status = 'failed';
            this.statusMessage = 'Error al enviar el código de recuperación. Intenta de nuevo.';
          },
        });
    } else {
      this.forgotForm.markAllAsTouched();
    }
  }

  resendCode() {
    this.status = 'loading';
    this._authService
      .resendConfirmation({ email: this.email?.value })
      .subscribe({
        next: (response) => {
          this.status = 'success';
          this.statusMessage = response.message || 'Código reenviado exitosamente';
          // Resetear el estado después de 3 segundos
          setTimeout(() => {
            this.status = 'init';
            this.statusMessage = '';
          }, 3000);
        },
        error: (err) => {
          this.status = 'failed';
          this.statusMessage = 'Error al reenviar el código. Intenta de nuevo.';
        },
      });
  }

  goToLogin() {
    this._router.navigate(['/auth/login']);
  }
  goToLogin() {
    this._router.navigate(['/auth/login']);
  }
}
