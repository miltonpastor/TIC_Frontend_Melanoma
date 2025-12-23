import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { MelanomaResultComponent } from './melanoma-result';

describe('MelanomaResultComponent', () => {
  let spectator: Spectator<MelanomaResultComponent>;

  const createComponent = createComponentFactory({
    component: MelanomaResultComponent
  });

  beforeEach(() => {
    spectator = createComponent();
  });

  it('debe crear el componente', () => {
    expect(spectator.component).toBeTruthy();
  });

  describe('computed properties', () => {
    it('resultText debe retornar "Lesión Benigna"', () => {
      spectator.component.result = 'benign';
      expect(spectator.component.resultText).toBe('Lesión Benigna');
    });

    it('resultText debe retornar "Posible Melanoma Detectado"', () => {
      spectator.component.result = 'melanoma';
      expect(spectator.component.resultText).toBe('Posible Melanoma Detectado');
    });

    it('resultText debe retornar "Sin resultado"', () => {
      spectator.component.result = null;
      expect(spectator.component.resultText).toBe('Sin resultado');
    });

    it('resultColor debe retornar color de éxito para benign', () => {
      spectator.component.result = 'benign';
      expect(spectator.component.resultColor).toBe('!text-success-600');
    });

    it('resultColor debe retornar color de advertencia para melanoma', () => {
      spectator.component.result = 'melanoma';
      expect(spectator.component.resultColor).toBe('!text-warning-600');
    });

    it('resultColor debe retornar color muted cuando no hay resultado', () => {
      spectator.component.result = null;
      expect(spectator.component.resultColor).toBe('!text-text-muted');
    });

    it('iconName debe retornar check_circle para benign', () => {
      spectator.component.result = 'benign';
      expect(spectator.component.iconName).toBe('check_circle');
    });

    it('iconName debe retornar warning para melanoma', () => {
      spectator.component.result = 'melanoma';
      expect(spectator.component.iconName).toBe('warning');
    });

    it('iconName debe retornar help_outline cuando no hay resultado', () => {
      spectator.component.result = null;
      expect(spectator.component.iconName).toBe('help_outline');
    });
  });

  describe('template rendering', () => {
    it('NO debe renderizar contenido cuando result es null', () => {
      spectator.setInput('result', null);
      expect(spectator.query('mat-card')).toBeNull();
      expect(spectator.query('h2')).toBeNull();
    });

    it('debe renderizar correctamente resultado benigno', () => {
      spectator.setInput('result', 'benign');
      spectator.setInput('confidencePercentage', 85.5);

      const title = spectator.query('h2');
      expect(title?.textContent).toContain('Resultado del Análisis');

      const resultText = spectator.query('p.text-2xl');
      expect(resultText?.textContent).toContain('Lesión Benigna');

      const icon = spectator.query('[data-testid="icon-result"]');
      expect(icon?.textContent?.trim()).toBe('check_circle');
    });

    it('debe renderizar correctamente resultado melanoma', () => {
      spectator.setInput('result', 'melanoma');
      spectator.setInput('confidencePercentage', 92.3);

      const resultText = spectator.query('p.text-2xl');
      expect(resultText?.textContent).toContain('Posible Melanoma Detectado');

      const icon = spectator.query('[data-testid="icon-result"]');
      expect(icon?.textContent?.trim()).toBe('warning');
    });

    it('debe mostrar el porcentaje solo cuando confidencePercentage > 0', () => {
      spectator.setInput('result', 'benign');
      spectator.setInput('confidencePercentage', 0);

      expect(spectator.query('span.font-semibold')).toBeNull();

      spectator.setInput('confidencePercentage', 75);

      const percentage = spectator.query('span.font-semibold');
      expect(percentage?.textContent).toContain('75.00%');
    });

    it('debe aplicar correctamente el ancho de la barra de progreso', () => {
      spectator.setInput('result', 'melanoma');
      spectator.setInput('confidencePercentage', 60);

      const progressBar = spectator.query('.h-full');
      expect(progressBar).toBeTruthy();
      expect((progressBar as HTMLElement).style.width).toBe('60%');
    });
  });
});
