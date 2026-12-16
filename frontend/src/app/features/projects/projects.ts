import { Component, inject } from '@angular/core';
import { ProjectService } from '../../core/services/project.service';
import { Tilt } from '../../shared/tilt';

@Component({ selector: 'app-projects', imports: [Tilt], templateUrl: './projects.html' })
export class Projects {
  readonly projects = inject(ProjectService).projects;
}
