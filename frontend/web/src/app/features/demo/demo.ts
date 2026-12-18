import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { ClaimService } from '../../core/services/claim.service';
import { Icon } from '../../shared/icon';
import { Reveal } from '../../shared/reveal';

type DemoView = 'trace' | 'diff';
type TraceMode = 'cached' | 'uncached';

interface TraceBar {
  id: string;
  label: string;
  icon: 'web' | 'dns' | 'memory' | 'database';
  startPct: number;
  widthPct: number;
  ms: string;
  fillClass: 'secondary' | 'primary' | 'warn' | 'skipped';
  accentLabel?: boolean;
  msTone?: 'default' | 'accent' | 'warn';
}

interface TraceState {
  badgeText: string;
  isMiss: boolean;
  totalMs: number;
  speedup: string;
  plan: string;
  rulerTicks: string[];
  bars: TraceBar[];
}

const CACHED_STATE: TraceState = {
  badgeText: 'CACHE HIT · 940 ms',
  isMiss: false,
  totalMs: 940,
  speedup: '27.8x faster',
  plan: 'GET claims:insurer:402',
  rulerTicks: ['0 ms', '235 ms', '470 ms', '705 ms', '940 ms'],
  bars: [
    { id: 'client', label: 'Angular Client', icon: 'web', startPct: 0, widthPct: 18, ms: '42 ms', fillClass: 'secondary' },
    { id: 'controller', label: 'Spring Controller', icon: 'dns', startPct: 14, widthPct: 26, ms: '68 ms', fillClass: 'secondary' },
    { id: 'redis', label: 'Redis Cache', icon: 'memory', startPct: 36, widthPct: 20, ms: '18 ms', fillClass: 'primary', accentLabel: true, msTone: 'accent' },
    { id: 'mysql', label: 'MySQL Repository', icon: 'database', startPct: 56, widthPct: 4, ms: '0 ms (skipped)', fillClass: 'skipped' },
  ],
};

const UNCACHED_STATE: TraceState = {
  badgeText: 'CACHE MISS · 26,140 ms',
  isMiss: true,
  totalMs: 26140,
  speedup: '1.0x (baseline)',
  plan: 'FULL TABLE SCAN (4.8M rows)',
  rulerTicks: ['0 ms', '6.5 s', '13.1 s', '19.6 s', '26.1 s'],
  bars: [
    { id: 'client', label: 'Angular Client', icon: 'web', startPct: 0, widthPct: 4, ms: '48 ms', fillClass: 'secondary' },
    { id: 'controller', label: 'Spring Controller', icon: 'dns', startPct: 2, widthPct: 6, ms: '112 ms', fillClass: 'secondary' },
    { id: 'redis', label: 'Redis Cache', icon: 'memory', startPct: 6, widthPct: 3, ms: '14 ms (miss)', fillClass: 'primary', accentLabel: true, msTone: 'accent' },
    { id: 'mysql', label: 'MySQL Repository', icon: 'database', startPct: 8, widthPct: 92, ms: '25,966 ms', fillClass: 'warn', msTone: 'warn' },
  ],
};

@Component({
  selector: 'app-demo',
  imports: [Reveal, Icon],
  templateUrl: './demo.html',
})
export class Demo implements OnDestroy {
  private readonly claims = inject(ClaimService);
  private runToken = 0;
  private activeMode: TraceMode | null = null;
  private coldStartTimer?: ReturnType<typeof setTimeout>;
  private counterRafId: number | null = null;

  readonly view = signal<DemoView>('trace');
  readonly trace = signal<TraceState>(CACHED_STATE);
  readonly displayTotalMs = signal<number>(CACHED_STATE.totalMs);
  readonly playheadRun = signal(0);
  readonly busy = signal(false);
  readonly sourceNote = signal('Vitraya production benchmark · click a button to also probe the Spring Boot demo API');
  readonly liveUncachedMs = signal<number | null>(null);
  readonly liveCachedMs = signal<number | null>(null);

  readonly formattedTotal = computed(() => `${this.displayTotalMs().toLocaleString('en-US')} ms`);

  readonly liveComparisonLabel = computed(() => {
    const uncached = this.liveUncachedMs();
    const cached = this.liveCachedMs();
    if (uncached !== null && cached !== null) {
      const speedup = cached > 0 ? Math.max(1, uncached / cached) : 1;
      const formatted = speedup >= 10 ? Math.round(speedup).toString() : speedup.toFixed(1);
      return `Live API: ${uncached} ms → ${cached} ms (${formatted}x faster)`;
    }
    if (uncached !== null) return `Live API uncached: ${uncached} ms · try cached next`;
    if (cached !== null) return `Live API cached: ${cached} ms · try uncached next`;
    return null;
  });

  setView(view: DemoView): void {
    this.view.set(view);
  }

  onViewKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      const next: DemoView =
        event.key === 'Home' ? 'trace' : event.key === 'End' ? 'diff' : this.view() === 'trace' ? 'diff' : 'trace';
      this.view.set(next);
      document.getElementById(next === 'trace' ? 'tab-trace' : 'tab-diff')?.focus();
    }
  }

  async runMode(mode: TraceMode): Promise<void> {
    if (this.busy() && this.activeMode === mode) return;
    this.activeMode = mode;
    const token = ++this.runToken;
    const cached = mode === 'cached';
    const nextState = cached ? CACHED_STATE : UNCACHED_STATE;
    this.trace.set(nextState);
    this.animateCounter(nextState.totalMs);
    this.playheadRun.update((n) => n + 1);
    this.busy.set(true);
    this.sourceNote.set(`Probing Spring Boot API (/api/claims/101?cached=${cached})...`);

    clearTimeout(this.coldStartTimer);
    this.coldStartTimer = setTimeout(() => {
      if (token === this.runToken && this.busy()) {
        this.sourceNote.set('Waking Render API (cold start can take ~20–30s)...');
      }
    }, 2200);

    try {
      const measurement = await this.claims.measure(101, cached);
      if (token !== this.runToken) return;
      if (cached) this.liveCachedMs.set(measurement.latencyMs);
      else this.liveUncachedMs.set(measurement.latencyMs);
      this.sourceNote.set(`Live Spring Boot API (${measurement.status}) · ${measurement.latencyMs} ms round-trip`);
    } catch {
      if (token !== this.runToken) return;
      this.sourceNote.set('Showing Vitraya benchmark trace (Spring Boot API waking up or offline)');
    } finally {
      clearTimeout(this.coldStartTimer);
      if (token === this.runToken) {
        this.busy.set(false);
        this.activeMode = null;
      }
    }
  }

  private animateCounter(targetMs: number): void {
    if (this.counterRafId !== null) {
      cancelAnimationFrame(this.counterRafId);
      this.counterRafId = null;
    }

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      this.displayTotalMs.set(targetMs);
      return;
    }

    const startVal = this.displayTotalMs();
    const startTime = performance.now();
    const duration = 520;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      this.displayTotalMs.set(Math.round(startVal + (targetMs - startVal) * eased));
      if (t < 1) {
        this.counterRafId = requestAnimationFrame(step);
      } else {
        this.displayTotalMs.set(targetMs);
        this.counterRafId = null;
      }
    };

    this.counterRafId = requestAnimationFrame(step);
  }

  ngOnDestroy(): void {
    clearTimeout(this.coldStartTimer);
    if (this.counterRafId !== null) {
      cancelAnimationFrame(this.counterRafId);
      this.counterRafId = null;
    }
  }
}
