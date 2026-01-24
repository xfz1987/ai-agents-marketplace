/**
 * DAO 治理页面
 * 提案列表、投票、仲裁、金库统计
 */
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAccount } from 'wagmi';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useProposals, useVoteOnProposal } from '../hooks';
import { formatNumber } from '../utils/format';
import type { Proposal } from '../services/governanceService';

const CATEGORY_CONFIG = {
  protocol: { label: '协议升级', color: 'text-blue-400', bg: 'bg-blue-500/10' },
  treasury: {
    label: '金库提案',
    color: 'text-green-400',
    bg: 'bg-green-500/10',
  },
  arbitration: {
    label: '争议仲裁',
    color: 'text-orange-400',
    bg: 'bg-orange-500/10',
  },
  fee: { label: '费率调整', color: 'text-purple-400', bg: 'bg-purple-500/10' },
};

const STATUS_CONFIG = {
  active: { label: '投票中', color: 'text-primary', bg: 'bg-primary/10' },
  passed: { label: '已通过', color: 'text-green-400', bg: 'bg-green-500/10' },
  rejected: { label: '已否决', color: 'text-red-400', bg: 'bg-red-500/10' },
  pending: {
    label: '待执行',
    color: 'text-yellow-400',
    bg: 'bg-yellow-500/10',
  },
};

const Governance: React.FC = () => {
  const { isConnected } = useAccount();
  const [filter, setFilter] = useState<'all' | 'active' | 'arbitration'>('all');
  const { t } = useTranslation();

  const votingPower = '12,450';
  // const delegatedPower = "0";

  // 使用 API 数据
  const { data: proposals, isLoading } = useProposals();
  const { mutate: vote } = useVoteOnProposal();

  const filteredProposals = (proposals || []).filter((p) => {
    if (filter === 'all') return true;
    if (filter === 'active') return p.status === 'ACTIVE';
    // TODO: Add category to backend Proposal model if needed, strictly filtering by status for now or mapping categories
    // For now, let's assume 'arbitration' is a specific type or tag we can add later,
    // or we filter by checking description/title if we lack strict category field in API yet.
    // The current API Proposal type doesn't have 'category'.
    // We will just return false for arbitration filter for now or match all if we rename filter.
    // Let's assume simplest mapping:
    return true;
  });

  // Mapping for UI compat
  const mapProposalToUI = (p: Proposal) => {
    return {
      ...p,
      category: 'protocol' as const, // Defaulting as backend doesn't have it yet
      votesFor: formatNumber(p.forVotes),
      votesAgainst: formatNumber(p.againstVotes),
      status: (p.status === 'ACTIVE' ? 'active' : p.status.toLowerCase()) as
        | 'active'
        | 'passed'
        | 'rejected'
        | 'pending',
      endTime: new Date(p.endsAt).toLocaleDateString(),
      proposer: p.creator?.walletAddress
        ? `${p.creator.walletAddress.slice(0, 6)}...`
        : 'Unknown',
    };
  };

  const displayProposals = filteredProposals.map(mapProposalToUI);

  const handleVote = (proposalId: string, support: boolean) => {
    vote({ proposalId, support });
  };

  // Update rendering to use displayProposals

  if (isLoading) {
    return (
      <div className="p-12 text-center text-gray-500">Loading proposals...</div>
    );
  }

  return (
    <div className="py-6 space-y-8">
      {/* 页面标题 */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-black tracking-tight">
            {t('governance.title')}
          </h1>
          <p className="text-gray-400 mt-1">{t('governance.subtitle')}</p>
        </div>
        {isConnected && (
          <div className="flex items-center gap-4 bg-surface-card p-4 rounded-2xl border border-white/5">
            <div className="text-right">
              <p className="text-[10px] text-gray-500 uppercase font-bold">
                {t('governance.votingPower')}
              </p>
              <p className="text-lg font-display font-bold text-accent">
                {votingPower} WAG
              </p>
            </div>
            <span className="material-symbols-outlined text-accent">
              account_balance
            </span>
          </div>
        )}
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-surface-card border border-white/5">
          <p className="text-[10px] text-gray-500 uppercase font-bold">
            {t('governance.activeProposals')}
          </p>
          <p className="text-2xl font-display font-bold text-primary mt-2">
            {(proposals || []).filter((p) => p.status === 'ACTIVE').length}
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-surface-card border border-white/5">
          <p className="text-[10px] text-gray-500 uppercase font-bold">
            {t('governance.treasuryTVL')}
          </p>
          <p className="text-2xl font-display font-bold mt-2">$2.4M</p>
        </div>
        <div className="p-4 rounded-2xl bg-surface-card border border-white/5">
          <p className="text-[10px] text-gray-500 uppercase font-bold">
            {t('governance.participationRate')}
          </p>
          <p className="text-2xl font-display font-bold mt-2">42.8%</p>
        </div>
        <div className="p-4 rounded-2xl bg-surface-card border border-white/5">
          <p className="text-[10px] text-gray-500 uppercase font-bold">
            {t('governance.pendingArbitration')}
          </p>
          <p className="text-2xl font-display font-bold text-orange-400 mt-2">
            0
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* 提案列表 */}
        <div className="lg:col-span-8 space-y-6">
          {/* 筛选 */}
          <div className="flex gap-2 p-1 bg-surface-dark rounded-xl border border-white/5 w-fit">
            {[
              { id: 'all', labelKey: 'governance.allProposals' },
              { id: 'active', labelKey: 'governance.voting' },
              { id: 'arbitration', labelKey: 'governance.arbitration' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id as any)}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  filter === f.id
                    ? 'bg-primary text-background-dark'
                    : 'text-gray-500 hover:text-white'
                }`}
              >
                {t(f.labelKey)}
              </button>
            ))}
          </div>

          {/* 提案卡片 */}
          <div className="space-y-4">
            {displayProposals.map((prop, i) => {
              const totalVotesVal =
                prop.totalVotes ||
                Number(prop.votesFor.replace(/[^0-9]/g, '')) +
                  Number(prop.votesAgainst.replace(/[^0-9]/g, ''));
              const calculatePercent = (val: string) => {
                const num = Number(val.replace(/[^0-9]/g, ''));
                if (totalVotesVal === 0) return 0;
                return ((num / totalVotesVal) * 100).toFixed(0);
              };

              const forPercent = calculatePercent(prop.votesFor);
              const againstPercent = calculatePercent(prop.votesAgainst);

              return (
                <motion.div
                  key={prop.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="p-6 rounded-3xl bg-surface-card border border-white/5 hover:border-primary/20 transition-all"
                >
                  <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider border border-primary/20">
                        {prop.id}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded ${
                          CATEGORY_CONFIG[prop.category].bg
                        } ${
                          CATEGORY_CONFIG[prop.category].color
                        } text-[10px] font-bold`}
                      >
                        {CATEGORY_CONFIG[prop.category].label}
                      </span>
                      {STATUS_CONFIG[
                        prop.status as keyof typeof STATUS_CONFIG
                      ] && (
                        <span
                          className={`px-2 py-0.5 rounded ${
                            STATUS_CONFIG[
                              prop.status as keyof typeof STATUS_CONFIG
                            ].bg
                          } ${
                            STATUS_CONFIG[
                              prop.status as keyof typeof STATUS_CONFIG
                            ].color
                          } text-[10px] font-bold`}
                        >
                          {
                            STATUS_CONFIG[
                              prop.status as keyof typeof STATUS_CONFIG
                            ].label
                          }
                        </span>
                      )}
                    </div>
                    {prop.status === 'active' && (
                      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center gap-1">
                        <span className="material-symbols-outlined text-sm">
                          schedule
                        </span>
                        {prop.endTime} left
                      </span>
                    )}
                  </div>

                  <h3 className="text-xl font-bold mb-2">{prop.title}</h3>
                  <p className="text-sm text-gray-400 mb-6">
                    {prop.description}
                  </p>

                  {/* 投票进度 */}
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-[10px] font-bold uppercase mb-1">
                        <span className="text-green-400">
                          支持 ({prop.votesFor}) - {forPercent}%
                        </span>
                        <span className="text-red-400">
                          反对 ({prop.votesAgainst}) - {againstPercent}%
                        </span>
                      </div>
                      <div className="h-2 w-full bg-background-dark rounded-full overflow-hidden flex">
                        <div
                          className="h-full bg-green-500"
                          style={{ width: `${forPercent}%` }}
                        />
                        <div
                          className="h-full bg-red-500"
                          style={{ width: `${againstPercent}%` }}
                        />
                      </div>
                    </div>

                    {prop.status === 'active' && isConnected && (
                      <div className="flex gap-3 pt-2">
                        <button
                          onClick={() => handleVote(prop.id, true)}
                          className="flex-1 py-2.5 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-bold hover:bg-green-500 hover:text-white transition-all"
                        >
                          {t('governance.support')} (For)
                        </button>
                        <button
                          onClick={() => handleVote(prop.id, false)}
                          className="flex-1 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold hover:bg-red-500 hover:text-white transition-all"
                        >
                          {t('governance.oppose')} (Against)
                        </button>
                      </div>
                    )}
                  </div>

                  {/* 提案者 */}
                  <div className="mt-4 pt-4 border-t border-white/5 flex justify-between items-center text-xs text-gray-500">
                    <span>
                      {t('governance.proposer')}: {prop.proposer}
                    </span>
                    <button className="text-primary font-bold hover:underline">
                      {t('common.viewDetails')} →
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* 侧边栏 */}
        <div className="lg:col-span-4 space-y-6">
          {/* 创建提案 */}
          <div className="p-6 rounded-3xl bg-gradient-to-br from-primary/10 to-accent/5 border border-primary/20">
            <h3 className="font-bold flex items-center gap-2 mb-4">
              <span className="material-symbols-outlined text-primary">
                add_circle
              </span>
              {t('governance.createProposal')}
            </h3>
            <p className="text-xs text-gray-400 mb-4">
              {t('governance.createProposalDesc')} {votingPower} WAG。
            </p>
            <button className="w-full py-3 rounded-xl bg-primary text-background-dark font-bold hover:shadow-[0_0_20px_rgba(0,194,181,0.3)] transition-all">
              {t('governance.createNewProposal')}
            </button>
          </div>

          {/* 仲裁池 */}
          <div className="p-6 rounded-3xl bg-gradient-to-br from-accent/10 to-transparent border border-accent/20">
            <div className="flex items-center gap-2 mb-3">
              <span className="material-symbols-outlined text-accent">
                gavel
              </span>
              <h4 className="font-bold text-sm">{t('governance.joinJury')}</h4>
            </div>
            <p className="text-[10px] text-gray-400 leading-relaxed mb-4">
              {t('governance.joinJuryDesc')}{' '}
              <span className="text-accent font-bold">12.5%</span>
            </p>
            <div className="p-3 rounded-xl bg-background-dark/50 border border-white/5 mb-4">
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">
                  {t('governance.totalStaked')}
                </span>
                <span className="font-bold">1.2M WAG</span>
              </div>
              <div className="flex justify-between text-xs mt-2">
                <span className="text-gray-500">
                  {t('governance.yourStake')}
                </span>
                <span className="font-bold">0 WAG</span>
              </div>
            </div>
            <button className="w-full py-2.5 rounded-xl bg-accent text-white text-xs font-bold hover:scale-105 transition-all shadow-[0_0_15px_rgba(157,78,221,0.3)]">
              {t('governance.joinNow')}
            </button>
          </div>

          {/* 委托投票权 */}
          <div className="p-6 rounded-3xl bg-surface-card border border-white/5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-4">
              {t('governance.delegateVoting')}
            </h3>
            <p className="text-xs text-gray-400 mb-4">
              {t('governance.delegateVotingDesc')}
            </p>
            <input
              type="text"
              placeholder={t('governance.delegateAddress')}
              className="w-full px-4 py-3 rounded-xl bg-background-dark border border-white/10 text-white text-xs placeholder:text-gray-600 focus:border-primary/50 focus:outline-none mb-3"
            />
            <button className="w-full py-2.5 rounded-xl border border-white/10 text-xs font-bold hover:bg-white/5 transition-all">
              {t('governance.delegateAction')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Governance;
