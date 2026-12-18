import { Directive, ElementRef, HostListener, OnDestroy, OnInit, inject } from '@angular/core';

@Directive({ selector: '[appReveal]' })
export class Reveal implements OnInit, OnDestroy {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private observer?: IntersectionObserver;
  private revealed = false;

  ngOnInit(): void {
    this.el.classList.add('motion-reveal');
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reduced || typeof IntersectionObserver === 'undefined') {
      this.revealNow();
      return;
    }

    const vh = window.innerHeight || 800;
    const rect = this.el.getBoundingClientRect();
    if (rect.top < vh) {
      this.revealNow();
      return;
    }

    this.el.classList.add('is-pending');
    this.observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting || entry.boundingClientRect.bottom <= 0) {
          this.revealNow();
        }
      },
      { threshold: 0, rootMargin: '0px 0px -24px 0px' },
    );
    this.observer.observe(this.el);
  }

  @HostListener('window:scroll')
  onScroll(): void {
    if (this.revealed) return;
    const rect = this.el.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    if (rect.top < vh) {
      this.revealNow();
    }
  }

  private revealNow(): void {
    this.revealed = true;
    this.el.classList.remove('is-pending');
    this.el.classList.add('is-visible');
    this.observer?.disconnect();
    this.observer = undefined;
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
