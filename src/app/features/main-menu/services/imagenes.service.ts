import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Global } from '../../../core/services/global';
import { ImageUploadBase64Request, ImageUploadResponse } from '../models/image.model';

@Injectable({
  providedIn: 'root'
})
export class ImagenesService {
  private readonly url = `${Global.url}/images`;

  constructor(private readonly _http: HttpClient) { }

  /**
   * Sube una imagen en formato base64
   */
  uploadImageBase64(data: ImageUploadBase64Request): Observable<ImageUploadResponse> {
    const headers = new HttpHeaders().set('Content-Type', 'application/json');
    return this._http.post<ImageUploadResponse>(`${this.url}/upload`, data, { headers });
  }

  /**
   * Sube una imagen como archivo multipart/form-data
   */
  uploadImageFile(file: File, modelType: 'cnn' | 'transformers' = 'cnn'): Observable<ImageUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    // Si el backend soporta model_type como query param, agregar:
    // return this._http.post<ImageUploadResponse>(`${this.url}/upload?model_type=${modelType}`, formData);
    return this._http.post<ImageUploadResponse>(`${this.url}/upload`, formData);
  }

  /**
   * Convierte un archivo a base64
   */
  fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = reader.result as string;
        // Remover el prefijo "data:image/...;base64,"
        const base64Content = base64String.split(',')[1];
        resolve(base64Content);
      };
      reader.onerror = () => reject(new Error('Error al leer el archivo'));
    });
  }
}
