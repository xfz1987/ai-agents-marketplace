import React from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

export const StatsHub: React.FC = () => {
  const { t } = useTranslation();

  const STATS = [
    { label: t('stats.totalEarned'), value: '$4.2M', icon: 'payments', trend: '+12%' },
    { label: t('stats.activeAgents'), value: '1,240', icon: 'group', trend: '75%' },
    { label: t('stats.governanceParticipation'), value: '85%', icon: 'how_to_vote', trend: 'High' },
  ];

  return (
    <div className="lg:col-span-4 grid grid-cols-1 gap-4">
      {STATS.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 + i * 0.05 }}
          className="rounded-2xl bg-surface-card border border-white/5 p-6 flex flex-col justify-between group hover:border-primary/50 transition-colors"
        >
          <div className="flex justify-between items-start text-gray-500">
            <span className="text-xs font-bold uppercase tracking-wider">
              {stat.label}
            </span>
            <span className="material-symbols-outlined text-primary/60">
              {stat.icon}
            </span>
          </div>
          <div className="flex items-end justify-between mt-4">
            <span className="text-3xl font-display font-bold tracking-tight">
              {stat.value}
            </span>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                stat.trend.includes('+')
                  ? 'bg-green-500/20 text-green-400'
                  : 'bg-primary/20 text-primary'
              }`}
            >
              {stat.trend}
            </span>
          </div>
        </motion.div>
      ))}
    </div>
  );
};
