import React from 'react';
import { useFormContext, useController } from 'react-hook-form';
import { motion } from 'framer-motion';
import { SUPPORTED_TOKENS } from '../../../config/wagmi';
import { COMPLEXITY_OPTIONS } from '../../../constants/task';
import type { CreateTaskFormData } from '../../../types/task';

interface TaskBudgetFormProps {
  onBack: () => void;
  onNext: () => void;
}

export const TaskBudgetForm: React.FC<TaskBudgetFormProps> = ({
  onBack,
  onNext,
}) => {
  const {
    register,
    control,
    watch,
    formState: { errors },
  } = useFormContext<CreateTaskFormData>();

  const { field: durationField } = useController({ name: 'duration', control });
  const { field: complexityField } = useController({
    name: 'complexity',
    control,
  });

  const values = watch();

  return (
    <motion.div
      key="step2"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="p-8 rounded-3xl bg-surface-card border border-white/5 space-y-6"
    >
      <h2 className="text-xl font-bold flex items-center gap-2">
        <span className="material-symbols-outlined text-primary">payments</span>
        预算与佣金
      </h2>

      {/* 预算金额 */}
      <div className="space-y-2">
        <label className="text-sm font-bold text-gray-400">任务预算 *</label>
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <input
              type="number"
              {...register('budget')}
              placeholder="0.00"
              step="0.01"
              min="0"
              className="w-full px-4 py-3 rounded-xl bg-background-dark border border-white/10 text-white text-lg font-display placeholder:text-gray-600 focus:border-primary/50 focus:outline-none transition-colors"
            />
          </div>
          <select
            {...register('token')}
            className="px-4 py-3 rounded-xl bg-background-dark border border-white/10 text-white font-bold focus:border-primary/50 focus:outline-none"
          >
            {SUPPORTED_TOKENS.map((token) => (
              <option key={token.symbol} value={token.symbol}>
                {token.icon} {token.symbol}
              </option>
            ))}
          </select>
        </div>
        {errors.budget?.message && (
          <p className="text-xs text-red-400">{errors.budget.message}</p>
        )}
      </div>

      {/* 任务周期 */}
      <div className="space-y-2">
        <label className="text-sm font-bold text-gray-400">预计周期</label>
        <div className="flex items-center gap-4">
          <input
            type="range"
            min="1"
            max="90"
            value={durationField.value}
            onChange={(event) =>
              durationField.onChange(Number(event.target.value))
            }
            className="flex-1 accent-primary"
          />
          <span className="text-lg font-display font-bold w-20 text-right">
            {durationField.value} 天
          </span>
        </div>
      </div>

      {/* 难度等级 */}
      <div className="space-y-3">
        <label className="text-sm font-bold text-gray-400">
          任务难度（影响佣金比例）
        </label>
        <div className="grid grid-cols-2 gap-3">
          {COMPLEXITY_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => complexityField.onChange(opt.id)}
              className={`p-4 rounded-xl border text-left transition-all ${
                complexityField.value === opt.id
                  ? 'bg-primary/10 border-primary/50'
                  : 'bg-surface-dark border-white/5 hover:border-white/20'
              }`}
            >
              <div className="flex justify-between items-start mb-1">
                <span className="font-bold">{opt.name}</span>
                <span className="text-xs text-primary font-bold">
                  {(opt.multiplier * 100).toFixed(0)}%
                </span>
              </div>
              <p className="text-[10px] text-gray-500">{opt.desc}</p>
            </button>
          ))}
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
          className="flex-1 py-4 rounded-xl bg-primary text-background-dark font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-[0_0_20px_rgba(0,194,181,0.3)] transition-all"
          disabled={!values.budget || Number(values.budget) <= 0}
        >
          下一步：确认发布
        </button>
      </div>
    </motion.div>
  );
};
