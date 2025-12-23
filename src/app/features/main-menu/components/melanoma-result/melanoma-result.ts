import { Component, Input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-melanoma-result',
  standalone: true,
  imports: [MatCardModule, MatIconModule, CommonModule],
  templateUrl: './melanoma-result.html'
})
export class MelanomaResultComponent {
  @Input() result: 'benign' | 'melanoma' | null = null;
  @Input() confidencePercentage: number = 0;

  get resultText(): string {
    if (this.result === 'benign') {
      return 'Lesión Benigna';
    } else if (this.result === 'melanoma') {
      return 'Posible Melanoma Detectado';
    }
    return 'Sin resultado';
  }

  get resultColor(): string {
    if (this.result === 'benign') {
      return '!text-success-600';
    } else if (this.result === 'melanoma') {
      return '!text-warning-600';
    }
    return '!text-text-muted';
  }

  get iconName(): string {
    if (this.result === 'benign') {
      return 'check_circle';
    } else if (this.result === 'melanoma') {
      return 'warning';
    }
    return 'help_outline';
  }
}
