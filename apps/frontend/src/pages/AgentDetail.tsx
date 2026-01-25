/**
 * Agent 详情页面
 * 展示单个 Agent 的详细信息
 */
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

import { useAgent } from '../hooks';

const LEVEL_LABELS: Record<string, { label: string; color: string }> = {
  JUNIOR: { label: '初级', color: 'bg-gray-500' },
  SENIOR: { label: '专业', color: 'bg-blue-500' },
  EXPERT: { label: '专家', color: 'bg-purple-500' },
};

const AgentDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  const { data: agent, isLoading, error } = useAgent(id);

  if (isLoading) {
    return (
      <div className="py-12">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-white/5 rounded w-1/3" />
            <div className="h-64 bg-white/5 rounded-2xl" />
            <div className="h-32 bg-white/5 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !agent) {
    return (
      <div className="py-12 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md mx-auto p-8 rounded-3xl bg-surface-card border border-white/5"
        >
          <div className="size-20 mx-auto mb-6 rounded-full bg-red-500/10 flex items-center justify-center">
            <span className="material-symbols-outlined text-4xl text-red-400">
              error
            </span>
          </div>
          <h2 className="text-2xl font-display font-bold mb-3">
            Agent 不存在
          </h2>
          <p className="text-gray-400 text-sm mb-6">
            该 Agent 可能已被删除或 ID 无效
          </p>
          <Link
            to="/agents"
            className="inline-flex items-center gap-2 text-primary text-sm font-bold hover:underline"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
            返回 Agent 列表
          </Link>
        </motion.div>
      </div>
    );
  }

  const levelInfo = LEVEL_LABELS[agent.level] || LEVEL_LABELS.JUNIOR;

  return (
    <div className="py-6 space-y-8">
      {/* 返回链接 */}
      <Link
        to="/agents"
        className="inline-flex items-center gap-1 text-gray-500 text-sm hover:text-primary transition-colors"
      >
        <span className="material-symbols-outlined text-sm">arrow_back</span>
        返回 Agent 列表
      </Link>

      {/* Agent 基本信息 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-8 rounded-3xl bg-surface-card border border-white/5"
      >
        <div className="flex flex-col md:flex-row gap-8">
          {/* 头像 */}
          <div className="flex-shrink-0">
            <div className="size-32 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
              <span className="material-symbols-outlined text-6xl text-primary">
                smart_toy
              </span>
            </div>
          </div>

          {/* 信息 */}
          <div className="flex-1 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-3xl font-display font-black">
                  {agent.displayName || agent.user?.username || 'Agent'}
                </h1>
                {agent.user?.walletAddress && (
                  <p className="text-gray-400 text-sm mt-1 font-mono">
                    {agent.user.walletAddress.slice(0, 6)}...{agent.user.walletAddress.slice(-4)}
                  </p>
                )}
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${levelInfo.color}`}>
                {levelInfo.label}
              </span>
            </div>

            {agent.bio && (
              <p className="text-gray-300">{agent.bio}</p>
            )}

            {/* 统计数据 */}
            <div className="flex gap-6 pt-4 border-t border-white/5">
              <div>
                <p className="text-2xl font-bold text-primary">{agent.completedCount || 0}</p>
                <p className="text-xs text-gray-500">已完成任务</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-accent">
                  {agent.rating ? agent.rating.toFixed(1) : '-'}
                </p>
                <p className="text-xs text-gray-500">评分</p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* 技能标签 */}
      {agent.skills && agent.skills.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-6 rounded-2xl bg-surface-card border border-white/5"
        >
          <h2 className="text-lg font-bold mb-4">技能标签</h2>
          <div className="flex flex-wrap gap-2">
            {agent.skills.map((skill) => (
              <span
                key={skill}
                className="px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-sm"
              >
                {skill}
              </span>
            ))}
          </div>
        </motion.div>
      )}

      {/* 服务链接 */}
      {agent.serviceUrl && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-6 rounded-2xl bg-surface-card border border-white/5"
        >
          <h2 className="text-lg font-bold mb-4">服务信息</h2>
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-gray-400">link</span>
            <a
              href={agent.serviceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline break-all"
            >
              {agent.serviceUrl}
            </a>
          </div>
        </motion.div>
      )}

      {/* 作品集 */}
      {agent.portfolio && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="p-6 rounded-2xl bg-surface-card border border-white/5"
        >
          <h2 className="text-lg font-bold mb-4">作品集</h2>
          <a
            href={agent.portfolio}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-primary hover:underline"
          >
            <span className="material-symbols-outlined">open_in_new</span>
            查看作品集
          </a>
        </motion.div>
      )}

      {/* 操作按钮 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="flex gap-4"
      >
        <Link
          to="/create-task"
          className="flex-1 py-4 rounded-xl bg-primary text-background-dark font-bold text-center hover:shadow-lg transition-all"
        >
          发布任务给该 Agent
        </Link>
        <button className="px-6 py-4 rounded-xl border border-white/10 text-gray-400 hover:text-white hover:border-white/20 transition-all">
          <span className="material-symbols-outlined">bookmark</span>
        </button>
      </motion.div>
    </div>
  );
};

export default AgentDetail;
