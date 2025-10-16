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
    selector: 'app-register',
    imports: [
        MatCardModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatIconModule,
        ReactiveFormsModule,
        RouterModule
    ],
    templateUrl: './register.html'
})
export class Register {
    public title: string = 'Crear cuenta';
    public status: RequestStatus = 'init';
    public statusMessage: string = '';
    public registerForm!: FormGroup;
    public passwordVisible: boolean = false;
    public confirmPasswordVisible: boolean = false;
    public registeredEmail: string = '';

    constructor(
        private readonly _authService: AuthService,
        private readonly _router: Router,
        private readonly _formBuilder: FormBuilder,
    ) {
        this.buildForm();
    }

    private buildForm() {
        this.registerForm = this._formBuilder.group({
            email: [
                '',
                [
                    Validators.required,
                    Validators.pattern(
                        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                    ),
                ],
            ],
            password: [
                '',
                [
                    Validators.required,
                    Validators.minLength(8),
                    Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)
                ]
            ],
            confirmPassword: ['', [Validators.required]],
        }, {
            validators: this.passwordMatchValidator
        });
    }

    passwordMatchValidator(form: FormGroup) {
        const password = form.get('password');
        const confirmPassword = form.get('confirmPassword');

        if (password && confirmPassword && password.value !== confirmPassword.value) {
            confirmPassword.setErrors({ passwordMismatch: true });
            return { passwordMismatch: true };
        }
        return null;
    }

    get email() {
        return this.registerForm.get('email');
    }

    get emailInvalid() {
        return this.email?.touched && this.email.invalid;
    }

    get password() {
        return this.registerForm.get('password');
    }

    get passwordInvalid() {
        return this.password?.touched && this.password.invalid;
    }

    get confirmPassword() {
        return this.registerForm.get('confirmPassword');
    }

    get confirmPasswordInvalid() {
        return this.confirmPassword?.touched && this.confirmPassword.invalid;
    }

    registerUser() {
        if (this.registerForm.valid) {
            this.status = 'loading';
            this._authService
                .register({
                    email: this.email?.value,
                    password: this.password?.value
                })
                .subscribe({
                    next: (response) => {
                        this.status = 'success';
                        this.registeredEmail = this.email?.value;
                        // Redirigir a la página de confirmación
                        this._router.navigate(['/auth/confirm-signup'], {
                            state: { email: this.registeredEmail }
                        });
                    },
                    error: (err) => {
                        this.status = 'failed';
                        console.error('Error en registro:', err);
                        if (err.error?.detail) {
                            this.statusMessage = err.error.detail;
                        } else {
                            this.statusMessage = 'Error al crear la cuenta. Por favor intenta de nuevo.';
                        }
                    },
                });
        } else {
            this.registerForm.markAllAsTouched();
        }
    }

    goToLogin() {
        this._router.navigate(['/auth/login']);
    }
}
