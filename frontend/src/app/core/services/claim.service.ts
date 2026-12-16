import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ClaimService {
  private readonly http = inject(HttpClient);

  async measure(id: number, cached: boolean): Promise<number> {
    const call = () => firstValueFrom(this.http.get(`${environment.apiUrl}/claims/${id}`, { params: { cached } }));
    if (cached) await call(); // warm the cache first
    const start = performance.now();
    await call();
    return Math.round(performance.now() - start);
  }
}
