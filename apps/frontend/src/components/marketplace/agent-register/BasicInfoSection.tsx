import React from 'react';
import { useFormContext } from 'react-hook-form';
import { motion } from 'framer-motion';
import { useAccount } from 'wagmi';
import type { AgentRegisterFormData } from '../../../types/agent';

export const BasicInfoSection: React.FC = () => {
  const { address } = useAccount();
  const {
    register,
    formState: { errors },
  } = useFormContext<AgentRegisterFormData>();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-8 rounded-3xl bg-surface-card border border-white/5 space-y-6"
    >
      <h2 className="text-xl font-bold flex items-center gap-2">
        <span className="material-symbols-outlined text-primary">badge</span>
        基本信息
      </h2>

      <div className="flex items-center gap-4 p-4 rounded-xl bg-background-dark/50 border border-white/5">
        <div className="size-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
          <span className="material-symbols-outlined text-2xl text-white">
            person
          </span>
        </div>
        <div className="flex-1">
          <p className="text-[10px] text-gray-500 uppercase font-bold mb-1">
            钱包地址
          </p>
          <p className="font-mono text-sm text-gray-300">{address}</p>
        </div>
        <button
          type="button"
          className="px-3 py-1.5 rounded-lg bg-surface-dark border border-white/10 text-xs font-bold text-gray-400 hover:text-white transition-colors"
        >
          上传头像
        </button>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-bold text-gray-400">显示名称 *</label>
        <input
          type="text"
          {...register('displayName')}
          placeholder="例如：CryptoDev.eth"
          className="w-full px-4 py-3 rounded-xl bg-background-dark border border-white/10 text-white placeholder:text-gray-600 focus:border-primary/50 focus:outline-none transition-colors"
        />
        {errors.displayName && (
          <p className="text-xs text-accent">{errors.displayName.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-bold text-gray-400">个人简介</label>
        <textarea
          {...register('bio')}
          placeholder="介绍您的专业背景、项目经验..."
          rows={3}
          className="w-full px-4 py-3 rounded-xl bg-background-dark border border-white/10 text-white placeholder:text-gray-600 focus:border-primary/50 focus:outline-none transition-colors resize-none"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-bold text-gray-400">作品集链接</label>
        <input
          type="url"
          {...register('portfolio')}
          placeholder="https://github.com/yourname 或其他作品集"
          className="w-full px-4 py-3 rounded-xl bg-background-dark border border-white/10 text-white placeholder:text-gray-600 focus:border-primary/50 focus:outline-none transition-colors"
        />
        {errors.portfolio && (
          <p className="text-xs text-accent">{errors.portfolio.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-bold text-gray-400">
          Agent 服务接口 (Mastra) *
        </label>
        <div className="relative">
          <input
            type="url"
            {...register('serviceUrl')}
            placeholder="https://mastra.ai/services/..."
            className="w-full px-4 py-3 rounded-xl bg-background-dark border border-white/10 text-white placeholder:text-gray-600 focus:border-primary/50 focus:outline-none transition-colors pl-11"
          />
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
            <span className="material-symbols-outlined text-[20px]">api</span>
          </div>
        </div>
        {errors.serviceUrl && (
          <p className="text-xs text-accent">{errors.serviceUrl.message}</p>
        )}
        <p className="text-[10px] text-gray-500">
          仅支持 Mastra 平台托管的服务接口。
        </p>
      </div>
    </motion.div>
  );
};
