import { Spectator, createComponentFactory, mockProvider, SpyObject } from '@ngneat/spectator/jest';
import { MatSnackBar } from '@angular/material/snack-bar';
import { of, throwError } from 'rxjs';
import { fakeAsync, tick } from '@angular/core/testing';

import { MainMenu } from './main-menu';
import { ImagenesService } from '../../services/imagenes.service';
import { MelanomaResultComponent } from '../../components/melanoma-result/melanoma-result';
import { UploadOptionsComponent } from '../../components/upload-options/upload-options';
import { ImageUploadZoneComponent } from '../../components/image-upload-zone/image-upload-zone';
import { ImagePreviewComponent } from '../../components/image-preview/image-preview';

describe('MainMenu', () => {
  let spectator: Spectator<MainMenu>;
  let component: MainMenu;
  let imagenesService: SpyObject<ImagenesService>;
  let snackBar: SpyObject<MatSnackBar>;

  const createComponent = createComponentFactory({
    component: MainMenu,
    shallow: true,
    imports: [],
    providers: [
      mockProvider(ImagenesService),
      mockProvider(MatSnackBar)
    ]
  });

  beforeEach(() => {
    spectator = createComponent();
    component = spectator.component;
    imagenesService = spectator.inject(ImagenesService);
    snackBar = spectator.inject(MatSnackBar);

    // Configurar mocks con respuesta por defecto válida
    const defaultResponse = {
      transaction_id: 1,
      s3_url: 'https://s3.amazonaws.com/bucket/default.jpg',
      result: {
        class: 0,
        class_name: 'benign',
        score: 0.5,
        confidence_percentage: 50
      }
    };

    imagenesService.uploadImageFile.andReturn(of(defaultResponse));

    // Crear spy en la instancia privada del componente
    jest.spyOn(component['snackBar'], 'open').mockReturnValue({} as any);
  });

  describe('Inicialización del componente', () => {
    it('debe crear el componente', () => {
      expect(component).toBeTruthy();
    });

    it('debe inicializar con valores por defecto', () => {
      expect(component.selectedOption).toBe('upload');
      expect(component.melanomaResult).toBeNull();
      expect(component.confidencePercentage).toBe(0);
      expect(component.uploadStatus).toBe('init');
      expect(component.selectedFile).toBeNull();
      expect(component.imagePreview).toBeNull();
      expect(component.modelType).toBeNull();
    });
  });

  describe('onOptionSelected', () => {
    it('debe actualizar selectedOption y resetear el upload', () => {
      component.selectedFile = new File([''], 'test.jpg');
      component.imagePreview = 'preview-data';

      component.onOptionSelected('camera');

      expect(component.selectedOption).toBe('camera');
      expect(component.selectedFile).toBeNull();
      expect(component.imagePreview).toBeNull();
    });
  });


  describe('previewImage', () => {
    it('debe cargar la previsualización de la imagen', (done) => {
      const file = new File(['dummy'], 'test.jpg', { type: 'image/jpeg' });
      const mockDataUrl = 'data:image/jpeg;base64,mockdata';

      const mockFileReader = {
        readAsDataURL: jest.fn(),
        onload: null as any,
        result: mockDataUrl
      };

      jest.spyOn(window, 'FileReader').mockImplementation(() => mockFileReader as any);

      component.previewImage(file);

      if (mockFileReader.onload) {
        mockFileReader.onload({ target: { result: mockDataUrl } } as any);
        expect(component.imagePreview).toBe(mockDataUrl);
        done();
      }
    });
  });

  describe('uploadImage', () => {
    beforeEach(() => {
      component.selectedFile = new File([''], 'test.jpg');
      component.modelType = 'cnn';
      component.modelSelectRef = { control: { markAsTouched: jest.fn() } } as any;
      jest.clearAllMocks();
    });

    it('debe mostrar error si no hay archivo seleccionado', async () => {
      component.selectedFile = null;

      await component.uploadImage();

      expect(component['snackBar'].open).toHaveBeenCalledWith(
        'Por favor selecciona una imagen',
        'Cerrar',
        { duration: 3000 }
      );
    });

    it('debe mostrar error si no hay modelo seleccionado', async () => {
      component.modelType = null;

      await component.uploadImage();

      expect(component.modelSelectRef.control.markAsTouched).toHaveBeenCalled();
      expect(component['snackBar'].open).toHaveBeenCalledWith(
        'Por favor seleccione el modelo de análisis',
        'Cerrar',
        { duration: 3000 }
      );
    });

    it('debe subir imagen exitosamente', async () => {
      const mockResponse = {
        transaction_id: 12345,
        s3_url: 'https://s3.amazonaws.com/bucket/image.jpg',
        result: {
          class: 0,
          class_name: 'benign',
          score: 0.955,
          confidence_percentage: 95.5
        }
      };

      imagenesService.uploadImageFile.andReturn(of(mockResponse));

      await component.uploadImage();

      expect(component.uploadStatus).toBe('success');
      expect(component.melanomaResult).toBe('benign');
      expect(component.confidencePercentage).toBe(95.5);
      expect(component['snackBar'].open).toHaveBeenCalledWith(
        'Imagen procesada exitosamente',
        'Cerrar',
        { duration: 3000 }
      );
    });

    it('debe manejar errores al subir imagen', async () => {
      const mockError = {
        error: {
          detail: 'Error de servidor'
        }
      };

      imagenesService.uploadImageFile.andReturn(throwError(() => mockError));

      await component.uploadImage();

      expect(component.uploadStatus).toBe('failed');
      expect(component['snackBar'].open).toHaveBeenCalledWith(
        'Error de servidor',
        'Cerrar',
        { duration: 5000 }
      );
    });

    it('debe establecer loading durante la subida', fakeAsync(() => {
      const mockResponse = {
        transaction_id: 12345,
        s3_url: 'https://s3.amazonaws.com/bucket/image.jpg',
        result: {
          class: 0,
          class_name: 'benign',
          score: 0.90,
          confidence_percentage: 90
        }
      };

      imagenesService.uploadImageFile.andReturn(of(mockResponse));

      const promise = component.uploadImage();

      expect(component.uploadStatus).toBe('loading');

      tick();

      promise.then(() => {
        expect(component.uploadStatus).toBe('success');
      });

      tick();
    }));
  });

  describe('processResult', () => {
    it('debe procesar resultado benigno correctamente', () => {
      const response = {
        transaction_id: 12345,
        s3_url: 'https://s3.amazonaws.com/bucket/image.jpg',
        result: {
          class: 0,
          class_name: 'benign',
          score: 0.873,
          confidence_percentage: 87.3
        }
      };

      component.processResult(response);

      expect(component.melanomaResult).toBe('benign');
      expect(component.confidencePercentage).toBe(87.3);
    });

    it('debe procesar resultado maligno correctamente', () => {
      const response = {
        transaction_id: 12346,
        s3_url: 'https://s3.amazonaws.com/bucket/image2.jpg',
        result: {
          class: 1,
          class_name: 'malignant',
          score: 0.921,
          confidence_percentage: 92.1
        }
      };

      component.processResult(response);

      expect(component.melanomaResult).toBe('melanoma');
      expect(component.confidencePercentage).toBe(92.1);
    });

    it('debe reconocer variaciones del nombre de clase', () => {
      const testCases = [
        { className: 'Benign', expected: 'benign' },
        { className: 'benigno', expected: 'benign' },
        { className: 'Malignant', expected: 'melanoma' },
        { className: 'maligno', expected: 'melanoma' },
        { className: 'melanoma', expected: 'melanoma' }
      ];

      testCases.forEach(({ className, expected }) => {
        component.processResult({
          transaction_id: 12347,
          s3_url: 'https://s3.amazonaws.com/bucket/image3.jpg',
          result: {
            class: 0,
            class_name: className,
            score: 0.80,
            confidence_percentage: 80
          }
        });

        expect(component.melanomaResult).toBe(expected);
      });
    });

    it('debe manejar respuesta sin class_name', () => {
      component.processResult({
        transaction_id: 12348,
        s3_url: 'https://s3.amazonaws.com/bucket/image4.jpg',
        result: {
          class: 0,
          class_name: '',
          score: 0.75,
          confidence_percentage: 75
        }
      });

      expect(component.melanomaResult).toBeNull();
      expect(component.confidencePercentage).toBe(75);
    });
  });

  describe('resetUpload', () => {
    it('debe resetear todos los valores al estado inicial', () => {
      component.selectedFile = new File([''], 'test.jpg');
      component.imagePreview = 'preview-data';
      component.uploadStatus = 'success';
      component.melanomaResult = 'benign';
      component.confidencePercentage = 95;

      component.resetUpload();

      expect(component.selectedFile).toBeNull();
      expect(component.imagePreview).toBeNull();
      expect(component.uploadStatus).toBe('init');
      expect(component.melanomaResult).toBeNull();
      expect(component.confidencePercentage).toBe(0);
    });
  });

  describe('isLoading getter', () => {
    it('debe retornar true cuando uploadStatus es loading', () => {
      component.uploadStatus = 'loading';
      expect(component.isLoading).toBe(true);
    });

    it('debe retornar false cuando uploadStatus no es loading', () => {
      component.uploadStatus = 'init';
      expect(component.isLoading).toBe(false);

      component.uploadStatus = 'success';
      expect(component.isLoading).toBe(false);

      component.uploadStatus = 'failed';
      expect(component.isLoading).toBe(false);
    });
  });

  describe('Integración de componentes hijos', () => {
    it('debe renderizar UploadOptionsComponent', () => {
      expect(spectator.query(UploadOptionsComponent)).toBeTruthy();
    });

    it('debe renderizar ImageUploadZoneComponent cuando no hay preview', () => {
      component.imagePreview = null;
      component.uploadStatus = 'init';
      spectator.detectChanges();

      expect(spectator.query(ImageUploadZoneComponent)).toBeTruthy();
    });

    it('debe renderizar ImagePreviewComponent cuando hay preview', () => {
      component.imagePreview = 'data:image/png;base64,test';
      component.uploadStatus = 'init';
      spectator.detectChanges();

      expect(spectator.query(ImagePreviewComponent)).toBeTruthy();
    });

    it('debe renderizar MelanomaResultComponent', () => {
      expect(spectator.query(MelanomaResultComponent)).toBeTruthy();
    });
  });

  describe('Flujo completo de análisis', () => {
    it('debe completar el flujo de análisis exitosamente', async () => {
      const file = new File(['dummy'], 'test.jpg', { type: 'image/jpeg' });
      const mockResponse = {
        transaction_id: 99999,
        s3_url: 'https://s3.amazonaws.com/bucket/final-test.jpg',
        result: {
          class: 1,
          class_name: 'melanoma',
          score: 0.887,
          confidence_percentage: 88.7
        }
      };

      imagenesService.uploadImageFile.andReturn(of(mockResponse));

      component.onOptionSelected('upload');
      component.onFileSelected(file);
      component.modelType = 'transformers';
      component.modelSelectRef = { control: { markAsTouched: jest.fn() } } as any;

      await component.uploadImage();

      expect(component.selectedFile).toBe(file);
      expect(component.uploadStatus).toBe('success');
      expect(component.melanomaResult).toBe('melanoma');
      expect(component.confidencePercentage).toBe(88.7);
    });
  });
});
