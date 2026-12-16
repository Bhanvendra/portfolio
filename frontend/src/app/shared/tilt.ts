import { Directive } from '@angular/core';

@Directive({
  selector: '[appTilt]',
  host: { '(pointermove)': 'tilt($event)', '(pointerleave)': 'reset($event)' },
})
export class Tilt {
  tilt(e: PointerEvent): void {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = e.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(700px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg)`;
  }

  reset(e: PointerEvent): void { (e.currentTarget as HTMLElement).style.transform = ''; }
}
