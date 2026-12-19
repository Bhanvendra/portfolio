import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home').then((m) => m.HomePage),
    title: 'Bhanvendra Singh — Backend & Distributed Systems Engineer',
  },
  {
    path: 'case-study',
    loadComponent: () => import('./pages/case-study/case-study').then((m) => m.CaseStudyPage),
    title: 'Case Study Deep-Dive — Bhanvendra Singh',
  },
  {
    path: 'skills',
    loadComponent: () => import('./pages/skills/skills').then((m) => m.SkillsPage),
    title: 'Skills & Expertise Breakdown — Bhanvendra Singh',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
