import { Component, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CommonModule } from '@angular/common';
import { firstValueFrom } from 'rxjs';

// Components
import { MelanomaResultComponent } from '../../components/melanoma-result/melanoma-result';
import { UploadOptionsComponent } from '../../components/upload-options/upload-options';
import { ImageUploadZoneComponent } from '../../components/image-upload-zone/image-upload-zone';
import { ImagePreviewComponent } from '../../components/image-preview/image-preview';

// Services & Models
import { ImagenesService } from '../../services/imagenes.service';
import { RequestStatus } from '../../../../shared/types/request-status.type';

@Component({
  selector: 'app-main-menu',
  imports: [
    CommonModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MelanomaResultComponent,
    UploadOptionsComponent,
    ImageUploadZoneComponent,
    ImagePreviewComponent
  ],
  templateUrl: './main-menu.html'
})
export class MainMenu {
  private readonly imagenesService = inject(ImagenesService);
  private readonly snackBar = inject(MatSnackBar);

  selectedOption: string = 'upload';
  melanomaResult: 'benign' | 'malignant' | null = null;
  uploadStatus: RequestStatus = 'init';
  selectedFile: File | null = null;
  imagePreview: string | null = null;
  modelType: 'cnn' | 'transformers' = 'cnn';

  onOptionSelected(option: string) {
    this.selectedOption = option;
    this.resetUpload();
  }

  onFileSelected(file: File) {
    this.selectedFile = file;
    this.previewImage(file);
  }

  previewImage(file: File) {
    const reader = new FileReader();
    reader.onload = (e) => {
      this.imagePreview = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }

  // TODO: refactorizar logica
  async uploadImage() {
    if (!this.selectedFile) {
      this.snackBar.open('Por favor selecciona una imagen', 'Cerrar', { duration: 3000 });
      return;
    }

    this.uploadStatus = 'loading';
    this.melanomaResult = null;

    try {
      const base64Content = await this.imagenesService.fileToBase64(this.selectedFile);

      const response = await firstValueFrom(this.imagenesService.uploadImageBase64({
        filename: this.selectedFile.name,
        content_base64: base64Content,
        model_type: this.modelType
      }));

      if (response) {
        this.uploadStatus = 'success';
        this.processResult(response);
        this.snackBar.open('Imagen procesada exitosamente', 'Cerrar', { duration: 3000 });
      }
    } catch (error: any) {
      this.uploadStatus = 'failed';
      console.error('Error al subir imagen:', error);
      this.snackBar.open(
        error?.error?.detail || 'Error al procesar la imagen',
        'Cerrar',
        { duration: 5000 }
      );
    }
  }

  // TODO: refactorizar logica
  processResult(response: any) {
    const prediction = response.result?.prediction?.toLowerCase();

    if (prediction) {
      if (prediction.includes('benign') || prediction.includes('benigno')) {
        this.melanomaResult = 'benign';
      } else if (prediction.includes('malignant') || prediction.includes('maligno')) {
        this.melanomaResult = 'malignant';
      }
    }
  }

  resetUpload() {
    this.selectedFile = null;
    this.imagePreview = null;
    this.uploadStatus = 'init';
    this.melanomaResult = null;
  }

  get isLoading(): boolean {
    return this.uploadStatus === 'loading';
  }
}

