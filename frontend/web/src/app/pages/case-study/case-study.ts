import { Component, HostListener, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { CASE_STUDIES, CASE_STUDY_LIST } from '../../core/data/portfolio-content';
import { CaseStudy, CaseStudyId } from '../../core/models/project.model';
import { UiStateService } from '../../core/services/ui-state.service';
import { Icon } from '../../shared/icon';

@Component({
  selector: 'app-case-study-page',
  imports: [RouterLink, Icon],
  templateUrl: './case-study.html',
})
export class CaseStudyPage implements OnInit, OnDestroy {
  readonly ui = inject(UiStateService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly studies = CASE_STUDY_LIST;
  readonly activeId = signal<CaseStudyId>('claims');
  readonly activeNodeIdx = signal(0);
  readonly activeRps = signal<'50' | '250' | '500'>('50');
  readonly packetFill = signal(0.75);
  readonly packetStatus = signal('HIT AT NODE 03 · 940 ms');
  readonly timingHeader = signal(CASE_STUDIES.claims.cachedTimingHeader);
  readonly logOutput = signal(CASE_STUDIES.claims.cachedSteps.map((s) => s.log).join('\n'));

  private querySub?: Subscription;
  private packetTimers: ReturnType<typeof setTimeout>[] = [];

  readonly study = computed<CaseStudy>(() => CASE_STUDIES[this.activeId()]);
  readonly activeNode = computed(() => this.study().nodes[this.activeNodeIdx()] ?? this.study().nodes[0]);
  readonly activeRpsTier = computed(
    () => this.study().rpsTiers.find((t) => t.rps === this.activeRps()) ?? this.study().rpsTiers[0],
  );

  ngOnInit(): void {
    this.ui.updateScrollProgress();
    this.querySub = this.route.queryParamMap.subscribe((params) => {
      const raw = (params.get('case') ?? '').toLowerCase();
      const normalized: CaseStudyId =
        raw === 'cryotrack' ? 'cryotrack' : raw === 'pipeline' || raw === 'kafka' ? 'pipeline' : 'claims';
      if (normalized !== this.activeId()) {
        this.applyStudy(normalized);
      } else {
        this.resetTelemetry(CASE_STUDIES[normalized]);
      }
    });
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.ui.updateScrollProgress();
  }

  selectStudy(id: CaseStudyId): void {
    this.applyStudy(id);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { case: id },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  selectNode(idx: number): void {
    this.activeNodeIdx.set(idx);
  }

  selectRps(rps: '50' | '250' | '500'): void {
    this.activeRps.set(rps);
  }

  firePacket(primaryPath: boolean): void {
    this.clearTimers();
    const cs = this.study();
    const steps = primaryPath ? cs.cachedSteps : cs.uncachedSteps;
    this.timingHeader.set(primaryPath ? cs.cachedTimingHeader : cs.uncachedTimingHeader);
    this.logOutput.set('');

    const reduced =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
    if (reduced) {
      const last = steps[steps.length - 1];
      this.activeNodeIdx.set(last.nodeIdx);
      this.packetFill.set(last.fill);
      this.packetStatus.set(last.status);
      this.logOutput.set(steps.map((s) => s.log).join('\n'));
      return;
    }

    steps.forEach((step, i) => {
      const timer = setTimeout(() => {
        this.activeNodeIdx.set(step.nodeIdx);
        this.packetFill.set(step.fill);
        this.packetStatus.set(step.status);
        this.logOutput.update((prev) => (prev ? `${prev}\n${step.log}` : step.log));
      }, i * 240);
      this.packetTimers.push(timer);
    });
  }

  private applyStudy(id: CaseStudyId): void {
    this.clearTimers();
    this.activeId.set(id);
    this.activeNodeIdx.set(0);
    this.activeRps.set('50');
    this.resetTelemetry(CASE_STUDIES[id]);
  }

  private resetTelemetry(cs: CaseStudy): void {
    const last = cs.cachedSteps[cs.cachedSteps.length - 1];
    this.packetFill.set(last.fill);
    this.packetStatus.set(last.status);
    this.timingHeader.set(cs.cachedTimingHeader);
    this.logOutput.set(cs.cachedSteps.map((s) => s.log).join('\n'));
  }

  private clearTimers(): void {
    for (const t of this.packetTimers) clearTimeout(t);
    this.packetTimers = [];
  }

  ngOnDestroy(): void {
    this.clearTimers();
    this.querySub?.unsubscribe();
  }
}
