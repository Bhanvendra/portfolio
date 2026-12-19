import { Component, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MATRIX_SKILL_ROWS } from '../../core/data/portfolio-content';
import { HiringLens } from '../../core/models/project.model';
import { UiStateService } from '../../core/services/ui-state.service';

@Component({
  selector: 'app-skills',
  imports: [RouterLink],
  templateUrl: './skills.html',
})
export class Skills {
  readonly ui = inject(UiStateService);
  readonly rows = MATRIX_SKILL_ROWS;
  readonly selectedSkill = input<string>('');
  readonly skillSelected = output<string>();

  isRowDimmed(lenses: Exclude<HiringLens, 'all'>[]): boolean {
    const active = this.ui.lens();
    return active !== 'all' && !lenses.includes(active);
  }

  isRowHighlighted(lenses: Exclude<HiringLens, 'all'>[]): boolean {
    const active = this.ui.lens();
    return active !== 'all' && lenses.includes(active);
  }

  normalizeTerm(raw: string): string {
    const cleaned = raw.replace(/\s*\(.*?\)/g, '').split('/')[0].trim();
    if (cleaned === 'Apache Airflow') return 'Airflow';
    if (cleaned === 'Apache Kafka') return 'Kafka';
    if (cleaned === 'ELK Stack') return 'ELK';
    if (cleaned === 'SQL Optimization') return 'SQL';
    if (cleaned === 'Root Cause Analysis') return 'RCA';
    return cleaned.replace(/^Apache\s+/i, '');
  }

  onPickSkill(raw: string): void {
    const term = this.normalizeTerm(raw);
    if (this.selectedSkill() === term) {
      this.skillSelected.emit('');
    } else {
      this.skillSelected.emit(term);
    }
  }
}
