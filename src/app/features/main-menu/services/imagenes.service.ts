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

  //Subir una imagen como archivo multipart/form-data
  uploadImageFile(file: File, modelType: 'cnn' | 'transformers' = 'cnn'): Observable<ImageUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('model_type', modelType);
    return this._http.post<ImageUploadResponse>(`${this.url}/upload`, formData);
  }
}
