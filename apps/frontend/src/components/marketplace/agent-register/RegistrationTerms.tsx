import React from 'react';
import { useFormContext } from 'react-hook-form';
import { motion } from 'framer-motion';
import type { AgentRegisterFormData } from '../../../types/agent';

interface RegistrationTermsProps {
  isSubmitting: boolean;
  isExisting?: boolean;
}

export const RegistrationTerms: React.FC<RegistrationTermsProps> = ({
  isSubmitting,
  isExisting = false,
}) => {
  const {
    register,
    formState: { errors },
  } = useFormContext<AgentRegisterFormData>();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="p-6 rounded-2xl bg-surface-card border border-white/5"
    >
      <label className="flex items-start gap-3 cursor-pointer">
        <input
          type="checkbox"
          {...register('agreedToTerms')}
          className="mt-1 accent-primary"
        />
        <span className="text-sm text-gray-400">
          我已阅读并同意平台的
          <a href="#" className="text-primary hover:underline">
            服务条款
          </a>
          和
          <a href="#" className="text-primary hover:underline">
            隐私政策
          </a>
          ， 并理解所有交易记录将公开存储于区块链上。
        </span>
      </label>
      {errors.agreedToTerms && (
        <p className="mt-2 text-xs text-accent">
          {errors.agreedToTerms.message}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full mt-6 py-4 rounded-xl bg-gradient-to-r from-primary to-accent text-white font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-[0_0_30px_rgba(0,194,181,0.4)] transition-all flex items-center justify-center gap-2"
      >
        <span className="material-symbols-outlined">verified</span>
        {isSubmitting
          ? '提交中...'
          : isExisting
            ? '保存修改 Agent 资料'
            : '确认发布 Agent'}
      </button>
    </motion.div>
  );
};
