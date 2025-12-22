import { Spectator, createComponentFactory } from '@ngneat/spectator/jest';
import { HomeComponent } from './home';
import { provideRouter } from '@angular/router';

describe('HomeComponent', () => {
  let spectator: Spectator<HomeComponent>;

  const createComponent = createComponentFactory({
    component: HomeComponent,
    providers: [
      provideRouter([])
    ],
  });

  beforeEach(() => {
    spectator = createComponent();
  });

  // ---------------------------------------------------------------------------
  // BASIC
  // ---------------------------------------------------------------------------

  it('should create the component', () => {
    expect(spectator.component).toBeTruthy();
  });

  // ---------------------------------------------------------------------------
  // HERO SECTION
  // ---------------------------------------------------------------------------

  it('should display main hero title with "Melanoma" highlighted', () => {
    const heroTitle = spectator.query('h1');

    expect(heroTitle).toExist();
    expect(heroTitle).toContainText('Detección Temprana de');
    expect(heroTitle?.querySelector('span')).toHaveText('Melanoma');
  });

  it('should display hero description', () => {
    const description = spectator.query('h1 + p');

    expect(description).toExist();
    expect(description).toContainText('Sistema de análisis dermatológico');
    expect(description).toContainText('IA');
  });

  it('should display "Comenzar Análisis" button with correct route', () => {
    const button = spectator.query('button[routerLink="/auth/register"]');

    expect(button).toExist();
    expect(button).toContainText('Comenzar Análisis');
    expect(button?.querySelector('mat-icon')).toHaveText('play_arrow');
  });

  it('should display hero image', () => {
    const heroImage = spectator.query('img[alt*="melanoma"]');

    expect(heroImage).toExist();
    expect(heroImage).toHaveAttribute('src', 'img/imagen_hero.png');
  });

  // ---------------------------------------------------------------------------
  // STATS SECTION
  // ---------------------------------------------------------------------------

  it('should display three stat cards', () => {
    const statCards = spectator.queryAll('[data-testid="stat-card"]');

    expect(statCards).toHaveLength(3);
  });

  it('should display accuracy stat (90%+)', () => {
    const content = spectator.element.textContent;

    expect(content).toContain('90%+');
    expect(content).toContain('Precisión del Modelo IA');
  });

  it('should display analysis time stat (<5s)', () => {
    const content = spectator.element.textContent;

    expect(content).toContain('<5s');
    expect(content).toContain('Tiempo de Análisis');
  });

  it('should display confidentiality stat (100%)', () => {
    const content = spectator.element.textContent;

    expect(content).toContain('100%');
    expect(content).toContain('Confidencialidad');
  });

  // ---------------------------------------------------------------------------
  // HOW IT WORKS SECTION
  // ---------------------------------------------------------------------------

  it('should display "¿Cómo Funciona?" section title', () => {
    const titles = spectator.queryAll('h2');
    const howItWorksTitle = titles.find(el => el.textContent?.includes('¿Cómo Funciona?'));

    expect(howItWorksTitle).toExist();
  });

  it('should display four steps in "How it Works" section', () => {
    const stepNumbers = spectator.queryAll('.rounded-full.bg-primary-500, .rounded-full.bg-secondary-500');

    expect(stepNumbers.length).toBeGreaterThanOrEqual(4);
  });

  it('should display step 1: Choose AI model', () => {
    const content = spectator.element.textContent;

    expect(content).toContain('Elige el modelo de IA');
    expect(content).toContain('CNN o Transformer');
  });

  it('should display step 2: Upload image', () => {
    const content = spectator.element.textContent;

    expect(content).toContain('Carga una Imagen');
  });

  it('should display step 3: Get results', () => {
    const content = spectator.element.textContent;

    expect(content).toContain('Obtén Resultados');
  });

  it('should display step 4: Medical consultation', () => {
    const content = spectator.element.textContent;

    expect(content).toContain('Consulta Médica');
    expect(content).toContain('dermatólogo');
  });

  // ---------------------------------------------------------------------------
  // FEATURES SECTION
  // ---------------------------------------------------------------------------

  it('should display "Características Principales" section', () => {
    const titles = spectator.queryAll('h2');
    const featuresTitle = titles.find(el => el.textContent?.includes('Características Principales'));

    expect(featuresTitle).toExist();
  });

  it('should display three main features', () => {
    const featureCards = spectator.queryAll('h3').filter(el =>
      el.textContent?.includes('Deep Learning') ||
      el.textContent?.includes('Seguridad') ||
      el.textContent?.includes('Resultados Instantáneos')
    );

    expect(featureCards.length).toBe(3);
  });

  it('should mention Deep Learning models (CNN and Transformers)', () => {
    const content = spectator.element.textContent;

    expect(content).toContain('Deep Learning');
    expect(content).toContain('CNN');
    expect(content).toContain('Transformers');
  });

  it('should mention security and privacy', () => {
    const content = spectator.element.textContent;

    expect(content).toContain('Seguridad y Privacidad');
    expect(content).toContain('confidencial');
  });

  // ---------------------------------------------------------------------------
  // TECHNOLOGY SECTION
  // ---------------------------------------------------------------------------

  it('should display "Tecnología de Inteligencia Artificial" section', () => {
    const titles = spectator.queryAll('h2');
    const techTitle = titles.find(el => el.textContent?.includes('Tecnología de Inteligencia Artificial'));

    expect(techTitle).toExist();
  });

  it('should display AI technology image', () => {
    const aiImage = spectator.query('img[alt*="Inteligencia Artificial"]');

    expect(aiImage).toExist();
    expect(aiImage).toHaveAttribute('src', 'img/IA.png');
  });

  it('should display CNN model feature', () => {
    const content = spectator.element.textContent;

    expect(content).toContain('Red Neuronal Convolucional');
    expect(content).toContain('CNN');
  });

  it('should display Transformer architecture feature', () => {
    const content = spectator.element.textContent;

    expect(content).toContain('arquitectura Transformer');
  });

  it('should mention ISIC Archive training data', () => {
    const content = spectator.element.textContent;

    expect(content).toContain('ISIC Archive');
  });

  it('should mention expert validation', () => {
    const content = spectator.element.textContent;

    expect(content).toContain('Validación por expertos');
    expect(content).toContain('dermatología');
  });

  // ---------------------------------------------------------------------------
  // ICONS
  // ---------------------------------------------------------------------------

  it('should display all critical mat-icons', () => {
    const icons = spectator.queryAll('mat-icon');

    // Should have multiple icons throughout the page
    expect(icons.length).toBeGreaterThan(14);
  });

  it('should have psychology icon for AI accuracy stat', () => {
    const icon = spectator.queryAll('mat-icon').find(el => el.textContent?.includes('psychology'));

    expect(icon).toExist();
  });

  it('should have check_circle icons in technology section', () => {
    const checkIcons = spectator.queryAll('mat-icon').filter(el =>
      el.textContent?.includes('check_circle')
    );

    expect(checkIcons.length).toBeGreaterThanOrEqual(4);
  });

  // ---------------------------------------------------------------------------
  // STRUCTURE
  // ---------------------------------------------------------------------------

  it('should have gradient hero section', () => {
    const heroSection = spectator.query('.bg-gradient-to-br.from-primary-500');

    expect(heroSection).toExist();
  });

  it('should have wave divider SVG', () => {
    const waveSvg = spectator.query('svg');

    expect(waveSvg).toExist();
    expect(waveSvg).toHaveAttribute('viewBox', '0 0 1440 320');
  });
});
