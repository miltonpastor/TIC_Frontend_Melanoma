import { Component, OnInit } from '@angular/core';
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
import { MyValidators } from '../../utils/validators';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-reset-password',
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
    templateUrl: './reset-password.html'
})
export class ResetPassword implements OnInit {
    public title: string = 'Restablecer contraseña';
    public status: RequestStatus = 'init';
    public statusMessage: string = '';
    public resetForm!: FormGroup;
    public passwordVisible: boolean = false;
    public confirmPasswordVisible: boolean = false;
    public email: string = '';

    constructor(
        private readonly _authService: AuthService,
        private readonly _router: Router,
        private readonly _formBuilder: FormBuilder,
    ) {
        this.buildForm();
    }

    ngOnInit() {
        // Obtener el email del estado de navegación
        const state = history.state;
        this.email = state?.['email'] || '';

        // Si no hay email, redirigir a forgot-password
        if (!this.email) {
            this._router.navigate(['/auth/forgot-password']);
        }
    }

    private buildForm() {
        this.resetForm = this._formBuilder.group(
            {
                code: ['', [Validators.required, Validators.minLength(6)]],
                password: [
                    '',
                    [
                        Validators.required,
                        Validators.pattern(
                            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/,
                        ),
                    ],
                ],
                confirmPassword: ['', [Validators.required]],
            },
            {
                validators: [MyValidators.passwordMatchValidator]
            }
        );
    }

    get code() {
        return this.resetForm.get('code');
    }

    get codeInvalid() {
        return this.code?.touched && this.code.invalid;
    }

    get password() {
        return this.resetForm.get('password');
    }

    get passwordInvalid() {
        return this.password?.touched && this.password.invalid;
    }

    get confirmPassword() {
        return this.resetForm.get('confirmPassword');
    }

    get confirmPasswordInvalid() {
        return this.confirmPassword?.touched && this.confirmPassword.invalid;
    }

    resetPassword() {
        if (this.resetForm.valid) {
            this.status = 'loading';
            this._authService
                .resetPassword({
                    email: this.email,
                    code: this.code?.value,
                    new_password: this.password?.value
                })
                .subscribe({
                    next: (response) => {
                        this.status = 'success';
                        this.statusMessage = 'Tu contraseña ha sido restablecida exitosamente.';
                        // Redirigir al login después de 2 segundos
                        setTimeout(() => {
                            this._router.navigate(['/auth/login']);
                        }, 2000);
                    },
                    error: (err) => {
                        this.status = 'failed';
                        console.error('Error al restablecer contraseña:', err);
                        if (err.error?.detail) {
                            this.statusMessage = err.error.detail;
                        } else {
                            this.statusMessage = 'Error al restablecer la contraseña. Verifica el código e intenta de nuevo.';
                        }
                    },
                });
        } else {
            this.resetForm.markAllAsTouched();
        }
    }

    goToLogin() {
        this._router.navigate(['/auth/login']);
    }
}
