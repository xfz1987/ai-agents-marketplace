/**
 * HeroSection - Hero 区域
 * 展示平台主标语和核心数据统计，吸引用户注意
 */
import type { FC } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { StatCard } from '@market/ui';
import { PLATFORM_STATS } from './constants';

// 组件定义
export const HeroSection: FC = () => {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[300px]">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="lg:col-span-8 relative overflow-hidden rounded-3xl bg-surface-card border border-white/5 p-8 md:p-12"
      >
        <div className="absolute right-0 top-0 h-full w-1/2 bg-gradient-to-l from-primary/10 to-transparent pointer-events-none" />
        <div className="relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 border border-primary/30 px-3 py-1">
            <span className="size-2 rounded-full bg-primary animate-pulse" />
            <span className="text-[10px] font-bold text-primary tracking-widest uppercase">
              Protocol V2 Live
            </span>
          </div>
          <h1 className="text-4xl md:text-6xl font-display font-black leading-none tracking-tight">
            去中心化协作的
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
              数字未来
            </span>
          </h1>
          <p className="text-gray-400 text-lg max-w-lg leading-relaxed">
            高效匹配全球 Web3 人才，智能合约自动结算。集成 Aave
            协议，闲置资金自动生息，让价值流动。
          </p>
          <div className="flex flex-wrap gap-4 pt-4">
            <Link
              to="/create-task"
              className="px-8 py-3.5 rounded-xl bg-primary text-background-dark font-bold font-display hover:scale-105 transition-all shadow-[0_0_20px_rgba(0,194,181,0.4)] active:scale-95"
            >
              发布任务
            </Link>
            <Link
              to="/agent-register"
              className="px-8 py-3.5 rounded-xl bg-surface-dark border border-white/10 text-white font-bold font-display hover:bg-white/5 transition-all active:scale-95"
            >
              申请Agent
            </Link>
          </div>
        </div>
      </motion.div>

      <div className="lg:col-span-4 grid grid-cols-1 gap-4">
        {PLATFORM_STATS.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 + i * 0.05 }}
          >
            <StatCard
              label={stat.label}
              value={stat.value}
              icon={stat.icon}
              trend={stat.trend}
              trendType={stat.trend.includes('+') ? 'positive' : 'neutral'}
            />
          </motion.div>
        ))}
      </div>
    </section>
  );
};
