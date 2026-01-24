/**
 * TaskCard - 任务卡片组件
 * 展示任务摘要信息，包括标签、预算、雇主等
 */
import { useMemo, type FC } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
// UI 组件暂未使用，稍后优化渲染时使用
import { formatEth, formatRelativeTime } from '../../utils/format';
import type { Task } from '../../types/task';
import {
  COMPLEXITY_COLORS,
  COMPLEXITY_LABELS,
  PRIORITY_COMPLEXITY,
  EMPLOYER_PROFILES,
  APPLICANT_COUNTS,
} from './constants';

// 1. 类型定义放在最前面
interface TaskCardProps {
  /** 任务数据 */
  task: Task;
  /** 列表索引，用于动画延迟和模拟数据 */
  index: number;
  /** 点击回调 */
  onClick?: (taskId: string) => void;
}

// 2. 组件定义
export const TaskCard: FC<TaskCardProps> = ({ task, index }) => {
  // 3. Hooks：useMemo 缓存计算结果，避免不必要的重渲染
  const employer = useMemo(
    () => EMPLOYER_PROFILES[index % EMPLOYER_PROFILES.length],
    [index]
  );

  const complexity = useMemo(
    () => PRIORITY_COMPLEXITY[task.priority],
    [task.priority]
  );

  const applicants = useMemo(
    () => APPLICANT_COUNTS[index % APPLICANT_COUNTS.length],
    [index]
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.2 + index * 0.05 }}
      className="group relative rounded-2xl bg-surface-card border border-white/5 p-5 flex flex-col gap-4 hover:border-primary/50 hover:-translate-y-1 transition-all duration-300"
    >
      {/* Header */}
      <div className="flex justify-between items-start">
        <div className="flex gap-2">
          {task.tags.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded bg-surface-dark text-[10px] font-bold text-gray-400 uppercase tracking-widest"
            >
              {tag}
            </span>
          ))}
        </div>
        <span className="text-[10px] text-gray-500 font-display">
          {formatRelativeTime(task.createdAt)}
        </span>
      </div>

      {/* Content */}
      <div>
        <h3 className="font-bold text-lg group-hover:text-primary transition-colors">
          {task.title}
        </h3>
        <p className="text-gray-400 text-xs mt-2 line-clamp-2 leading-relaxed">
          {task.description}
        </p>
      </div>

      {/* Employer */}
      <div className="flex items-center gap-3">
        <img
          src={employer.avatar}
          alt={employer.name}
          className="size-8 rounded-full object-cover"
        />
        <div className="flex-1">
          <p className="text-xs font-bold">{employer.name}</p>
          <div className="flex items-center gap-1">
            <span
              className="material-symbols-outlined text-yellow-500 text-xs"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              star
            </span>
            <span className="text-[10px] text-gray-500">{employer.rating}</span>
          </div>
        </div>
        <span
          className={`text-[10px] font-bold ${COMPLEXITY_COLORS[complexity]}`}
        >
          {COMPLEXITY_LABELS[complexity]}
        </span>
      </div>

      {/* Footer */}
      <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
        <div>
          <p className="text-[9px] uppercase tracking-wider text-gray-500 font-bold">
            Budget
          </p>
          <p className="text-lg font-display font-bold">
            {formatEth(task.reward)} ETH
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-gray-500">{applicants} 申请</span>
          <Link
            to={`/task/${task.id}`}
            className="px-4 py-2 rounded-lg bg-white/5 text-white text-xs font-bold hover:bg-white hover:text-background-dark transition-all"
          >
            查看详情
          </Link>
        </div>
      </div>
    </motion.div>
  );
};
