import { Component } from '@angular/core';
import { SKILL_GROUPS } from '../../core/data/skills';
import { Icon } from '../../shared/icon';
import { Reveal } from '../../shared/reveal';

@Component({
  selector: 'app-skills',
  imports: [Reveal, Icon],
  templateUrl: './skills.html',
})
export class Skills {
  readonly groups = SKILL_GROUPS;
}
