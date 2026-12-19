import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ClaimService } from '../../core/services/claim.service';
import { Icon } from '../../shared/icon';

type DemoView = 'trace' | 'diff';
type TraceMode = 'cached' | 'uncached';

interface TraceRow {
  id: string;
  label: string;
  scale: number;
  ms: string;
  tone: 'ink' | 'primary' | 'muted';
}

interface TraceState {
  badge: string;
  totalMs: number;
  speedup: string;
  plan: string;
  rows: TraceRow[];
}

const CACHED_TRACE: TraceState = {
  badge: 'CACHE HIT · 940 ms',
  totalMs: 940,
  speedup: '27.8x faster',
  plan: 'GET claims:insurer:402',
  rows: [
    { id: 'client', label: 'Angular Client', scale: 0.08, ms: '42 ms', tone: 'ink' },
    { id: 'controller', label: 'Spring Controller', scale: 0.12, ms: '68 ms', tone: 'ink' },
    { id: 'redis', label: 'Redis Cache', scale: 0.18, ms: '18 ms', tone: 'primary' },
    { id: 'mysql', label: 'MySQL Repository', scale: 0.02, ms: '0 ms (skipped)', tone: 'muted' },
  ],
};

const UNCACHED_TRACE: TraceState = {
  badge: 'UNCACHED · 26,140 ms',
  totalMs: 26140,
  speedup: '1.0x baseline',
  plan: 'FULL TABLE SCAN (4.8M rows)',
  rows: [
    { id: 'client', label: 'Angular Client', scale: 0.08, ms: '42 ms', tone: 'ink' },
    { id: 'controller', label: 'Spring Controller', scale: 0.12, ms: '68 ms', tone: 'ink' },
    { id: 'redis', label: 'Redis Cache', scale: 0.03, ms: '4 ms (miss)', tone: 'primary' },
    { id: 'mysql', label: 'MySQL Repository', scale: 1.0, ms: '25,218 ms', tone: 'muted' },
  ],
};

@Component({
  selector: 'app-demo',
  imports: [RouterLink, Icon],
  templateUrl: './demo.html',
})
export class Demo implements OnDestroy {
  private readonly claims = inject(ClaimService);
  private runToken = 0;
  private rafId: number | null = null;

  readonly view = signal<DemoView>('trace');
  readonly trace = signal<TraceState>(CACHED_TRACE);
  readonly displayTotalMs = signal(CACHED_TRACE.totalMs);
  readonly busy = signal(false);
  readonly liveUncachedMs = signal<number | null>(null);
  readonly liveCachedMs = signal<number | null>(null);
  readonly sourceNote = signal('Vitraya benchmark · buttons also probe the live Spring Boot demo API');

  readonly formattedTotal = computed(() => `${this.displayTotalMs().toLocaleString('en-US')} ms`);

  readonly liveComparisonLabel = computed(() => {
    const uncached = this.liveUncachedMs();
    const cached = this.liveCachedMs();
    if (uncached !== null && cached !== null) {
      const ratio = cached > 0 ? Math.max(1, uncached / cached) : 1;
      const mult = ratio >= 10 ? Math.round(ratio).toString() : ratio.toFixed(1);
      return `Live API: ${uncached} ms → ${cached} ms (${mult}x faster)`;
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
    const token = ++this.runToken;
    const cached = mode === 'cached';
    const next = cached ? CACHED_TRACE : UNCACHED_TRACE;
    this.trace.set(next);
    this.animateTo(next.totalMs);
    this.busy.set(true);
    this.sourceNote.set(`Probing Spring Boot API (/api/claims/101?cached=${cached})...`);

    try {
      const m = await this.claims.measure(101, cached);
      if (token !== this.runToken) return;
      if (cached) this.liveCachedMs.set(m.latencyMs);
      else this.liveUncachedMs.set(m.latencyMs);
      this.sourceNote.set(`Live Spring Boot API (${m.status}) · ${m.latencyMs} ms round-trip`);
    } catch {
      if (token !== this.runToken) return;
      this.sourceNote.set('Showing Vitraya benchmark trace (Spring Boot API waking or offline)');
    } finally {
      if (token === this.runToken) this.busy.set(false);
    }
  }

  private animateTo(target: number): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    const reduced =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
    if (reduced) {
      this.displayTotalMs.set(target);
      return;
    }
    const start = this.displayTotalMs();
    const t0 = performance.now();
    const dur = 320;
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      this.displayTotalMs.set(Math.round(start + (target - start) * eased));
      if (p < 1) {
        this.rafId = requestAnimationFrame(step);
      } else {
        this.displayTotalMs.set(target);
        this.rafId = null;
      }
    };
    this.rafId = requestAnimationFrame(step);
  }

  ngOnDestroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}
