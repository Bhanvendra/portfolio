import { Component, HostListener, signal } from '@angular/core';
import { Hero } from './features/hero/hero';
import { Demo } from './features/demo/demo';
import { Skills } from './features/skills/skills';
import { Experience } from './features/experience/experience';
import { Projects } from './features/projects/projects';
import { Contact } from './features/contact/contact';

@Component({ selector: 'app-root', imports: [Hero, Demo, Skills, Experience, Projects, Contact], templateUrl: './app.html' })
export class App {
  readonly progress = signal(0);

  @HostListener('window:scroll')
  onScroll(): void {
    const d = document.documentElement;
    this.progress.set(d.scrollTop / (d.scrollHeight - d.clientHeight));
  }
}
