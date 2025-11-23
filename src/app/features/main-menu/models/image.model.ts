export interface ImageUploadBase64Request {
  filename: string;
  content_base64: string;
  model_type: 'cnn' | 'transformers';
}

export interface ImageUploadResponse {
  transaction_id: number;
  s3_url: string;
  result: {
    class: number;
    class_name: string;
    score: number;
    confidence_percentage: number;
  };
}
