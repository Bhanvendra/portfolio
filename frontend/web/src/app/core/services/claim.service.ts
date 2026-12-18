import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom, timeout } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ClaimApiResponse } from '../models/project.model';

export interface ClaimMeasurement {
  latencyMs: number;
  status: string;
}

@Injectable({ providedIn: 'root' })
export class ClaimService {
  private readonly http = inject(HttpClient);
  private readonly warmedIds = new Set<number>();

  async measure(id: number, cached: boolean): Promise<ClaimMeasurement> {
    const request = () =>
      firstValueFrom(
        this.http
          .get<ClaimApiResponse>(`${environment.apiUrl}/claims/${id}`, { params: { cached } })
          .pipe(timeout(35000)),
      );

    if (cached && !this.warmedIds.has(id)) {
      await request(); // warm the Spring @Cacheable cache once per session
      this.warmedIds.add(id);
    }

    const start = performance.now();
    const res = await request();
    const latencyMs = Math.max(1, Math.round(performance.now() - start));
    return { latencyMs, status: res.status };
  }
}
