import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';

@Component({
    selector: 'app-image-upload-zone',
    standalone: true,
    imports: [CommonModule, MatButtonModule],
    templateUrl: './image-upload-zone.html'
})
export class ImageUploadZoneComponent {
    @Input() selectedOption: string = 'upload';
    @Output() fileSelected = new EventEmitter<File>();

    onFileSelected(event: Event) {
        const input = event.target as HTMLInputElement;
        if (input.files?.[0]) {
            this.fileSelected.emit(input.files[0]);
        }
    }

    onFileDrop(event: DragEvent) {
        event.preventDefault();
        event.stopPropagation();

        if (event.dataTransfer?.files?.[0]) {
            this.fileSelected.emit(event.dataTransfer.files[0]);
        }
    }

    onDragOver(event: DragEvent) {
        event.preventDefault();
        event.stopPropagation();
    }
}
