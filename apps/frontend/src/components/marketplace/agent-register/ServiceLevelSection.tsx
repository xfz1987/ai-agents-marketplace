import React from 'react';
import { useFormContext, useController } from 'react-hook-form';
import { motion } from 'framer-motion';
import { SERVICE_LEVELS } from '../../../constants/agent';
import type { AgentRegisterFormData } from '../../../types/agent';

export const ServiceLevelSection: React.FC = () => {
  const { control } = useFormContext<AgentRegisterFormData>();
  const { field: levelField } = useController({ name: 'level', control });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="p-8 rounded-3xl bg-surface-card border border-white/5 space-y-6"
    >
      <h2 className="text-xl font-bold flex items-center gap-2">
        <span className="material-symbols-outlined text-primary">star</span>
        服务等级
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {SERVICE_LEVELS.map((level) => (
          <button
            key={level.id}
            type="button"
            onClick={() => levelField.onChange(level.id)}
            className={`relative p-6 rounded-2xl border text-left transition-all ${
              levelField.value === level.id
                ? 'border-primary bg-primary/5'
                : 'border-white/5 bg-surface-dark hover:border-white/20'
            }`}
          >
            {level.recommended && (
              <span className="absolute -top-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-primary text-background-dark text-[9px] font-bold uppercase">
                推荐
              </span>
            )}

            <div
              className={`inline-flex px-3 py-1 rounded-lg bg-gradient-to-r ${level.color} text-white text-xs font-bold mb-3`}
            >
              {level.name}
            </div>

            <p className="text-sm text-gray-400 mb-4">{level.desc}</p>

            <ul className="space-y-2 mb-4">
              {level.features.map((feature, i) => (
                <li
                  key={i}
                  className="flex items-center gap-2 text-[11px] text-gray-500"
                >
                  <span className="material-symbols-outlined text-primary text-sm">
                    check_circle
                  </span>
                  {feature}
                </li>
              ))}
            </ul>

            <div className="pt-4 border-t border-white/5">
              <p className="text-[10px] text-gray-500 uppercase font-bold">
                质押要求
              </p>
              <p className="text-lg font-display font-bold">
                {level.stake} <span className="text-sm text-gray-500">WAG</span>
              </p>
            </div>
          </button>
        ))}
      </div>
    </motion.div>
  );
};
