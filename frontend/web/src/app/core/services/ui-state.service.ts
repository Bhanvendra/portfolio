import { Injectable, effect, signal } from '@angular/core';
import { HiringLens } from '../models/project.model';

const THEME_KEY = 'swiss-theme';
const EXP_KEY = 'swiss-exp';

@Injectable({ providedIn: 'root' })
export class UiStateService {
  readonly darkMode = signal<boolean>(this.readInitialDark());
  readonly expLayout = signal<boolean>(this.readInitialExp());
  readonly lens = signal<HiringLens>('all');
  readonly scrollProgress = signal<number>(0);

  constructor() {
    effect(() => {
      const dark = this.darkMode();
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', dark);
      }
      this.writeStorage(THEME_KEY, dark ? 'dark' : 'light');
    });

    effect(() => {
      const exp = this.expLayout();
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('exp-layout', exp);
      }
      this.writeStorage(EXP_KEY, exp ? 'on' : 'off');
    });
  }

  toggleTheme(): void {
    this.darkMode.update((v) => !v);
  }

  setTheme(dark: boolean): void {
    this.darkMode.set(dark);
  }

  toggleExpLayout(): void {
    this.expLayout.update((v) => !v);
  }

  setLens(next: HiringLens): void {
    this.lens.set(next);
  }

  updateScrollProgress(): void {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    this.scrollProgress.set(Math.max(0, Math.min(1, window.scrollY / max)));
  }

  private readInitialDark(): boolean {
    try {
      const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(THEME_KEY) : null;
      return saved === 'light' ? false : true;
    } catch {
      return true;
    }
  }

  private readInitialExp(): boolean {
    try {
      const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(EXP_KEY) : null;
      return saved === 'on';
    } catch {
      return false;
    }
  }

  private writeStorage(key: string, value: string): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(key, value);
      }
    } catch {
      // ignore private-mode quota errors
    }
  }
}
