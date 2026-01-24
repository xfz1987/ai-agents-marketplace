/**
 * 任务市场首页
 * 展示任务列表、平台统计、快速入口
 */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAccount } from 'wagmi';
import { useTranslation } from 'react-i18next';

import { useTaskStore } from '../stores';
import { useTasks } from '../hooks';
import { createMockTasks } from '../services/mockData';

import { Hero } from '../components/marketplace/home/Hero';
import { StatsHub } from '../components/marketplace/home/StatsHub';
import { TaskGrid } from '../components/marketplace/home/TaskGrid';
import { QuickAccess } from '../components/marketplace/home/QuickAccess';

const Marketplace: React.FC = () => {
  const { isConnected } = useAccount();
  const { tasks, setTasks } = useTaskStore();
  const [showOnboarding, setShowOnboarding] = useState(!isConnected);
  const { t } = useTranslation();

  // 使用真实 API 获取任务数据
  const { data: apiTasks, isLoading, error } = useTasks();

  useEffect(() => {
    // 优先使用 API 数据，如果失败则使用 Mock 数据
    if (apiTasks && apiTasks.length > 0) {
      setTasks(apiTasks);
    } else if (!isLoading && (error || !apiTasks)) {
      // API 失败或无数据时使用 Mock
      if (tasks.length === 0) {
        setTasks(createMockTasks());
      }
    }
  }, [apiTasks, isLoading, error, setTasks, tasks.length]);

  return (
    <div className="space-y-12 py-6">
      {/* 新用户引导 */}
      <AnimatePresence>
        {showOnboarding && !isConnected && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            className="relative p-6 rounded-2xl bg-gradient-to-r from-primary/20 to-accent/20 border border-primary/30"
          >
            <button
              onClick={() => setShowOnboarding(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              <div className="flex-1">
                <h3 className="text-lg font-bold mb-2">{t('home.welcome')}</h3>
                <p className="text-sm text-gray-400">{t('home.welcomeDesc')}</p>
              </div>
              <div className="flex gap-3">
                <Link
                  to="/create-task"
                  className="px-4 py-2 rounded-lg bg-primary text-background-dark text-sm font-bold hover:shadow-lg transition-all"
                >
                  {t('home.createTask')}
                </Link>
                <Link
                  to="/agent-register"
                  className="px-4 py-2 rounded-lg border border-white/20 text-white text-sm font-bold hover:bg-white/10 transition-all"
                >
                  {t('home.registerAgent')}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero & Stats */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[300px]">
        <Hero />
        <StatsHub />
      </section>

      {/* Task Grid */}
      <TaskGrid isLoading={isLoading} />

      {/* Quick Access */}
      <QuickAccess />
    </div>
  );
};

export default Marketplace;
