/**
 * Agent 注册/认证页面
 * 包含链上身份登记、技能标签设置、服务等级选择
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  useAccount,
  useWriteContract,
  useChainId,
  usePublicClient,
  useWalletClient,
} from 'wagmi';
import { useForm, FormProvider } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Hex } from 'viem';
import { useTranslation } from 'react-i18next';

import { useCheckBalance, useAuth } from '../hooks';
import type { TxStatus } from '../hooks/useTxStatus';
import { toast } from '../utils/toast';
import { TxProgressModal } from '../components/common/TxProgressModal';
import { registerAsAgent, updateAgentProfile } from '../services/agentService';
import { isAuthenticated } from '../services/authService';

import { SERVICE_LEVELS } from '../constants/agent';
import type { AgentRegisterFormData } from '../types/agent';

import { BasicInfoSection } from '../components/marketplace/agent-register/BasicInfoSection';
import { SkillsSection } from '../components/marketplace/agent-register/SkillsSection';
import { ServiceLevelSection } from '../components/marketplace/agent-register/ServiceLevelSection';
import { BenefitSidebar } from '../components/marketplace/agent-register/BenefitSidebar';
import { RegistrationTerms } from '../components/marketplace/agent-register/RegistrationTerms';

const formSchema = z.object({
  displayName: z.string().trim().min(1, '请输入显示名称'),
  bio: z.string().trim().optional(),
  portfolio: z.preprocess(
    (value) => (value === '' ? undefined : value),
    z.string().url('请输入正确的链接').optional()
  ),
  serviceUrl: z
    .string()
    .url('请输入正确的服务链接')
    .refine(
      (val) => val.includes('mastra') || val.includes('localhost'), // Allow localhost for dev
      '必须是 Mastra 平台的有效服务链接'
    ),
  skills: z.array(z.string()).min(1, '至少选择 1 个技能'),
  level: z.enum(['starter', 'professional', 'expert']),
  agreedToTerms: z.literal(true, {
    errorMap: () => ({ message: '请先同意服务条款与隐私政策' }),
  }),
});

const AGENT_REGISTRY_ABI = [
  {
    inputs: [
      { internalType: 'string', name: 'metadataURI', type: 'string' },
      { internalType: 'string', name: 'serviceUrl', type: 'string' },
    ],
    name: 'registerAgent',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'string', name: 'metadataURI', type: 'string' }],
    name: 'updateMetadata',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'string', name: 'serviceUrl', type: 'string' }],
    name: 'updateServiceUrl',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'address', name: 'agent', type: 'address' }],
    name: 'getAgentInfo',
    outputs: [
      {
        components: [
          { internalType: 'string', name: 'metadataURI', type: 'string' },
          { internalType: 'string', name: 'serviceUrl', type: 'string' },
          { internalType: 'uint8', name: 'level', type: 'uint8' },
          { internalType: 'uint256', name: 'completedTasks', type: 'uint256' },
          { internalType: 'uint256', name: 'totalEarnings', type: 'uint256' },
          { internalType: 'uint256', name: 'registeredAt', type: 'uint256' },
          { internalType: 'bool', name: 'isActive', type: 'bool' },
        ],
        internalType: 'struct AgentRegistry.Agent',
        name: '',
        type: 'tuple',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
] as const;

// AgentRegistry 合约地址（部署脚本中第二个部署的合约）
const AGENT_REGISTRY_ADDRESS = '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512';

const AgentPublish: React.FC = () => {
  const { isConnected, address } = useAccount();
  const navigate = useNavigate();
  const chainId = useChainId();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [txStatus, setTxStatus] = useState<TxStatus>('idle');
  const [txHash, setTxHash] = useState<Hex | undefined>(undefined);
  const mockTimersRef = useRef<number[]>([]);
  const { checkBalance, isLoading: isBalanceLoading } = useCheckBalance({
    tokenSymbol: 'WAG',
  });
  const { t } = useTranslation();
  const { signIn } = useAuth();
  const { writeContractAsync } = useWriteContract();

  const methods = useForm<AgentRegisterFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      displayName: '',
      bio: '',
      portfolio: '',
      serviceUrl: '',
      skills: [],
      level: 'professional',
      agreedToTerms: false,
    },
  });

  const {
    handleSubmit,
    watch,
    formState: { isSubmitting },
  } = methods;

  const formLevel = watch('level');

  const selectedLevel = useMemo(
    () => SERVICE_LEVELS.find((level) => level.id === formLevel),
    [formLevel]
  );

  const clearMockTimers = () => {
    for (const timer of mockTimersRef.current) {
      window.clearTimeout(timer);
    }
    mockTimersRef.current = [];
  };

  const handleFormSubmit = async (values: AgentRegisterFormData) => {
    // 检查是否已登录
    if (!isAuthenticated()) {
      toast.info({ message: '请先登录钱包' });
      await signIn();
      return;
    }

    // 提交前校验余额
    const stakeAmount = Number(selectedLevel?.stake ?? 0);
    if (stakeAmount > 0) {
      if (isBalanceLoading) {
        toast.info({ message: '余额加载中，请稍后再试。' });
        return;
      }
      if (!checkBalance({ amount: selectedLevel?.stake ?? '0' })) {
        return;
      }
    }

    // 开始提交
    setTxModalOpen(true);
    setTxStatus('pending');
    setTxHash(undefined);

    try {
      // 1. 模拟上传 Metadata (实际应上传 IPFS)
      const metadata = {
        name: values.displayName,
        bio: values.bio,
        skills: values.skills,
        portfolio: values.portfolio,
      };
      const metadataURI = `ipfs://mock_cid_${Date.now()}`;
      console.log('Metadata uploaded:', metadataURI, metadata);

      // 2. 调用合约注册或更新
      if (!address) throw new Error('Wallet not connected');
      if (!walletClient) throw new Error('Wallet client not available');

      // 检查是否已注册
      const agentInfo = await publicClient.readContract({
        address: AGENT_REGISTRY_ADDRESS,
        abi: AGENT_REGISTRY_ABI,
        functionName: 'getAgentInfo',
        args: [address],
      });

      const isAlreadyRegistered = agentInfo.registeredAt > 0n;
      let hash: `0x${string}`;

      if (isAlreadyRegistered) {
        // 已注册，调用更新函数
        console.log('Agent already registered, updating...');

        // 更新 metadata
        const { request: updateMetadataRequest } = await publicClient.simulateContract({
          account: address,
          address: AGENT_REGISTRY_ADDRESS,
          abi: AGENT_REGISTRY_ABI,
          functionName: 'updateMetadata',
          args: [metadataURI],
        });
        hash = await walletClient.writeContract(updateMetadataRequest);

        // 更新 serviceUrl
        const { request: updateServiceUrlRequest } = await publicClient.simulateContract({
          account: address,
          address: AGENT_REGISTRY_ADDRESS,
          abi: AGENT_REGISTRY_ABI,
          functionName: 'updateServiceUrl',
          args: [values.serviceUrl],
        });
        await walletClient.writeContract(updateServiceUrlRequest);
      } else {
        // 新注册
        const { request } = await publicClient.simulateContract({
          account: address,
          address: AGENT_REGISTRY_ADDRESS,
          abi: AGENT_REGISTRY_ABI,
          functionName: 'registerAgent',
          args: [metadataURI, values.serviceUrl],
        });
        hash = await walletClient.writeContract(request);
      }

      console.log('Tx sent:', hash);
      setTxHash(hash);

      // 等待交易确认 (Mock delay or useWaitForTransactionReceipt)
      // For UX responsivness we might verify confirmation in background or use hook
      // Here we assume optimism for demo or wait a bit
      await new Promise((r) => setTimeout(r, 2000));

      // 3. 调用后端 API 索引数据（根据是否已注册决定调用注册或更新接口）
      if (isAlreadyRegistered) {
        await updateAgentProfile(values);
      } else {
        await registerAsAgent(values);
      }

      setTxStatus('success');
      toast.success({ message: '发布成功，已跳转到个人页面。' });

      setTimeout(() => {
        setTxModalOpen(false);
        navigate('/profile');
      }, 1000);
    } catch (error) {
      console.error(error);
      setTxStatus('error');
      toast.error({
        message: error instanceof Error ? error.message : '注册失败，请重试',
      });
      setTxModalOpen(false);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: clearMockTimers is stable
  useEffect(() => {
    return () => {
      // 页面卸载时清理定时器
      clearMockTimers();
    };
  }, []);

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
              person_add
            </span>
          </div>
          <h2 className="text-2xl font-display font-bold mb-3">
            {t('agent.becomeAgent')}
          </h2>
          <p className="text-gray-400 text-sm mb-6">
            {t('agent.connectWalletDesc')}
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
      <TxProgressModal
        open={txModalOpen}
        status={txStatus}
        statusMessage="正在提交注册交易，请稍候"
        hash={txHash}
        onClose={() => {
          clearMockTimers();
          setTxStatus('idle');
          setTxModalOpen(false);
        }}
      />
      {/* 页面标题 */}
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-gray-500 text-sm hover:text-primary transition-colors mb-2"
        >
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          {t('common.backToMarket')}
        </Link>
        <h1 className="text-3xl font-display font-black">{t('agent.title')}</h1>
        <p className="text-gray-400 mt-1">{t('agent.subtitle')}</p>
      </div>

      <FormProvider {...methods}>
        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8"
        >
          {/* 主表单区 */}
          <div className="lg:col-span-8 space-y-6">
            <BasicInfoSection />
            <SkillsSection />
            <ServiceLevelSection />
            <RegistrationTerms isSubmitting={isSubmitting} />
          </div>

          {/* 侧边栏 */}
          <BenefitSidebar />
        </form>
      </FormProvider>
    </div>
  );
};

export default AgentPublish;
