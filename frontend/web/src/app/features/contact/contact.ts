import { Component, OnDestroy, signal } from '@angular/core';
import { Icon } from '../../shared/icon';
import { Reveal } from '../../shared/reveal';

const EMAIL = 'Bhanvendra1803@gmail.com';

@Component({
  selector: 'app-contact',
  imports: [Reveal, Icon],
  templateUrl: './contact.html',
})
export class Contact implements OnDestroy {
  readonly email = EMAIL;
  readonly copyState = signal<'idle' | 'copied' | 'failed'>('idle');
  readonly copyMessage = signal('');
  private resetTimer?: ReturnType<typeof setTimeout>;

  async copyEmail(): Promise<void> {
    let ok = false;

    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      let raceTimer: ReturnType<typeof setTimeout> | undefined;
      try {
        await Promise.race([
          navigator.clipboard.writeText(this.email),
          new Promise<never>((_, reject) => {
            raceTimer = setTimeout(() => reject(new Error('timeout')), 350);
          }),
        ]);
        ok = true;
      } catch {
        ok = false;
      } finally {
        clearTimeout(raceTimer);
      }
    }

    if (!ok && typeof document !== 'undefined') {
      const area = document.createElement('textarea');
      area.value = this.email;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
      area.remove();
    }

    this.copyState.set(ok ? 'copied' : 'failed');
    this.copyMessage.set(ok ? 'Email address copied to clipboard.' : 'Copy failed — email is ' + this.email);
    clearTimeout(this.resetTimer);
    this.resetTimer = setTimeout(() => {
      this.copyState.set('idle');
      this.copyMessage.set('');
    }, 2000);
  }

  ngOnDestroy(): void {
    clearTimeout(this.resetTimer);
  }
}
