import {
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  computed,
  effect,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Icon } from './icon';

export type CommandAction = 'cached' | 'uncached' | 'experience' | 'projects' | 'skills' | 'education' | 'contact' | 'resume';

interface CommandItem {
  action: CommandAction;
  label: string;
  tag: string;
  keywords: string;
  tone: 'accent' | 'warn' | 'muted';
}

const COMMANDS: CommandItem[] = [
  { action: 'cached', label: 'Run cached API trace (940 ms)', tag: 'Demo', keywords: 'redis cache fast hit latency demo', tone: 'accent' },
  { action: 'uncached', label: 'Run uncached baseline (26,140 ms)', tag: 'Demo', keywords: 'slow miss mysql baseline demo', tone: 'warn' },
  { action: 'experience', label: 'Jump to Experience Roadway', tag: 'Section', keywords: 'cryotrack vitraya jiit career timeline', tone: 'muted' },
  { action: 'projects', label: 'Jump to Projects & Stack Explorer', tag: 'Section', keywords: 'github repos kafka airflow fastapi django', tone: 'muted' },
  { action: 'skills', label: 'Jump to Technical Skills', tag: 'Section', keywords: 'java python spring sql docker aws', tone: 'muted' },
  { action: 'education', label: 'Jump to Education & Certifications', tag: 'Section', keywords: 'jiit noida degree udemy ibm', tone: 'muted' },
  { action: 'contact', label: 'Jump to Contact', tag: 'Section', keywords: 'email linkedin github hire relocate', tone: 'muted' },
  { action: 'resume', label: 'Open printable Resume', tag: 'PDF', keywords: 'cv resume download print pdf', tone: 'accent' },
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
        <div #dialogCard class="cmd-card">
          <div class="cmd-head">
            <div class="cmd-title-wrap">
              <app-icon name="terminal" [size]="18" />
              <span id="cmd-title" class="cmd-title">Command Palette</span>
            </div>
            <button
              #closeBtn
              type="button"
              class="esc-btn"
              aria-label="Close command palette"
              (click)="closed.emit()"
            >
              ESC
            </button>
          </div>

          <div class="cmd-search-wrap">
            <span class="cmd-search-icon">
              <app-icon name="search" [size]="16" />
            </span>
            <label for="cmd-filter-input" class="sr-only">Filter commands</label>
            <input
              #filterInput
              id="cmd-filter-input"
              type="search"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded="true"
              aria-controls="cmd-listbox"
              [attr.aria-activedescendant]="activeOptionId()"
              class="cmd-search-input"
              placeholder="Type a command or section..."
              [ngModel]="query()"
              (ngModelChange)="onQueryChange($event)"
            />
          </div>

          <div id="cmd-listbox" class="cmd-list" role="listbox" aria-label="Commands">
            @for (item of filteredCommands(); track item.action; let i = $index) {
              <button
                type="button"
                role="option"
                [id]="'cmd-opt-' + item.action"
                [attr.aria-selected]="selectedIndex() === i"
                class="cmd-item"
                [class.selected]="selectedIndex() === i"
                (mouseenter)="selectedIndex.set(i)"
                (click)="trigger(item.action)"
              >
                <span class="cmd-item-label">{{ item.label }}</span>
                <span
                  class="cmd-item-tag"
                  [class.accent]="item.tone === 'accent'"
                  [class.warn]="item.tone === 'warn'"
                >
                  {{ item.tag }}
                </span>
              </button>
            } @empty {
              <p class="cmd-empty">No commands match "{{ query() }}"</p>
            }
          </div>
        </div>
      </div>
    }
  `,
})
export class CommandPalette implements OnDestroy {
  readonly open = input(false);
  readonly closed = output<void>();
  readonly actionSelected = output<CommandAction>();

  readonly query = signal('');
  readonly selectedIndex = signal(0);

  private readonly dialogCard = viewChild<ElementRef<HTMLElement>>('dialogCard');
  private readonly closeBtn = viewChild<ElementRef<HTMLButtonElement>>('closeBtn');
  private readonly filterInput = viewChild<ElementRef<HTMLInputElement>>('filterInput');

  private prevFocus: HTMLElement | null = null;
  private prevBodyOverflow: string | null = null;
  private shouldRestoreFocus = true;

  readonly filteredCommands = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return COMMANDS;
    return COMMANDS.filter((item) =>
      `${item.label} ${item.tag} ${item.keywords}`.toLowerCase().includes(q),
    );
  });

  readonly activeOptionId = computed(() => {
    const list = this.filteredCommands();
    if (list.length === 0) return null;
    const item = list[Math.min(this.selectedIndex(), list.length - 1)];
    return `cmd-opt-${item.action}`;
  });

  constructor() {
    effect(() => {
      if (this.open()) {
        this.shouldRestoreFocus = true;
        this.prevFocus =
          typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;
        this.lockBodyScroll();
        this.query.set('');
        this.selectedIndex.set(0);
        queueMicrotask(() => this.filterInput()?.nativeElement.focus());
      } else {
        this.unlockBodyScroll();
        if (this.shouldRestoreFocus) {
          const target =
            this.prevFocus && this.prevFocus !== document.body
              ? this.prevFocus
              : document.querySelector<HTMLElement>('.cmd-trigger');
          this.prevFocus = null;
          queueMicrotask(() => target?.focus());
        } else {
          this.prevFocus = null;
        }
      }
    });
  }

  onQueryChange(value: string): void {
    this.query.set(value);
    this.selectedIndex.set(0);
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closed.emit();
    }
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if (!this.open()) return;

    if (event.key === 'Tab') {
      this.trapFocus(event);
      return;
    }

    const list = this.filteredCommands();
    if (event.key === 'Escape') {
      event.preventDefault();
      this.closed.emit();
    } else if (event.key === 'ArrowDown' && list.length > 0) {
      event.preventDefault();
      this.selectedIndex.update((i) => (i + 1) % list.length);
    } else if (event.key === 'ArrowUp' && list.length > 0) {
      event.preventDefault();
      this.selectedIndex.update((i) => (i - 1 + list.length) % list.length);
    } else if (event.key === 'Enter' && list.length > 0) {
      if (
        event.target === this.closeBtn()?.nativeElement ||
        (event.target instanceof HTMLElement && event.target.classList.contains('cmd-item'))
      ) {
        return;
      }
      event.preventDefault();
      this.trigger(list[Math.min(this.selectedIndex(), list.length - 1)].action);
    }
  }

  trigger(action: CommandAction): void {
    this.shouldRestoreFocus = false;
    this.actionSelected.emit(action);
    this.closed.emit();
  }

  private trapFocus(event: KeyboardEvent): void {
    const card = this.dialogCard()?.nativeElement;
    if (!card) return;
    const focusables = Array.from(
      card.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), a[href]'),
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
