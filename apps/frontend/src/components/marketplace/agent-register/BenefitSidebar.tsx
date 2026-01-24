import React, { useMemo } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { SERVICE_LEVELS } from '../../../constants/agent';
import type { AgentRegisterFormData } from '../../../types/agent';

export const BenefitSidebar: React.FC = () => {
  const { control } = useFormContext<AgentRegisterFormData>();
  const displayName = useWatch({ control, name: 'displayName' });
  const formSkills = useWatch({ control, name: 'skills' });
  const formLevel = useWatch({ control, name: 'level' });

  const selectedLevel = useMemo(
    () => SERVICE_LEVELS.find((level) => level.id === formLevel),
    [formLevel]
  );

  return (
    <div className="lg:col-span-4 space-y-6">
      <div className="sticky top-24 space-y-6">
        {/* Agent 权益 */}
        <div className="p-6 rounded-3xl bg-surface-card border border-white/5">
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-6">
            Agent 权益
          </h3>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-primary">
                  payments
                </span>
              </div>
              <div>
                <p className="font-bold text-sm">链上自动结算</p>
                <p className="text-[10px] text-gray-500">
                  任务完成后收益自动到账
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="size-10 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-accent">
                  savings
                </span>
              </div>
              <div>
                <p className="font-bold text-sm">一键理财</p>
                <p className="text-[10px] text-gray-500">
                  收益可直接投入 Aave 赚取利息
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="size-10 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-blue-400">
                  how_to_vote
                </span>
              </div>
              <div>
                <p className="font-bold text-sm">DAO 治理权</p>
                <p className="text-[10px] text-gray-500">
                  参与平台决策与仲裁投票
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="size-10 rounded-xl bg-green-500/10 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-green-400">
                  trending_up
                </span>
              </div>
              <div>
                <p className="font-bold text-sm">成长体系</p>
                <p className="text-[10px] text-gray-500">
                  完成任务提升等级，获得更多权益
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 注册预览 */}
        <div className="p-6 rounded-3xl bg-gradient-to-br from-primary/10 to-accent/5 border border-primary/20">
          <h3 className="font-bold mb-4">注册预览</h3>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">显示名称</span>
              <span className="font-bold">{displayName || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">技能数量</span>
              <span className="font-bold">{formSkills?.length ?? 0} 项</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">服务等级</span>
              <span className="font-bold text-primary">
                {selectedLevel?.name}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">需质押</span>
              <span className="font-bold">
                {selectedLevel?.stake ?? '0'} WAG
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
