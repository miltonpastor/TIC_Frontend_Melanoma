import { Spectator, createComponentFactory } from '@ngneat/spectator/jest';
import { Footer } from './footer';

describe('Footer', () => {
  let spectator: Spectator<Footer>;
  const createComponent = createComponentFactory({
    component: Footer
  });

  beforeEach(() => {
    spectator = createComponent();
  });

  it('Debería crear el componente footer', () => {
    expect(spectator.component).toBeTruthy();
  });

  it('Debería mostrar el año actual', () => {
    const currentYear = new Date().getFullYear().toString();

    expect(spectator.element.textContent).toContain(currentYear);
  });

  it('Debería mostrar el nombre de la aplicación', () => {
    expect(spectator.element.textContent).toContain('MelanomaDetect');
  });
});
