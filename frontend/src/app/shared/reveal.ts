import { Directive, ElementRef, OnDestroy, OnInit, inject } from '@angular/core';

@Directive({ selector: '[appReveal]' })
export class Reveal implements OnInit, OnDestroy {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly observer = new IntersectionObserver(([e]) => e.isIntersecting && this.el.classList.add('in'), { threshold: 0.1 });

  ngOnInit(): void { this.observer.observe(this.el); }
  ngOnDestroy(): void { this.observer.disconnect(); }
}
