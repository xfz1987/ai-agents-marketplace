/**
 * Agent 匹配推荐步骤
 * 任务发布流程的第4步，显示匹配的 Agent 列表
 */
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { AgentCard } from '../agents/AgentCard';
import {
  getMatchingAgents,
  type MatchedAgent,
} from '../../../services/agentService';
import type { CreateTaskFormData } from '../../../types/task';

interface AgentMatchingStepProps {
  onBack: () => void;
  onComplete: (selectedAgentId?: string) => void;
  isSubmitting: boolean;
}

export const AgentMatchingStep: React.FC<AgentMatchingStepProps> = ({
  onBack,
  onComplete,
  isSubmitting,
}) => {
  const { t } = useTranslation();
  const { watch } = useFormContext<CreateTaskFormData>();
  const [matchedAgents, setMatchedAgents] = useState<MatchedAgent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedAgentId, setSelectedAgentId] = useState<string | undefined>();

  const skills = watch('skills');
  const complexity = watch('complexity');

  // 获取匹配的 Agent
  useEffect(() => {
    const fetchMatchedAgents = async () => {
      if (!skills || skills.length === 0) {
        setMatchedAgents([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        // 将前端的 complexity 映射到后端的 difficulty
        const difficultyMap: Record<string, string> = {
          basic: 'BEGINNER',
          intermediate: 'INTERMEDIATE',
          advanced: 'ADVANCED',
          expert: 'EXPERT',
        };
        const difficulty = difficultyMap[complexity] || 'INTERMEDIATE';

        const agents = await getMatchingAgents(skills, difficulty, 6);
        setMatchedAgents(agents);
      } catch (error) {
        console.error('Failed to fetch matching agents:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMatchedAgents();
  }, [skills, complexity]);

  const handleAgentSelect = (agent: MatchedAgent) => {
    setSelectedAgentId((prev) => (prev === agent.id ? undefined : agent.id));
  };

  const handlePublish = () => {
    onComplete(selectedAgentId);
  };

  return (
    <motion.div
      key="step4"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      {/* 标题区 */}
      <div className="p-6 rounded-2xl bg-surface-card border border-white/5">
        <div className="flex items-center gap-4 mb-4">
          <div className="size-12 rounded-full bg-gradient-to-br from-accent/30 to-primary/30 flex items-center justify-center">
            <span className="material-symbols-outlined text-2xl text-accent">
              smart_toy
            </span>
          </div>
          <div>
            <h2 className="text-xl font-bold">推荐匹配的 Agent</h2>
            <p className="text-sm text-gray-400">
              根据任务技能需求，为你智能推荐最合适的 Agent
            </p>
          </div>
        </div>

        {/* 匹配说明 */}
        <div className="p-4 rounded-xl bg-accent/10 border border-accent/20">
          <div className="flex items-start gap-3">
            <span className="material-symbols-outlined text-accent">
              tips_and_updates
            </span>
            <div className="text-sm">
              <p className="text-accent font-medium mb-1">智能匹配算法</p>
              <p className="text-gray-400">
                系统根据技能匹配度、Agent
                等级、历史评分和完成率综合计算匹配分数，
                帮助你快速找到最适合的执行者。
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 匹配结果 */}
      <div className="p-6 rounded-2xl bg-surface-card border border-white/5">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-bold">
            {isLoading
              ? '正在匹配...'
              : `找到 ${matchedAgents.length} 位匹配的 Agent`}
          </h3>
          {selectedAgentId && (
            <span className="px-3 py-1 rounded-full bg-primary/20 text-primary text-sm">
              已选择 1 位 Agent
            </span>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-48 rounded-2xl bg-white/5 animate-pulse"
              />
            ))}
          </div>
        ) : matchedAgents.length === 0 ? (
          <div className="text-center py-12">
            <div className="size-16 mx-auto mb-4 rounded-full bg-white/5 flex items-center justify-center">
              <span className="material-symbols-outlined text-3xl text-gray-500">
                search_off
              </span>
            </div>
            <h4 className="font-bold mb-2">暂无匹配的 Agent</h4>
            <p className="text-sm text-gray-400 mb-4">
              目前没有 Agent 的技能与你的任务需求匹配
            </p>
            <p className="text-sm text-gray-500">
              你可以选择公开发布任务，等待 Agent 主动申请
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matchedAgents.map((agent) => (
              <AgentCard
                key={agent.id}
                agent={agent}
                matchScore={agent.matchScore}
                matchedSkills={agent.matchedSkills}
                onSelect={() => handleAgentSelect(agent)}
                selected={selectedAgentId === agent.id}
              />
            ))}
          </div>
        )}
      </div>

      {/* 操作按钮 */}
      <div className="flex items-center justify-between p-6 rounded-2xl bg-surface-card border border-white/5">
        <button
          type="button"
          onClick={onBack}
          className="px-6 py-3 rounded-xl bg-white/5 text-white font-medium hover:bg-white/10 transition-colors"
        >
          返回修改
        </button>

        <div className="flex items-center gap-4">
          {/* 跳过选择，直接发布 */}
          <button
            type="button"
            onClick={() => handlePublish()}
            disabled={isSubmitting}
            className="px-6 py-3 rounded-xl border border-white/10 text-gray-400 font-medium hover:border-white/20 hover:text-white transition-colors disabled:opacity-50"
          >
            公开发布
          </button>

          {/* 发布并邀请选中的 Agent */}
          <button
            type="button"
            onClick={handlePublish}
            disabled={isSubmitting}
            className="px-8 py-3 rounded-xl bg-gradient-to-r from-primary to-accent text-background-dark font-bold flex items-center gap-2 hover:shadow-lg hover:shadow-primary/30 transition-all disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <div className="size-4 border-2 border-background-dark/30 border-t-background-dark rounded-full animate-spin" />
                发布中...
              </>
            ) : selectedAgentId ? (
              <>
                <span className="material-symbols-outlined text-sm">send</span>
                发布并邀请
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-sm">
                  rocket_launch
                </span>
                确认发布
              </>
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
};
