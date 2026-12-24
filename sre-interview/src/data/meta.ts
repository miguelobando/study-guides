import type { Category, ChallengeKind, Level, QuestionType } from '../types';

export const LEVELS: Level[] = ['junior', 'mid', 'senior'];

export const LEVEL_LABELS: Record<Level, string> = {
  junior: 'Junior',
  mid: 'Mid',
  senior: 'Senior',
};

export const CATEGORIES: Category[] = [
  'principles',
  'incidents',
  'observability',
  'linux',
  'networking',
  'kubernetes',
  'cloud',
  'delivery',
  'reliability',
  'security',
  'automation',
  'ai-ops',
  'system-design',
  'behavioral',
];

export const CATEGORY_LABELS: Record<Category, string> = {
  principles: 'SRE Principles & SLOs',
  incidents: 'Incident Response & On-call',
  observability: 'Observability',
  linux: 'Linux & Troubleshooting',
  networking: 'Networking',
  kubernetes: 'Kubernetes',
  cloud: 'Cloud & FinOps',
  delivery: 'IaC, CI/CD & GitOps',
  reliability: 'Resilience, Data & Capacity',
  security: 'Security & Supply Chain',
  automation: 'Coding & Automation',
  'ai-ops': 'AI for SRE & AI Workloads',
  'system-design': 'SRE System Design',
  behavioral: 'Behavioral & Leadership',
};

export const TYPES: QuestionType[] = ['concept', 'code', 'design', 'behavioral'];

export const TYPE_LABELS: Record<QuestionType, string> = {
  concept: 'Open question',
  code: 'Code challenge',
  design: 'System design',
  behavioral: 'Behavioral',
};

export const CHALLENGE_LABELS: Record<ChallengeKind, string> = {
  bug: "What's wrong here?",
  output: 'What does this output?',
  'bad-practice': 'Spot the bad practice',
  implement: 'Implement it',
};
