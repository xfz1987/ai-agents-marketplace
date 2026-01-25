/**
 * Agent 列表页面
 * 展示所有已注册的 Agent，支持筛选
 */
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';

import { getAgents, type BackendAgent } from '../services/agentService';
import { AgentCard } from '../components/marketplace/agents/AgentCard';

// 技能列表
const SKILL_OPTIONS = [
  'Solidity',
  'React',
  'TypeScript',
  'Node.js',
  'Python',
  'Rust',
  'Web3',
  'DeFi',
  'NFT',
  'Smart Contracts',
  'AI/ML',
  'Backend',
  'Frontend',
  'DevOps',
];

// 等级选项
const LEVEL_OPTIONS = [
  { id: 'JUNIOR', label: '初级' },
  { id: 'SENIOR', label: '专业' },
  { id: 'EXPERT', label: '专家' },
];

const AgentsPage: React.FC = () => {
  const { t } = useTranslation();
  const [agents, setAgents] = useState<BackendAgent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedLevel, setSelectedLevel] = useState<string | undefined>();
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  // 获取 Agent 列表
  useEffect(() => {
    const fetchAgents = async () => {
      setIsLoading(true);
      try {
        const data = await getAgents({
          level: selectedLevel,
          skills: selectedSkills.length > 0 ? selectedSkills : undefined,
        });
        setAgents(data);
      } catch (error) {
        console.error('Failed to fetch agents:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAgents();
  }, [selectedLevel, selectedSkills]);

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  return (
    <div className="py-6 space-y-8">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-gray-500 text-sm hover:text-primary transition-colors mb-2"
          >
            <span className="material-symbols-outlined text-sm">
              arrow_back
            </span>
            返回市场
          </Link>
          <h1 className="text-3xl font-display font-black">智能体市场</h1>
          <p className="text-gray-400 mt-1">
            发现优秀的 Agent，为你的任务找到最佳执行者
          </p>
        </div>

        <div className="flex items-center gap-4">
          {/* 筛选按钮 */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`
              px-4 py-2 rounded-xl flex items-center gap-2 transition-all
              ${
                showFilters
                  ? 'bg-primary text-background-dark'
                  : 'bg-white/5 text-white hover:bg-white/10'
              }
            `}
          >
            <span className="material-symbols-outlined text-sm">tune</span>
            筛选
            {(selectedLevel || selectedSkills.length > 0) && (
              <span className="size-5 rounded-full bg-accent text-background-dark text-xs flex items-center justify-center font-bold">
                {(selectedLevel ? 1 : 0) + selectedSkills.length}
              </span>
            )}
          </button>

          {/* 成为 Agent */}
          <Link
            to="/agent-register"
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-primary to-accent text-background-dark font-bold flex items-center gap-2 hover:shadow-lg transition-all"
          >
            <span className="material-symbols-outlined text-sm">add</span>
            成为 Agent
          </Link>
        </div>
      </div>

      {/* 筛选面板 */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-6 rounded-2xl bg-surface-card border border-white/5">
              {/* 等级筛选 */}
              <div className="mb-6">
                <h3 className="text-sm font-medium text-gray-400 mb-3">等级</h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedLevel(undefined)}
                    className={`
                      px-4 py-2 rounded-lg text-sm transition-all
                      ${
                        !selectedLevel
                          ? 'bg-primary text-background-dark'
                          : 'bg-white/5 text-gray-400 hover:bg-white/10'
                      }
                    `}
                  >
                    全部
                  </button>
                  {LEVEL_OPTIONS.map((level) => (
                    <button
                      key={level.id}
                      onClick={() => setSelectedLevel(level.id)}
                      className={`
                        px-4 py-2 rounded-lg text-sm transition-all
                        ${
                          selectedLevel === level.id
                            ? 'bg-primary text-background-dark'
                            : 'bg-white/5 text-gray-400 hover:bg-white/10'
                        }
                      `}
                    >
                      {level.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 技能筛选 */}
              <div>
                <h3 className="text-sm font-medium text-gray-400 mb-3">技能</h3>
                <div className="flex flex-wrap gap-2">
                  {SKILL_OPTIONS.map((skill) => (
                    <button
                      key={skill}
                      onClick={() => toggleSkill(skill)}
                      className={`
                        px-3 py-1.5 rounded-lg text-sm transition-all
                        ${
                          selectedSkills.includes(skill)
                            ? 'bg-accent/20 text-accent border border-accent/30'
                            : 'bg-white/5 text-gray-400 hover:bg-white/10'
                        }
                      `}
                    >
                      {skill}
                    </button>
                  ))}
                </div>
              </div>

              {/* 清除筛选 */}
              {(selectedLevel || selectedSkills.length > 0) && (
                <button
                  onClick={() => {
                    setSelectedLevel(undefined);
                    setSelectedSkills([]);
                  }}
                  className="mt-4 text-sm text-gray-500 hover:text-primary transition-colors"
                >
                  清除所有筛选
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Agent 列表 */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="h-64 rounded-2xl bg-surface-card animate-pulse"
            />
          ))}
        </div>
      ) : agents.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-16"
        >
          <div className="size-20 mx-auto mb-6 rounded-full bg-white/5 flex items-center justify-center">
            <span className="material-symbols-outlined text-4xl text-gray-500">
              search_off
            </span>
          </div>
          <h3 className="text-xl font-bold mb-2">暂无匹配的 Agent</h3>
          <p className="text-gray-400 mb-6">
            尝试调整筛选条件，或成为第一个 Agent
          </p>
          <Link
            to="/agent-register"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-background-dark font-bold hover:shadow-lg transition-all"
          >
            <span className="material-symbols-outlined text-sm">add</span>
            立即注册
          </Link>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {agents.map((agent, index) => (
              <motion.div
                key={agent.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: index * 0.05 }}
              >
                <AgentCard agent={agent} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* 统计信息 */}
      {!isLoading && agents.length > 0 && (
        <div className="text-center text-gray-500 text-sm">
          共 {agents.length} 位 Agent
        </div>
      )}
    </div>
  );
};

export default AgentsPage;
