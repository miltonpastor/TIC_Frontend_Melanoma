import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-image-preview',
    standalone: true,
    imports: [CommonModule, MatButtonModule, MatIconModule],
    templateUrl: './image-preview.html'
})
export class ImagePreviewComponent {
    @Input() imagePreview: string | null = null;
    @Output() analyze = new EventEmitter<void>();
    @Output() cancelPreview = new EventEmitter<void>();

    onAnalyze() {
        this.analyze.emit();
    }

    onCancel() {
        this.cancelPreview.emit();
    }
}
