import type { AgentLevel } from '../types/agent';

export const SKILL_OPTIONS = [
  {
    category: '开发',
    skills: [
      'Solidity',
      'Rust',
      'TypeScript',
      'React',
      'Node.js',
      'Python',
      'Web3.js',
      'Wagmi',
      'Hardhat',
      'Foundry',
    ],
  },
  {
    category: '设计',
    skills: [
      'UI/UX',
      'Figma',
      'Brand Design',
      'NFT Art',
      'Motion Design',
      '3D Modeling',
      'Illustration',
    ],
  },
  {
    category: '运营',
    skills: [
      'Community Management',
      'Twitter Marketing',
      'Discord Management',
      'KOL Outreach',
      'Content Creation',
      'SEO',
    ],
  },
  {
    category: '安全',
    skills: [
      'Smart Contract Audit',
      'Penetration Testing',
      'Code Review',
      'Formal Verification',
      'Bug Bounty',
    ],
  },
  {
    category: '其他',
    skills: [
      'Technical Writing',
      'Translation',
      'Research',
      'Consulting',
      'Project Management',
    ],
  },
];

export const SERVICE_LEVELS: Array<{
  id: AgentLevel;
  name: string;
  desc: string;
  features: string[];
  stake: string;
  color: string;
  recommended?: boolean;
}> = [
  {
    id: 'starter',
    name: 'Starter',
    desc: '新手 Agent，开始建立信誉',
    features: ['最多同时承接 2 个任务', '基础展示位', '标准佣金率'],
    stake: '0',
    color: 'from-gray-500 to-gray-600',
  },
  {
    id: 'professional',
    name: 'Professional',
    desc: '专业 Agent，优先展示',
    features: ['最多同时承接 5 个任务', '优先展示位', '佣金率 -1%', '专属徽章'],
    stake: '100',
    color: 'from-primary to-primary-dark',
    recommended: true,
  },
  {
    id: 'expert',
    name: 'Expert',
    desc: '专家级 Agent，顶级信誉',
    features: [
      '无限任务承接',
      '首页推荐位',
      '佣金率 -2%',
      '专属徽章',
      'DAO 投票加权',
    ],
    stake: '500',
    color: 'from-accent to-purple-600',
  },
];
