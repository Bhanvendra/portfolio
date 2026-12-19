export type ProjectCategory = 'all' | 'systems' | 'backend' | 'tooling';
export type HiringLens = 'all' | 'backend' | 'data';
export type CaseStudyId = 'claims' | 'cryotrack' | 'pipeline';
export type SkillDomain = 'all' | 'backend' | 'data' | 'cloud' | 'observability' | 'cs';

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

export interface MatrixSkillRow {
  title: string;
  lenses: Exclude<HiringLens, 'all'>[];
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

export interface CaseStudyNode {
  badge: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  icon: IconName;
  accent?: boolean;
  before: string;
  after: string;
  code: string;
}

export interface CaseStudyRpsTier {
  rps: '50' | '250' | '500';
  beforeLatency: string;
  beforeBar: number;
  beforeCpu: string;
  afterLatency: string;
  afterBar: number;
  afterCpu: string;
}

export interface CaseStudyPacketStep {
  nodeIdx: number;
  fill: number;
  status: string;
  log: string;
}

export interface CaseStudy {
  id: CaseStudyId;
  tabLabel: string;
  org: string;
  role: string;
  title: string;
  summary: string;
  stack: string[];
  scopeLabel: string;
  scope: string;
  metrics: [string, string][];
  nodes: CaseStudyNode[];
  cachedBtnLabel: string;
  uncachedBtnLabel: string;
  cachedTimingHeader: string;
  uncachedTimingHeader: string;
  cachedSteps: CaseStudyPacketStep[];
  uncachedSteps: CaseStudyPacketStep[];
  rpsTiers: CaseStudyRpsTier[];
  beforeTitle: string;
  afterTitle: string;
  tradeoffTitle: string;
  tradeoffBody: string;
  consistencyLabel: string;
  consistencyTitle: string;
  consistencyBody: string;
}

export interface SkillProofItem {
  id: string;
  domain: Exclude<SkillDomain, 'all'>;
  domainLabel: string;
  name: string;
  tier: 'PRODUCTION' | 'ADVANCED' | 'CORE';
  confidence: number;
  scope: string;
  proof: string;
  tag: string;
  code: string;
  caseStudyId: CaseStudyId;
}

export type IconName =
  | 'search'
  | 'bolt'
  | 'north_east'
  | 'south'
  | 'east'
  | 'west'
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
  | 'description'
  | 'light_mode'
  | 'dark_mode'
  | 'grid_view';
