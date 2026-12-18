import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, signal, viewChild } from '@angular/core';
import { ROADWAY_STOPS } from '../../core/data/skills';
import { RoadwayStop } from '../../core/models/project.model';
import { Icon } from '../../shared/icon';
import { Reveal } from '../../shared/reveal';

const ROADWAY_PATH =
  'M 190 0 C 190 90, 320 140, 290 220 C 255 315, 70 340, 70 445 C 70 610, 365 495, 365 690 C 365 920, 48 960, 42 845 C 48 775, 145 765, 190 835 C 255 935, 220 1040, 220 1120 L 220 1240';

@Component({
  selector: 'app-experience',
  imports: [Reveal, Icon],
  templateUrl: './experience.html',
})
export class Experience implements AfterViewInit, OnDestroy {
  readonly stops: RoadwayStop[] = ROADWAY_STOPS;
  readonly pathData = ROADWAY_PATH;

  readonly ratio = signal(0);
  readonly activeStopId = signal<RoadwayStop['id']>('college');
  readonly pathLength = signal(2088);
  readonly travelerTransform = signal('translate(190, 0)');

  private readonly zoneRef = viewChild<ElementRef<HTMLElement>>('roadwayZone');
  private readonly progressPathRef = viewChild<ElementRef<SVGPathElement>>('progressPath');

  private currentRatio = 0;
  private targetRatio = 0;
  private rafId: number | null = null;
  private reducedMotion = false;
  private coarsePointer = false;
  private lastScrollAt = -1000;
  private lastPointerX: number | null = null;
  private lastPointerY: number | null = null;
  private jumpLockUntil = 0;
  private jumpScrollY = 0;
  private motionQuery?: MediaQueryList;
  private readonly onMotionChange = (event: MediaQueryListEvent): void => {
    this.reducedMotion = event.matches;
    if (this.reducedMotion) {
      this.currentRatio = 1;
      this.targetRatio = 1;
      this.applyFrame(1);
    }
  };

  get dashOffset(): number {
    return this.pathLength() * (1 - this.effectiveRatio);
  }

  get effectiveRatio(): number {
    return this.reducedMotion ? 1 : this.ratio();
  }

  get cursorGuideTop(): string {
    return `${(4 + this.effectiveRatio * 92).toFixed(1)}%`;
  }

  get activeYear(): string {
    const active = this.stops.find((s) => s.id === this.activeStopId()) ?? this.stops[0];
    return active.year;
  }

  get progressLabel(): string {
    const eff = this.effectiveRatio;
    const firstThreshold = this.stops[0].threshold;
    const cue = this.coarsePointer || (typeof window !== 'undefined' && window.innerWidth <= 640)
      ? 'Scroll down'
      : 'Move cursor or scroll down';
    const activeCue = this.coarsePointer || (typeof window !== 'undefined' && window.innerWidth <= 640)
      ? 'Scroll down'
      : 'Move cursor down';
    if (eff < firstThreshold) {
      return `${cue} · 0%`;
    }
    const active = this.stops.find((s) => s.id === this.activeStopId()) ?? this.stops[0];
    return `${activeCue} · ${active.shortLabel} (${Math.round(eff * 100)}%)`;
  }

  isReached(stop: RoadwayStop): boolean {
    return this.effectiveRatio >= stop.threshold;
  }

  isCurrentStop(stop: RoadwayStop): boolean {
    return stop.id === this.activeStopId() && this.effectiveRatio >= this.stops[0].threshold;
  }

  ngAfterViewInit(): void {
    if (typeof window !== 'undefined' && window.matchMedia) {
      this.motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.reducedMotion = this.motionQuery.matches;
      this.motionQuery.addEventListener?.('change', this.onMotionChange);
      this.coarsePointer = window.matchMedia('(pointer: coarse)').matches;
    }

    const svgEl = this.progressPathRef()?.nativeElement;
    if (svgEl && typeof svgEl.getTotalLength === 'function') {
      const len = svgEl.getTotalLength();
      if (len > 0) this.pathLength.set(len);
    }

    if (this.reducedMotion) {
      this.currentRatio = 1;
      this.targetRatio = 1;
      this.applyFrame(1);
      return;
    }

    const initial = this.computeScrollRatio();
    if (initial !== null && initial > 0) {
      this.currentRatio = initial;
      this.targetRatio = initial;
      this.applyFrame(initial);
    } else {
      this.applyFrame(0);
    }
  }

  onPointerMove(event: PointerEvent): void {
    if (this.reducedMotion || event.pointerType === 'touch') return;

    const moved =
      this.lastPointerX === null ||
      this.lastPointerY === null ||
      Math.hypot(event.clientX - this.lastPointerX, event.clientY - this.lastPointerY) > 2;
    this.lastPointerX = event.clientX;
    this.lastPointerY = event.clientY;

    // Ignore stationary pointer events synthesized while scrolling or just after clicking a stop.
    if (!moved) return;
    const now = performance.now();
    if (now - this.lastScrollAt < 150 || now < this.jumpLockUntil) return;

    const zone = this.zoneRef()?.nativeElement;
    if (!zone) return;
    const rect = zone.getBoundingClientRect();
    if (rect.height > 0) {
      const pad = 24;
      this.setTarget((event.clientY - rect.top - pad) / Math.max(1, rect.height - pad * 2));
    }
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    if (this.reducedMotion) return;

    const now = performance.now();
    const scrollY = typeof window !== 'undefined' ? window.scrollY : 0;

    // Release click lock immediately if the user genuinely scrolls.
    if (now < this.jumpLockUntil) {
      if (Math.abs(scrollY - this.jumpScrollY) <= 8) return;
      this.jumpLockUntil = 0;
    }

    this.lastScrollAt = now;
    const ratio = this.computeScrollRatio();
    if (ratio !== null) {
      this.setTarget(ratio);
    }
  }

  jumpToStop(stop: RoadwayStop): void {
    if (this.reducedMotion) {
      this.currentRatio = stop.threshold;
      this.targetRatio = stop.threshold;
      this.applyFrame(stop.threshold);
      return;
    }
    this.jumpScrollY = typeof window !== 'undefined' ? window.scrollY : 0;
    this.jumpLockUntil = performance.now() + 900;
    this.setTarget(stop.threshold);
  }

  private computeScrollRatio(): number | null {
    const zone = this.zoneRef()?.nativeElement;
    if (!zone || typeof window === 'undefined') return null;
    const rect = zone.getBoundingClientRect();
    if (rect.height <= 0) return null;

    const vh = window.innerHeight || 800;
    if (rect.bottom <= 0) return 1;
    if (rect.top >= vh) return 0;

    const raw = (vh * 0.72 - rect.top) / rect.height;
    return Math.max(0, Math.min(1, raw));
  }

  private setTarget(value: number): void {
    this.targetRatio = Math.max(0, Math.min(1, value));
    if (this.rafId === null) {
      this.rafId = requestAnimationFrame(() => this.tick());
    }
  }

  private tick(): void {
    const diff = this.targetRatio - this.currentRatio;
    if (Math.abs(diff) < 0.002) {
      this.currentRatio = this.targetRatio;
      this.applyFrame(this.currentRatio);
      this.rafId = null;
      return;
    }
    const factor = Math.abs(diff) > 0.25 ? 0.35 : 0.22;
    this.currentRatio += diff * factor;
    this.applyFrame(this.currentRatio);
    this.rafId = requestAnimationFrame(() => this.tick());
  }

  private applyFrame(rawRatio: number): void {
    const clamped = Math.max(0, Math.min(1, rawRatio));
    this.ratio.set(clamped);

    const svgEl = this.progressPathRef()?.nativeElement;
    if (svgEl && typeof svgEl.getPointAtLength === 'function') {
      const pt = svgEl.getPointAtLength(this.pathLength() * clamped);
      this.travelerTransform.set(`translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
    }

    let active: RoadwayStop['id'] = this.stops[0].id;
    for (const stop of this.stops) {
      if (clamped >= stop.threshold) active = stop.id;
    }
    this.activeStopId.set(active);
  }

  ngOnDestroy(): void {
    this.motionQuery?.removeEventListener?.('change', this.onMotionChange);
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}
