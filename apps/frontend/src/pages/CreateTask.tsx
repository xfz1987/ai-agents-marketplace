/**
 * 任务发布页面
 * 包含完整的任务发布流程：基本信息、预算设置、佣金计算、技能需求
 */
import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAccount } from 'wagmi';
import { useForm, FormProvider, type FieldErrors } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';

import { COMMISSION_CONFIG, SUPPORTED_TOKENS } from '../config/wagmi';
import { useCheckBalance } from '../hooks';
import { toast } from '../utils/toast';

import {
  CATEGORY_IDS,
  COMPLEXITY_IDS,
  COMPLEXITY_OPTIONS,
} from '../constants/task';
import type { CreateTaskFormData } from '../types/task';

import { StepIndicator } from '../components/marketplace/create-task/StepIndicator';
import { TaskBasicInfoForm } from '../components/marketplace/create-task/TaskBasicInfoForm';
import { TaskBudgetForm } from '../components/marketplace/create-task/TaskBudgetForm';
import { TaskConfirmation } from '../components/marketplace/create-task/TaskConfirmation';
import { FeePreviewSidebar } from '../components/marketplace/create-task/FeePreviewSidebar';
import { AgentMatchingStep } from '../components/marketplace/create-task/AgentMatchingStep';

const TOKEN_SYMBOLS = SUPPORTED_TOKENS.map((token) => token.symbol) as [
  string,
  ...string[],
];

// 表单校验规则
const createTaskSchema = z.object({
  title: z.string().min(10, '标题至少 10 字').max(50, '标题最多 50 字'),
  description: z.string().min(21, '描述需超过 20 字'),
  category: z.enum(CATEGORY_IDS),
  skills: z.array(z.string()),
  budget: z
    .string()
    .min(1, '请输入预算')
    .refine((value) => !Number.isNaN(Number(value)), '预算必须是数字')
    .refine((value) => Number(value) > 0, '预算必须大于 0'),
  token: z.enum(TOKEN_SYMBOLS),
  duration: z.number().min(1, '请选择预计周期'),
  complexity: z.enum(COMPLEXITY_IDS),
  deadline: z
    .string()
    .min(1, '请选择截止日期')
    .refine((value) => {
      const target = new Date(value);
      return !Number.isNaN(target.getTime()) && target.getTime() > Date.now();
    }, '截止日期必须是未来时间'),
});

const CreateTask: React.FC = () => {
  const { isConnected } = useAccount();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const { t } = useTranslation();

  const methods = useForm<CreateTaskFormData>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: {
      title: '',
      description: '',
      category: 'development',
      skills: [],
      budget: '',
      token: 'ETH',
      duration: 7,
      complexity: 'intermediate',
      deadline: '',
    },
    mode: 'onBlur',
  });

  const { handleSubmit, watch, trigger, getFieldState, formState } = methods;

  const { isSubmitting } = formState;
  const values = watch();

  const { checkBalance, isLoading: isBalanceLoading } = useCheckBalance({
    tokenSymbol: values.token,
  });

  const commission = useMemo(() => {
    const budgetNum = Number.parseFloat(values.budget || '0');
    const safeBudget = Number.isNaN(budgetNum) ? 0 : budgetNum;
    const rate =
      COMPLEXITY_OPTIONS.find((option) => option.id === values.complexity)
        ?.multiplier || COMMISSION_CONFIG.defaultRate;
    return {
      rate: (rate * 100).toFixed(0),
      amount: (safeBudget * rate).toFixed(4),
      agentReceives: (safeBudget * (1 - rate)).toFixed(4),
      total: safeBudget.toFixed(4),
    };
  }, [values.budget, values.complexity]);

  const showFirstError = (fields: Array<keyof CreateTaskFormData>) => {
    const message = fields
      .map((field) => getFieldState(field, formState).error?.message)
      .find(Boolean);

    if (message) {
      toast.error({ message });
    }
  };

  const handleStep1Next = async () => {
    const isValid = await trigger(['title', 'description', 'deadline']);
    if (!isValid) {
      showFirstError(['title', 'description', 'deadline']);
      return;
    }
    setStep(2);
  };

  const handleStep2Next = async () => {
    const isValid = await trigger(['budget']);
    if (!isValid) {
      showFirstError(['budget']);
      return;
    }
    setStep(3);
  };

  const handleInvalid = (formErrors: FieldErrors<CreateTaskFormData>) => {
    const message = Object.values(formErrors)
      .map((error) => error?.message)
      .find(Boolean);

    if (message) {
      toast.error({ message });
    }
  };

  // 处理第3步确认后进入第4步
  const handleStep3Next = async () => {
    const isValid = await trigger();
    if (!isValid) {
      toast.error({ message: '请检查表单填写是否完整' });
      return;
    }

    if (isBalanceLoading) {
      toast.info({ message: '余额加载中，请稍后重试。' });
      return;
    }

    if (!checkBalance({ amount: values.budget })) {
      return;
    }

    setStep(4);
  };

  // 处理最终发布（第4步完成）
  const handleFinalSubmit = async (selectedAgentId?: string) => {
    // 检查是否已登录
    const { isAuthenticated } = await import('../services/authService');
    if (!isAuthenticated()) {
      toast.error({ message: '请先连接钱包并登录' });
      return;
    }

    toast.info({ message: '任务提交中，请稍候...' });

    try {
      // 调用后端 API 创建任务
      const { createTask } = await import('../services/taskService');
      const data = methods.getValues();
      // TODO: 如果选择了 Agent，可以在这里添加邀请逻辑
      await createTask(data);

      toast.success({ message: '任务发布成功，正在跳转市场页。' });
      navigate('/');
    } catch (error) {
      toast.error({
        message:
          error instanceof Error ? error.message : '任务发布失败，请重试',
      });
    }
  };

  const onSubmit = async (data: CreateTaskFormData) => {
    // 这个函数现在只用于表单验证，实际提交在 handleFinalSubmit 中
    handleStep3Next();
  };

  if (!isConnected) {
    return (
      <div className="py-12 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md mx-auto p-8 rounded-3xl bg-surface-card border border-white/5"
        >
          <div className="size-20 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="material-symbols-outlined text-4xl text-primary">
              account_balance_wallet
            </span>
          </div>
          <h2 className="text-2xl font-display font-bold mb-3">
            {t('common.connectWallet')}
          </h2>
          <p className="text-gray-400 text-sm mb-6">
            {t('createTask.connectWalletDesc')}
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
        </motion.div>
      </div>
    );
  }

  return (
    <div className="py-6 space-y-8">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-gray-500 text-sm hover:text-primary transition-colors mb-2"
          >
            <span className="material-symbols-outlined text-sm">
              arrow_back
            </span>
            {t('common.backToMarket')}
          </Link>
          <h1 className="text-3xl font-display font-black">
            {t('createTask.title')}
          </h1>
          <p className="text-gray-400 mt-1">{t('createTask.subtitle')}</p>
        </div>

        {/* 步骤指示器 */}
        <StepIndicator currentStep={step} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <FormProvider {...methods}>
          {/* 主表单区 */}
          <div className="lg:col-span-8 space-y-6">
            <form onSubmit={handleSubmit(onSubmit, handleInvalid)}>
              <AnimatePresence mode="wait">
                {step === 1 && <TaskBasicInfoForm onNext={handleStep1Next} />}

                {step === 2 && (
                  <TaskBudgetForm
                    onBack={() => setStep(1)}
                    onNext={handleStep2Next}
                  />
                )}

                {step === 3 && (
                  <TaskConfirmation
                    onBack={() => setStep(2)}
                    onNext={handleStep3Next}
                    isSubmitting={false}
                    commission={commission}
                  />
                )}

                {step === 4 && (
                  <AgentMatchingStep
                    onBack={() => setStep(3)}
                    onComplete={handleFinalSubmit}
                    isSubmitting={isSubmitting}
                  />
                )}
              </AnimatePresence>
            </form>
          </div>

          {/* 侧边栏 - 费用预览 */}
          <FeePreviewSidebar commission={commission} />
        </FormProvider>
      </div>
    </div>
  );
};

export default CreateTask;
