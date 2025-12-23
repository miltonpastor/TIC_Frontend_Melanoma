import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { ImageUploadZoneComponent } from './image-upload-zone';

describe('ImageUploadZoneComponent', () => {
  let spectator: Spectator<ImageUploadZoneComponent>;

  const createComponent = createComponentFactory({
    component: ImageUploadZoneComponent
  });

  beforeEach(() => {
    spectator = createComponent();
  });

  it('debe crear el componente', () => {
    expect(spectator.component).toBeTruthy();
  });

  // -------------------------
  // FILE INPUT
  // -------------------------
  it('debe emitir archivo al seleccionar un archivo', () => {
    const emitSpy = jest.spyOn(spectator.component.fileSelected, 'emit');
    const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });

    spectator.component.onFileSelected({
      target: { files: [file] }
    } as any);

    expect(emitSpy).toHaveBeenCalledWith(file);
  });

  // -------------------------
  // DRAG & DROP
  // -------------------------
  it('debe emitir archivo al hacer drop', () => {
    const emitSpy = jest.spyOn(spectator.component.fileSelected, 'emit');
    const file = new File(['test'], 'drop.jpg', { type: 'image/jpeg' });

    const event = {
      preventDefault: jest.fn(),
      stopPropagation: jest.fn(),
      dataTransfer: { files: [file] }
    } as any;

    spectator.component.onFileDrop(event);

    expect(emitSpy).toHaveBeenCalledWith(file);
  });

  it('onDragOver debe prevenir comportamiento por defecto', () => {
    const event = {
      preventDefault: jest.fn(),
      stopPropagation: jest.fn()
    } as any;

    spectator.component.onDragOver(event);

    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();
  });

  // -------------------------
  // PASTE
  // -------------------------
  it('NO debe emitir archivo en paste si selectedOption !== paste', () => {
    spectator.setInput('selectedOption', 'upload');
    const emitSpy = jest.spyOn(spectator.component.fileSelected, 'emit');

    spectator.component.onPaste({ clipboardData: null } as any);

    expect(emitSpy).not.toHaveBeenCalled();
  });

  it('debe emitir archivo en paste cuando hay imagen', () => {
    spectator.setInput('selectedOption', 'paste');
    const emitSpy = jest.spyOn(spectator.component.fileSelected, 'emit');

    const file = new File(['img'], 'paste.png', { type: 'image/png' });

    spectator.component.onPaste({
      clipboardData: {
        items: [
          {
            type: 'image/png',
            getAsFile: () => file
          }
        ]
      }
    } as any);

    expect(emitSpy).toHaveBeenCalledWith(file);
  });

  // -------------------------
  // CAMERA
  // -------------------------
  it('startCamera debe activar cámara y asignar stream', async () => {
    const mockStream = {
      getTracks: () => []
    } as any;

    // Definir mediaDevices
    Object.defineProperty(navigator, 'mediaDevices', {
      writable: true,
      value: {
        getUserMedia: jest.fn().mockResolvedValue(mockStream)
      }
    });

    spectator.component.videoElement = {
      nativeElement: {
        play: jest.fn(),
        srcObject: null
      }
    } as any;

    await spectator.component.startCamera();

    expect(navigator.mediaDevices.getUserMedia).toHaveBeenCalled();
    expect(spectator.component.isCameraActive).toBe(true);
    expect(spectator.component.stream).toBe(mockStream);
  });


  it('stopCamera debe detener tracks y resetear estado', () => {
    const stopSpy = jest.fn();

    spectator.component.stream = {
      getTracks: () => [{ stop: stopSpy }]
    } as any;

    spectator.component.stopCamera();

    expect(stopSpy).toHaveBeenCalled();
    expect(spectator.component.stream).toBeNull();
    expect(spectator.component.isCameraActive).toBe(false);
  });

  // -------------------------
  // CAPTURE PHOTO
  // -------------------------
  it('capturePhoto debe emitir archivo capturado', (done) => {
    const emitSpy = jest.spyOn(spectator.component.fileSelected, 'emit');

    spectator.component.videoElement = {
      nativeElement: {
        videoWidth: 100,
        videoHeight: 100
      }
    } as any;

    spectator.component.canvasElement = {
      nativeElement: {
        width: 0,
        height: 0,
        getContext: () => ({
          drawImage: jest.fn()
        }),
        toBlob: (cb: any) => {
          cb(new Blob(['img'], { type: 'image/jpeg' }));
        }
      }
    } as any;

    spectator.component.capturePhoto();

    setTimeout(() => {
      expect(emitSpy).toHaveBeenCalled();
      const file = emitSpy.mock.calls[0][0];
      expect(file).toBeInstanceOf(File);
      expect(file!.name).toBe('camera-photo.jpg');
      done();
    });
  });

  // -------------------------
  // LIFECYCLE
  // -------------------------
  it('ngOnDestroy debe detener la cámara', () => {
    const stopSpy = jest.fn();

    spectator.component.stream = {
      getTracks: () => [{ stop: stopSpy }]
    } as any;

    spectator.component.ngOnDestroy();

    expect(stopSpy).toHaveBeenCalled();
  });

  it('NO debe emitir archivo si no hay archivo seleccionado', () => {
    const emitSpy = jest.spyOn(spectator.component.fileSelected, 'emit');

    spectator.component.onFileSelected({
      target: { files: [] }
    } as any);

    expect(emitSpy).not.toHaveBeenCalled();
  });

  it('NO debe emitir archivo si drop no tiene archivos', () => {
    const emitSpy = jest.spyOn(spectator.component.fileSelected, 'emit');

    spectator.component.onFileDrop({
      preventDefault: jest.fn(),
      stopPropagation: jest.fn(),
      dataTransfer: { files: [] }
    } as any);

    expect(emitSpy).not.toHaveBeenCalled();
  });

  it('capturePhoto NO debe emitir si no hay contexto 2D', () => {
    const emitSpy = jest.spyOn(spectator.component.fileSelected, 'emit');

    spectator.component.videoElement = {
      nativeElement: { videoWidth: 100, videoHeight: 100 }
    } as any;

    spectator.component.canvasElement = {
      nativeElement: {
        getContext: () => null
      }
    } as any;

    spectator.component.capturePhoto();

    expect(emitSpy).not.toHaveBeenCalled();
  });

  it('capturePhoto NO debe hacer nada si falta video o canvas', () => {
    const emitSpy = jest.spyOn(spectator.component.fileSelected, 'emit');

    spectator.component.videoElement = undefined;
    spectator.component.canvasElement = undefined;

    spectator.component.capturePhoto();

    expect(emitSpy).not.toHaveBeenCalled();
  });

  it('NO debe emitir archivo si getAsFile devuelve null', () => {
    spectator.setInput('selectedOption', 'paste');
    const emitSpy = jest.spyOn(spectator.component.fileSelected, 'emit');

    spectator.component.onPaste({
      clipboardData: {
        items: [
          {
            type: 'image/png',
            getAsFile: () => null
          }
        ]
      }
    } as any);

    expect(emitSpy).not.toHaveBeenCalled();
  });
});
