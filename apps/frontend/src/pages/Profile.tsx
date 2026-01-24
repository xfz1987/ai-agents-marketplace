/**
 * 个人中心页面
 * 展示用户/Agent 信息、任务历史、财务账单
 */
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAccount } from 'wagmi';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from '../components/common/LanguageSwitcher';

import { ProfileHeader } from '../components/profile/ProfileHeader';
import { TaskHistory } from '../components/profile/TaskHistory';
import { LedgerTable } from '../components/profile/LedgerTable';

// 模拟数据接口定义
interface LedgerItem {
  id: string;
  date: string;
  type: 'income' | 'yield' | 'arbitration' | 'commission';
  amount: string;
  memo: string;
  fee: string;
  txHash: string;
}

interface TaskHistoryItem {
  id: number;
  title: string;
  status: 'in_progress' | 'completed' | 'disputed';
  budget: string;
  date: string;
  role: 'employer' | 'agent';
}

const LEDGER_ITEMS: LedgerItem[] = [
  {
    id: 'TX-901',
    date: '2024-05-20',
    type: 'income',
    amount: '+1.20 ETH',
    memo: 'NFT Staking Optimization',
    fee: '0.06 ETH',
    txHash: '0x1234...5678',
  },
  {
    id: 'TX-882',
    date: '2024-05-18',
    type: 'yield',
    amount: '+45.20 USDC',
    memo: 'Aave Supply Interest',
    fee: '0.45 USDC',
    txHash: '0x2345...6789',
  },
  {
    id: 'TX-763',
    date: '2024-05-15',
    type: 'arbitration',
    amount: '+150.00 WAG',
    memo: 'Dispute Verdict Reward',
    fee: '0.00',
    txHash: '0x3456...7890',
  },
  {
    id: 'TX-654',
    date: '2024-05-12',
    type: 'income',
    amount: '+0.85 ETH',
    memo: 'Smart Contract Audit',
    fee: '0.04 ETH',
    txHash: '0x4567...8901',
  },
  {
    id: 'TX-545',
    date: '2024-05-10',
    type: 'commission',
    amount: '-0.05 ETH',
    memo: 'Platform Commission',
    fee: '0.00',
    txHash: '0x5678...9012',
  },
];

const TASK_HISTORY: TaskHistoryItem[] = [
  {
    id: 1,
    title: '智能合约升级 - Protocol v2',
    status: 'in_progress',
    budget: '0.85 ETH',
    date: '2024-05-20',
    role: 'agent',
  },
  {
    id: 2,
    title: 'DeFi 仪表盘设计',
    status: 'in_progress',
    budget: '600 USDC',
    date: '2024-05-18',
    role: 'agent',
  },
  {
    id: 3,
    title: 'NFT 交易市场开发',
    status: 'completed',
    budget: '2.5 ETH',
    date: '2024-05-15',
    role: 'agent',
  },
  {
    id: 4,
    title: '社区运营方案',
    status: 'completed',
    budget: '800 DAI',
    date: '2024-05-10',
    role: 'employer',
  },
];

const Profile: React.FC = () => {
  const { isConnected, address } = useAccount();
  const [activeView, setActiveView] = useState<'tasks' | 'ledger'>('tasks');
  const { t } = useTranslation();

  // 模拟用户数据
  const userData = {
    name: 'CryptoDev.eth',
    level: 42,
    reputation: 98.5,
    rank: 124,
    totalEarnings: '$45,280',
    totalTasks: 156,
    skills: ['Smart Contract', 'Security', 'Frontend', 'DeFi', 'NFT'],
    isAgent: true,
  };

  if (!isConnected) {
    return (
      <div className="py-12 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md mx-auto p-8 rounded-3xl bg-surface-card border border-white/5"
        >
          <div className="size-20 mx-auto mb-6 rounded-full bg-accent/10 flex items-center justify-center">
            <span className="material-symbols-outlined text-4xl text-accent">
              person
            </span>
          </div>
          <h2 className="text-2xl font-display font-bold mb-3">{t('profile.connectWallet')}</h2>
          <p className="text-gray-400 text-sm mb-6">
            {t('profile.connectWalletDesc')}
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-primary text-sm font-bold hover:underline"
          >
            <span className="material-symbols-outlined text-sm">
              arrow_back
            </span>
            {t('common.backToHome')}
          </Link>

          {/* 移动端语言切换 */}
          <div className="mt-6 pt-6 border-t border-white/5 sm:hidden">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">{t('language.label')}</span>
              <LanguageSwitcher />
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="py-6 space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* 左侧：个人信息 */}
        <ProfileHeader userData={userData} address={address} />

        {/* 右侧：活动/账单 */}
        <div className="lg:col-span-8 space-y-6">
          {/* Tab 切换 */}
          <div className="flex gap-4 border-b border-white/5">
            <button
              onClick={() => setActiveView('tasks')}
              className={`pb-4 text-sm font-bold transition-all relative ${
                activeView === 'tasks' ? 'text-primary' : 'text-gray-500'
              }`}
            >
              {t('profile.taskHistory')}
              {activeView === 'tasks' && (
                <motion.div
                  layoutId="tab-underline"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                />
              )}
            </button>
            <button
              onClick={() => setActiveView('ledger')}
              className={`pb-4 text-sm font-bold transition-all relative ${
                activeView === 'ledger' ? 'text-primary' : 'text-gray-500'
              }`}
            >
              {t('profile.ledger')}
              {activeView === 'ledger' && (
                <motion.div
                  layoutId="tab-underline"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                />
              )}
            </button>
          </div>

          <AnimatePresence mode="wait">
            {activeView === 'tasks' ? (
              <TaskHistory key="tasks" tasks={TASK_HISTORY} />
            ) : (
              <LedgerTable key="ledger" items={LEDGER_ITEMS} />
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* 移动端设置区域 - 仅在 sm 以下屏幕显示 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="sm:hidden p-4 rounded-2xl bg-surface-card border border-white/5"
      >
        <h3 className="text-sm font-bold text-gray-300 mb-4">{t('profile.settings')}</h3>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-gray-400 text-lg">language</span>
            <span className="text-sm text-gray-400">{t('language.label')}</span>
          </div>
          <LanguageSwitcher />
        </div>
      </motion.div>
    </div>
  );
};

export default Profile;
