export type ProjectCategory = 'all' | 'systems' | 'backend' | 'frontend' | 'tooling';

export interface Project {
  id: string;
  title: string;
  org: string;
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: string;
  metric: string;
  impactScore: number;
  yearOrder: number;
  summary: string;
  stack: string[];
  pipeline: string[];
  highlights: string[];
  ctaHref: string;
  ctaLabel: string;
}

export interface ClaimApiResponse {
  id: number;
  status: string;
}

export interface SkillGroup {
  title: string;
  icon: IconName;
  items: string[];
}

export interface RoadwayStop {
  id: 'college' | 'foundations' | 'vitraya' | 'cryotrack';
  year: string;
  shortLabel: string;
  badge: string;
  icon: IconName;
  title: string;
  summary: string;
  threshold: number;
  cx: number;
  cy: number;
  isCurrent?: boolean;
}

export type IconName =
  | 'search'
  | 'bolt'
  | 'north_east'
  | 'south'
  | 'content_copy'
  | 'check'
  | 'waterfall_chart'
  | 'database'
  | 'hourglass_top'
  | 'web'
  | 'dns'
  | 'memory'
  | 'school'
  | 'terminal'
  | 'health_and_safety'
  | 'ac_unit'
  | 'close'
  | 'restart_alt'
  | 'arrow_forward'
  | 'filter_list_off'
  | 'code'
  | 'cloud'
  | 'monitoring'
  | 'verified'
  | 'mail'
  | 'check_circle'
  | 'description';
