import { Component, HostListener, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { UiStateService } from './core/services/ui-state.service';
import { CommandAction, CommandPalette } from './shared/command-palette';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommandPalette],
  templateUrl: './app.html',
})
export class App {
  private readonly router = inject(Router);
  private readonly ui = inject(UiStateService);

  readonly cmdOpen = signal(false);

  @HostListener('window:portfolio:open-cmd')
  onOpenCmdEvent(): void {
    this.cmdOpen.set(true);
  }

  @HostListener('document:keydown', ['$event'])
  onGlobalKeydown(event: KeyboardEvent): void {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (!this.cmdOpen()) {
        window.dispatchEvent(new CustomEvent('portfolio:close-modals'));
      }
      this.cmdOpen.update((v) => !v);
    }
  }

  closeCommandPalette(): void {
    this.cmdOpen.set(false);
  }

  handleCommand(action: CommandAction): void {
    if (action === 'toggle-theme') {
      this.ui.toggleTheme();
      return;
    }
    if (action === 'toggle-exp') {
      this.ui.toggleExpLayout();
      return;
    }
    if (action === 'resume') {
      window.open('resume.html', '_blank', 'noopener,noreferrer');
      return;
    }
    if (action === 'case-study') {
      void this.router.navigate(['/case-study']);
      return;
    }
    if (action === 'skills-page') {
      void this.router.navigate(['/skills']);
      return;
    }

    // Section navigation on Page 1
    if (this.router.url.split('?')[0].split('#')[0] === '/') {
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
      document.getElementById(action)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    } else {
      void this.router.navigate(['/'], { fragment: action });
    }
  }
}
