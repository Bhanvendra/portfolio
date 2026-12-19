import { Component, HostListener, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SKILLS_CATALOG } from '../../core/data/portfolio-content';
import { SkillDomain, SkillProofItem } from '../../core/models/project.model';
import { UiStateService } from '../../core/services/ui-state.service';
import { Icon } from '../../shared/icon';

interface DomainTab {
  id: SkillDomain;
  label: string;
}

const DOMAIN_TABS: DomainTab[] = [
  { id: 'all', label: 'ALL DOMAINS' },
  { id: 'backend', label: 'BACKEND & APIS' },
  { id: 'data', label: 'DATA & STREAMING' },
  { id: 'cloud', label: 'CLOUD & DEVOPS' },
  { id: 'observability', label: 'OBSERVABILITY' },
  { id: 'cs', label: 'CS & LANGUAGES' },
];

@Component({
  selector: 'app-skills-page',
  imports: [FormsModule, RouterLink, Icon],
  templateUrl: './skills.html',
})
export class SkillsPage implements OnInit {
  readonly ui = inject(UiStateService);
  readonly domainTabs = DOMAIN_TABS;
  readonly primaryStack = ['Java 21', 'Spring Boot', 'Kafka', 'Redis', 'MySQL'];

  readonly activeDomain = signal<SkillDomain>('all');
  readonly searchQuery = signal('');
  readonly activeSkillId = signal<string>(SKILLS_CATALOG[0].id);

  readonly filteredSkills = computed<SkillProofItem[]>(() => {
    const domain = this.activeDomain();
    const q = this.searchQuery().trim().toLowerCase();
    return SKILLS_CATALOG.filter((s) => {
      const matchDomain = domain === 'all' || s.domain === domain;
      const matchQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.proof.toLowerCase().includes(q) ||
        s.tag.toLowerCase().includes(q) ||
        s.domainLabel.toLowerCase().includes(q);
      return matchDomain && matchQuery;
    });
  });

  readonly selectedSkill = computed<SkillProofItem>(() => {
    const list = this.filteredSkills();
    return (
      list.find((s) => s.id === this.activeSkillId()) ??
      list[0] ??
      SKILLS_CATALOG[0]
    );
  });

  readonly countLabel = computed(() => {
    const len = this.filteredSkills().length;
    return `${len} ${len === 1 ? 'SKILL' : 'SKILLS'}`;
  });

  ngOnInit(): void {
    this.ui.updateScrollProgress();
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.ui.updateScrollProgress();
  }

  setDomain(domain: SkillDomain): void {
    this.activeDomain.set(domain);
    const list = this.filteredSkills();
    if (list.length > 0 && !list.some((s) => s.id === this.activeSkillId())) {
      this.activeSkillId.set(list[0].id);
    }
  }

  selectSkill(skill: SkillProofItem): void {
    this.activeSkillId.set(skill.id);
  }
}
