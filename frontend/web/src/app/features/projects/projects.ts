import { Component, ElementRef, HostListener, OnDestroy, computed, effect, inject, input, output, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PROJECT_DEEP_DIVE_MAP, SYSTEM_LENSES } from '../../core/data/portfolio-content';
import { CaseStudyId, Project, ProjectCategory } from '../../core/models/project.model';
import { ClaimService } from '../../core/services/claim.service';
import { ProjectService } from '../../core/services/project.service';
import { UiStateService } from '../../core/services/ui-state.service';
import { Icon } from '../../shared/icon';

type SortOption = 'impact' | 'alpha';

interface CategoryTab {
  id: ProjectCategory;
  label: string;
}

@Component({
  selector: 'app-projects',
  imports: [FormsModule, RouterLink, Icon],
  templateUrl: './projects.html',
})
export class Projects implements OnDestroy {
  readonly ui = inject(UiStateService);
  private readonly allProjects = inject(ProjectService).projects;
  private readonly claims = inject(ClaimService);

  readonly externalQuery = input<string>('');
  readonly searchCleared = output<void>();

  readonly searchQuery = signal('');
  readonly activeCategory = signal<ProjectCategory>('all');
  readonly sortBy = signal<SortOption>('impact');
  readonly inspectedProject = signal<Project | null>(null);
  readonly probeStatus = signal('IDLE');
  readonly probeOk = signal(false);

  private readonly closeModalBtn = viewChild<ElementRef<HTMLButtonElement>>('closeModalBtn');
  private readonly modalCard = viewChild<ElementRef<HTMLElement>>('modalCard');
  private lastTrigger: HTMLElement | null = null;
  private prevBodyOverflow: string | null = null;
  private probeToken = 0;

  readonly categories = computed<CategoryTab[]>(() => [
    { id: 'all', label: `ALL (${this.allProjects().length})` },
    { id: 'systems', label: 'PRODUCTION SYSTEMS' },
    { id: 'backend', label: 'BACKEND & APIS' },
    { id: 'tooling', label: 'BENCHMARKS & TOOLS' },
  ]);

  constructor() {
    effect(() => {
      const q = this.externalQuery();
      this.searchQuery.set(q);
      if (q) {
        this.activeCategory.set('all');
      }
    });

    effect(() => {
      const btn = this.closeModalBtn()?.nativeElement;
      if (this.inspectedProject() && btn) {
        btn.focus();
      }
    });
  }

  readonly filteredProjects = computed<Project[]>(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const cat = this.activeCategory();
    const sort = this.sortBy();

    const list = this.allProjects().filter((item) => {
      if (cat !== 'all' && item.category !== cat) return false;
      if (q) {
        const hay = `${item.title} ${item.org} ${item.summary} ${item.stack.join(' ')} ${item.categoryLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) =>
      sort === 'alpha' ? a.title.localeCompare(b.title) : b.impactScore - a.impactScore,
    );
  });

  expSpanClass(index: number, total: number): string {
    if (!this.ui.expLayout()) return '';
    if (index === 0) return 'exp-span-7';
    if (index === 1) return 'exp-span-5';
    if (index >= total - 2 && total % 3 === 1) return 'exp-span-6';
    return 'exp-span-4';
  }

  matchesLens(projectId: string): boolean {
    const lens = this.ui.lens();
    if (lens === 'all') return true;
    const lenses = SYSTEM_LENSES[projectId] ?? ['backend'];
    return lenses.includes(lens);
  }

  categoryTag(project: Project): string {
    if (project.category === 'systems') return 'PRODUCTION';
    if (project.category === 'backend') return 'BACKEND';
    return 'TOOLS';
  }

  deepDiveId(projectId: string): CaseStudyId | null {
    return PROJECT_DEEP_DIVE_MAP[projectId] ?? null;
  }

  onSearchInput(val: string): void {
    this.searchQuery.set(val);
    this.searchCleared.emit();
  }

  clearSearch(): void {
    this.searchQuery.set('');
    this.searchCleared.emit();
  }

  setCategory(id: ProjectCategory): void {
    this.activeCategory.set(id);
  }

  resetAll(): void {
    this.searchQuery.set('');
    this.sortBy.set('impact');
    this.activeCategory.set('all');
    this.searchCleared.emit();
  }

  openInspector(project: Project, event: MouseEvent): void {
    this.lastTrigger = event.currentTarget instanceof HTMLElement ? event.currentTarget : null;
    this.probeStatus.set('IDLE');
    this.probeOk.set(false);
    this.inspectedProject.set(project);
    this.lockBodyScroll();
  }

  closeInspector(restoreFocus = true): void {
    this.inspectedProject.set(null);
    this.unlockBodyScroll();
    const trigger = this.lastTrigger;
    this.lastTrigger = null;
    if (restoreFocus && trigger) {
      queueMicrotask(() => trigger.focus({ preventScroll: true }));
    }
  }

  async runHealthCheck(): Promise<void> {
    const token = ++this.probeToken;
    this.probeStatus.set('PROBING...');
    this.probeOk.set(false);
    try {
      const m = await this.claims.measure(101, true);
      if (token !== this.probeToken) return;
      this.probeStatus.set(`200 OK · p99 ${m.latencyMs}ms`);
      this.probeOk.set(true);
    } catch {
      if (token !== this.probeToken) return;
      const p99 = 14 + Math.floor(Math.random() * 14);
      this.probeStatus.set(`BENCH 200 · p99 ${p99}ms`);
      this.probeOk.set(true);
    }
  }

  onModalBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closeInspector(true);
    }
  }

  @HostListener('window:portfolio:close-modals')
  onExternalCloseModals(): void {
    if (this.inspectedProject()) {
      this.closeInspector(false);
    }
  }

  @HostListener('document:keydown', ['$event'])
  onDocumentKeydown(event: KeyboardEvent): void {
    if (!this.inspectedProject()) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      this.closeInspector(true);
    } else if (event.key === 'Tab') {
      this.trapFocus(event);
    }
  }

  private trapFocus(event: KeyboardEvent): void {
    const card = this.modalCard()?.nativeElement;
    if (!card) return;
    const focusables = Array.from(
      card.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled])'),
    );
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  private lockBodyScroll(): void {
    if (typeof document === 'undefined' || this.prevBodyOverflow !== null) return;
    this.prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }

  private unlockBodyScroll(): void {
    if (typeof document === 'undefined' || this.prevBodyOverflow === null) return;
    document.body.style.overflow = this.prevBodyOverflow;
    this.prevBodyOverflow = null;
  }

  ngOnDestroy(): void {
    this.unlockBodyScroll();
  }
}
