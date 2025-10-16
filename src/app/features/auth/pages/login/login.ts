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
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { RequestStatus } from '../../../../shared/types/request-status.type';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    ReactiveFormsModule,
    RouterModule
  ],
  templateUrl: './login.html'
})
export class Login {
  public title: string = 'Iniciar sesión';
  public status: RequestStatus = 'init';
  public statusMessage: string = '';
  public accessForm!: FormGroup;
  public passwordVisible: boolean = false;

  constructor(
    private readonly _authService: AuthService,
    private readonly _router: Router,
    private readonly _formBuilder: FormBuilder,
  ) {
    this.buildForm();
  }

  private buildForm() {
    this.accessForm = this._formBuilder.group({
      email: [
        '',
        [
          Validators.required,
          Validators.pattern(
            /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
          ),
        ],
      ],
      password: ['', [Validators.required, Validators.pattern(/.{8,}/)]],
    });
  }

  get email() {
    return this.accessForm.get('email');
  }

  get emailInvalid() {
    return this.email?.touched && this.email.invalid;
  }

  get password() {
    return this.accessForm.get('password');
  }

  get passwordInvalid() {
    return this.password?.touched && this.password.invalid;
  }

  loginUser() {
    if (this.accessForm.valid) {
      this.status = 'loading';
      this._authService
        .login({
          email: this.email?.value,
          password: this.password?.value
        })
        .subscribe({
          next: () => {
            this.status = 'success';
            this._router.navigate(['/app/main-menu']);
          },
          error: (err) => {
            this.status = 'failed';
            console.error('Error en login:', err);
            if (err.error?.detail) {
              this.statusMessage = err.error.detail;
            } else {
              this.statusMessage = 'Error al iniciar sesión. Verifica tus credenciales.';
            }
          },
        });
    } else {
      this.accessForm.markAllAsTouched();
    }
  }

  register() {
    this._router.navigate(['/auth/register']);
  }
}
