import { createHttpFactory, HttpMethod, SpectatorHttp } from '@ngneat/spectator/jest';
import { ImagenesService } from './imagenes.service';
import { Global } from '../../../core/services/global';
import { ImageUploadResponse } from '../models/image.model';

describe('ImagenesService', () => {
  let spectator: SpectatorHttp<ImagenesService>;
  const createHttp = createHttpFactory(ImagenesService);
  const baseUrl = `${Global.url}/images`;

  beforeEach(() => {
    spectator = createHttp();
  });

  describe('uploadImageFile', () => {
    it('debería subir una imagen con modelo CNN y retornar predicción de melanoma', (done) => {
      const mockFile = new File(['dummy content'], 'melanoma-test.jpg', {
        type: 'image/jpeg'
      });

      const mockResponse: ImageUploadResponse = {
        transaction_id: 12345,
        s3_url: 'https://s3.amazonaws.com/bucket/melanoma-test.jpg',
        result: {
          class: 1,
          class_name: 'malignant',
          score: 0.95,
          confidence_percentage: 95.0
        }
      };

      spectator.service.uploadImageFile(mockFile, 'cnn').subscribe(response => {
        expect(response).toEqual(mockResponse);
        expect(response.transaction_id).toBe(12345);
        expect(response.result.class_name).toBe('malignant');
        expect(response.result.confidence_percentage).toBeGreaterThan(90);
        expect(response.s3_url).toContain('s3.amazonaws.com');
        done();
      });

      const req = spectator.expectOne(`${baseUrl}/upload`, HttpMethod.POST);

      const formData = req.request.body as FormData;
      expect(formData.get('file')).toEqual(mockFile);
      expect(formData.get('model_type')).toBe('cnn');

      req.flush(mockResponse);
    });

    it('debería subir una imagen con modelo Transformers y retornar predicción benigna', (done) => {
      const mockFile = new File(['benign skin'], 'benign-lesion.png', {
        type: 'image/png'
      });

      const mockResponse: ImageUploadResponse = {
        transaction_id: 67890,
        s3_url: 'https://s3.amazonaws.com/bucket/benign-lesion.png',
        result: {
          class: 0,
          class_name: 'benign',
          score: 0.88,
          confidence_percentage: 88.0
        }
      };

      spectator.service.uploadImageFile(mockFile, 'transformers').subscribe(response => {
        expect(response.transaction_id).toBe(67890);
        expect(response.result.class).toBe(0);
        expect(response.result.class_name).toBe('benign');
        expect(response.result.score).toBeCloseTo(0.88);
        expect(response.result.confidence_percentage).toBeLessThan(90);
        done();
      });

      const req = spectator.expectOne(`${baseUrl}/upload`, HttpMethod.POST);

      const formData = req.request.body as FormData;
      expect(formData.get('file')).toEqual(mockFile);
      expect(formData.get('model_type')).toBe('transformers');

      req.flush(mockResponse);
    });

    it('debería manejar error 400 cuando el formato de archivo es inválido', (done) => {
      const invalidFile = new File(['invalid content'], 'document.pdf', {
        type: 'application/pdf'
      });

      spectator.service.uploadImageFile(invalidFile).subscribe({
        next: () => {
          fail('debería haber fallado con error 400');
          done();
        },
        error: (error) => {
          expect(error.status).toBe(400);
          expect(error.error.message).toBe('Formato de archivo no válido. Solo se permiten imágenes JPG, PNG o JPEG');
          done();
        }
      });

      const req = spectator.expectOne(`${baseUrl}/upload`, HttpMethod.POST);
      req.flush(
        { message: 'Formato de archivo no válido. Solo se permiten imágenes JPG, PNG o JPEG' },
        { status: 400, statusText: 'Bad Request' }
      );
    });
  });
});
