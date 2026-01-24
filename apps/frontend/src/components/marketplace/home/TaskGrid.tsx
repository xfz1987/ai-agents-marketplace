import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useTaskStore } from '../../../stores';
import { formatEth, formatRelativeTime } from '../../../utils/format';
import {
  COMPLEXITY_COLORS,
  COMPLEXITY_LABELS,
  PRIORITY_COMPLEXITY,
} from '../../../constants/task';

const EMPLOYER_PROFILES = [
  { name: 'NexusFi', avatar: 'https://picsum.photos/100?1', rating: 4.9 },
  { name: 'MetaDAO', avatar: 'https://picsum.photos/100?2', rating: 4.7 },
  { name: 'AlphaLabs', avatar: 'https://picsum.photos/100?3', rating: 4.5 },
  { name: 'DevGuild', avatar: 'https://picsum.photos/100?4', rating: 4.8 },
  { name: 'ArtBlock', avatar: 'https://picsum.photos/100?5', rating: 4.6 },
  { name: 'LendDAO', avatar: 'https://picsum.photos/100?6', rating: 4.4 },
];

const APPLICANT_COUNTS = [5, 12, 8, 3, 7, 15];

const ETH = 1_000_000_000_000_000_000n;
type BudgetRange = { min: bigint | null; max: bigint | null };

export const TaskGrid: React.FC = () => {
  const { tasks, filter, setFilter } = useTaskStore();
  const { t } = useTranslation();

  const statusOptions = [
    { id: 'all', labelKey: 'status.all' },
    { id: 'open', labelKey: 'status.open' },
    { id: 'assigned', labelKey: 'status.assigned' },
    { id: 'in_progress', labelKey: 'status.inProgress' },
    { id: 'completed', labelKey: 'status.completed' },
  ] as const;

  const skillOptions = useMemo(() => {
    const skillSet = new Set<string>();
    tasks.forEach((task) => task.tags.forEach((tag) => skillSet.add(tag)));
    return Array.from(skillSet).sort((a, b) => a.localeCompare(b, 'zh-CN'));
  }, [tasks]);

  const budgetOptions: Array<{
    id: string;
    labelKey: string;
    range: BudgetRange;
  }> = [
    { id: 'all', labelKey: 'home.allBudget', range: { min: null, max: null } },
    { id: 'low', labelKey: '< 1 ETH', range: { min: null, max: ETH } },
    { id: 'mid', labelKey: '1-3 ETH', range: { min: ETH, max: 3n * ETH } },
    { id: 'high', labelKey: '> 3 ETH', range: { min: 3n * ETH, max: null } },
  ];

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      // 状态筛选
      const matchesStatus = !filter.status || task.status === filter.status;
      // 技能筛选（支持多选）
      const matchesSkills =
        filter.skills.length === 0 ||
        filter.skills.every((skill) => task.tags.includes(skill));
      // 预算筛选
      const matchesBudget =
        (filter.budgetRange.min === null ||
          task.reward >= filter.budgetRange.min) &&
        (filter.budgetRange.max === null ||
          task.reward <= filter.budgetRange.max);

      return matchesStatus && matchesSkills && matchesBudget;
    });
  }, [filter, tasks]);

  const activeStatus = filter.status ?? 'all';

  const handleStatusChange = (status: string) => {
    setFilter({ status: status === 'all' ? null : (status as any) });
  };

  const handleSkillToggle = (skill: string | 'all') => {
    if (skill === 'all') {
      setFilter({ skills: [] });
      return;
    }

    const nextSkills = filter.skills.includes(skill)
      ? filter.skills.filter((item) => item !== skill)
      : [...filter.skills, skill];

    setFilter({ skills: nextSkills });
  };

  const handleBudgetChange = (range: BudgetRange) => {
    setFilter({ budgetRange: range });
  };

  const isBudgetActive = (range: BudgetRange) =>
    range.min === filter.budgetRange.min &&
    range.max === filter.budgetRange.max;

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-display font-bold flex items-center gap-2">
          <span className="material-symbols-outlined text-primary">
            grid_view
          </span>
          {t('home.marketplace')}
        </h2>

        <div className="flex items-center gap-3 flex-wrap">
          {/* 筛选标签 */}
          <div className="flex gap-1 p-1 bg-surface-dark rounded-xl border border-white/5">
            {statusOptions.map((f) => (
              <button
                key={f.id}
                onClick={() => handleStatusChange(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeStatus === f.id
                    ? 'bg-primary text-background-dark'
                    : 'text-gray-500 hover:text-white'
                }`}
              >
                {t(f.labelKey)}
              </button>
            ))}
          </div>

          <div className="flex gap-1 p-1 bg-surface-dark rounded-xl border border-white/5 flex-wrap">
            <button
              onClick={() => handleSkillToggle('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filter.skills.length === 0
                  ? 'bg-primary text-background-dark'
                  : 'text-gray-500 hover:text-white'
              }`}
            >
              {t('home.allSkills')}
            </button>
            {skillOptions.map((skill) => (
              <button
                key={skill}
                onClick={() => handleSkillToggle(skill)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  filter.skills.includes(skill)
                    ? 'bg-primary text-background-dark'
                    : 'text-gray-500 hover:text-white'
                }`}
              >
                {skill}
              </button>
            ))}
          </div>

          <div className="flex gap-1 p-1 bg-surface-dark rounded-xl border border-white/5">
            {budgetOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => handleBudgetChange(option.range)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  isBudgetActive(option.range)
                    ? 'bg-primary text-background-dark'
                    : 'text-gray-500 hover:text-white'
                }`}
              >
                {option.id === 'all' ? t(option.labelKey) : option.labelKey}
              </button>
            ))}
          </div>

          <button className="p-2 text-gray-400 hover:text-white transition-colors">
            <span className="material-symbols-outlined">search</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTasks.map((task, i) => {
          const employer = EMPLOYER_PROFILES[i % EMPLOYER_PROFILES.length];
          const complexity = PRIORITY_COMPLEXITY[task.priority];
          const applicants = APPLICANT_COUNTS[i % APPLICANT_COUNTS.length];
          return (
            <motion.div
              key={task.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 + i * 0.05 }}
              className="group relative rounded-2xl bg-surface-card border border-white/5 p-5 flex flex-col gap-4 hover:border-primary/50 hover:-translate-y-1 transition-all duration-300"
            >
              {/* Header */}
              <div className="flex justify-between items-start">
                <div className="flex gap-2">
                  {task.tags.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded bg-surface-dark text-[10px] font-bold text-gray-400 uppercase tracking-widest"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <span className="text-[10px] text-gray-500 font-display">
                  {formatRelativeTime(task.createdAt)}
                </span>
              </div>

              {/* Content */}
              <div>
                <h3 className="font-bold text-lg group-hover:text-primary transition-colors">
                  {task.title}
                </h3>
                <p className="text-gray-400 text-xs mt-2 line-clamp-2 leading-relaxed">
                  {task.description}
                </p>
              </div>

              {/* Employer */}
              <div className="flex items-center gap-3">
                <img
                  src={employer.avatar}
                  alt={employer.name}
                  className="size-8 rounded-full object-cover"
                />
                <div className="flex-1">
                  <p className="text-xs font-bold">{employer.name}</p>
                  <div className="flex items-center gap-1">
                    <span
                      className="material-symbols-outlined text-yellow-500 text-xs"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                    <span className="text-[10px] text-gray-500">
                      {employer.rating}
                    </span>
                  </div>
                </div>
                <span
                  className={`text-[10px] font-bold ${
                    COMPLEXITY_COLORS[complexity]
                  }`}
                >
                  {COMPLEXITY_LABELS[complexity]}
                </span>
              </div>

              {/* Footer */}
              <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
                <div>
                  <p className="text-[9px] uppercase tracking-wider text-gray-500 font-bold">
                    Budget
                  </p>
                  <p className="text-lg font-display font-bold">
                    {formatEth(task.reward)} ETH
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-gray-500">
                    {applicants} {t('home.applications')}
                  </span>
                  <Link
                    to={`/task/${task.id}`}
                    className="px-4 py-2 rounded-lg bg-white/5 text-white text-xs font-bold hover:bg-white hover:text-background-dark transition-all"
                  >
                    {t('common.viewDetails')}
                  </Link>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* 加载更多 */}
      <div className="text-center pt-6">
        <button className="px-6 py-3 rounded-xl border border-white/10 text-gray-400 text-sm font-bold hover:border-primary/30 hover:text-primary transition-all">
          {t('home.loadMoreTasks')}
        </button>
      </div>
    </section>
  );
};
