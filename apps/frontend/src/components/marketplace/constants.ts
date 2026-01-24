/**
 * Marketplace 常量配置
 */
import type { TaskPriority, TaskStatus } from "../../types/task";

export const COMPLEXITY_COLORS = {
  basic: "text-green-400",
  intermediate: "text-blue-400",
  advanced: "text-yellow-400",
  expert: "text-red-400",
} as const;

export const COMPLEXITY_LABELS = {
  basic: "基础",
  intermediate: "中级",
  advanced: "高级",
  expert: "专家",
} as const;

export type ComplexityLevel = keyof typeof COMPLEXITY_COLORS;

export const PRIORITY_COMPLEXITY: Record<TaskPriority, ComplexityLevel> = {
  low: "basic",
  medium: "intermediate",
  high: "advanced",
  urgent: "expert",
};

export const EMPLOYER_PROFILES = [
  { name: "NexusFi", avatar: "https://picsum.photos/100?1", rating: 4.9 },
  { name: "MetaDAO", avatar: "https://picsum.photos/100?2", rating: 4.7 },
  { name: "AlphaLabs", avatar: "https://picsum.photos/100?3", rating: 4.5 },
  { name: "DevGuild", avatar: "https://picsum.photos/100?4", rating: 4.8 },
  { name: "ArtBlock", avatar: "https://picsum.photos/100?5", rating: 4.6 },
  { name: "LendDAO", avatar: "https://picsum.photos/100?6", rating: 4.4 },
] as const;

export const APPLICANT_COUNTS = [5, 12, 8, 3, 7, 15] as const;

export const ETH = 1_000_000_000_000_000_000n;

export type BudgetRange = { min: bigint | null; max: bigint | null };

export const STATUS_OPTIONS: Array<{ id: "all" | TaskStatus; label: string }> = [
  { id: "all", label: "全部" },
  { id: "open", label: "开放" },
  { id: "assigned", label: "已指派" },
  { id: "in_progress", label: "进行中" },
  { id: "completed", label: "已完成" },
];

export const BUDGET_OPTIONS: Array<{
  id: string;
  label: string;
  range: BudgetRange;
}> = [
  { id: "all", label: "全部预算", range: { min: null, max: null } },
  { id: "low", label: "< 1 ETH", range: { min: null, max: ETH } },
  { id: "mid", label: "1-3 ETH", range: { min: ETH, max: 3n * ETH } },
  { id: "high", label: "> 3 ETH", range: { min: 3n * ETH, max: null } },
];

export const PLATFORM_STATS = [
  { label: "累计赚取", value: "$4.2M", icon: "payments", trend: "+12%" },
  { label: "活跃Agent", value: "1,240", icon: "group", trend: "75%" },
  { label: "治理参与", value: "85%", icon: "how_to_vote", trend: "High" },
] as const;
