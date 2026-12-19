import { Component, ElementRef, HostListener, OnDestroy, computed, effect, input, output, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Icon } from './icon';

export type CommandAction =
  | 'trace'
  | 'experience'
  | 'systems'
  | 'skills'
  | 'contact'
  | 'case-study'
  | 'skills-page'
  | 'toggle-theme'
  | 'toggle-exp'
  | 'resume';

interface CommandItem {
  index: string;
  action: CommandAction;
  label: string;
  tag: string;
  keywords: string;
  tone: 'accent' | 'default' | 'muted';
}

const COMMANDS: CommandItem[] = [
  { index: '01', action: 'trace', label: '// CLAIMS API TRACE', tag: 'Section', keywords: 'redis cache fast hit latency demo trace', tone: 'default' },
  { index: '02', action: 'experience', label: '// EXPERIENCE ROADWAY', tag: 'Section', keywords: 'cryotrack vitraya jiit career timeline', tone: 'default' },
  { index: '03', action: 'systems', label: '// SYSTEMS INDEX', tag: 'Section', keywords: 'github repos kafka airflow fastapi django projects', tone: 'default' },
  { index: '04', action: 'skills', label: '// CAPABILITIES MATRIX', tag: 'Section', keywords: 'java python spring sql docker aws skills', tone: 'default' },
  { index: '05', action: 'contact', label: '// CONTACT', tag: 'Section', keywords: 'email linkedin github hire relocate', tone: 'default' },
  { index: '06', action: 'case-study', label: '// CASE STUDY DEEP-DIVE (PAGE 2)', tag: 'Page', keywords: 'deep dive case study cryotrack kafka pipeline architecture', tone: 'accent' },
  { index: '07', action: 'skills-page', label: '// SKILLS BREAKDOWN (PAGE 3)', tag: 'Page', keywords: '16 skills proof inspector breakdown depth', tone: 'accent' },
  { index: '08', action: 'toggle-theme', label: '// TOGGLE DARK / LIGHT MODE', tag: 'Theme', keywords: 'dark light mode theme appearance', tone: 'accent' },
  { index: '09', action: 'toggle-exp', label: '// TOGGLE EXPERIMENTAL LAYOUT', tag: 'Layout', keywords: 'exp experimental bento grid telemetry', tone: 'accent' },
  { index: '10', action: 'resume', label: '// OPEN RESUME PDF / PRINT', tag: 'PDF', keywords: 'cv resume download print pdf', tone: 'muted' },
];

@Component({
  selector: 'app-command-palette',
  imports: [FormsModule, Icon],
  template: `
    @if (open()) {
      <div
        class="modal-backdrop top-align"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cmd-title"
        (click)="onBackdropClick($event)"
      >
        <div #panelEl class="cmd-card">
          <div class="cmd-head">
            <span id="cmd-title" class="cmd-title">QUICK JUMP</span>
            <button type="button" class="esc-btn" aria-label="Close command palette" (click)="close()">ESC</button>
          </div>

          <div class="cmd-search-wrap">
            <span class="cmd-search-icon" aria-hidden="true">
              <app-icon name="search" [size]="15" />
            </span>
            <label for="cmd-filter-input" class="sr-only">Filter commands</label>
            <input
              #filterInput
              id="cmd-filter-input"
              type="text"
              role="combobox"
              aria-expanded="true"
              aria-controls="cmd-listbox"
              [attr.aria-activedescendant]="activeOptionId()"
              class="cmd-search-input"
              placeholder="Jump to section, page, or toggle mode..."
              autocomplete="off"
              [ngModel]="query()"
              (ngModelChange)="onQueryChange($event)"
            />
          </div>

          <div id="cmd-listbox" class="cmd-list" role="listbox" aria-label="Quick jump commands">
            @for (cmd of filtered(); track cmd.action; let i = $index) {
              <button
                type="button"
                role="option"
                [id]="'cmd-opt-' + i"
                [attr.aria-selected]="activeIndex() === i"
                class="cmd-item"
                [class.selected]="activeIndex() === i"
                [class.accent]="cmd.tone === 'accent'"
                (mouseenter)="activeIndex.set(i)"
                (click)="select(cmd.action)"
              >
                <span class="cmd-item-label">{{ cmd.index }} · {{ cmd.label }}</span>
                <span class="cmd-item-tag">{{ cmd.tag }}</span>
              </button>
            } @empty {
              <p class="cmd-empty">No matching commands.</p>
            }
          </div>
        </div>
      </div>
    }
  `,
})
export class CommandPalette implements OnDestroy {
  readonly open = input.required<boolean>();
  readonly closed = output<void>();
  readonly actionSelected = output<CommandAction>();

  readonly query = signal('');
  readonly activeIndex = signal(0);

  private readonly panelEl = viewChild<ElementRef<HTMLElement>>('panelEl');
  private readonly filterInput = viewChild<ElementRef<HTMLInputElement>>('filterInput');
  private lastFocused: HTMLElement | null = null;
  private prevBodyOverflow: string | null = null;

  readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return COMMANDS;
    return COMMANDS.filter((c) => `${c.label} ${c.tag} ${c.keywords}`.toLowerCase().includes(q));
  });

  readonly activeOptionId = computed(() => {
    const list = this.filtered();
    if (list.length === 0) return null;
    const idx = Math.min(this.activeIndex(), list.length - 1);
    return `cmd-opt-${idx}`;
  });

  constructor() {
    effect(() => {
      const isOpen = this.open();
      if (isOpen) {
        this.lastFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        this.query.set('');
        this.activeIndex.set(0);
        this.lockBodyScroll();
        queueMicrotask(() => this.filterInput()?.nativeElement.focus());
      } else {
        this.unlockBodyScroll();
        const prev = this.lastFocused;
        this.lastFocused = null;
        if (prev) {
          queueMicrotask(() => {
            if (prev.isConnected) prev.focus({ preventScroll: true });
            else document.querySelector<HTMLButtonElement>('.cmd-trigger')?.focus({ preventScroll: true });
          });
        }
      }
    });
  }

  onQueryChange(val: string): void {
    this.query.set(val);
    this.activeIndex.set(0);
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.close();
    }
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if (!this.open()) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      this.close();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      const len = this.filtered().length;
      if (len > 0) this.activeIndex.update((i) => (i + 1) % len);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      const len = this.filtered().length;
      if (len > 0) this.activeIndex.update((i) => (i - 1 + len) % len);
    } else if (event.key === 'Enter') {
      const target = event.target as HTMLElement | null;
      if (target && target.closest('button')) return;
      const list = this.filtered();
      const item = list[this.activeIndex()];
      if (item) {
        event.preventDefault();
        this.select(item.action);
      }
    } else if (event.key === 'Tab') {
      this.trapFocus(event);
    }
  }

  private trapFocus(event: KeyboardEvent): void {
    const panel = this.panelEl()?.nativeElement;
    if (!panel) return;
    const focusables = Array.from(
      panel.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled])'),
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

  select(action: CommandAction): void {
    this.actionSelected.emit(action);
    this.close();
  }

  close(): void {
    this.closed.emit();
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
