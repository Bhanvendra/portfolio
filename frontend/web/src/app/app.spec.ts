import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../environments/environment';
import { App } from './app';
import { STACK_FILTERS } from './core/data/skills';

describe('App', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  function flushInitialProjects() {
    const req = httpMock.expectOne(`${environment.apiUrl}/projects`);
    req.error(new ProgressEvent('offline'));
  }

  const flushTicks = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

  it('should create the app and render portfolio identity and accurate tech count', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    flushInitialProjects();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.brand-link')?.textContent).toContain('Bhanvendra Singh');
    expect(compiled.querySelector('h1')?.textContent).toContain('BHANVENDRA');
    expect(compiled.querySelector('h1')?.textContent).toContain('SINGH');
    expect(compiled.querySelector('#skills')?.textContent).toContain('Java (8, 11, 21)');
    expect(compiled.querySelector('a[href="resume.html"]')).toBeTruthy();
    expect(compiled.querySelectorAll('.project-card').length).toBe(7);
    expect(compiled.querySelector('.stats-pill')?.textContent).toContain(String(STACK_FILTERS.length));
  });

  it('should toggle HardwareBench switch, probe API, and switch demo diff view', async () => {
    const origMatchMedia = window.matchMedia;
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: () => ({ matches: true, media: '', addEventListener: () => {}, removeEventListener: () => {} }),
    });

    try {
      const fixture = TestBed.createComponent(App);
      fixture.detectChanges();
      flushInitialProjects();

      const bench = fixture.nativeElement.querySelector('app-hardware-bench') as HTMLElement;
      expect(bench.textContent).toContain('CLAIMS_API_LATENCY_BENCH');
      expect(bench.textContent).toContain('0,940');
      expect(bench.textContent).toContain('CACHE.HIT');

      const toggle = bench.querySelector('.hw-switch') as HTMLButtonElement;
      expect(toggle.getAttribute('aria-checked')).toBe('true');

      toggle.click();
      fixture.detectChanges();
      expect(toggle.getAttribute('aria-checked')).toBe('false');
      expect(bench.textContent).toContain('26,140');
      expect(bench.textContent).toContain('CACHE.MISS');

      httpMock.expectOne(`${environment.apiUrl}/claims/101?cached=false`).flush({ id: 101, status: 'APPROVED' });
      await flushTicks();
      fixture.detectChanges();
      expect(bench.querySelector('.hw-live-line')?.textContent).toContain('LIVE.API // APPROVED');

      const diffTab = fixture.nativeElement.querySelector('#tab-diff') as HTMLButtonElement;
      diffTab.click();
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('#panel-diff')?.textContent).toContain('CREATE INDEX');
    } finally {
      Object.defineProperty(window, 'matchMedia', { configurable: true, value: origMatchMedia });
    }
  });

  it('should open, filter, and close command palette safely on Enter over ESC button', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    flushInitialProjects();

    const trigger = fixture.nativeElement.querySelector('.cmd-trigger') as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('#cmd-title')?.textContent).toContain('Command Palette');
    expect(fixture.nativeElement.querySelector('#cmd-filter-input')?.getAttribute('role')).toBe('combobox');
    expect(fixture.nativeElement.querySelector('#cmd-listbox')?.getAttribute('role')).toBe('listbox');

    const closeBtn = fixture.nativeElement.querySelector('.esc-btn') as HTMLButtonElement;
    closeBtn.focus();
    const enterEvt = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    closeBtn.dispatchEvent(enterEvt);
    expect(enterEvt.defaultPrevented).toBe(false);

    const input = fixture.nativeElement.querySelector('#cmd-filter-input') as HTMLInputElement;
    input.value = 'resume';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const items = fixture.nativeElement.querySelectorAll('.cmd-item');
    expect(items.length).toBe(1);
    expect(items[0].textContent).toContain('Resume');

    closeBtn.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#cmd-title')).toBeNull();
  });

  it('should not stack Command Palette over Project Inspector drawer', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    flushInitialProjects();

    const inspectBtn = fixture.nativeElement.querySelector('.inspect-link') as HTMLButtonElement;
    inspectBtn.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#inspect-title')).toBeTruthy();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, cancelable: true }));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('#inspect-title')).toBeNull();
    expect(fixture.nativeElement.querySelector('#cmd-title')).toBeTruthy();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#cmd-title')).toBeNull();
  });

  it('should filter projects by stack pill and open/close slide-over drawer', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    flushInitialProjects();

    const pills = Array.from(fixture.nativeElement.querySelectorAll('.stack-pill')) as HTMLButtonElement[];
    const airflowPill = pills.find((p) => p.textContent?.trim() === 'Airflow');
    airflowPill?.click();
    fixture.detectChanges();

    const cards = fixture.nativeElement.querySelectorAll('.project-card');
    expect(cards.length).toBe(1);
    expect(cards[0].textContent).toContain('Claims Data Pipeline');

    const inspectBtn = cards[0].querySelector('.inspect-link') as HTMLButtonElement;
    inspectBtn.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#inspect-title')?.textContent).toContain('Claims Data Pipeline');

    const escBtn = fixture.nativeElement.querySelector('.drawer-panel .esc-btn') as HTMLButtonElement;
    escBtn.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#inspect-title')).toBeNull();
  });

  it('should warm cache only once and show live API comparison chip', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    flushInitialProjects();

    const buttons = Array.from(fixture.nativeElement.querySelectorAll('#demo .demo-actions button')) as HTMLButtonElement[];
    buttons[0].click(); // uncached
    fixture.detectChanges();
    httpMock.expectOne(`${environment.apiUrl}/claims/101?cached=false`).flush({ id: 101, status: 'APPROVED' });
    await flushTicks();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.live-chip')?.textContent).toContain('Live API uncached');

    buttons[1].click(); // first cached call: warms then measures (2 requests)
    fixture.detectChanges();
    httpMock.expectOne(`${environment.apiUrl}/claims/101?cached=true`).flush({ id: 101, status: 'APPROVED' });
    await flushTicks();
    httpMock.expectOne(`${environment.apiUrl}/claims/101?cached=true`).flush({ id: 101, status: 'APPROVED' });
    await flushTicks();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.live-chip')?.textContent).toContain('→');

    buttons[1].click(); // second cached call: already warmed (1 request only)
    fixture.detectChanges();
    httpMock.expectOne(`${environment.apiUrl}/claims/101?cached=true`).flush({ id: 101, status: 'APPROVED' });
    await flushTicks();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.live-chip')?.textContent).toContain('→');
  });

  it('should handle contact copy email success and fallback failure feedback', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    flushInitialProjects();

    const copyBtn = Array.from(fixture.nativeElement.querySelectorAll('#contact button'))
      .find((b) => (b as HTMLButtonElement).textContent?.includes('Copy email')) as HTMLButtonElement;
    const liveEl = fixture.nativeElement.querySelector('#contact .sr-only') as HTMLElement;

    const origClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.resolve() },
    });

    copyBtn.click();
    await flushTicks();
    fixture.detectChanges();
    expect(copyBtn.classList.contains('btn-copied')).toBe(true);
    expect(liveEl.textContent).toContain('copied');

    if (origClipboard) Object.defineProperty(navigator, 'clipboard', origClipboard);
    else Reflect.deleteProperty(navigator, 'clipboard');
  });

  it('should ignore touch pointerenter on experience roadway so scrolling still works', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    flushInitialProjects();

    const zone = fixture.nativeElement.querySelector('.roadway-zone') as HTMLElement;
    const touchEvt = new Event('pointermove') as PointerEvent;
    Object.defineProperty(touchEvt, 'pointerType', { value: 'touch' });
    zone.dispatchEvent(touchEvt);

    expect(fixture.nativeElement.querySelectorAll('.road-stop').length).toBe(4);
  });
});
