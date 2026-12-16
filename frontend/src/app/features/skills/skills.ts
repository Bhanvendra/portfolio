import { Component } from '@angular/core';
import { SKILLS } from '../../core/data/skills';
import { Reveal } from '../../shared/reveal';

@Component({ selector: 'app-skills', imports: [Reveal], templateUrl: './skills.html' })
export class Skills {
  readonly skills = [...SKILLS, ...SKILLS];
}
