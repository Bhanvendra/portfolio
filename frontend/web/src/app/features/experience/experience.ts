import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, computed, signal, viewChild } from '@angular/core';

interface TimelineMilestone {
  step: number;
  year: string;
  badge: string;
  title: string;
  summary: string;
  threshold: number;
  isCurrent?: boolean;
}

const MILESTONES: TimelineMilestone[] = [
  {
    step: 0,
    year: '2020',
    badge: 'JIIT NOIDA · 2020–2025',
    title: 'Integrated B.Tech + M.Tech (ECE)',
    summary:
      'Built core computer science foundations in Data Structures & Algorithms, OOP, DBMS, Operating Systems, and Distributed Systems.',
    threshold: 0.18,
  },
  {
    step: 1,
    year: '2023',
    badge: 'CERTIFICATIONS & OSS',
    title: 'DSA, Python & Open Source',
    summary:
      'Completed Data Structures & Algorithms (Udemy) and Python for Data Science (IBM), while shipping PlayJs, writeNow, and Chores.',
    threshold: 0.4,
  },
  {
    step: 2,
    year: '2025',
    badge: 'VITRAYA TECHNOLOGIES · JAN 2025–APR 2026',
    title: 'Software Developer',
    summary:
      'Built 100+ REST APIs & Spring Boot microservices, Kafka claim pipelines, 4 FastAPI/LLM engines, and ELK/Prometheus RCA for Star Health, Niva Bupa & ABHI.',
    threshold: 0.62,
  },
  {
    step: 3,
    year: '2026',
    badge: 'CRYOTRACK · CURRENT ROLE',
    title: 'Software Developer (May 2026 – Present)',
    summary:
      'Building cold-chain shipment tracking in Java & JavaScript, Hyperledger Fabric chaincode for asset & checkpoint ledgering, and JWT / OAuth 2.0 APIs.',
    threshold: 0.84,
    isCurrent: true,
  },
];

interface NodePoint {
  step: number;
  cx: number;
  cy: number;
  r: number;
}

@Component({
  selector: 'app-experience',
  templateUrl: './experience.html',
})
export class Experience implements AfterViewInit, OnDestroy {
  readonly milestones = MILESTONES;
  readonly pathD =
    'M 190 0 C 190 80, 320 130, 290 210 C 255 300, 70 325, 70 430 C 70 590, 365 480, 365 660 C 365 860, 180 900, 220 1000 L 220 1120';

  readonly ratio = signal(0.05);
  readonly pathLength = signal(1800);
  readonly nodePoints = signal<NodePoint[]>([
    { step: 0, cx: 290, cy: 205, r: 7 },
    { step: 1, cx: 155, cy: 480, r: 7 },
    { step: 2, cx: 356, cy: 705, r: 7 },
    { step: 3, cx: 220, cy: 1015, r: 9 },
  ]);
  readonly tracerX = signal(190);
  readonly tracerY = signal(0);

  private readonly zoneRef = viewChild<ElementRef<HTMLElement>>('roadwayZone');
  private readonly pathRef = viewChild<ElementRef<SVGPathElement>>('progressPath');

  private reducedMotion = false;
  private currentRatio = 0.05;
  private targetRatio = 0.05;
  private rafId: number | null = null;
  private totalLen = 1800;

  readonly progressPct = computed(() => Math.round(Math.max(0.05, Math.min(1, this.ratio())) * 100));

  readonly activeIdx = computed(() => {
    const r = this.ratio();
    let idx = -1;
    for (const m of this.milestones) {
      if (r >= m.threshold) idx = m.step;
    }
    return idx;
  });

  readonly activeYear = computed(() => {
    const idx = this.activeIdx();
    return idx >= 0 ? this.milestones[idx].year : '2020';
  });

  readonly dashOffset = computed(() => this.pathLength() * (1 - Math.max(0.05, Math.min(1, this.ratio()))));
  readonly mobileDotTop = computed(() => `${(Math.max(0.05, Math.min(1, this.ratio())) * 96).toFixed(1)}%`);

  ngAfterViewInit(): void {
    this.reducedMotion =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);

    const pathEl = this.pathRef()?.nativeElement;
    if (pathEl && typeof pathEl.getTotalLength === 'function') {
      try {
        const len = pathEl.getTotalLength();
        if (len > 0) {
          this.totalLen = len;
          this.pathLength.set(len);
          if (typeof pathEl.getPointAtLength === 'function') {
            this.nodePoints.set(
              this.milestones.map((m) => {
                const pt = pathEl.getPointAtLength(m.threshold * len);
                return { step: m.step, cx: Number(pt.x.toFixed(1)), cy: Number(pt.y.toFixed(1)), r: m.isCurrent ? 9 : 7 };
              }),
            );
          }
        }
      } catch {
        // jsdom SVG fallback
      }
    }

    const initial = this.getScrollRatio();
    this.currentRatio = initial;
    this.targetRatio = initial;
    this.applyRatio(initial);
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    this.setTarget(this.getScrollRatio());
  }

  onPointerMove(event: PointerEvent): void {
    if (event.pointerType === 'touch' || this.reducedMotion) return;
    const zone = this.zoneRef()?.nativeElement;
    if (!zone) return;
    const rect = zone.getBoundingClientRect();
    if (rect.height <= 0) return;
    this.setTarget((event.clientY - rect.top) / rect.height);
  }

  onTouchMove(event: TouchEvent): void {
    if (this.reducedMotion || !event.touches?.[0]) return;
    const zone = this.zoneRef()?.nativeElement;
    if (!zone) return;
    const rect = zone.getBoundingClientRect();
    if (rect.height <= 0) return;
    this.setTarget((event.touches[0].clientY - rect.top) / rect.height);
  }

  selectMilestone(step: number): void {
    const milestone = this.milestones[step];
    if (!milestone) return;
    this.setTarget(Math.min(1, milestone.threshold + 0.02));
  }

  isUpcoming(step: number): boolean {
    if (this.reducedMotion) return false;
    return this.ratio() < (this.milestones[step]?.threshold ?? 0);
  }

  private getScrollRatio(): number {
    if (this.reducedMotion) return 1;
    const zone = this.zoneRef()?.nativeElement;
    if (!zone || typeof window === 'undefined') return 0.05;
    const rect = zone.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    if (rect.height <= 0 || rect.top >= vh * 0.85) return 0.05;
    if (rect.bottom <= vh * 0.25) return 1;
    return Math.max(0.05, Math.min(1, (vh * 0.78 - rect.top) / Math.max(1, rect.height * 0.85)));
  }

  private setTarget(next: number): void {
    const clamped = Math.max(0.05, Math.min(1, next));
    this.targetRatio = clamped;
    if (this.reducedMotion) {
      this.currentRatio = 1;
      this.applyRatio(1);
      return;
    }
    if (this.rafId === null && typeof requestAnimationFrame !== 'undefined') {
      this.rafId = requestAnimationFrame(() => this.tick());
    }
  }

  private tick(): void {
    const diff = this.targetRatio - this.currentRatio;
    if (Math.abs(diff) < 0.002) {
      this.currentRatio = this.targetRatio;
      this.applyRatio(this.currentRatio);
      this.rafId = null;
      return;
    }
    this.currentRatio += diff * 0.18;
    this.applyRatio(this.currentRatio);
    this.rafId = requestAnimationFrame(() => this.tick());
  }

  private applyRatio(r: number): void {
    const clamped = Math.max(0.05, Math.min(1, r));
    this.ratio.set(clamped);
    const pathEl = this.pathRef()?.nativeElement;
    if (pathEl && typeof pathEl.getPointAtLength === 'function') {
      try {
        const pt = pathEl.getPointAtLength(clamped * this.totalLen);
        this.tracerX.set(Number(pt.x.toFixed(1)));
        this.tracerY.set(Number(pt.y.toFixed(1)));
      } catch {
        // jsdom SVG fallback
      }
    }
  }

  ngOnDestroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}
