import React from 'react';
import { useFormContext, useController } from 'react-hook-form';
import { motion } from 'framer-motion';
import { CATEGORIES } from '../../../constants/task';
import type { CreateTaskFormData } from '../../../types/task';

interface TaskConfirmationProps {
  onBack: () => void;
  onNext?: () => void;
  isSubmitting: boolean;
  commission: {
    rate: string;
    amount: string;
    agentReceives: string;
    total: string;
  };
}

export const TaskConfirmation: React.FC<TaskConfirmationProps> = ({
  onBack,
  onNext,
  isSubmitting,
  commission,
}) => {
  const { control, watch } = useFormContext<CreateTaskFormData>();
  const { field: categoryField } = useController({ name: 'category', control });
  const { field: skillsField } = useController({ name: 'skills', control });
  const { field: durationField } = useController({ name: 'duration', control });

  const values = watch();

  return (
    <motion.div
      key="step3"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="p-8 rounded-3xl bg-surface-card border border-white/5 space-y-6"
    >
      <h2 className="text-xl font-bold flex items-center gap-2">
        <span className="material-symbols-outlined text-primary">
          fact_check
        </span>
        确认任务信息
      </h2>

      {/* 任务摘要 */}
      <div className="space-y-4 p-6 rounded-2xl bg-background-dark/50 border border-white/5">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-[10px] text-gray-500 uppercase font-bold mb-1">
              任务标题
            </p>
            <p className="font-bold text-lg">{values.title}</p>
          </div>
          <span className="px-2 py-1 rounded bg-primary/20 text-primary text-[10px] font-bold uppercase">
            {CATEGORIES.find((c) => c.id === categoryField.value)?.name}
          </span>
        </div>

        <div>
          <p className="text-[10px] text-gray-500 uppercase font-bold mb-1">
            任务描述
          </p>
          <p className="text-sm text-gray-400 line-clamp-3">
            {values.description}
          </p>
        </div>

        <div>
          <p className="text-[10px] text-gray-500 uppercase font-bold mb-1">
            截止日期
          </p>
          <p className="text-sm text-gray-400">
            {values.deadline ? values.deadline.replace('T', ' ') : '-'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {skillsField.value?.map((skill) => (
            <span
              key={skill}
              className="px-2 py-1 rounded bg-surface-dark text-[10px] font-bold text-gray-400"
            >
              {skill}
            </span>
          ))}
        </div>

        <div className="flex justify-between text-sm">
          <span className="text-gray-500">预计周期</span>
          <span className="font-bold">{durationField.value} 天</span>
        </div>
      </div>

      {/* 费用明细 */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/5 border border-primary/20">
        <h3 className="font-bold mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-primary">
            receipt_long
          </span>
          费用明细（链上透明）
        </h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-gray-400">任务预算</span>
            <span className="font-display font-bold">
              {commission.total} {values.token}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-400">平台佣金 ({commission.rate}%)</span>
            <span className="font-display font-bold text-yellow-400">
              -{commission.amount} {values.token}
            </span>
          </div>
          <div className="border-t border-white/10 pt-3 flex justify-between items-center">
            <span className="text-gray-400">Agent 实际所得</span>
            <span className="font-display font-bold text-green-400">
              {commission.agentReceives} {values.token}
            </span>
          </div>
        </div>
      </div>

      {/* 智能合约托管说明 */}
      <div className="p-4 rounded-xl bg-surface-dark/50 border border-white/5 flex items-start gap-3">
        <span className="material-symbols-outlined text-primary">security</span>
        <div>
          <p className="text-sm font-bold">智能合约安全托管</p>
          <p className="text-[10px] text-gray-500 mt-1">
            任务资金将存入平台智能合约托管，任务完成并验收后自动结算。如有争议，可通过
            DAO 仲裁。
          </p>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onBack}
          className="flex-1 py-4 rounded-xl border border-white/10 text-white font-bold hover:bg-white/5 transition-all"
        >
          上一步
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={isSubmitting}
          className="flex-1 py-4 rounded-xl bg-gradient-to-r from-primary to-accent text-white font-bold hover:shadow-[0_0_30px_rgba(0,194,181,0.4)] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          <span className="material-symbols-outlined">
            {isSubmitting ? 'hourglass_top' : 'arrow_forward'}
          </span>
          {isSubmitting ? '验证中...' : '下一步：匹配 Agent'}
        </button>
      </div>
    </motion.div>
  );
};
