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
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-confirm-signup',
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
    templateUrl: './confirm-signup.html'
})
export class ConfirmSignup implements OnInit {
    public title: string = 'Confirmar registro';
    public status: RequestStatus = 'init';
    public statusMessage: string = '';
    public confirmForm!: FormGroup;
    public email: string = '';

    constructor(
        private readonly _authService: AuthService,
        private readonly _router: Router,
        private readonly _formBuilder: FormBuilder,
    ) {
        this.buildForm();
        // Obtener el email del state de la navegación
        const navigation = this._router.getCurrentNavigation();
        if (navigation?.extras?.state) {
            this.email = navigation.extras.state['email'];
        }
    }

    ngOnInit(): void {
        // Si no hay email, redirigir al registro
        if (!this.email) {
            this._router.navigate(['/auth/register']);
        }
    }

    private buildForm() {
        this.confirmForm = this._formBuilder.group({
            code: ['', [Validators.required, Validators.minLength(6)]],
        });
    }

    get code() {
        return this.confirmForm.get('code');
    }

    get codeInvalid() {
        return this.code?.touched && this.code.invalid;
    }

    confirmSignup() {
        if (this.confirmForm.valid) {
            this.status = 'loading';
            this._authService
                .confirmSignup({
                    email: this.email,
                    code: this.code?.value
                })
                .subscribe({
                    next: (response) => {
                        this.status = 'success';
                        this.statusMessage = response.message || 'Cuenta confirmada exitosamente';
                        // Redirigir al login después de 2 segundos
                        setTimeout(() => {
                            this._router.navigate(['/auth/login']);
                        }, 2000);
                    },
                    error: (err) => {
                        this.status = 'failed';
                        console.error('Error en confirmación:', err);
                        if (err.error?.detail) {
                            this.statusMessage = err.error.detail;
                        } else {
                            this.statusMessage = 'Código inválido. Por favor verifica e intenta de nuevo.';
                        }
                    },
                });
        } else {
            this.confirmForm.markAllAsTouched();
        }
    }

    resendCode() {
        this.status = 'loading';
        this._authService
            .resendConfirmation({ email: this.email })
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
                    console.error('Error al reenviar código:', err);
                    if (err.error?.detail) {
                        this.statusMessage = err.error.detail;
                    } else {
                        this.statusMessage = 'Error al reenviar el código. Intenta de nuevo.';
                    }
                },
            });
    }

    goToLogin() {
        this._router.navigate(['/auth/login']);
    }
}
