import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of, timeout } from 'rxjs';
import { environment } from '../../../environments/environment';
import { FALLBACK_PROJECTS } from '../data/skills';
import { Project } from '../models/project.model';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  readonly projects = toSignal(
    inject(HttpClient)
      .get<Project[]>(`${environment.apiUrl}/projects`)
      .pipe(
        timeout(5000),
        catchError(() => of(FALLBACK_PROJECTS)),
      ),
    { initialValue: FALLBACK_PROJECTS },
  );
}
