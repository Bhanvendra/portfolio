import { Component, ElementRef, HostListener, OnDestroy, computed, effect, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { STACK_FILTERS } from '../../core/data/skills';
import { Project, ProjectCategory } from '../../core/models/project.model';
import { ProjectService } from '../../core/services/project.service';
import { Icon } from '../../shared/icon';
import { Reveal } from '../../shared/reveal';

type SortOption = 'impact' | 'newest' | 'name';

interface CategoryTab {
  id: ProjectCategory;
  label: string;
}

@Component({
  selector: 'app-projects',
  imports: [FormsModule, Reveal, Icon],
  templateUrl: './projects.html',
})
export class Projects implements OnDestroy {
  private readonly allProjects = inject(ProjectService).projects;
  private lastTrigger: HTMLElement | null = null;
  private prevBodyOverflow: string | null = null;

  readonly stackFilters = STACK_FILTERS;
  readonly categories = computed<CategoryTab[]>(() => [
    { id: 'all', label: `All (${this.allProjects().length})` },
    { id: 'systems', label: 'Production Systems' },
    { id: 'backend', label: 'Backend & APIs' },
    { id: 'frontend', label: 'Frontend & Mobile' },
    { id: 'tooling', label: 'Benchmarks & Tools' },
  ]);

  readonly searchQuery = signal('');
  readonly activeCategory = signal<ProjectCategory>('all');
  readonly activeStacks = signal<ReadonlySet<string>>(new Set());
  readonly sortBy = signal<SortOption>('impact');
  readonly inspectedProject = signal<Project | null>(null);

  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');
  private readonly closeModalBtn = viewChild<ElementRef<HTMLButtonElement>>('closeModalBtn');
  private readonly modalCard = viewChild<ElementRef<HTMLElement>>('modalCard');

  readonly isBentoLayout = computed(
    () =>
      this.activeCategory() === 'all' &&
      this.searchQuery().trim().length === 0 &&
      this.activeStacks().size === 0 &&
      this.sortBy() === 'impact',
  );

  constructor() {
    effect(() => {
      const btn = this.closeModalBtn()?.nativeElement;
      if (this.inspectedProject() && btn) {
        btn.focus();
      }
    });
  }

  readonly filteredProjects = computed<Project[]>(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const category = this.activeCategory();
    const stacks = this.activeStacks();
    const sort = this.sortBy();

    const list = this.allProjects().filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      for (const reqStack of stacks) {
        if (!item.stack.includes(reqStack)) return false;
      }
      if (query) {
        const hay = `${item.title} ${item.org} ${item.summary} ${item.stack.join(' ')} ${item.categoryLabel}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sort === 'newest') return b.yearOrder - a.yearOrder;
      if (sort === 'name') return a.title.localeCompare(b.title);
      return b.impactScore - a.impactScore;
    });
  });

  isBentoWide(item: Project): boolean {
    return (
      this.isBentoLayout() &&
      (item.id === 'claims-overhaul' || item.id === 'claims-data-pipeline')
    );
  }

  onGridPointerMove(event: PointerEvent): void {
    if (event.pointerType === 'touch') return;
    const grid = event.currentTarget as HTMLElement;
    const cards = grid.querySelectorAll<HTMLElement>('.project-card');
    for (const card of cards) {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${(event.clientX - r.left).toFixed(1)}px`);
      card.style.setProperty('--my', `${(event.clientY - r.top).toFixed(1)}px`);
    }
  }

  setCategory(id: ProjectCategory): void {
    this.activeCategory.set(id);
  }

  onCategoryKeydown(event: KeyboardEvent, index: number): void {
    const tabs = this.categories();
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    else return;

    event.preventDefault();
    const target = tabs[next];
    this.activeCategory.set(target.id);
    document.getElementById(`cat-tab-${target.id}`)?.focus();
  }

  isStackActive(stack: string): boolean {
    return this.activeStacks().has(stack);
  }

  toggleStack(stack: string): void {
    const next = new Set(this.activeStacks());
    if (next.has(stack)) next.delete(stack);
    else next.add(stack);
    this.activeStacks.set(next);
  }

  clearSearch(): void {
    this.searchQuery.set('');
    this.searchInput()?.nativeElement.focus();
  }

  resetAll(): void {
    this.searchQuery.set('');
    this.activeCategory.set('all');
    this.activeStacks.set(new Set());
    this.sortBy.set('impact');
  }

  openInspector(project: Project, event: MouseEvent): void {
    this.lastTrigger = event.currentTarget instanceof HTMLElement ? event.currentTarget : null;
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

  onModalBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closeInspector(true);
    }
  }

  onCtaClick(href: string): void {
    if (!href.startsWith('http')) {
      this.closeInspector(false);
    }
  }

  isExternal(href: string): boolean {
    return href.startsWith('http');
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
