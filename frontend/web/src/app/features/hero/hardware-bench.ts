import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { ClaimService } from '../../core/services/claim.service';

@Component({
  selector: 'app-hardware-bench',
  template: `
    <div class="hw-frame" role="region" aria-label="Claims API latency benchmark module">
      <span class="hw-screw tl" aria-hidden="true"></span>
      <span class="hw-screw tr" aria-hidden="true"></span>
      <span class="hw-screw bl" aria-hidden="true"></span>
      <span class="hw-screw br" aria-hidden="true"></span>

      <div class="hw-bar">
        <span class="hw-model">CLAIMS_API_LATENCY_BENCH // REV 2.4</span>
        <button
          type="button"
          class="hw-reset-btn"
          aria-label="Reset benchmark to cached mode"
          title="Reset to cached"
          (click)="setCached(true)"
        >
          ↺
        </button>
      </div>

      <div class="hw-switch-row">
        <span class="hw-switch-label" [class.active]="!cached()">UNCACHED</span>
        <button
          type="button"
          role="switch"
          class="hw-switch"
          [class.on]="cached()"
          [attr.aria-checked]="cached()"
          [attr.aria-label]="cached() ? 'Redis cache enabled. Click to test uncached query.' : 'Redis cache disabled. Click to enable Redis cache.'"
          (click)="toggle()"
        >
          <span class="hw-switch-thumb"></span>
        </button>
        <span class="hw-switch-label" [class.active]="cached()">REDIS CACHE</span>
      </div>

      <div class="hw-lcd" aria-live="polite">
        <div class="hw-readout">{{ formattedReadout() }} <span class="hw-unit">MS</span></div>
        <div class="hw-lcd-meta">
          @if (cached()) {
            <span class="hw-struck">26,140 MS</span>
            <span class="hw-delta">−96.4% / 27.8×</span>
          } @else {
            <span class="hw-baseline">FULL TABLE SCAN</span>
            <span class="hw-delta warn">1.0× BASELINE</span>
          }
        </div>
      </div>

      <div class="hw-bars-panel">
        <div class="hw-stepped-bars" aria-hidden="true">
          @if (cached()) {
            <div class="hw-step s1" style="width: 34%"></div>
            <div class="hw-step s2" style="width: 44%"></div>
            <div class="hw-step s3" style="width: 22%"></div>
          } @else {
            <div class="hw-step s1" style="width: 8%"></div>
            <div class="hw-step s2" style="width: 10%"></div>
            <div class="hw-step s3 warn" style="width: 82%"></div>
          }
        </div>
        <div class="hw-caption">
          @if (cached()) {
            <span>CLIENT 42ms · CTRL 68ms · REDIS 18ms · SQL 0ms · NET/SER 812ms</span>
          } @else {
            <span>CLIENT 48ms · CTRL 112ms · REDIS 14ms · SQL 25,966ms</span>
          }
        </div>
        <div class="hw-live-line" [class.busy]="busy()">
          <span>{{ liveLine() }}</span>
          <span class="hw-status-tag" [class.miss]="!cached()">{{ cached() ? 'CACHE.HIT' : 'CACHE.MISS' }}</span>
        </div>
      </div>
    </div>
  `,
})
export class HardwareBench implements OnDestroy {
  private readonly claims = inject(ClaimService);
  private rafId: number | null = null;
  private runToken = 0;

  readonly cached = signal(true);
  readonly displayMs = signal(940);
  readonly busy = signal(false);
  readonly liveLine = signal('LIVE.API // TOGGLE SWITCH TO PROBE SPRING BOOT');

  readonly formattedReadout = computed(() => {
    const val = this.displayMs();
    return val < 1000 ? `0,${String(val).padStart(3, '0')}` : val.toLocaleString('en-US');
  });

  toggle(): void {
    void this.setCached(!this.cached());
  }

  async setCached(nextCached: boolean): Promise<void> {
    const token = ++this.runToken;
    this.cached.set(nextCached);
    this.animateTo(nextCached ? 940 : 26140);
    this.busy.set(true);
    this.liveLine.set(`PROBING /API/CLAIMS/101?CACHED=${String(nextCached).toUpperCase()}...`);

    try {
      const m = await this.claims.measure(101, nextCached);
      if (token !== this.runToken) return;
      this.liveLine.set(`LIVE.API // ${m.status} · ${m.latencyMs} MS ROUND-TRIP`);
    } catch {
      if (token !== this.runToken) return;
      this.liveLine.set('BENCHMARK.MODE // API WAKING OR OFFLINE');
    } finally {
      if (token === this.runToken) {
        this.busy.set(false);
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
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      this.displayMs.set(target);
      return;
    }

    const start = this.displayMs();
    const t0 = performance.now();
    const dur = 480;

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
