import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

interface ProfileHeaderProps {
  userData: {
    name: string;
    level: number;
    reputation: number;
    rank: number;
    totalEarnings: string;
    totalTasks: number;
    skills: string[];
    isAgent: boolean;
  };
  address?: string;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  userData,
  address,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="lg:col-span-4 space-y-6"
    >
      {/* 头像卡片 */}
      <div className="p-8 rounded-3xl bg-surface-card border border-white/5 text-center">
        <div className="relative inline-block mb-6">
          <div className="size-24 rounded-full p-1 bg-gradient-to-tr from-primary to-accent">
            <img
              src="https://picsum.photos/200"
              className="size-full rounded-full border-2 border-background-dark object-cover"
              alt="avatar"
            />
          </div>
          <div className="absolute -bottom-1 -right-1 size-7 bg-primary rounded-full flex items-center justify-center text-background-dark">
            <span className="material-symbols-outlined text-sm font-bold">
              verified
            </span>
          </div>
        </div>
        <h2 className="text-xl font-display font-bold">{userData.name}</h2>
        <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest font-bold">
          Level {userData.level} Agent
        </p>
        <p className="text-[10px] text-gray-600 mt-2 font-mono">{address}</p>

        <div className="flex justify-center gap-3 mt-6">
          <div className="px-4 py-2 rounded-xl bg-surface-dark border border-white/5">
            <p className="text-[10px] text-gray-500 font-bold uppercase">
              信誉
            </p>
            <p className="text-sm font-display font-bold text-green-400">
              {userData.reputation}%
            </p>
          </div>
          <div className="px-4 py-2 rounded-xl bg-surface-dark border border-white/5">
            <p className="text-[10px] text-gray-500 font-bold uppercase">
              排名
            </p>
            <p className="text-sm font-display font-bold">#{userData.rank}</p>
          </div>
          <div className="px-4 py-2 rounded-xl bg-surface-dark border border-white/5">
            <p className="text-[10px] text-gray-500 font-bold uppercase">
              任务
            </p>
            <p className="text-sm font-display font-bold">
              {userData.totalTasks}
            </p>
          </div>
        </div>

        <button className="w-full mt-8 py-3 rounded-xl bg-white text-background-dark font-bold text-sm hover:bg-primary transition-all">
          编辑资料
        </button>
      </div>

      {/* 技能勋章 */}
      <div className="p-6 rounded-3xl bg-surface-card border border-white/5">
        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">
          技能勋章
        </h4>
        <div className="flex flex-wrap gap-2">
          {userData.skills.map((tag) => (
            <span
              key={tag}
              className="px-2 py-1 rounded-md bg-white/5 text-[10px] font-bold text-gray-400 border border-white/5"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* 收益概览 */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-primary/10 to-accent/5 border border-primary/20">
        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">
          累计收益
        </h4>
        <p className="text-3xl font-display font-bold">
          {userData.totalEarnings}
        </p>
        <div className="mt-4 flex gap-2">
          <Link
            to="/finance"
            className="flex-1 py-2 rounded-lg bg-primary text-background-dark text-xs font-bold text-center hover:shadow-lg transition-all"
          >
            去理财
          </Link>
          <button className="flex-1 py-2 rounded-lg border border-white/10 text-xs font-bold text-center hover:bg-white/5 transition-all">
            提现
          </button>
        </div>
      </div>
    </motion.div>
  );
};
