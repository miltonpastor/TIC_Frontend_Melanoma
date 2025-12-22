import { Spectator, createComponentFactory } from '@ngneat/spectator/jest';
import { AboutComponent } from './about';

describe('AboutComponent', () => {
  let spectator: Spectator<AboutComponent>;

  const createComponent = createComponentFactory({
    component: AboutComponent,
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
  // HEADER SECTION
  // ---------------------------------------------------------------------------

  it('should display main title', () => {
    const title = spectator.query('h1');

    expect(title).toExist();
    expect(title).toHaveText('Acerca de la Aplicación');
    expect(title).toHaveClass('text-3xl');
  });

  it('should display subtitle', () => {
    const subtitle = spectator.query('h1 + p');

    expect(subtitle).toExist();
    expect(subtitle).toContainText('Sistema de Detección de Melanoma');
    expect(subtitle).toContainText('Inteligencia Artificial');
  });

  // ---------------------------------------------------------------------------
  // PURPOSE SECTION
  // ---------------------------------------------------------------------------

  it('should display purpose section with correct title', () => {
    const purposeTitle = spectator.query('h2');

    expect(purposeTitle).toExist();
    expect(purposeTitle).toHaveText('Propósito de la Aplicación');
  });

  it('should display purpose icon', () => {
    const purposeSection = spectator.queryAll('.bg-surface')[0];
    const icon = purposeSection?.querySelector('mat-icon');

    expect(icon).toExist();
    expect(icon).toHaveText('gps_fixed');
  });

  it('should display purpose description', () => {
    const description = spectator.query('.bg-surface p.text-text-secondary');

    expect(description).toExist();
    expect(description).toContainText('detección temprana de melanoma');
    expect(description).toContainText('inteligencia artificial');
  });

  // ---------------------------------------------------------------------------
  // TEAM SECTION
  // ---------------------------------------------------------------------------

  it('should display team section title', () => {
    const titles = spectator.queryAll('h2');
    const teamTitle = titles.find(el => el.textContent?.includes('Autores y Colaboradores'));

    expect(teamTitle).toExist();
  });

  it('should display team icon', () => {
    const teamSection = spectator.queryAll('.bg-surface')[1];
    const icon = teamSection?.querySelector('mat-icon');

    expect(icon).toExist();
    expect(icon).toHaveText('group');
  });

  it('should display all three team members', () => {
    const teamMembers = spectator.queryAll('.grid-cols-1.md\\:grid-cols-3 > div');

    expect(teamMembers).toHaveLength(3);
  });

  it('should display Milton Pástor as team member', () => {
    const member = spectator.queryAll('h3').find(el => el.textContent?.includes('Milton Pástor'));

    expect(member).toExist();
    expect(member?.nextElementSibling).toHaveText('Estudiante');
  });

  it('should display Eddy Arias as team member', () => {
    const member = spectator.queryAll('h3').find(el => el.textContent?.includes('Eddy Arias'));

    expect(member).toExist();
    expect(member?.nextElementSibling).toHaveText('Estudiante');
  });

  it('should display Mauricio Loachamin as tutor', () => {
    const member = spectator.queryAll('h3').find(el => el.textContent?.includes('Mauricio Loachamin'));

    expect(member).toExist();
    expect(member?.nextElementSibling).toHaveText('Tutor');
  });

  it('should display initials for each team member', () => {
    const initials = spectator.queryAll('.rounded-full span');
    const initialsText = initials.map(el => el.textContent);

    expect(initialsText).toContain('MP');
    expect(initialsText).toContain('EA');
    expect(initialsText).toContain('ML');
  });

  // ---------------------------------------------------------------------------
  // INSTITUTION SECTION
  // ---------------------------------------------------------------------------

  it('should display institution section title', () => {
    const titles = spectator.queryAll('h2');
    const institutionTitle = titles.find(el => el.textContent?.includes('Institución'));

    expect(institutionTitle).toExist();
  });

  it('should display institution icon', () => {
    const sections = spectator.queryAll('.bg-surface');
    const institutionSection = sections[2];
    const icon = institutionSection?.querySelector('mat-icon');

    expect(icon).toExist();
    expect(icon).toHaveText('school');
  });

  it('should display EPN logo', () => {
    const logo = spectator.query('img[alt="Logo Escuela Politécnica Nacional"]');

    expect(logo).toExist();
    expect(logo).toHaveAttribute('src', 'img/Escuela_Politécnica_Nacional.png');
  });

  it('should display EPN name and description', () => {
    const epnName = spectator.queryAll('h3').find(el =>
      el.textContent?.includes('Escuela Politécnica Nacional')
    );

    expect(epnName).toExist();
    expect(epnName?.parentElement).toContainText('Trabajo de Integración Curricular');
  });

  // ---------------------------------------------------------------------------
  // VERSION SECTION
  // ---------------------------------------------------------------------------

  it('should display version section title', () => {
    const titles = spectator.queryAll('h2');
    const versionTitle = titles.find(el => el.textContent?.includes('Información de Versión'));

    expect(versionTitle).toExist();
  });

  it('should display version icon', () => {
    const sections = spectator.queryAll('.bg-surface');
    const versionSection = sections[3];
    const icon = versionSection?.querySelector('mat-icon');

    expect(icon).toExist();
    expect(icon).toHaveText('info');
  });

  it('should display version number', () => {
    const versionBadge = spectator.query('.bg-primary-100.text-primary-600');

    expect(versionBadge).toExist();
    expect(versionBadge).toHaveText('1.0.0');
  });

  it('should display release date', () => {
    const content = spectator.element.textContent;

    expect(content).toContain('Noviembre 2025');
  });

  // ---------------------------------------------------------------------------
  // LEGAL NOTICE SECTION
  // ---------------------------------------------------------------------------

  it('should display legal notice section title', () => {
    const titles = spectator.queryAll('h2');
    const legalTitle = titles.find(el => el.textContent?.includes('Aviso Legal'));

    expect(legalTitle).toExist();
  });

  it('should display legal icon', () => {
    const sections = spectator.queryAll('.bg-surface');
    const legalSection = sections[4];
    const icon = legalSection?.querySelector('mat-icon');

    expect(icon).toExist();
    expect(icon).toHaveText('gavel');
  });

  it('should display important warning banner', () => {
    const warningBanner = spectator.query('.bg-warning-50');

    expect(warningBanner).toExist();
    expect(warningBanner).toContainText('Advertencia Importante');
    expect(warningBanner).toContainText('NO sustituye');
  });

  it('should display warning icon in banner', () => {
    const warningBanner = spectator.query('.bg-warning-50');
    const icon = warningBanner?.querySelector('mat-icon');

    expect(icon).toExist();
    expect(icon).toHaveText('warning');
  });

  it('should display all four legal subsections', () => {
    const legalSubsections = spectator.queryAll('.grid-cols-1.md\\:grid-cols-2 > div');

    expect(legalSubsections.length).toBeGreaterThanOrEqual(4);
  });

  it('should display "Uso Responsable" subsection', () => {
    const subsection = spectator.queryAll('h4').find(el =>
      el.textContent?.includes('Uso Responsable')
    );

    expect(subsection).toExist();
    expect(subsection?.querySelector('mat-icon')).toHaveText('verified_user');
  });

  it('should display "Limitaciones del Sistema" subsection', () => {
    const subsection = spectator.queryAll('h4').find(el =>
      el.textContent?.includes('Limitaciones del Sistema')
    );

    expect(subsection).toExist();
    expect(subsection?.querySelector('mat-icon')).toHaveText('tune');
  });

  it('should display "Privacidad y Confidencialidad" subsection', () => {
    const subsection = spectator.queryAll('h4').find(el =>
      el.textContent?.includes('Privacidad y Confidencialidad')
    );

    expect(subsection).toExist();
    expect(subsection?.querySelector('mat-icon')).toHaveText('security');
  });

  it('should display "Propósito Académico" subsection', () => {
    const subsection = spectator.queryAll('h4').find(el =>
      el.textContent?.includes('Propósito Académico')
    );

    expect(subsection).toExist();
    expect(subsection?.querySelector('mat-icon')).toHaveText('science');
  });

  it('should display disclaimer section', () => {
    const disclaimer = spectator.query('.bg-primary-50');

    expect(disclaimer).toExist();
    expect(disclaimer).toContainText('Exención de Responsabilidad');
    expect(disclaimer).toContainText('no se responsabilizan');
  });

  // ---------------------------------------------------------------------------
  // CONTACT SECTION
  // ---------------------------------------------------------------------------

  it('should display contact/support section', () => {
    const contactSection = spectator.query('.bg-gradient-to-r');

    expect(contactSection).toExist();
    expect(contactSection).toContainText('Para más información');
    expect(contactSection).toContainText('Escuela Politécnica Nacional');
  });

  it('should display contact icon', () => {
    const contactSection = spectator.query('.bg-gradient-to-r');
    const icon = contactSection?.querySelector('mat-icon');

    expect(icon).toExist();
    expect(icon).toHaveText('contact_support');
  });

  // ---------------------------------------------------------------------------
  // STRUCTURE AND LAYOUT
  // ---------------------------------------------------------------------------

  it('should have proper container structure', () => {
    const container = spectator.query('.max-w-7xl');

    expect(container).toExist();
    expect(container).toHaveClass('mx-auto');
  });

  it('should have all main sections with proper cards', () => {
    const cardSections = spectator.queryAll('.bg-surface.rounded-2xl');

    // Purpose, Team, Institution, Version, Legal = 5 sections
    expect(cardSections.length).toBeGreaterThanOrEqual(5);
  });

  it('should display all mat-icons', () => {
    const icons = spectator.queryAll('mat-icon');

    // Multiple icons throughout the page
    expect(icons.length).toBeGreaterThan(10);
  });

  // ---------------------------------------------------------------------------
  // CONTENT VALIDATION
  // ---------------------------------------------------------------------------

  it('should contain key medical disclaimer terms', () => {
    const content = spectator.element.textContent;

    expect(content).toContain('NO sustituye');
    expect(content).toContain('criterio médico profesional');
    expect(content).toContain('dermatólogo');
  });

  it('should contain academic context', () => {
    const content = spectator.element.textContent;

    expect(content).toContain('Trabajo de Integración Curricular');
    expect(content).toContain('fines académicos');
    expect(content).toContain('investigación');
  });

  it('should contain AI and technology references', () => {
    const content = spectator.element.textContent;

    expect(content).toContain('inteligencia artificial');
    expect(content).toContain('aprendizaje profundo');
    expect(content).toContain('modelos de IA');
  });
});
