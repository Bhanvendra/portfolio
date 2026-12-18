import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, OnInit, effect, signal, viewChild } from '@angular/core';
import { Contact } from './features/contact/contact';
import { Demo } from './features/demo/demo';
import { Education } from './features/education/education';
import { Experience } from './features/experience/experience';
import { Hero } from './features/hero/hero';
import { Projects } from './features/projects/projects';
import { Skills } from './features/skills/skills';
import { CommandAction, CommandPalette } from './shared/command-palette';

interface NavLink {
  id: string;
  label: string;
}

const NAV_LINKS: NavLink[] = [
  { id: 'demo', label: 'TRACE' },
  { id: 'experience', label: 'EXPERIENCE' },
  { id: 'projects', label: 'SYSTEMS' },
  { id: 'skills', label: 'SKILLS' },
  { id: 'contact', label: 'CONTACT' },
];

@Component({
  selector: 'app-root',
  imports: [Hero, Demo, Experience, Projects, Skills, Education, Contact, CommandPalette],
  templateUrl: './app.html',
})
export class App implements OnInit, AfterViewInit, OnDestroy {
  readonly navLinks = NAV_LINKS;
  readonly progress = signal(0);
  readonly cmdOpen = signal(false);
  readonly activeSection = signal<string>('');
  readonly shortcutHint = signal('Cmd+K');
  readonly scrolled = signal(false);
  readonly pillLeft = signal(0);
  readonly pillWidth = signal(0);
  readonly pillVisible = signal(false);

  private readonly demoRef = viewChild(Demo);
  private readonly projectsRef = viewChild(Projects);
  private readonly navRef = viewChild<ElementRef<HTMLElement>>('primaryNav');
  private reducedMotion = false;
  private sectionObserver?: IntersectionObserver;

  constructor() {
    effect(() => {
      const section = this.activeSection();
      this.scrolled();
      queueMicrotask(() => this.updateNavPill(section));
    });
  }

  ngOnInit(): void {
    if (typeof window !== 'undefined') {
      this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    }
    if (typeof navigator !== 'undefined') {
      const navWithUAData = navigator as Navigator & { userAgentData?: { platform?: string } };
      const platform = navWithUAData.userAgentData?.platform || navigator.userAgent || '';
      const isApple = /mac|iphone|ipad|ipod/i.test(platform);
      this.shortcutHint.set(isApple ? 'Cmd+K' : 'Ctrl+K');
    }
  }

  ngAfterViewInit(): void {
    this.updateScrollProgress();
    this.observeActiveSection();
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.updateScrollProgress();
  }

  @HostListener('window:resize')
  onResize(): void {
    this.updateNavPill(this.activeSection());
    if (typeof requestAnimationFrame !== 'undefined') {
      requestAnimationFrame(() => this.updateNavPill(this.activeSection()));
    }
  }

  @HostListener('document:keydown', ['$event'])
  onGlobalKeydown(event: KeyboardEvent): void {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (this.cmdOpen()) {
        this.closeCommandPalette();
      } else {
        this.openCommandPalette();
      }
    }
  }

  openCommandPalette(): void {
    this.projectsRef()?.closeInspector(false);
    this.cmdOpen.set(true);
  }

  closeCommandPalette(): void {
    this.cmdOpen.set(false);
  }

  handleCommand(action: CommandAction): void {
    if (action === 'resume') {
      window.open('resume.html', '_blank', 'noopener,noreferrer');
      return;
    }
    if (action === 'cached' || action === 'uncached') {
      document.getElementById('demo')?.scrollIntoView({ behavior: this.reducedMotion ? 'auto' : 'smooth' });
      void this.demoRef()?.runMode(action);
      return;
    }

    document.getElementById(action)?.scrollIntoView({ behavior: this.reducedMotion ? 'auto' : 'smooth' });
  }

  private updateNavPill(sectionId: string): void {
    const nav = this.navRef()?.nativeElement;
    if (!nav || !sectionId) {
      this.pillVisible.set(false);
      return;
    }
    const activeLink = nav.querySelector<HTMLAnchorElement>(`a[href="#${sectionId}"]`);
    if (!activeLink || activeLink.offsetWidth === 0) {
      this.pillVisible.set(false);
      return;
    }
    this.pillLeft.set(activeLink.offsetLeft);
    this.pillWidth.set(activeLink.offsetWidth);
    this.pillVisible.set(true);
  }

  private observeActiveSection(): void {
    if (typeof IntersectionObserver === 'undefined' || typeof document === 'undefined') return;

    this.sectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) {
          this.activeSection.set(visible.target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0, 0.2, 0.5] },
    );

    for (const link of this.navLinks) {
      const el = document.getElementById(link.id);
      if (el) this.sectionObserver.observe(el);
    }
  }

  private updateScrollProgress(): void {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    this.progress.set(Number(ratio.toFixed(4)));
    this.scrolled.set(window.scrollY >= 24);
    if (window.scrollY < 160) {
      this.activeSection.set('');
    } else if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40) {
      this.activeSection.set('contact');
    }
  }

  ngOnDestroy(): void {
    this.sectionObserver?.disconnect();
  }
}
