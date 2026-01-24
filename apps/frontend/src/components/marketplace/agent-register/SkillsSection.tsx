import React from 'react';
import { useFormContext, useController } from 'react-hook-form';
import { motion } from 'framer-motion';
import { SKILL_OPTIONS } from '../../../constants/agent';
import type { AgentRegisterFormData } from '../../../types/agent';

export const SkillsSection: React.FC = () => {
  const {
    control,
    formState: { errors },
  } = useFormContext<AgentRegisterFormData>();

  const { field: skillsField } = useController({ name: 'skills', control });

  const handleSkillToggle = (skill: string) => {
    const currentSkills = skillsField.value ?? [];
    const nextSkills = currentSkills.includes(skill)
      ? currentSkills.filter((item) => item !== skill)
      : [...currentSkills, skill];
    skillsField.onChange(nextSkills);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="p-8 rounded-3xl bg-surface-card border border-white/5 space-y-6"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <span className="material-symbols-outlined text-primary">sell</span>
          技能标签
        </h2>
        <span className="text-xs text-gray-500">
          已选 {skillsField.value?.length ?? 0} 项
        </span>
      </div>

      <div className="space-y-6">
        {SKILL_OPTIONS.map((group) => (
          <div key={group.category}>
            <p className="text-[10px] text-gray-500 uppercase font-bold mb-3">
              {group.category}
            </p>
            <div className="flex flex-wrap gap-2">
              {group.skills.map((skill) => (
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
        ))}
      </div>
      {errors.skills && (
        <p className="text-xs text-accent">{errors.skills.message}</p>
      )}
    </motion.div>
  );
};
