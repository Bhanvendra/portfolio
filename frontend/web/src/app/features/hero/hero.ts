import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { MARQUEE_STACK } from '../../core/data/skills';
import { Icon } from '../../shared/icon';
import { HardwareBench } from './hardware-bench';

interface ImpactMetric {
  value: string;
  label: string;
}

const IMPACT_METRICS: ImpactMetric[] = [
  { value: '96%', label: 'LATENCY CUT' },
  { value: '100+', label: 'REST APIS BUILT' },
  { value: '100+', label: 'INCIDENTS RCA' },
  { value: '04', label: 'FASTAPI / LLM ENGINES' },
];

@Component({
  selector: 'app-hero',
  imports: [Icon, HardwareBench],
  templateUrl: './hero.html',
})
export class Hero implements OnInit, OnDestroy {
  readonly marqueeItems = MARQUEE_STACK;
  readonly metrics = IMPACT_METRICS;
  readonly istTime = signal('');

  private clockTimer?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    this.updateClock();
    this.clockTimer = setInterval(() => this.updateClock(), 30000);
  }

  private updateClock(): void {
    try {
      const formatted = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(new Date());
      this.istTime.set(formatted);
    } catch {
      this.istTime.set('');
    }
  }

  ngOnDestroy(): void {
    clearInterval(this.clockTimer);
  }
}
