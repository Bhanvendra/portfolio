import { Component, OnDestroy, computed, inject, output, signal } from '@angular/core';
import { MARQUEE_STACK } from '../../core/data/skills';
import { HiringLens } from '../../core/models/project.model';
import { ClaimService } from '../../core/services/claim.service';
import { UiStateService } from '../../core/services/ui-state.service';
import { Icon } from '../../shared/icon';

interface StatCell {
  value: string;
  label: string;
  accent?: boolean;
  lenses: Exclude<HiringLens, 'all'>[];
}

const STAT_CELLS: StatCell[] = [
  { value: '96%', label: 'LATENCY CUT', accent: true, lenses: ['backend', 'data'] },
  { value: '100+', label: 'REST APIS BUILT', lenses: ['backend'] },
  { value: '100+', label: 'INCIDENTS RCA', lenses: ['backend', 'data'] },
  { value: '04', label: 'FASTAPI / LLM ENGINES', lenses: ['data'] },
];

@Component({
  selector: 'app-hero',
  imports: [Icon],
  templateUrl: './hero.html',
})
export class Hero implements OnDestroy {
  readonly ui = inject(UiStateService);
  private readonly claims = inject(ClaimService);

  readonly navigateSection = output<string>();

  readonly marqueeItems = MARQUEE_STACK;
  readonly stats = STAT_CELLS;

  readonly cached = signal(true);
  readonly displayMs = signal(940);
  readonly statusText = signal('API: ONLINE · 42ms');
  readonly probing = signal(false);

  private rafId: number | null = null;
  private runToken = 0;

  readonly formattedLatency = computed(() => this.displayMs().toLocaleString('en-US'));

  setLens(lens: HiringLens): void {
    this.ui.setLens(lens);
  }

  isStatDimmed(lenses: Exclude<HiringLens, 'all'>[]): boolean {
    const active = this.ui.lens();
    return active !== 'all' && !lenses.includes(active);
  }

  goSection(id: string, event: Event): void {
    event.preventDefault();
    this.navigateSection.emit(id);
  }

  toggleBench(): void {
    const next = !this.cached();
    this.cached.set(next);
    this.animateTo(next ? 940 : 26140);
  }

  async probeApi(): Promise<void> {
    if (this.probing()) return;
    const token = ++this.runToken;
    this.probing.set(true);
    this.statusText.set('PROBING...');
    try {
      const m = await this.claims.measure(101, true);
      if (token !== this.runToken) return;
      this.statusText.set(`API: ONLINE · ${m.latencyMs}ms`);
    } catch {
      if (token !== this.runToken) return;
      this.statusText.set('API: STANDBY · BENCH');
    } finally {
      if (token === this.runToken) {
        this.probing.set(false);
      }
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
      this.displayMs.set(target);
      return;
    }

    const start = this.displayMs();
    const t0 = performance.now();
    const dur = 280;

    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      this.displayMs.set(Math.round(start + (target - start) * eased));
      if (p < 1) {
        this.rafId = requestAnimationFrame(step);
      } else {
        this.displayMs.set(target);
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
