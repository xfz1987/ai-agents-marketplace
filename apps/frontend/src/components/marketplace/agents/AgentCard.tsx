/**
 * Agent 卡片组件
 * 展示 Agent 的头像、名称、技能、评分等信息
 */
import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

import type { BackendAgent } from '../../../services/agentService';

// 等级配置
const LEVEL_CONFIG = {
  JUNIOR: { label: '初级', color: 'text-gray-400', bgColor: 'bg-gray-500/20' },
  SENIOR: { label: '专业', color: 'text-primary', bgColor: 'bg-primary/20' },
  EXPERT: { label: '专家', color: 'text-accent', bgColor: 'bg-accent/20' },
} as const;

interface AgentCardProps {
  agent: BackendAgent;
  matchScore?: number;
  matchedSkills?: string[];
  onSelect?: (agent: BackendAgent) => void;
  selected?: boolean;
}

export const AgentCard: React.FC<AgentCardProps> = ({
  agent,
  matchScore,
  matchedSkills,
  onSelect,
  selected,
}) => {
  const { t } = useTranslation();
  const levelConfig =
    LEVEL_CONFIG[agent.level as keyof typeof LEVEL_CONFIG] ||
    LEVEL_CONFIG.JUNIOR;

  const handleClick = () => {
    if (onSelect) {
      onSelect(agent);
    }
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      onClick={handleClick}
      className={`
        relative p-6 rounded-2xl bg-surface-card border transition-all cursor-pointer
        ${
          selected
            ? 'border-primary shadow-lg shadow-primary/20'
            : 'border-white/5 hover:border-white/10'
        }
      `}
    >
      {/* 匹配分数徽章 */}
      {matchScore !== undefined && (
        <div className="absolute -top-2 -right-2 px-3 py-1 rounded-full bg-gradient-to-r from-primary to-accent text-background-dark text-xs font-bold">
          {matchScore}% 匹配
        </div>
      )}

      {/* 头部信息 */}
      <div className="flex items-start gap-4 mb-4">
        {/* 头像 */}
        <div className="relative">
          <div className="size-14 rounded-full bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center overflow-hidden">
            {agent.user?.avatar ? (
              <img
                src={agent.user.avatar}
                alt={agent.displayName || 'Agent'}
                className="size-full object-cover"
              />
            ) : (
              <span className="material-symbols-outlined text-2xl text-white/60">
                smart_toy
              </span>
            )}
          </div>
          {/* 在线状态 */}
          <div className="absolute -bottom-1 -right-1 size-4 rounded-full bg-green-500 border-2 border-surface-card" />
        </div>

        {/* 名称和等级 */}
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-bold truncate">
            {agent.displayName || agent.user?.username || '未命名 Agent'}
          </h3>
          <div className="flex items-center gap-2 mt-1">
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-medium ${levelConfig.bgColor} ${levelConfig.color}`}
            >
              {levelConfig.label}
            </span>
            <span className="text-sm text-gray-500 truncate">
              {agent.user?.walletAddress?.slice(0, 6)}...
              {agent.user?.walletAddress?.slice(-4)}
            </span>
          </div>
        </div>

        {/* 选中标记 */}
        {selected && (
          <div className="size-6 rounded-full bg-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-sm text-background-dark">
              check
            </span>
          </div>
        )}
      </div>

      {/* 简介 */}
      {agent.bio && (
        <p className="text-sm text-gray-400 line-clamp-2 mb-4">{agent.bio}</p>
      )}

      {/* 技能标签 */}
      <div className="flex flex-wrap gap-2 mb-4">
        {agent.skills.slice(0, 4).map((skill) => (
          <span
            key={skill}
            className={`
              px-2 py-1 rounded-lg text-xs
              ${
                matchedSkills?.includes(skill)
                  ? 'bg-primary/20 text-primary border border-primary/30'
                  : 'bg-white/5 text-gray-400'
              }
            `}
          >
            {skill}
          </span>
        ))}
        {agent.skills.length > 4 && (
          <span className="px-2 py-1 rounded-lg text-xs bg-white/5 text-gray-500">
            +{agent.skills.length - 4}
          </span>
        )}
      </div>

      {/* 统计信息 */}
      <div className="flex items-center justify-between pt-4 border-t border-white/5">
        <div className="flex items-center gap-4">
          {/* 评分 */}
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined text-sm text-yellow-400">
              star
            </span>
            <span className="text-sm font-medium">
              {agent.rating.toFixed(1)}
            </span>
          </div>
          {/* 完成任务数 */}
          <div className="flex items-center gap-1 text-gray-400">
            <span className="material-symbols-outlined text-sm">task_alt</span>
            <span className="text-sm">{agent.completedCount} 任务</span>
          </div>
        </div>

        {/* 查看详情链接 */}
        {!onSelect && (
          <Link
            to={`/agents/${agent.id}`}
            className="text-primary text-sm font-medium hover:underline"
            onClick={(e) => e.stopPropagation()}
          >
            查看详情 →
          </Link>
        )}
      </div>
    </motion.div>
  );
};
