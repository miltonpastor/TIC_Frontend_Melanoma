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
      // this.status = 'loading';
      // this._authService
      //   .login(this.email?.value, this.password?.value)
      //   .subscribe({
      //     next: () => {
      //       this.status = 'success';
      //       this._router.navigate(['/main-menu']);
      //     },
      //     error: (err) => {
      //       this.status = 'failed';
      //       if (err.error.message === 'No user was found')
      //         this.statusMessage =
      //           'No se encontró una cuenta con el correo ingresado. ¡Regístrate ahora!';
      //       else if (err.error.message === 'Incorrect password')
      //         this.statusMessage =
      //           'Correo electrónico o contraseña incorrectos. Verifica tus datos e inténtalo de nuevo.';
      //       else if (err.error.message === 'User desactivated')
      //         this.statusMessage = 'Tu cuenta aún no ha sido activada';
      //     },
      //   });
      this._router.navigate(['/main-menu']);
    } else {
      this.accessForm.markAllAsTouched();
    }
  }

  register() {
    this._router.navigate(['/email-sending'], {
      state: {
        title: 'Crea tu cuenta',
        text: 'Introduce tu correo electrónico para comenzar a crear tu cuenta',
        type: 'create_account',
      },
    });
  }
}
