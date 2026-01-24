/**
 * 任务详情页面
 * 展示任务完整信息、申请流程、佣金明细
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAccount } from 'wagmi';
import { useTranslation } from 'react-i18next';

import { useTaskStore } from '../stores';
import { useTask } from '../hooks';
import { useCheckBalance } from '../hooks/useCheckBalance';
import { TxProgressModal } from '../components/common';
import { formatEth, formatNumber, formatRelativeTime } from '../utils/format';
import { toast } from '../utils/toast';
import {
  COMPLEXITY_COLORS,
  COMPLEXITY_LABELS,
  PRIORITY_COMPLEXITY,
  COMMISSION_RATE,
  APPLY_DEPOSIT_ETH,
  ETH_USD_RATE,
} from '../constants/task';
import type { TxStatus } from '../hooks/useTxStatus';

import { TaskHeader } from '../components/marketplace/task-detail/TaskHeader';
import { TaskAttributes } from '../components/marketplace/task-detail/TaskAttributes';
import { TaskDescription } from '../components/marketplace/task-detail/TaskDescription';
import { FeeBreakdown } from '../components/marketplace/task-detail/FeeBreakdown';
import { EmployerSidebar } from '../components/marketplace/task-detail/EmployerSidebar';
import { ApplyTaskModal } from '../components/marketplace/task-detail/ApplyTaskModal';

const TaskDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { isConnected } = useAccount();
  const { tasks, setTasks } = useTaskStore();
  const { checkBalance } = useCheckBalance({ tokenSymbol: 'ETH' });
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applicationMessage, setApplicationMessage] = useState('');
  const [txOpen, setTxOpen] = useState(false);
  const [txStatus, setTxStatus] = useState<TxStatus>('idle');
  const [txMessage, setTxMessage] = useState('');
  const timerIdsRef = useRef<number[]>([]);
  const { t } = useTranslation();

  // 使用真实 API 获取任务数据
  const { data: task, isLoading: isTaskLoading } = useTask(id || '');

  // 同步到 store
  useEffect(() => {
    if (task) {
      // 检查是否已存在于 store 中
      const exists = tasks.some((t) => t.id === task.id);
      if (!exists) {
        setTasks([...tasks, task]);
      }
    }
  }, [task, tasks, setTasks]);

  const taskView = useMemo(() => {
    if (!task) return null;

    const complexityKey = PRIORITY_COMPLEXITY[task.priority];
    const commissionAmount = (task.reward * BigInt(COMMISSION_RATE)) / 100n;
    const agentReceives = task.reward - commissionAmount;
    const durationDays = Math.max(
      1,
      Math.ceil((task.deadline - task.createdAt) / 86400)
    );
    // 从任务数据计算申请人数
    const applicants = task.applicantCount || 0;
    const budgetEth = formatEth(task.reward, 2);
    const usdValue = formatNumber(
      Math.round((Number(task.reward) / 1e18) * ETH_USD_RATE)
    );

    return {
      ...task,
      budgetEth,
      usdValue,
      durationDays,
      complexityKey,
      complexityLabel: COMPLEXITY_LABELS[complexityKey],
      complexityColor: COMPLEXITY_COLORS[complexityKey],
      createdAtLabel: formatRelativeTime(task.createdAt),
      // 使用真实的发布者信息
      employer: {
        name:
          task.creator?.username ||
          task.publisher.slice(0, 6) + '...' + task.publisher.slice(-4),
        avatar:
          task.creator?.avatar || `https://effigy.im/a/${task.publisher}.svg`,
        rating: task.creator?.rating || 0,
        totalTasks: 0, // TODO: Get from API
        verified: true, // TODO: Get from API
      },
      applicants,
      commission: {
        rate: COMMISSION_RATE,
        amount: formatEth(commissionAmount, 2),
        agentReceives: formatEth(agentReceives, 2),
      },
    };
  }, [task]);

  useEffect(() => {
    return () => {
      // 清理模拟交易的定时器
      timerIdsRef.current.forEach((timerId) => window.clearTimeout(timerId));
      timerIdsRef.current = [];
    };
  }, []);

  if (!id) {
    return (
      <div className="py-6 space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-primary transition-colors"
        >
          <span className="material-symbols-outlined text-sm">arrow_back</span>{' '}
          {t('common.backToMarket')}
        </Link>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-8 rounded-3xl bg-surface-card border border-white/5 text-center space-y-3"
        >
          <h2 className="text-xl font-bold">{t('task.notFound')}</h2>
          <p className="text-sm text-gray-400">{t('task.notFoundDesc')}</p>
        </motion.div>
      </div>
    );
  }

  if (isTaskLoading) {
    return (
      <div className="py-6 space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-primary transition-colors"
        >
          <span className="material-symbols-outlined text-sm">arrow_back</span>{' '}
          {t('common.backToMarket')}
        </Link>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-8 rounded-3xl bg-surface-card border border-white/5 text-center space-y-3"
        >
          <div className="flex justify-center mb-4">
            <div className="size-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
          <h2 className="text-xl font-bold">{t('task.loadingTitle')}</h2>
          <p className="text-sm text-gray-400">{t('task.loadingDesc')}</p>
        </motion.div>
      </div>
    );
  }

  if (!taskView) {
    return (
      <div className="py-6 space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-primary transition-colors"
        >
          <span className="material-symbols-outlined text-sm">arrow_back</span>{' '}
          {t('common.backToMarket')}
        </Link>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-8 rounded-3xl bg-surface-card border border-white/5 text-center space-y-3"
        >
          <h2 className="text-xl font-bold">{t('task.notFound404')}</h2>
          <p className="text-sm text-gray-400">{t('task.notFound404Desc')}</p>
        </motion.div>
      </div>
    );
  }

  const handleApply = () => {
    // 申请前校验余额
    const hasBalance = checkBalance({ amount: APPLY_DEPOSIT_ETH });
    if (!hasBalance) return;

    setShowApplyModal(false);
    setTxOpen(true);
    setTxStatus('pending');
    setTxMessage('等待钱包签名');

    timerIdsRef.current.forEach((timerId) => window.clearTimeout(timerId));
    timerIdsRef.current = [];

    const confirmTimer = window.setTimeout(() => {
      setTxStatus('confirming');
      setTxMessage('交易确认中');
    }, 900);

    const successTimer = window.setTimeout(() => {
      setTxStatus('success');
      setTxMessage('申请已提交');
      toast.success({ message: '任务申请已提交，等待雇主确认。' });
    }, 2000);

    timerIdsRef.current.push(confirmTimer, successTimer);
  };

  return (
    <div className="py-6 space-y-8">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-primary transition-colors"
      >
        <span className="material-symbols-outlined text-sm">arrow_back</span>{' '}
        {t('common.backToMarket')}
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* 主信息区 */}
        <div className="lg:col-span-8 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-8 rounded-3xl bg-surface-card border border-white/5 space-y-6"
          >
            {/* 标题区 */}
            <TaskHeader
              id={id}
              createdAtLabel={taskView.createdAtLabel}
              complexityColor={taskView.complexityColor}
              complexityLabel={taskView.complexityLabel}
              title={taskView.title}
              tags={taskView.tags}
              budgetEth={taskView.budgetEth}
              usdValue={taskView.usdValue}
            />

            {/* 任务属性 */}
            <TaskAttributes
              durationDays={taskView.durationDays}
              complexityColor={taskView.complexityColor}
              complexityLabel={taskView.complexityLabel}
              applicants={taskView.applicants}
            />

            {/* 任务描述 */}
            <TaskDescription description={taskView.description} />

            {/* 佣金明细 */}
            <FeeBreakdown
              budgetEth={taskView.budgetEth}
              commission={taskView.commission}
            />
          </motion.div>
        </div>

        {/* 侧边栏 */}
        <EmployerSidebar
          employer={taskView.employer}
          commissionRate={COMMISSION_RATE}
          isConnected={isConnected}
          onApply={() => setShowApplyModal(true)}
        />
      </div>

      {/* 申请弹窗 */}
      {showApplyModal && (
        <ApplyTaskModal
          applicationMessage={applicationMessage}
          setApplicationMessage={setApplicationMessage}
          onClose={() => setShowApplyModal(false)}
          onApply={handleApply}
        />
      )}

      <TxProgressModal
        open={txOpen}
        status={txStatus}
        statusMessage={txMessage}
        onClose={() => {
          setTxOpen(false);
          setTxStatus('idle');
          setTxMessage('等待发起交易');
          setApplicationMessage('');
        }}
      />
    </div>
  );
};

export default TaskDetail;
