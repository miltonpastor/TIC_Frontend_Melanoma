import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../../core/services/auth.service';

@Component({
    selector: 'app-user-menu',
    standalone: true,
    imports: [
        CommonModule,
        MatButtonModule,
        MatIconModule,
        MatMenuModule,
        MatDividerModule
    ],
    templateUrl: './user-menu.html'
})
export class UserMenuComponent implements OnInit {
    private readonly authService = inject(AuthService);

    userEmail: string | null = null;

    ngOnInit(): void {
        if (this.isAuthenticated) {
            this.loadUserInfo();
        }
    }

    get isAuthenticated(): boolean {
        return this.authService.isAuthenticated();
    }

    loadUserInfo(): void {
        this.authService.me().subscribe({
            next: (user) => {
                this.userEmail = user.email;
            },
            error: (err) => {
                console.error('Error al cargar información del usuario:', err);
            }
        });
    }

    logout(): void {
        this.authService.logout();
    }
}
