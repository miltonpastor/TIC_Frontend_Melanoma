import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { ImagePreviewComponent } from './image-preview';

describe('ImagePreviewComponent', () => {
  let spectator: Spectator<ImagePreviewComponent>;

  const createComponent = createComponentFactory({
    component: ImagePreviewComponent
  });

  beforeEach(() => {
    spectator = createComponent();
  });

  it('debe crear el componente', () => {
    expect(spectator.component).toBeTruthy();
  });

  // -------------------------
  // OUTPUTS
  // -------------------------
  it('debe emitir el evento analyze al hacer click en "Analizar Imagen"', () => {
    const analyzeSpy = jest.spyOn(spectator.component.analyze, 'emit');

    const analyzeButton = spectator.queryAll('button')[0];
    spectator.click(analyzeButton);

    expect(analyzeSpy).toHaveBeenCalled();
  });

  it('debe emitir el evento cancelPreview al hacer click en "Cancelar"', () => {
    const cancelSpy = jest.spyOn(spectator.component.cancelPreview, 'emit');

    const cancelButton = spectator.queryAll('button')[1];
    spectator.click(cancelButton);

    expect(cancelSpy).toHaveBeenCalled();
  });

  // -------------------------
  // TEMPLATE
  // -------------------------
  it('debe renderizar la imagen cuando imagePreview tiene valor', () => {
    const imageUrl = 'data:image/png;base64,TEST_IMAGE';
    spectator.setInput('imagePreview', imageUrl);

    const img = spectator.query('img') as HTMLImageElement;

    expect(img).toBeTruthy();
    expect(img.src).toContain(imageUrl);
  });

  it('debe mostrar el texto "Vista previa"', () => {
    const badge = spectator.query('span');
    expect(badge?.textContent).toContain('Vista previa');
  });

  it('debe renderizar los botones de acción', () => {
    const buttons = spectator.queryAll('button');

    expect(buttons.length).toBe(2);
    expect(buttons[0].textContent).toContain('Analizar Imagen');
    expect(buttons[1].textContent).toContain('Cancelar');
  });
});
