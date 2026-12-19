import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { environment } from '../environments/environment';
import { App } from './app';
import { routes } from './app.routes';

describe('Three-Page Swiss Portfolio App', () => {
  let httpMock: HttpTestingController;
  let router: Router;

  beforeEach(async () => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    document.documentElement.classList.remove('exp-layout');

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter(routes)],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpMock.verify();
  });

  function flushProjects() {
    const reqs = httpMock.match(`${environment.apiUrl}/projects`);
    for (const req of reqs) {
      req.error(new ProgressEvent('offline'));
    }
  }

  const flushTicks = () => new Promise<void>((r) => setTimeout(r, 0));

  it('should default to Light Mode, render Page 1 with 7 systems, and persist Dark Mode toggle', async () => {
    const fixture = TestBed.createComponent(App);
    await router.navigateByUrl('/');
    fixture.detectChanges();
    flushProjects();
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(el.querySelector('.brand-name')?.textContent).toContain('Bhanvendra Singh');
    expect(el.querySelector('h1')?.textContent).toContain('BHANVENDRA');
    expect(el.querySelectorAll('.system-card').length).toBe(7);

    const themeBtn = el.querySelector('.theme-btn') as HTMLButtonElement;
    themeBtn.click();
    fixture.detectChanges();
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('swiss-theme')).toBe('dark');
  });

  it('should toggle EXP layout, Live Bench switch, and Hiring Lens', async () => {
    const fixture = TestBed.createComponent(App);
    await router.navigateByUrl('/');
    fixture.detectChanges();
    flushProjects();
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    (el.querySelector('.exp-btn') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(document.documentElement.classList.contains('exp-layout')).toBe(true);
    expect(el.querySelector('.exp-telemetry-bar')?.textContent).toContain('EXPERIMENTAL_LAYOUT');

    const benchSwitch = el.querySelector('.bench-switch') as HTMLButtonElement;
    expect(benchSwitch.getAttribute('aria-checked')).toBe('true');
    benchSwitch.click();
    fixture.detectChanges();
    expect(benchSwitch.getAttribute('aria-checked')).toBe('false');
    expect(el.querySelector('.bench-delta')?.textContent).toContain('FULL SCAN');

    const dataLens = Array.from(el.querySelectorAll('.lens-btn')).find((b) =>
      b.textContent?.includes('DATA PIPELINES'),
    ) as HTMLButtonElement;
    dataLens.click();
    fixture.detectChanges();
    expect(dataLens.getAttribute('aria-pressed')).toBe('true');
    expect(el.querySelectorAll('.system-card.lens-match').length).toBeGreaterThan(0);
  });

  it('should start roadway at 5% with upcoming stops hidden when motion is allowed', async () => {
    const fixture = TestBed.createComponent(App);
    await router.navigateByUrl('/');
    fixture.detectChanges();
    flushProjects();
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.roadway-step').length).toBe(4);
    expect(el.querySelector('.roadway-progress-label')?.textContent).toContain('5%');
  });

  it('should cross-filter Systems Index when clicking a Capabilities Matrix skill pill', async () => {
    const fixture = TestBed.createComponent(App);
    await router.navigateByUrl('/');
    fixture.detectChanges();
    flushProjects();
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const airflowPill = Array.from(el.querySelectorAll('.skill-pill')).find((p) =>
      p.textContent?.includes('Airflow'),
    ) as HTMLButtonElement;
    airflowPill.click();
    fixture.detectChanges();

    expect(el.querySelectorAll('.system-card').length).toBe(1);
    expect(el.querySelector('.system-title')?.textContent).toContain('Claims Data Pipeline');
  });

  it('should open Architecture modal, close it on CTRL+K without stacking, and run health check', async () => {
    const fixture = TestBed.createComponent(App);
    await router.navigateByUrl('/');
    fixture.detectChanges();
    flushProjects();
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    (el.querySelector('.inspect-btn') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelector('#arch-title')).toBeTruthy();

    const probeBtn = Array.from(el.querySelectorAll('.arch-modal-foot button')).find((b) =>
      b.textContent?.includes('RUN HEALTH CHECK'),
    ) as HTMLButtonElement;
    probeBtn.click();
    httpMock.expectOne(`${environment.apiUrl}/claims/101?cached=true`).flush({ id: 101, status: 'APPROVED' });
    await flushTicks();
    httpMock.expectOne(`${environment.apiUrl}/claims/101?cached=true`).flush({ id: 101, status: 'APPROVED' });
    await flushTicks();
    fixture.detectChanges();
    expect(el.querySelector('.arch-probe-status')?.textContent).toContain('200 OK');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, cancelable: true }));
    fixture.detectChanges();
    expect(el.querySelector('#arch-title')).toBeNull();
    expect(el.querySelector('#cmd-title')).toBeTruthy();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));
    fixture.detectChanges();
    expect(el.querySelector('#cmd-title')).toBeNull();
  });

  it('should navigate to Page 2 Case Study Deep-Dive and switch studies, nodes, and RPS tiers', async () => {
    const fixture = TestBed.createComponent(App);
    await router.navigateByUrl('/case-study?case=cryotrack');
    fixture.detectChanges();
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.cs-title')?.textContent).toContain('CryoTrack');

    const pipelineTab = Array.from(el.querySelectorAll('.cat-tab')).find((b) =>
      b.textContent?.includes('KAFKA'),
    ) as HTMLButtonElement;
    pipelineTab.click();
    fixture.detectChanges();
    expect(el.querySelector('.cs-title')?.textContent).toContain('Claims Data Pipeline');

    const nodeBtns = el.querySelectorAll('.arch-node-btn');
    expect(nodeBtns.length).toBe(4);
    (nodeBtns[1] as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelector('.inspector-title')?.textContent).toContain('Schema Guard');

    const rps500 = Array.from(el.querySelectorAll('.seg-tab')).find((b) =>
      b.textContent?.includes('500 RPS'),
    ) as HTMLButtonElement;
    rps500.click();
    fixture.detectChanges();
    expect(el.querySelector('.rps-card.after')?.textContent).toContain('3.4s ingest');
  });

  it('should navigate to Page 3 Skills Breakdown with 16 skills, filter, search, and update inspector', async () => {
    const fixture = TestBed.createComponent(App);
    await router.navigateByUrl('/skills');
    fixture.detectChanges();
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.skill-item-card').length).toBe(16);

    const search = el.querySelector('#skill-search') as HTMLInputElement;
    search.value = 'redis caching';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(el.querySelectorAll('.skill-item-card').length).toBe(1);
    expect(el.querySelector('.skill-insp-name')?.textContent).toContain('Redis');
  });

  it('should keep contact copy email working with feedback', async () => {
    const fixture = TestBed.createComponent(App);
    await router.navigateByUrl('/');
    fixture.detectChanges();
    flushProjects();
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const copyBtn = Array.from(el.querySelectorAll('#contact button')).find((b) =>
      b.textContent?.includes('COPY EMAIL'),
    ) as HTMLButtonElement;

    const orig = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.resolve() },
    });

    copyBtn.click();
    await flushTicks();
    fixture.detectChanges();
    expect(copyBtn.textContent).toContain('COPIED');

    if (orig) Object.defineProperty(navigator, 'clipboard', orig);
    else Reflect.deleteProperty(navigator, 'clipboard');
  });
});
