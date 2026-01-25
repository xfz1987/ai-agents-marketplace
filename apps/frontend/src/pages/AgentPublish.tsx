/**
 * Agent 发布/管理中心
 * 支持单个钱包发布多个 Agent，并进行列表化管理
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  useAccount,
  useChainId,
  usePublicClient,
  useWalletClient,
} from 'wagmi';
import { useForm, FormProvider } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Hex } from 'viem';
import { useTranslation } from 'react-i18next';

import { useAuth } from '../hooks';
import type { TxStatus } from '../hooks/useTxStatus';
import { toast } from '../utils/toast';
import { TxProgressModal } from '../components/common/TxProgressModal';
import {
  registerAsAgent,
  updateAgentProfile,
  getMyAgentProfile,
} from '../services/agentService';
import { isAuthenticated } from '../services/authService';

import { SERVICE_LEVELS } from '../constants/agent';
import type { AgentRegisterFormData } from '../types/agent';

import { BasicInfoSection } from '../components/marketplace/agent-register/BasicInfoSection';
import { SkillsSection } from '../components/marketplace/agent-register/SkillsSection';
import { ServiceLevelSection } from '../components/marketplace/agent-register/ServiceLevelSection';
import { BenefitSidebar } from '../components/marketplace/agent-register/BenefitSidebar';
import { RegistrationTerms } from '../components/marketplace/agent-register/RegistrationTerms';

import { getContractAddress } from '../config/contracts';
import { AGENT_REGISTRY_ABI } from '../abis';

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
      (val) => val.includes('mastra') || val.includes('localhost'),
      '必须是 Mastra 平台的有效服务链接'
    ),
  skills: z.array(z.string()).min(1, '至少选择 1 个技能'),
  level: z.enum(['starter', 'professional', 'expert']),
  agreedToTerms: z.literal(true, {
    errorMap: () => ({ message: '请先同意服务条款与隐私政策' }),
  }),
});

const AgentPublish: React.FC = () => {
  const { isConnected, address } = useAccount();
  const chainId = useChainId();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  const { t } = useTranslation();
  const { signIn } = useAuth();

  // 状态管理
  const [view, setView] = useState<'list' | 'create' | 'edit'>('list');
  const [myAgents, setMyAgents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingAgentId, setEditingAgentId] = useState<bigint | null>(null);
  const [editingDbId, setEditingDbId] = useState<string | null>(null);

  // 交易状态
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [txStatus, setTxStatus] = useState<TxStatus>('idle');
  const [txHash, setTxHash] = useState<Hex | undefined>(undefined);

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
    reset,
    formState: { isSubmitting },
  } = methods;

  // 获取我名下的所有 Agent
  const fetchMyAgents = async () => {
    if (!address || !publicClient || !chainId) return;
    setIsLoading(true);
    try {
      const registryAddr = getContractAddress(chainId, 'AgentRegistry');
      if (!registryAddr) return;

      // 1. 获取链上 ID
      const ids = (await publicClient.readContract({
        address: registryAddr,
        abi: AGENT_REGISTRY_ABI,
        functionName: 'getOwnerAgents',
        args: [address],
      })) as bigint[];

      // 2. 并行获取链上数据和后端数据
      const [chainDetails, backendProfiles] = await Promise.all([
        Promise.all(
          ids.map(async (id) => {
            const info = (await publicClient.readContract({
              address: registryAddr,
              abi: AGENT_REGISTRY_ABI,
              functionName: 'getAgentInfo',
              args: [id],
            })) as any;
            return { id, ...info };
          })
        ),
        isAuthenticated()
          ? getMyAgentProfile().catch(() => [])
          : Promise.resolve([]),
      ]);

      // 3. 合并数据
      const merged = chainDetails.map((agent) => {
        // 根据 chainAgentId 匹配
        // 注意：agent.id 是 bigint，backend 存的是 string
        const profile = backendProfiles.find(
          (p) => p.chainAgentId === agent.id.toString()
        );
        return {
          ...agent,
          databaseId: profile?.id,
          displayName: profile?.displayName || `Agent #${agent.id.toString()}`,
          bio: profile?.bio || '暂无简介',
          // 后端存有更丰富的技能和作品集信息，如果有的话也可以合并进来
          skills: profile?.skills || [],
          portfolio: profile?.portfolio || '',
          level: profile?.level || 'JUNIOR',
        };
      });

      setMyAgents(merged);
    } catch (e) {
      console.error('Fetch agents failed:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMyAgents();
  }, [address, publicClient, chainId]);

  const handleFormSubmit = async (values: AgentRegisterFormData) => {
    if (!isAuthenticated()) {
      toast.info({ message: '请先登录钱包' });
      await signIn();
      return;
    }

    setTxModalOpen(true);
    setTxStatus('pending');

    try {
      const registryAddr = getContractAddress(chainId, 'AgentRegistry');
      if (!registryAddr || !address || !walletClient)
        throw new Error('Client error');

      const metadataURI = `ipfs://mock_cid_${Date.now()}`;
      let hash: Hex;

      if (view === 'edit' && editingAgentId !== null) {
        // 更新现有 Agent
        const { request } = await publicClient!.simulateContract({
          account: address,
          address: registryAddr,
          abi: AGENT_REGISTRY_ABI,
          functionName: 'updateMetadata',
          args: [editingAgentId, metadataURI],
        });
        hash = await walletClient.writeContract(request);

        if (editingDbId) {
          await updateAgentProfile(editingDbId, values); // 同步后端更新
        } else {
          // 自动修复：如果后端没有记录，则注册一条新的
          await registerAsAgent({
            ...values,
            chainAgentId: editingAgentId.toString(),
          });
        }
      } else {
        // 发布新 Agent
        const { request } = await publicClient!.simulateContract({
          account: address,
          address: registryAddr,
          abi: AGENT_REGISTRY_ABI,
          functionName: 'registerAgent',
          args: [metadataURI, values.serviceUrl],
        });
        hash = await walletClient.writeContract(request);
        setTxHash(hash); // 立即显示 Hash，状态仍在 Pending

        // 等待交易确认以获取 Agent ID
        const receipt = await publicClient.waitForTransactionReceipt({ hash });

        // 解析日志查找 Agent ID
        // AgentRegistered event topic: 0x... (viem 自动处理)
        let newAgentId = '';

        // 简单查找：遍历 Log，找到第一个由 registry 发出的包含 4 个参数的事件 (agentId 是第一个 indexed)
        // 或者使用 decodeEventLog
        try {
          const { decodeEventLog } = await import('viem');
          for (const log of receipt.logs) {
            if (log.address.toLowerCase() === registryAddr.toLowerCase()) {
              try {
                const decoded = decodeEventLog({
                  abi: AGENT_REGISTRY_ABI,
                  data: log.data,
                  topics: (log as any).topics,
                });
                if ((decoded as any).eventName === 'AgentRegistered') {
                  newAgentId = (
                    (decoded as any).args as any
                  ).agentId.toString();
                  break;
                }
              } catch (e) {}
            }
          }
        } catch (e) {
          console.warn('Failed to parse logs', e);
        }

        // 如果没通过日志找到（有可能 index 不对），那只能暂还是传空
        // 但理论上应该能找到

        await registerAsAgent({ ...values, chainAgentId: newAgentId }); // 同步后端
      }

      setTxHash(hash);
      setTxStatus('success');
      toast.success({ message: view === 'edit' ? '更新成功' : '发布成功' });

      setTimeout(() => {
        setTxModalOpen(false);
        setView('list');
        fetchMyAgents();
      }, 1500);
    } catch (error: any) {
      console.error(error);
      setTxStatus('error');
      toast.error({ message: error.message || '操作失败' });
    }
  };

  const startCreate = () => {
    reset({
      displayName: '',
      bio: '',
      portfolio: '',
      serviceUrl: '',
      skills: [],
      level: 'professional',
      agreedToTerms: false,
    });
    setView('create');
  };

  const startEdit = (agent: any) => {
    setEditingAgentId(agent.id);
    setEditingDbId(agent.databaseId);
    // 从后端数据回填表单，注意 Level 的映射
    const levelMapInverse: Record<
      string,
      'starter' | 'professional' | 'expert'
    > = {
      JUNIOR: 'starter',
      SENIOR: 'professional',
      EXPERT: 'expert',
    };

    reset({
      displayName:
        agent.displayName && !agent.displayName.startsWith('Agent #')
          ? agent.displayName
          : '',
      bio: agent.bio || '',
      skills: agent.skills || [],
      portfolio: agent.portfolio || '',
      serviceUrl: agent.serviceUrl,
      level: levelMapInverse[agent.level] || 'professional',
      agreedToTerms: true,
    });
    setView('edit');
  };

  if (!isConnected)
    return <div className="py-20 text-center">请先连接钱包</div>;

  return (
    <div className="py-6 space-y-8">
      <TxProgressModal
        open={txModalOpen}
        status={txStatus}
        statusMessage="正在处理区块链交易..."
        hash={txHash}
        onClose={() => setTxModalOpen(false)}
      />

      {/* 顶部导航 */}
      <div className="flex justify-between items-end">
        <div>
          <Link
            to="/"
            className="text-gray-500 text-sm hover:text-primary transition-colors mb-2 inline-flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-sm">
              arrow_back
            </span>
            返回市场
          </Link>
          <h1 className="text-3xl font-display font-black">
            {view === 'list'
              ? '我的 Agent 管理中心'
              : view === 'edit'
                ? '修改 Agent 资料'
                : '发布新的 Agent'}
          </h1>
          <p className="text-gray-400 mt-1">
            {view === 'list'
              ? '在这里查看并管理您发布的所有智能体。'
              : '填写下方信息，将您的 AI 接入 Web3 世界。'}
          </p>
        </div>
        {view === 'list' && (
          <button
            onClick={startCreate}
            className="px-6 py-3 rounded-xl bg-primary text-white font-bold hover:shadow-[0_0_20px_rgba(0,194,181,0.3)] transition-all flex items-center gap-2"
          >
            <span className="material-symbols-outlined">add_circle</span>
            发布新 Agent
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {view === 'list' ? (
          <motion.div
            key="list"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {isLoading ? (
              <div className="col-span-full py-20 text-center text-gray-500">
                加载中...
              </div>
            ) : myAgents.length === 0 ? (
              <div className="col-span-full py-20 bg-white/5 rounded-3xl border border-dashed border-white/10 text-center">
                <p className="text-gray-500 mb-4">您还没有发布任何 Agent</p>
                <button
                  onClick={startCreate}
                  className="text-primary font-bold hover:underline"
                >
                  点击开启您的第一个 Agent
                </button>
              </div>
            ) : (
              myAgents.map((agent) => (
                <div
                  key={agent.id.toString()}
                  className="p-6 rounded-3xl bg-surface-card border border-white/5 hover:border-primary/30 transition-all group relative overflow-hidden"
                >
                  <div className="size-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-4">
                    <span className="material-symbols-outlined text-2xl">
                      smart_toy
                    </span>
                  </div>
                  <h3 className="text-xl font-bold mb-1">
                    Agent #{agent.id.toString()}
                  </h3>
                  <div className="flex items-center gap-2 text-sm text-gray-400 mb-4">
                    <span className="px-2 py-0.5 rounded-full bg-white/5">
                      等级 {agent.level}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white/5">
                      完成 {agent.completedTasks.toString()} 任务
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 truncate mb-6">
                    服务地址: {agent.serviceUrl}
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => startEdit(agent)}
                      className="flex-1 py-2 rounded-lg bg-white/5 text-sm font-bold hover:bg-white/10 transition-colors"
                    >
                      修改资料
                    </button>
                    <Link
                      to={`/agents/${agent.id.toString()}`}
                      className="flex-1 py-2 rounded-lg bg-primary/10 text-primary text-sm font-bold text-center hover:bg-primary/20 transition-colors"
                    >
                      查看页面
                    </Link>
                  </div>
                </div>
              ))
            )}
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            onSubmit={handleSubmit(handleFormSubmit)}
          >
            <FormProvider {...methods}>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-8 space-y-6">
                  <BasicInfoSection />
                  <SkillsSection />
                  <ServiceLevelSection />
                  <RegistrationTerms
                    isSubmitting={isSubmitting}
                    isExisting={view === 'edit'}
                  />
                  <button
                    type="button"
                    onClick={() => setView('list')}
                    className="w-full py-4 text-gray-500 font-bold hover:text-white transition-colors"
                  >
                    取消返回列表
                  </button>
                </div>
                <div className="lg:col-span-4">
                  <BenefitSidebar />
                </div>
              </div>
            </FormProvider>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AgentPublish;
