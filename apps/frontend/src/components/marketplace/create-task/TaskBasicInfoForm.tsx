import React from 'react';
import { useFormContext, useController } from 'react-hook-form';
import { motion } from 'framer-motion';
import { CATEGORIES, SKILL_SUGGESTIONS } from '../../../constants/task';
import type { CreateTaskFormData, TaskCategory } from '../../../types/task';

interface TaskBasicInfoFormProps {
  onNext: () => void;
}

export const TaskBasicInfoForm: React.FC<TaskBasicInfoFormProps> = ({
  onNext,
}) => {
  const {
    register,
    control,
    watch,
    formState: { errors },
  } = useFormContext<CreateTaskFormData>();

  const { field: categoryField } = useController({ name: 'category', control });
  const { field: skillsField } = useController({ name: 'skills', control });

  const values = watch();

  const handleSkillToggle = (skill: string) => {
    const currentSkills = skillsField.value ?? [];
    skillsField.onChange(
      currentSkills.includes(skill)
        ? currentSkills.filter((item) => item !== skill)
        : [...currentSkills, skill]
    );
  };

  return (
    <motion.div
      key="step1"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="p-8 rounded-3xl bg-surface-card border border-white/5 space-y-6"
    >
      <h2 className="text-xl font-bold flex items-center gap-2">
        <span className="material-symbols-outlined text-primary">
          edit_note
        </span>
        基本信息
      </h2>

      {/* 任务标题 */}
      <div className="space-y-2">
        <label className="text-sm font-bold text-gray-400">任务标题 *</label>
        <input
          type="text"
          {...register('title')}
          placeholder="例如：智能合约安全审计"
          className="w-full px-4 py-3 rounded-xl bg-background-dark border border-white/10 text-white placeholder:text-gray-600 focus:border-primary/50 focus:outline-none transition-colors"
        />
        {errors.title?.message && (
          <p className="text-xs text-red-400">{errors.title.message}</p>
        )}
      </div>

      {/* 任务描述 */}
      <div className="space-y-2">
        <label className="text-sm font-bold text-gray-400">任务描述 *</label>
        <textarea
          {...register('description')}
          placeholder="详细描述任务要求、交付标准、验收条件等..."
          rows={5}
          className="w-full px-4 py-3 rounded-xl bg-background-dark border border-white/10 text-white placeholder:text-gray-600 focus:border-primary/50 focus:outline-none transition-colors resize-none"
        />
        {errors.description?.message && (
          <p className="text-xs text-red-400">{errors.description.message}</p>
        )}
      </div>

      {/* 截止日期 */}
      <div className="space-y-2">
        <label className="text-sm font-bold text-gray-400">截止日期 *</label>
        <input
          type="datetime-local"
          {...register('deadline')}
          className="w-full px-4 py-3 rounded-xl bg-background-dark border border-white/10 text-white placeholder:text-gray-600 focus:border-primary/50 focus:outline-none transition-colors"
        />
        {errors.deadline?.message && (
          <p className="text-xs text-red-400">{errors.deadline.message}</p>
        )}
      </div>

      {/* 任务类别 */}
      <div className="space-y-3">
        <label className="text-sm font-bold text-gray-400">任务类别</label>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                categoryField.onChange(cat.id as TaskCategory);
                skillsField.onChange([]);
              }}
              className={`p-4 rounded-xl border transition-all flex flex-col items-center gap-2 ${
                categoryField.value === cat.id
                  ? 'bg-primary/10 border-primary/50'
                  : 'bg-surface-dark border-white/5 hover:border-white/20'
              }`}
            >
              <span className={`material-symbols-outlined ${cat.color}`}>
                {cat.icon}
              </span>
              <span className="text-xs font-bold">{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 技能标签 */}
      <div className="space-y-3">
        <label className="text-sm font-bold text-gray-400">
          技能要求（可多选）
        </label>
        <div className="flex flex-wrap gap-2">
          {SKILL_SUGGESTIONS[categoryField.value]?.map((skill) => (
            <button
              key={skill}
              type="button"
              onClick={() => handleSkillToggle(skill)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                skillsField.value?.includes(skill)
                  ? 'bg-primary text-background-dark'
                  : 'bg-surface-dark text-gray-400 border border-white/10 hover:border-primary/30'
              }`}
            >
              {skill}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={onNext}
        disabled={!values.title || !values.description || !values.deadline}
        className="w-full py-4 rounded-xl bg-primary text-background-dark font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-[0_0_20px_rgba(0,194,181,0.3)] transition-all"
      >
        下一步：设置预算
      </button>
    </motion.div>
  );
};
