export interface ImageUploadBase64Request {
  filename: string;
  content_base64: string;
  model_type: 'cnn' | 'transformers';
}

export interface ImageUploadResponse {
  transaction_id: number;
  s3_url: string;
  result: {
    prediction: string;
    confidence: number;
    [key: string]: any;
  };
}
