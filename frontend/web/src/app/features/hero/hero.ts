import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { MARQUEE_STACK } from '../../core/data/skills';
import { Icon } from '../../shared/icon';
import { TopologyCanvas } from './topology-canvas';

interface ImpactMetric {
  value: string;
  label: string;
}

const IMPACT_METRICS: ImpactMetric[] = [
  { value: '96%', label: 'API latency cut (26s → 1s)' },
  { value: '50+', label: 'Production REST APIs' },
  { value: '100+', label: 'Incidents RCA’d' },
  { value: '4', label: 'FastAPI / LLM engines' },
];

@Component({
  selector: 'app-hero',
  imports: [Icon, TopologyCanvas],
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
