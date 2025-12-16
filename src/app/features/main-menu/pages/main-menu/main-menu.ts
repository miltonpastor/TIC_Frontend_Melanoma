import { Component, inject, ViewChild } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { NgModel } from '@angular/forms';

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
    MatFormFieldModule,
    MatSelectModule,
    MatIconModule,
    FormsModule,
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
  melanomaResult: 'benign' | 'melanoma' | null = null;
  confidencePercentage: number = 0;
  uploadStatus: RequestStatus = 'init';
  selectedFile: File | null = null;
  imagePreview: string | null = null;
  modelType: 'cnn' | 'transformers' | null = null;
  @ViewChild('modelSelectRef') modelSelectRef!: NgModel;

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

  async uploadImage() {
    if (!this.selectedFile) {
      this.snackBar.open('Por favor selecciona una imagen', 'Cerrar', { duration: 3000 });
      return;
    }
    if (!this.modelType) {
      this.modelSelectRef.control.markAsTouched();
      this.snackBar.open('Por favor seleccione el modelo de análisis', 'Cerrar', { duration: 3000 });
      return;
    }

    this.uploadStatus = 'loading';
    this.melanomaResult = null;

    try {
      const response = await firstValueFrom(
        this.imagenesService.uploadImageFile(this.selectedFile, this.modelType)
      );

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

  processResult(response: any) {
    const className = response.result?.class_name?.toLowerCase();
    this.confidencePercentage = response.result?.confidence_percentage || 0;

    if (className) {
      if (className.includes('benign') || className.includes('benigno')) {
        this.melanomaResult = 'benign';
      } else if (className.includes('malignant') || className.includes('maligno') || className.includes('melanoma')) {
        this.melanomaResult = 'melanoma';
      }
    }
  }

  resetUpload() {
    this.selectedFile = null;
    this.imagePreview = null;
    this.uploadStatus = 'init';
    this.melanomaResult = null;
    this.confidencePercentage = 0;
  }

  get isLoading(): boolean {
    return this.uploadStatus === 'loading';
  }
}

