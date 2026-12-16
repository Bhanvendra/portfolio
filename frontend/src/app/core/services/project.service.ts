import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Project } from '../models/project.model';

const FALLBACK: Project[] = [
  { name: 'Load Tester', summary: 'Create and generate API test cases.', stack: 'Python, Django, React, MySQL', url: 'https://github.com/bhanvendra/Load_Tester' },
  { name: 'Mock Insurer', summary: 'Stands in for insurer APIs during testing.', stack: 'Java, Spring Boot', url: 'https://github.com/bhanvendra/mock-insurer' },
];

@Injectable({ providedIn: 'root' })
export class ProjectService {
  readonly projects = toSignal(
    inject(HttpClient).get<Project[]>(`${environment.apiUrl}/projects`).pipe(catchError(() => of(FALLBACK))),
    { initialValue: FALLBACK },
  );
}
