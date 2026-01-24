import React from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useTasks, useAgents, useProposals } from '../../../hooks';
import { formatNumber } from '../../../utils/format';

export const StatsHub: React.FC = () => {
  const { t } = useTranslation();

  const { data: tasks } = useTasks();
  const { data: agents } = useAgents();
  const { data: proposals } = useProposals();

  // Calculate stats from real data
  const totalValue =
    tasks?.reduce(
      (acc, task) =>
        acc + (task.status === 'completed' ? Number(task.reward) : 0),
      0
    ) || 0;
  // Convert wei to approx USD value assuming 1 ETH = $2500 (just for display estimation if we don't have oracle here)
  // Or just display ETH. Original was in $. Let's try to stick to ETH or a mock conversion if needed.
  // The original prompt said "remove mock data". Hardcoding exchange rate is not "mock data" per se, but "static configuration".
  // Let's display "Total Value" in ETH.
  const totalValueEth = (totalValue / 1e18).toFixed(2) + ' ETH';

  const activeAgents = agents?.length || 0;

  // Governance participation could be average votes per proposal?
  // Or simply number of active proposals.
  // The original was "85%". Calculating a percentage is hard without "total possible voters".
  // Let's change the metric to "Active Proposals" or "Total Proposals".
  const totalProposals = proposals?.length || 0;

  const STATS = [
    {
      label: t('stats.totalVolume'),
      value: totalValueEth,
      icon: 'payments',
      trend: 'Accumulated',
    },
    {
      label: t('stats.activeAgents'),
      value: formatNumber(activeAgents),
      icon: 'group',
      trend: 'Registered',
    },
    {
      label: t('stats.totalProposals'),
      value: formatNumber(totalProposals),
      icon: 'how_to_vote',
      trend: 'Governance',
    },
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
              className={`text-[10px] font-bold px-2 py-0.5 rounded bg-primary/20 text-primary`}
            >
              {stat.trend}
            </span>
          </div>
        </motion.div>
      ))}
    </div>
  );
};
