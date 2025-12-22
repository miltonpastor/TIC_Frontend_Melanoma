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

  it('should create the footer component', () => {
    expect(spectator.component).toBeTruthy();
  });

  it('should display the current year', () => {
    const currentYear = new Date().getFullYear().toString();

    expect(spectator.element.textContent).toContain(currentYear);
  });

  it('should display the application name', () => {
    expect(spectator.element.textContent).toContain('MelanomaDetect');
  });
});
