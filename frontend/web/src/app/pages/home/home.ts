import { AfterViewInit, Component, HostListener, OnDestroy, OnInit, inject, signal, viewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { UiStateService } from '../../core/services/ui-state.service';
import { Contact } from '../../features/contact/contact';
import { Demo } from '../../features/demo/demo';
import { Experience } from '../../features/experience/experience';
import { Hero } from '../../features/hero/hero';
import { Projects } from '../../features/projects/projects';
import { Skills } from '../../features/skills/skills';
import { Icon } from '../../shared/icon';

interface NavLink {
  id: string;
  label: string;
}

const NAV_LINKS: NavLink[] = [
  { id: 'trace', label: 'TRACE' },
  { id: 'experience', label: 'EXPERIENCE' },
  { id: 'systems', label: 'SYSTEMS' },
  { id: 'skills', label: 'SKILLS' },
  { id: 'contact', label: 'CONTACT' },
];

@Component({
  selector: 'app-home-page',
  imports: [Hero, Demo, Experience, Projects, Skills, Contact, Icon],
  template: `
    <div class="page-shell swiss-grid-bg">
      <header class="site-header">
        <div class="container header-inner">
          <button type="button" class="brand-link" (click)="scrollTop()">
            <span class="brand-dot" aria-hidden="true"></span>
            <span class="brand-name">Bhanvendra Singh</span>
            <span class="brand-loc">GURGAON, IN</span>
          </button>

          <nav aria-label="Primary navigation" class="primary-nav">
            @for (link of navLinks; track link.id) {
              <button
                type="button"
                class="nav-link"
                [class.active]="activeSection() === link.id"
                [attr.aria-current]="activeSection() === link.id ? 'true' : null"
                (click)="scrollToSection(link.id)"
              >
                {{ link.label }}
              </button>
            }
          </nav>

          <div class="header-actions">
            <button
              type="button"
              class="header-tool-btn theme-btn"
              [class.is-dark]="ui.darkMode()"
              [attr.aria-pressed]="ui.darkMode()"
              [attr.aria-label]="ui.darkMode() ? 'Toggle light mode' : 'Toggle dark mode'"
              (click)="ui.toggleTheme()"
            >
              <app-icon [name]="ui.darkMode() ? 'light_mode' : 'dark_mode'" [size]="14" />
              <span class="tool-lbl">{{ ui.darkMode() ? 'LIGHT' : 'DARK' }}</span>
            </button>

            <button
              type="button"
              class="header-tool-btn exp-btn"
              [class.active]="ui.expLayout()"
              [attr.aria-pressed]="ui.expLayout()"
              aria-label="Toggle experimental layout"
              (click)="ui.toggleExpLayout()"
            >
              <app-icon name="grid_view" [size]="14" />
              <span class="tool-lbl">{{ ui.expLayout() ? 'EXP: ON' : 'EXP' }}</span>
            </button>

            <button
              type="button"
              class="cmd-trigger"
              aria-label="Open quick jump command palette"
              (click)="openCmd()"
            >
              <span>{{ shortcutHint() }}</span>
            </button>
          </div>
        </div>
        <div class="scroll-progress-track" aria-hidden="true">
          <div class="scroll-progress-bar" [style.transform]="'scaleX(' + ui.scrollProgress() + ')'"></div>
        </div>
      </header>

      @if (ui.expLayout()) {
        <div class="exp-telemetry-bar">
          <div class="container exp-telemetry-inner">
            <div class="exp-telemetry-left">
              <span class="brand-dot" aria-hidden="true"></span>
              <span class="exp-telemetry-tag">EXPERIMENTAL_LAYOUT // BENTO_TELEMETRY_ON</span>
            </div>
            <div class="exp-telemetry-right tabular">
              <span>SUBGRID: 18PX / 72PX</span>
              <span>VIEWPORT: {{ viewportWidth() }}PX</span>
            </div>
          </div>
        </div>
      }

      <main id="top" class="page-main">
        <app-hero (navigateSection)="scrollToSection($event)" />
        <app-demo />
        <app-experience />
        <app-projects [externalQuery]="crossFilterSkill()" (searchCleared)="onSearchCleared()" />
        <app-skills [selectedSkill]="crossFilterSkill()" (skillSelected)="onSkillFilter($event)" />
      </main>

      <app-contact />
    </div>
  `,
})
export class HomePage implements OnInit, AfterViewInit, OnDestroy {
  readonly ui = inject(UiStateService);
  private readonly route = inject(ActivatedRoute);

  readonly navLinks = NAV_LINKS;
  readonly activeSection = signal('');
  readonly crossFilterSkill = signal('');
  readonly viewportWidth = signal(1280);
  readonly shortcutHint = signal('CTRL+K');

  private readonly projectsRef = viewChild(Projects);
  private fragSub?: Subscription;

  ngOnInit(): void {
    if (typeof window !== 'undefined') {
      this.viewportWidth.set(window.innerWidth);
    }
    if (typeof navigator !== 'undefined') {
      const navWithUAData = navigator as Navigator & { userAgentData?: { platform?: string } };
      const platform = navWithUAData.userAgentData?.platform || navigator.userAgent || '';
      const isApple = /mac|iphone|ipad|ipod/i.test(platform);
      this.shortcutHint.set(isApple ? 'CMD+K' : 'CTRL+K');
    }
  }

  ngAfterViewInit(): void {
    this.ui.updateScrollProgress();
    this.updateScrollSpy();
    this.fragSub = this.route.fragment.subscribe((frag) => {
      if (frag) {
        setTimeout(() => this.scrollToSection(frag), 80);
      }
    });
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.ui.updateScrollProgress();
    this.updateScrollSpy();
  }

  @HostListener('window:resize')
  onResize(): void {
    if (typeof window !== 'undefined') {
      this.viewportWidth.set(window.innerWidth);
    }
  }

  scrollTop(): void {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }

  scrollToSection(id: string): void {
    if (typeof document === 'undefined') return;
    const el = document.getElementById(id);
    if (!el) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    el.scrollIntoView?.({ behavior: reduced ? 'auto' : 'smooth' });
  }

  onSkillFilter(term: string): void {
    this.crossFilterSkill.set(term);
    if (term) {
      this.scrollToSection('systems');
    }
  }

  onSearchCleared(): void {
    if (this.crossFilterSkill()) {
      this.crossFilterSkill.set('');
    }
  }

  openCmd(): void {
    this.projectsRef()?.closeInspector(false);
    window.dispatchEvent(new CustomEvent('portfolio:open-cmd'));
  }

  closeModals(): void {
    this.projectsRef()?.closeInspector(false);
  }

  private updateScrollSpy(): void {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;
    if (window.scrollY < 160) {
      this.activeSection.set('');
      return;
    }
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40) {
      this.activeSection.set('contact');
      return;
    }
    let current = '';
    for (const link of this.navLinks) {
      const el = document.getElementById(link.id);
      if (el && el.getBoundingClientRect().top <= 160) {
        current = link.id;
      }
    }
    this.activeSection.set(current);
  }

  ngOnDestroy(): void {
    this.fragSub?.unsubscribe();
  }
}
