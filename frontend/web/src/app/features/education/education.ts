import { Component } from '@angular/core';
import { CERTIFICATIONS } from '../../core/data/skills';
import { Icon } from '../../shared/icon';
import { Reveal } from '../../shared/reveal';

@Component({
  selector: 'app-education',
  imports: [Reveal, Icon],
  templateUrl: './education.html',
})
export class Education {
  readonly certifications = CERTIFICATIONS;
}
