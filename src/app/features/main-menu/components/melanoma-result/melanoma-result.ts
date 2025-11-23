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
  @Input() result: 'benign' | 'malignant' | null = null;
  @Input() confidencePercentage: number = 0;

  get resultText(): string {
    if (this.result === 'benign') {
      return 'Melanoma Benigno';
    } else if (this.result === 'malignant') {
      return 'Melanoma Maligno';
    }
    return 'Sin resultado';
  }

  get resultColor(): string {
    if (this.result === 'benign') {
      return 'text-green-600';
    } else if (this.result === 'malignant') {
      return 'text-red-600';
    }
    return 'text-gray-500';
  }

  get iconName(): string {
    if (this.result === 'benign') {
      return 'check_circle';
    } else if (this.result === 'malignant') {
      return 'warning';
    }
    return 'help_outline';
  }
}
