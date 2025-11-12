import { Component, EventEmitter, Input, Output, HostListener, ViewChild, ElementRef, NgZone, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-image-upload-zone',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule],
  templateUrl: './image-upload-zone.html'
})
export class ImageUploadZoneComponent implements OnDestroy {
  @Input() selectedOption: string = 'upload';
  @Output() fileSelected = new EventEmitter<File>();
  @ViewChild('videoElement') videoElement?: ElementRef<HTMLVideoElement>;
  @ViewChild('canvasElement') canvasElement?: ElementRef<HTMLCanvasElement>;

  stream: MediaStream | null = null;
  isCameraActive = false;

  constructor(private readonly ngZone: NgZone) { }

  ngOnDestroy() {
    this.stopCamera();
  }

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

  @HostListener('window:paste', ['$event'])
  onPaste(event: ClipboardEvent) {
    // Si la opción seleccionada es 'paste'
    if (this.selectedOption !== 'paste') return;

    const items = event.clipboardData?.items;
    if (!items) return;

    for (const item of items) {
      if (item.type.includes('image')) {
        const blob = item.getAsFile();
        if (blob) {
          this.fileSelected.emit(blob);
        }
        break;
      }
    }
  }

  async startCamera() {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });

      this.isCameraActive = true;

      // Esperar un ciclo de detección de cambios para que el <video> aparezca
      await new Promise(resolve => setTimeout(resolve, 0));

      if (this.videoElement?.nativeElement) {
        this.videoElement.nativeElement.srcObject = this.stream;
        await this.videoElement.nativeElement.play();
      }

    } catch (error) {
      console.error('Error al acceder a la cámara:', error);
      this.isCameraActive = false;
    }
  }

  capturePhoto() {
    if (!this.videoElement?.nativeElement || !this.canvasElement?.nativeElement) return;

    const video = this.videoElement.nativeElement;
    const canvas = this.canvasElement.nativeElement;
    const context = canvas.getContext('2d');
    if (!context) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob((blob) => {
      if (blob) {
        // Forzar la detección de cambios
        this.ngZone.run(() => {
          const file = new File([blob], 'camera-photo.jpg', { type: 'image/jpeg' });
          this.fileSelected.emit(file);
        });
      }
    }, 'image/jpeg');
  }

  stopCamera() {
    if (this.stream) {
      for (const track of this.stream.getTracks()) {
        track.stop();
      }
      this.stream = null;
      this.isCameraActive = false;
    }
  }
}
