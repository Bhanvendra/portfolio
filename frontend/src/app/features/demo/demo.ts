import { Component, inject, signal } from '@angular/core';
import { Reveal } from '../../shared/reveal';
import { ClaimService } from '../../core/services/claim.service';

@Component({ selector: 'app-demo', imports: [Reveal], templateUrl: './demo.html' })
export class Demo {
  private readonly claims = inject(ClaimService);
  readonly nodes = ['Angular', 'Controller', 'Cache', 'Repository'];
  readonly step = signal(-1);
  readonly busy = signal(false);
  readonly result = signal('Ready');

  async run(cached: boolean): Promise<void> {
    this.busy.set(true);
    this.result.set('Calling API');
    this.step.set(1);
    try {
      const ms = await this.claims.measure(101, cached);
      this.step.set(cached ? 2 : 3);
      this.result.set(`${ms} ms`);
    } catch {
      this.result.set('API is waking up or offline. Try again.');
    } finally {
      this.busy.set(false);
    }
  }
}
