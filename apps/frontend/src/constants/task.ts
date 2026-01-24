import type { TaskCategory, TaskComplexity, TaskPriority } from '../types/task';

export const CATEGORY_IDS: readonly TaskCategory[] = [
  'development',
  'design',
  'marketing',
  'audit',
  'other',
];

export const COMPLEXITY_IDS: readonly TaskComplexity[] = [
  'basic',
  'intermediate',
  'advanced',
  'expert',
];

export const CATEGORIES: Array<{
  id: TaskCategory;
  name: string;
  icon: string;
  color: string;
}> = [
  { id: 'development', name: '开发', icon: 'code', color: 'text-blue-400' },
  { id: 'design', name: '设计', icon: 'palette', color: 'text-pink-400' },
  { id: 'marketing', name: '运营', icon: 'campaign', color: 'text-orange-400' },
  { id: 'audit', name: '审计', icon: 'verified_user', color: 'text-green-400' },
  { id: 'other', name: '其他', icon: 'category', color: 'text-gray-400' },
];

export const SKILL_SUGGESTIONS: Record<TaskCategory, string[]> = {
  development: [
    'Solidity',
    'React',
    'Node.js',
    'Rust',
    'Web3.js',
    'Wagmi',
    'Smart Contract',
    'DeFi',
  ],
  design: ['UI/UX', 'Figma', 'Brand Design', 'NFT Art', 'Motion Design', '3D'],
  marketing: [
    'Twitter',
    'Discord',
    'Community',
    'KOL',
    'Content',
    'SEO',
    'Growth',
  ],
  audit: [
    'Security',
    'Formal Verification',
    'Slither',
    'Mythril',
    'Code Review',
  ],
  other: ['Research', 'Writing', 'Translation', 'Video', 'Consulting'],
};

export const COMPLEXITY_OPTIONS: Array<{
  id: TaskComplexity;
  name: string;
  desc: string;
  multiplier: number;
}> = [
  {
    id: 'basic',
    name: '基础',
    desc: '简单任务，无需专业技能',
    multiplier: 0.05,
  },
  {
    id: 'intermediate',
    name: '中级',
    desc: '需要一定专业经验',
    multiplier: 0.07,
  },
  {
    id: 'advanced',
    name: '高级',
    desc: '复杂任务，需要深度专业知识',
    multiplier: 0.08,
  },
  {
    id: 'expert',
    name: '专家',
    desc: '顶级难度，需要行业专家',
    multiplier: 0.1,
  },
];

export const COMPLEXITY_COLORS: Record<TaskComplexity, string> = {
  basic: 'text-green-400',
  intermediate: 'text-blue-400',
  advanced: 'text-yellow-400',
  expert: 'text-red-400',
};

export const COMPLEXITY_LABELS: Record<TaskComplexity, string> = {
  basic: '基础',
  intermediate: '中级',
  advanced: '高级',
  expert: '专家',
};

export const PRIORITY_COMPLEXITY: Record<TaskPriority, TaskComplexity> = {
  low: 'basic',
  medium: 'intermediate',
  high: 'advanced',
  urgent: 'expert',
};

export const COMMISSION_RATE = 8;
export const APPLY_DEPOSIT_ETH = '0.1';
export const ETH_USD_RATE = 2480;
