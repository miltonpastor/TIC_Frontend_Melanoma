import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { UploadOptionsComponent } from './upload-options';

describe('UploadOptionsComponent', () => {
  let spectator: Spectator<UploadOptionsComponent>;

  const createComponent = createComponentFactory({
    component: UploadOptionsComponent
  });

  beforeEach(() => {
    spectator = createComponent();
  });

  it('debe crear el componente', () => {
    expect(spectator.component).toBeTruthy();
  });

  it('debe tener "upload" como opción seleccionada por defecto', () => {
    expect(spectator.component.selectedOption).toBe('upload');
  });

  it('debe emitir "upload" al hacer click en el botón subir imagen', () => {
    const emitSpy = jest.spyOn(spectator.component.optionSelected, 'emit');

    const uploadButton = spectator.queryAll('button')[0];
    spectator.click(uploadButton);

    expect(emitSpy).toHaveBeenCalledWith('upload');
  });

  it('debe emitir "paste" al hacer click en el botón pegar imagen', () => {
    const emitSpy = jest.spyOn(spectator.component.optionSelected, 'emit');

    const pasteButton = spectator.queryAll('button')[1];
    spectator.click(pasteButton);

    expect(emitSpy).toHaveBeenCalledWith('paste');
  });

  it('debe emitir "camera" al hacer click en el botón tomar foto', () => {
    const emitSpy = jest.spyOn(spectator.component.optionSelected, 'emit');

    const cameraButton = spectator.queryAll('button')[2];
    spectator.click(cameraButton);

    expect(emitSpy).toHaveBeenCalledWith('camera');
  });

  it('debe aplicar la clase activa al botón seleccionado (upload)', () => {
    spectator.setInput('selectedOption', 'upload');

    const uploadButton = spectator.queryAll('button')[0];
    expect(uploadButton.className).toContain('bg-primary-500');
    expect(uploadButton.className).toContain('text-white');
  });

  it('debe aplicar la clase activa al botón seleccionado (paste)', () => {
    spectator.setInput('selectedOption', 'paste');

    const pasteButton = spectator.queryAll('button')[1];
    expect(pasteButton.className).toContain('bg-primary-500');
    expect(pasteButton.className).toContain('text-white');
  });

  it('debe aplicar la clase activa al botón seleccionado (camera)', () => {
    spectator.setInput('selectedOption', 'camera');

    const cameraButton = spectator.queryAll('button')[2];
    expect(cameraButton.className).toContain('bg-primary-500');
    expect(cameraButton.className).toContain('text-white');
  });

  it('los otros botones no deben tener la clase activa', () => {
    spectator.setInput('selectedOption', 'paste');

    const [uploadButton, pasteButton, cameraButton] = spectator.queryAll('button');

    expect(uploadButton.className).not.toContain('bg-primary-500');
    expect(pasteButton.className).toContain('bg-primary-500');
    expect(cameraButton.className).not.toContain('bg-primary-500');
  });
});
